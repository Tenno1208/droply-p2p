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
    <div className="glass-panel rounded-3xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-white">Transfer History</h3>
          <p className="text-xs text-[#9295AA]">
            Riwayat transfer lokal di perangkat ini
          </p>
        </div>
        {items.length > 0 && (
          <button
            onClick={onClear}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-rose-500/15 text-xs text-[#9295AA] hover:text-rose-300 transition cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="py-10 text-center space-y-2 border border-dashed border-white/[0.07] rounded-2xl">
          <History className="h-7 w-7 text-[#9295AA]/60 mx-auto" />
          <p className="text-sm font-medium text-white">
            Belum ada riwayat transfer
          </p>
          <p className="text-xs text-[#9295AA]">
            File yang dikirim atau diterima akan tercatat di sini secara lokal.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.07] text-[11px] font-semibold uppercase tracking-wider text-[#9295AA]">
                <th className="pb-3 pr-4">File Name</th>
                <th className="pb-3 px-3">Size</th>
                <th className="pb-3 px-3">Direction</th>
                <th className="pb-3 px-3">Time</th>
                <th className="pb-3 pl-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] text-xs">
              {items.map((entry) => (
                <tr key={entry.id} className="hover:bg-white/[0.02]">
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
                        <p className="text-[11px] text-[#9295AA] truncate">
                          Peer: {entry.peerName}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-[#9295AA] whitespace-nowrap">
                    {formatBytes(entry.size)}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium ${
                        entry.direction === "send"
                          ? "bg-[#8B5CF6]/15 text-[#A78BFA]"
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
                  <td className="py-3 px-3 text-[#9295AA] whitespace-nowrap">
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
      )}
    </div>
  );
}