export type TransferDirection = "send" | "receive";

export type TransferStatus =
  | "queued"
  | "transferring"
  | "paused"
  | "completed"
  | "cancelled"
  | "failed";

export interface FileMetadata {
  transferId: string;
  name: string;
  size: number;
  mimeType: string;
  totalChunks: number;
  chunkSize: number;
}

export type ControlMessage =
  | { type: "FILE_META"; payload: FileMetadata }
  | { type: "FILE_ACK"; transferId: string }
  | { type: "FILE_COMPLETE"; transferId: string }
  | { type: "TRANSFER_PAUSE"; transferId: string }
  | { type: "TRANSFER_RESUME"; transferId: string }
  | { type: "TRANSFER_CANCEL"; transferId: string; reason?: string }
  | { type: "DEVICE_INFO"; payload: { name: string; deviceType: string } }
  | { type: "PING"; timestamp: number }
  | { type: "PONG"; timestamp: number };

export interface TransferItem {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  direction: TransferDirection;
  status: TransferStatus;
  progress: number; // 0 - 100
  bytesTransferred: number;
  speedBytesPerSec: number;
  etaSeconds: number | null;
  peerName: string;
  createdAt: number;
  completedAt?: number;
  downloadUrl?: string; // Object URL lokal untuk file yang diterima
  error?: string;
}

export interface TransferHistoryEntry {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  direction: TransferDirection;
  status: Extract<TransferStatus, "completed" | "cancelled" | "failed">;
  peerName: string;
  timestamp: number;
}