import { ControlMessage, FileMetadata } from "@/types/transfer";

export const CHUNK_SIZE = 64 * 1024; // 64 KB aman untuk semua browser (Chrome, Safari iOS, Firefox)
const MAX_BUFFERED_AMOUNT = 1024 * 1024; // 1 MB threshold backpressure

export interface IncomingFileBuffer {
  meta: FileMetadata;
  chunks: ArrayBuffer[];
  receivedBytes: number;
  startTime: number;
  lastTickTime: number;
  lastTickBytes: number;
}

export function sendControlMessage(
  channel: RTCDataChannel,
  message: ControlMessage
): void {
  if (channel.readyState === "open") {
    channel.send(JSON.stringify(message));
  }
}

function waitForBufferDrain(channel: RTCDataChannel): Promise<void> {
  return new Promise((resolve, reject) => {
    if (channel.readyState !== "open") {
      reject(new Error("Koneksi DataChannel terputus."));
      return;
    }
    if (channel.bufferedAmount <= MAX_BUFFERED_AMOUNT) {
      resolve();
      return;
    }

    const onLow = () => {
      cleanup();
      resolve();
    };
    const onClose = () => {
      cleanup();
      reject(new Error("Koneksi ditutup saat transfer berlangsung."));
    };
    const cleanup = () => {
      channel.removeEventListener("bufferedamountlow", onLow);
      channel.removeEventListener("close", onClose);
    };

    channel.addEventListener("bufferedamountlow", onLow);
    channel.addEventListener("close", onClose);
  });
}

export interface SendFileOptions {
  transferId: string;
  file: File;
  channel: RTCDataChannel;
  isPaused: () => boolean;
  isCancelled: () => boolean;
  onProgress: (stats: {
    bytesTransferred: number;
    progress: number;
    speedBytesPerSec: number;
    etaSeconds: number | null;
  }) => void;
}

export async function streamFileOverDataChannel(
  options: SendFileOptions
): Promise<void> {
  const { transferId, file, channel, isPaused, isCancelled, onProgress } =
    options;

  const totalChunks = Math.max(1, Math.ceil(file.size / CHUNK_SIZE));
  const meta: FileMetadata = {
    transferId,
    name: file.name,
    size: file.size,
    mimeType: file.type || "application/octet-stream",
    totalChunks,
    chunkSize: CHUNK_SIZE,
  };

  sendControlMessage(channel, { type: "FILE_META", payload: meta });

  let offset = 0;
  const startTime = performance.now();
  let lastReportTime = startTime;
  let lastReportBytes = 0;

  while (offset < file.size) {
    if (isCancelled()) {
      sendControlMessage(channel, {
        type: "TRANSFER_CANCEL",
        transferId,
        reason: "Dibatalkan oleh pengirim",
      });
      throw new Error("Transfer dibatalkan.");
    }

    while (isPaused()) {
      if (isCancelled()) {
        throw new Error("Transfer dibatalkan.");
      }
      await new Promise((r) => setTimeout(r, 150));
    }

    if (channel.readyState !== "open") {
      throw new Error("Koneksi terputus saat mengirim file.");
    }

    if (channel.bufferedAmount > MAX_BUFFERED_AMOUNT) {
      await waitForBufferDrain(channel);
    }

    const slice = file.slice(offset, offset + CHUNK_SIZE);
    const buffer = await slice.arrayBuffer();
    channel.send(buffer);

    offset += buffer.byteLength;

    const now = performance.now();
    const elapsedSinceReport = (now - lastReportTime) / 1000;

    if (elapsedSinceReport >= 0.2 || offset >= file.size) {
      const bytesDelta = offset - lastReportBytes;
      const instantSpeed =
        elapsedSinceReport > 0 ? bytesDelta / elapsedSinceReport : 0;
      const remainingBytes = Math.max(0, file.size - offset);
      const eta = instantSpeed > 0 ? remainingBytes / instantSpeed : null;
      const progress =
        file.size === 0 ? 100 : Math.min(100, (offset / file.size) * 100);

      onProgress({
        bytesTransferred: offset,
        progress,
        speedBytesPerSec: instantSpeed,
        etaSeconds: eta,
      });

      lastReportTime = now;
      lastReportBytes = offset;
    }
  }

  sendControlMessage(channel, { type: "FILE_COMPLETE", transferId });
}