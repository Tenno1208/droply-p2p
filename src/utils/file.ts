import { TransferHistoryEntry } from "@/types/transfer";

const HISTORY_STORAGE_KEY = "droply_p2p_transfer_history_v1";
const MAX_HISTORY_ITEMS = 50;

export function getLocalTransferHistory(): TransferHistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendLocalTransferHistory(
  entry: TransferHistoryEntry
): TransferHistoryEntry[] {
  const current = getLocalTransferHistory();
  const updated = [entry, ...current.filter((item) => item.id !== entry.id)].slice(
    0,
    MAX_HISTORY_ITEMS
  );
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Abaikan jika quota localStorage penuh
    }
  }
  return updated;
}

export function clearLocalTransferHistory(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  }
}

export function triggerBrowserDownload(url: string, filename: string): void {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}