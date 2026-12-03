"use client";

import {
  ArrowUpRight,
  ArrowDownLeft,
  Trash2,
  History,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { TransferHistoryEntry } from "@/types/transfer";
import { formatBytes } from "@/utils/format";
import { FilePreview } from "@/components/transfer/FilePreview";

interface TransferHistoryProps {
  items: TransferHistoryEntry[];
  onClear: () => void;
}

export function TransferHistory({ items, onClear }: TransferHistoryProps) {
  return (
    <section className="glass-panel rounded-[26px] sm:rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-[15px] sm:text-base font-bold text-[#F4F1FA]">
            Transfer History
          </h3>
          <p className="text-xs text-[#A7A3B9]">
            Riwayat transfer lokal di perangkat ini
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-rose-500/15 border border-white/[0.07] text-xs text-[#A7A3B9] hover:text-rose-300 transition cursor-pointer shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="py-10 px-4 text-center space-y-2 border border-dashed border-white/[0.08] rounded-2xl glass-subcard">
          <History className="h-7 w-7 text-[#E8D5B0]/55 mx-auto" />
          <p className="text-sm font-medium text-[#F4F1FA]">
            Belum ada riwayat transfer
          </p>
          <p className="text-xs text-[#A7A3B9]">
            File yang dikirim atau diterima akan tercatat di sini secara lokal.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Card View (No Horizontal Scroll) */}
          <div className="space-y-2.5 sm:hidden">
            {items.map((entry) => {
              const timeStr = new Date(entry.timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div
                  key={entry.id}
                  className="glass-subcard rounded-2xl p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <FilePreview
                        mimeType={entry.mimeType}
                        fileName={entry.name}
                      />
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-white truncate">
                          {entry.name}
                        </p>
                        <p className="text-[11px] text-[#A7A3B9] truncate">
                          Peer: {entry.peerName}
                        </p>
                      </div>
                    </div>

                    {entry.status === "completed" ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.05] text-[11px]">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium ${
                        entry.direction === "send"
                          ? "bg-[#E8D5B0]/15 text-[#F7ECD6]"
                          : "bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      {entry.direction === "send" ? (
                        <>
                          <ArrowUpRight className="h-3 w-3" /> Sent
                        </>
                      ) : (
                        <>
                          <ArrowDownLeft className="h-3 w-3" /> Received
                        </>
                      )}
                    </span>

                    <div className="flex items-center gap-2 text-[#A7A3B9] tabular-nums">
                      <span>{formatBytes(entry.size)}</span>
                      <span>•</span>
                      <span>{timeStr}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop / Tablet Table View */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.07] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A7A3B9]">
                  <th className="pb-3 pr-4">File Name</th>
                  <th className="pb-3 px-3">Size</th>
                  <th className="pb-3 px-3">Direction</th>
                  <th className="pb-3 px-3">Time</th>
                  <th className="pb-3 pl-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs">
                {items.map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-white/[0.025] transition-colors"
                  >
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3 max-w-xs">
                        <FilePreview
                          mimeType={entry.mimeType}
                          fileName={entry.name}
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-white truncate">
                            {entry.name}
                          </p>
                          <p className="text-[11px] text-[#A7A3B9] truncate">
                            Peer: {entry.peerName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[#A7A3B9] whitespace-nowrap tabular-nums">
                      {formatBytes(entry.size)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-medium ${
                          entry.direction === "send"
                            ? "bg-[#E8D5B0]/15 text-[#F7ECD6]"
                            : "bg-emerald-500/15 text-emerald-300"
                        }`}
                      >
                        {entry.direction === "send" ? (
                          <>
                            <ArrowUpRight className="h-3 w-3" /> Sent
                          </>
                        ) : (
                          <>
                            <ArrowDownLeft className="h-3 w-3" /> Received
                          </>
                        )}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-[#A7A3B9] whitespace-nowrap tabular-nums">
                      {new Date(entry.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      {entry.status === "completed" ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Success
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-400 font-medium capitalize">
                          <XCircle className="h-3.5 w-3.5" /> {entry.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}