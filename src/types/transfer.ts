export type TransferDirection = "send" | "receive";

export type TransferStatus =
  | "queued"
  | "zipping"
  | "transferring"
  | "paused"
  | "completed"
  | "failed"
  | "cancelled";

export interface FileMetaPayload {
  transferId: string;
  name: string;
  size: number;
  mimeType: string;
  totalChunks: number;
  chunkSize: number;
}

export interface TransferItem {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  direction: TransferDirection;
  status: TransferStatus;
  progress: number;
  bytesTransferred: number;
  speedBytesPerSec: number;
  etaSeconds: number | null;
  peerName: string;
  createdAt: number;
  completedAt?: number;
  downloadUrl?: string;
  error?: string;
}

export interface TransferHistoryEntry {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  direction: TransferDirection;
  status: TransferStatus;
  peerName: string;
  timestamp: number;
}

export interface SharedTextItem {
  id: string;
  text: string;
  direction: TransferDirection;
  timestamp: number;
  peerName: string;
}

export type ControlMessage =
  | { type: "FILE_META"; payload: FileMetaPayload }
  | { type: "FILE_COMPLETE"; transferId: string }
  | { type: "TRANSFER_CANCEL"; transferId: string; reason?: string }
  | { type: "TRANSFER_PAUSE"; transferId: string }
  | { type: "TRANSFER_RESUME"; transferId: string }
  | {
      type: "TEXT_MESSAGE";
      payload: { id: string; text: string; timestamp: number };
    };