"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ControlMessage,
  SharedTextItem,
  TransferHistoryEntry,
  TransferItem,
} from "@/types/transfer";
import {
  IncomingFileBuffer,
  sendControlMessage,
  sendTextOverDataChannel,
  streamFileOverDataChannel,
} from "@/services/transfer.service";
import {
  appendLocalTransferHistory,
  clearLocalTransferHistory,
  getLocalTransferHistory,
  triggerBrowserDownload,
} from "@/utils/file";
import { bundleFilesToZip } from "@/utils/zip";

export function useFileTransfer(
  dataChannel: RTCDataChannel | null,
  peerName: string,
  autoDownload = true
) {
  const [transfers, setTransfers] = useState<TransferItem[]>([]);
  const [history, setHistory] = useState<TransferHistoryEntry[]>([]);
  const [messages, setMessages] = useState<SharedTextItem[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  const pausedIdsRef = useRef<Set<string>>(new Set());
  const cancelledIdsRef = useRef<Set<string>>(new Set());
  const incomingBufferRef = useRef<IncomingFileBuffer | null>(null);
  const objectUrlsRef = useRef<string[]>([]);
  const isSendingRef = useRef(false);
  const sendQueueRef = useRef<Array<{ id: string; file: File }>>([]);
  const autoDownloadRef = useRef(autoDownload);
  autoDownloadRef.current = autoDownload;

  useEffect(() => {
    setHistory(getLocalTransferHistory());
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification((prev) => (prev === msg ? null : prev));
    }, 4500);
  }, []);

  const recordHistory = useCallback((entry: TransferHistoryEntry) => {
    setHistory(appendLocalTransferHistory(entry));
  }, []);

  const processNextInQueue = useCallback(async () => {
    if (isSendingRef.current) return;
    if (!dataChannel || dataChannel.readyState !== "open") return;

    const next = sendQueueRef.current.shift();
    if (!next) return;

    isSendingRef.current = true;
    const { id, file } = next;

    setTransfers((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "transferring" } : item
      )
    );

    try {
      await streamFileOverDataChannel({
        transferId: id,
        file,
        channel: dataChannel,
        isPaused: () => pausedIdsRef.current.has(id),
        isCancelled: () => cancelledIdsRef.current.has(id),
        onProgress: ({
          bytesTransferred,
          progress,
          speedBytesPerSec,
          etaSeconds,
        }) => {
          setTransfers((prev) =>
            prev.map((item) =>
              item.id === id
                ? {
                    ...item,
                    bytesTransferred,
                    progress,
                    speedBytesPerSec,
                    etaSeconds,
                  }
                : item
            )
          );
        },
      });

      const completedAt = Date.now();
      setTransfers((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status: "completed",
                progress: 100,
                bytesTransferred: file.size,
                speedBytesPerSec: 0,
                etaSeconds: 0,
                completedAt,
              }
            : item
        )
      );

      recordHistory({
        id,
        name: file.name,
        size: file.size,
        mimeType: file.type || "application/octet-stream",
        direction: "send",
        status: "completed",
        peerName,
        timestamp: completedAt,
      });

      showToast(`Terkirim: ${file.name}`);
    } catch (err) {
      const wasCancelled = cancelledIdsRef.current.has(id);
      const finalStatus = wasCancelled ? "cancelled" : "failed";
      const errorMsg =
        err instanceof Error ? err.message : "Transfer gagal.";

      setTransfers((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status: finalStatus,
                speedBytesPerSec: 0,
                etaSeconds: null,
                error: errorMsg,
              }
            : item
        )
      );

      recordHistory({
        id,
        name: file.name,
        size: file.size,
        mimeType: file.type || "application/octet-stream",
        direction: "send",
        status: finalStatus,
        peerName,
        timestamp: Date.now(),
      });
    } finally {
      pausedIdsRef.current.delete(id);
      cancelledIdsRef.current.delete(id);
      isSendingRef.current = false;
      void processNextInQueue();
    }
  }, [dataChannel, peerName, recordHistory, showToast]);

  const enqueueFiles = useCallback(
    async (fileList: FileList | File[], options?: { asZip?: boolean }) => {
      if (!dataChannel || dataChannel.readyState !== "open") {
        showToast("Hubungkan perangkat terlebih dahulu sebelum mengirim file.");
        return;
      }

      const rawFiles = Array.from(fileList);
      if (rawFiles.length === 0) return;

      let filesToSend = rawFiles;

      if (options?.asZip && rawFiles.length > 0) {
        const zipTempId = crypto.randomUUID();
        setTransfers((prev) => [
          {
            id: zipTempId,
            name: `Membungkus ${rawFiles.length} file ke ZIP...`,
            size: rawFiles.reduce((acc, f) => acc + f.size, 0),
            mimeType: "application/zip",
            direction: "send",
            status: "zipping",
            progress: 0,
            bytesTransferred: 0,
            speedBytesPerSec: 0,
            etaSeconds: null,
            peerName,
            createdAt: Date.now(),
          },
          ...prev,
        ]);

        try {
          const zippedFile = await bundleFilesToZip(rawFiles);
          setTransfers((prev) => prev.filter((item) => item.id !== zipTempId));
          filesToSend = [zippedFile];
        } catch (err) {
          setTransfers((prev) => prev.filter((item) => item.id !== zipTempId));
          showToast(
            err instanceof Error ? err.message : "Gagal membuat arsip ZIP."
          );
          return;
        }
      }

      const newItems: TransferItem[] = filesToSend.map((file) => {
        const id = crypto.randomUUID();
        sendQueueRef.current.push({ id, file });
        return {
          id,
          name: file.name,
          size: file.size,
          mimeType: file.type || "application/octet-stream",
          direction: "send",
          status: "queued",
          progress: 0,
          bytesTransferred: 0,
          speedBytesPerSec: 0,
          etaSeconds: null,
          peerName,
          createdAt: Date.now(),
        };
      });

      setTransfers((prev) => [...newItems, ...prev]);
      void processNextInQueue();
    },
    [dataChannel, peerName, processNextInQueue, showToast]
  );

  const sendText = useCallback(
    (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed) return;
      if (!dataChannel || dataChannel.readyState !== "open") {
        showToast("Hubungkan perangkat terlebih dahulu sebelum mengirim teks.");
        return;
      }

      try {
        const sent = sendTextOverDataChannel(dataChannel, trimmed);
        setMessages((prev) => [
          {
            id: sent.id,
            text: sent.text,
            direction: "send",
            timestamp: sent.timestamp,
            peerName,
          },
          ...prev,
        ]);
        showToast("Teks terkirim ke perangkat lawan.");
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Gagal mengirim teks.");
      }
    },
    [dataChannel, peerName, showToast]
  );

  const handleIncomingData = useCallback(
    (data: string | ArrayBuffer) => {
      if (typeof data === "string") {
        let message: ControlMessage;
        try {
          message = JSON.parse(data) as ControlMessage;
        } catch {
          return;
        }

        if (message.type === "TEXT_MESSAGE") {
          setMessages((prev) => [
            {
              id: message.payload.id,
              text: message.payload.text,
              direction: "receive",
              timestamp: message.payload.timestamp,
              peerName,
            },
            ...prev,
          ]);
          showToast(`Pesan teks baru dari ${peerName}`);
          return;
        }

        if (message.type === "FILE_META") {
          const meta = message.payload;
          const now = performance.now();
          incomingBufferRef.current = {
            meta,
            chunks: [],
            receivedBytes: 0,
            startTime: now,
            lastTickTime: now,
            lastTickBytes: 0,
          };

          setTransfers((prev) => [
            {
              id: meta.transferId,
              name: meta.name,
              size: meta.size,
              mimeType: meta.mimeType,
              direction: "receive",
              status: "transferring",
              progress: 0,
              bytesTransferred: 0,
              speedBytesPerSec: 0,
              etaSeconds: null,
              peerName,
              createdAt: Date.now(),
            },
            ...prev,
          ]);
        } else if (message.type === "FILE_COMPLETE") {
          const active = incomingBufferRef.current;
          if (!active || active.meta.transferId !== message.transferId) return;

          const blob = new Blob(active.chunks, { type: active.meta.mimeType });
          const downloadUrl = URL.createObjectURL(blob);
          objectUrlsRef.current.push(downloadUrl);

          const completedAt = Date.now();
          setTransfers((prev) =>
            prev.map((item) =>
              item.id === active.meta.transferId
                ? {
                    ...item,
                    status: "completed",
                    progress: 100,
                    bytesTransferred: active.meta.size,
                    speedBytesPerSec: 0,
                    etaSeconds: 0,
                    completedAt,
                    downloadUrl,
                  }
                : item
            )
          );

          recordHistory({
            id: active.meta.transferId,
            name: active.meta.name,
            size: active.meta.size,
            mimeType: active.meta.mimeType,
            direction: "receive",
            status: "completed",
            peerName,
            timestamp: completedAt,
          });

          if (autoDownloadRef.current) {
            triggerBrowserDownload(downloadUrl, active.meta.name);
          }
          showToast(`Diterima: ${active.meta.name}`);
          incomingBufferRef.current = null;
        } else if (message.type === "TRANSFER_CANCEL") {
          const active = incomingBufferRef.current;
          if (active && active.meta.transferId === message.transferId) {
            setTransfers((prev) =>
              prev.map((item) =>
                item.id === message.transferId
                  ? {
                      ...item,
                      status: "cancelled",
                      speedBytesPerSec: 0,
                      etaSeconds: null,
                      error: message.reason || "Dibatalkan pengirim",
                    }
                  : item
              )
            );
            recordHistory({
              id: active.meta.transferId,
              name: active.meta.name,
              size: active.meta.size,
              mimeType: active.meta.mimeType,
              direction: "receive",
              status: "cancelled",
              peerName,
              timestamp: Date.now(),
            });
            incomingBufferRef.current = null;
          }
        } else if (message.type === "TRANSFER_PAUSE") {
          setTransfers((prev) =>
            prev.map((item) =>
              item.id === message.transferId
                ? { ...item, status: "paused", speedBytesPerSec: 0 }
                : item
            )
          );
        } else if (message.type === "TRANSFER_RESUME") {
          setTransfers((prev) =>
            prev.map((item) =>
              item.id === message.transferId
                ? { ...item, status: "transferring" }
                : item
            )
          );
        }
        return;
      }

      const active = incomingBufferRef.current;
      if (!active) return;

      active.chunks.push(data);
      active.receivedBytes += data.byteLength;

      const now = performance.now();
      const elapsed = (now - active.lastTickTime) / 1000;

      if (elapsed >= 0.2 || active.receivedBytes >= active.meta.size) {
        const deltaBytes = active.receivedBytes - active.lastTickBytes;
        const speed = elapsed > 0 ? deltaBytes / elapsed : 0;
        const remaining = Math.max(0, active.meta.size - active.receivedBytes);
        const eta = speed > 0 ? remaining / speed : null;
        const progress =
          active.meta.size === 0
            ? 100
            : Math.min(100, (active.receivedBytes / active.meta.size) * 100);

        setTransfers((prev) =>
          prev.map((item) =>
            item.id === active.meta.transferId
              ? {
                  ...item,
                  bytesTransferred: active.receivedBytes,
                  progress,
                  speedBytesPerSec: speed,
                  etaSeconds: eta,
                }
              : item
          )
        );

        active.lastTickTime = now;
        active.lastTickBytes = active.receivedBytes;
      }
    },
    [peerName, recordHistory, showToast]
  );

  const togglePauseTransfer = useCallback(
    (transferId: string) => {
      if (pausedIdsRef.current.has(transferId)) {
        pausedIdsRef.current.delete(transferId);
        if (dataChannel) {
          sendControlMessage(dataChannel, {
            type: "TRANSFER_RESUME",
            transferId,
          });
        }
        setTransfers((prev) =>
          prev.map((item) =>
            item.id === transferId ? { ...item, status: "transferring" } : item
          )
        );
      } else {
        pausedIdsRef.current.add(transferId);
        if (dataChannel) {
          sendControlMessage(dataChannel, {
            type: "TRANSFER_PAUSE",
            transferId,
          });
        }
        setTransfers((prev) =>
          prev.map((item) =>
            item.id === transferId
              ? { ...item, status: "paused", speedBytesPerSec: 0 }
              : item
          )
        );
      }
    },
    [dataChannel]
  );

  const cancelTransfer = useCallback(
    (transferId: string) => {
      cancelledIdsRef.current.add(transferId);
      sendQueueRef.current = sendQueueRef.current.filter(
        (item) => item.id !== transferId
      );
      if (dataChannel) {
        sendControlMessage(dataChannel, {
          type: "TRANSFER_CANCEL",
          transferId,
          reason: "Dibatalkan pengguna",
        });
      }
      setTransfers((prev) =>
        prev.map((item) =>
          item.id === transferId
            ? {
                ...item,
                status: "cancelled",
                speedBytesPerSec: 0,
                etaSeconds: null,
              }
            : item
        )
      );
    },
    [dataChannel]
  );

  const clearHistory = useCallback(() => {
    clearLocalTransferHistory();
    setHistory([]);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    transfers,
    history,
    messages,
    notification,
    enqueueFiles,
    sendText,
    handleIncomingData,
    togglePauseTransfer,
    cancelTransfer,
    clearHistory,
    clearMessages,
    showToast,
  };
}