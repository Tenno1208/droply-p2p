"use client";

import {
  Pause,
  Play,
  X,
  Download,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { TransferItem } from "@/types/transfer";
import { formatBytes, formatETA, formatSpeed } from "@/utils/format";
import { triggerBrowserDownload } from "@/utils/file";
import { FilePreview } from "./FilePreview";

interface TransferProgressProps {
  item: TransferItem;
  onTogglePause: (id: string) => void;
  onCancel: (id: string) => void;
}

export function TransferProgress({
  item,
  onTogglePause,
  onCancel,
}: TransferProgressProps) {
  const isActive =
    item.status === "transferring" ||
    item.status === "paused" ||
    item.status === "queued";

  return (
    <div className="glass-panel rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <FilePreview mimeType={item.mimeType} fileName={item.name} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-white truncate">
                {item.name}
              </p>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase ${
                  item.direction === "send"
                    ? "bg-[#8B5CF6]/15 text-[#A78BFA]"
                    : "bg-emerald-500/15 text-emerald-300"
                }`}
              >
                {item.direction === "send" ? (
                  <>
                    <ArrowUpRight className="h-3 w-3" /> Send
                  </>
                ) : (
                  <>
                    <ArrowDownLeft className="h-3 w-3" /> Receive
                  </>
                )}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9295AA] mt-0.5">
              <span>
                {formatBytes(item.bytesTransferred)} / {formatBytes(item.size)}
              </span>
              {item.status === "transferring" && (
                <>
                  <span>•</span>
                  <span className="text-[#A78BFA] font-medium">
                    {formatSpeed(item.speedBytesPerSec)}
                  </span>
                  <span>•</span>
                  <span>ETA {formatETA(item.etaSeconds)}</span>
                </>
              )}
              {item.status === "paused" && (
                <span className="text-amber-300 font-medium">• Paused</span>
              )}
              {item.status === "completed" && (
                <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                </span>
              )}
              {(item.status === "cancelled" || item.status === "failed") && (
                <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                  <AlertCircle className="h-3.5 w-3.5" />{" "}
                  {item.error || item.status}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {isActive && item.direction === "send" && (
            <button
              onClick={() => onTogglePause(item.id)}
              title={item.status === "paused" ? "Resume" : "Pause"}
              className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-white transition cursor-pointer"
            >
              {item.status === "paused" ? (
                <Play className="h-4 w-4 text-emerald-400" />
              ) : (
                <Pause className="h-4 w-4 text-amber-300" />
              )}
            </button>
          )}

          {isActive && (
            <button
              onClick={() => onCancel(item.id)}
              title="Cancel Transfer"
              className="p-2 rounded-xl bg-white/[0.05] hover:bg-rose-500/20 text-[#9295AA] hover:text-rose-300 transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          {item.status === "completed" &&
            item.direction === "receive" &&
            item.downloadUrl && (
              <button
                onClick={() =>
                  triggerBrowserDownload(item.downloadUrl!, item.name)
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-semibold text-emerald-300 transition cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
            )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 rounded-full bg-[#080912] overflow-hidden">
        <div
          style={{ width: `${Math.min(100, Math.max(0, item.progress))}%` }}
          className={`h-full rounded-full transition-all duration-150 ${
            item.status === "completed"
              ? "bg-emerald-400"
              : item.status === "failed" || item.status === "cancelled"
                ? "bg-rose-500"
                : "bg-gradient-to-r from-[#8B5CF6] to-[#6366F1]"
          }`}
        />
      </div>
    </div>
  );
}