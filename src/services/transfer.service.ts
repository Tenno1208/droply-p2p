import { ControlMessage, FileMetaPayload } from "@/types/transfer";

export const CHUNK_SIZE = 64 * 1024; // 64 KB
const MAX_BUFFERED_AMOUNT = 4 * 1024 * 1024; // 4 MB

export interface IncomingFileBuffer {
  meta: FileMetaPayload;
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

export function sendTextOverDataChannel(
  channel: RTCDataChannel,
  text: string
): { id: string; text: string; timestamp: number } {
  if (channel.readyState !== "open") {
    throw new Error("Koneksi P2P belum terbuka.");
  }
  const payload = {
    id: crypto.randomUUID(),
    text,
    timestamp: Date.now(),
  };
  sendControlMessage(channel, {
    type: "TEXT_MESSAGE",
    payload,
  });
  return payload;
}

function waitForBufferDrain(channel: RTCDataChannel): Promise<void> {
  return new Promise((resolve, reject) => {
    if (channel.readyState !== "open") {
      reject(new Error("Koneksi P2P terputus."));
      return;
    }
    if (channel.bufferedAmount <= MAX_BUFFERED_AMOUNT) {
      resolve();
      return;
    }
    channel.bufferedAmountLowThreshold = MAX_BUFFERED_AMOUNT / 2;
    const onLow = () => {
      channel.removeEventListener("bufferedamountlow", onLow);
      resolve();
    };
    channel.addEventListener("bufferedamountlow", onLow);
  });
}

function waitWhilePaused(
  isPaused: () => boolean,
  isCancelled: () => boolean
): Promise<void> {
  return new Promise((resolve, reject) => {
    const check = () => {
      if (isCancelled()) {
        reject(new Error("Transfer dibatalkan."));
        return;
      }
      if (!isPaused()) {
        resolve();
        return;
      }
      setTimeout(check, 120);
    };
    check();
  });
}

export interface StreamFileOptions {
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

export async function streamFileOverDataChannel({
  transferId,
  file,
  channel,
  isPaused,
  isCancelled,
  onProgress,
}: StreamFileOptions): Promise<void> {
  if (channel.readyState !== "open") {
    throw new Error("Koneksi P2P belum terbuka.");
  }

  const totalChunks = Math.max(1, Math.ceil(file.size / CHUNK_SIZE));
  const meta: FileMetaPayload = {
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
  let lastTickTime = startTime;
  let lastTickBytes = 0;

  while (offset < file.size) {
    if (isCancelled()) {
      throw new Error("Transfer dibatalkan.");
    }
    if (isPaused()) {
      await waitWhilePaused(isPaused, isCancelled);
    }
    if (channel.bufferedAmount > MAX_BUFFERED_AMOUNT) {
      await waitForBufferDrain(channel);
    }

    const slice = file.slice(offset, offset + CHUNK_SIZE);
    const buffer = await slice.arrayBuffer();

    if (channel.readyState !== "open") {
      throw new Error("Koneksi P2P terputus di tengah transfer.");
    }

    channel.send(buffer);
    offset += buffer.byteLength;

    const now = performance.now();
    const elapsed = (now - lastTickTime) / 1000;
    if (elapsed >= 0.15 || offset >= file.size) {
      const deltaBytes = offset - lastTickBytes;
      const speed = elapsed > 0 ? deltaBytes / elapsed : 0;
      const remaining = Math.max(0, file.size - offset);
      const eta = speed > 0 ? remaining / speed : null;
      const progress =
        file.size === 0 ? 100 : Math.min(100, (offset / file.size) * 100);

      onProgress({
        bytesTransferred: offset,
        progress,
        speedBytesPerSec: speed,
        etaSeconds: eta,
      });

      lastTickTime = now;
      lastTickBytes = offset;
    }
  }

  sendControlMessage(channel, { type: "FILE_COMPLETE", transferId });
}