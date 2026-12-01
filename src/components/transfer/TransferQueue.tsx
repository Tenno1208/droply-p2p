"use client";

import { TransferItem } from "@/types/transfer";
import { TransferProgress } from "./TransferProgress";

interface TransferQueueProps {
  transfers: TransferItem[];
  onTogglePause: (id: string) => void;
  onCancel: (id: string) => void;
}

export function TransferQueue({
  transfers,
  onTogglePause,
  onCancel,
}: TransferQueueProps) {
  if (transfers.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-[#9295AA]">
          Active & Recent Session Transfers ({transfers.length})
        </h4>
      </div>
      <div className="space-y-2.5">
        {transfers.map((item) => (
          <TransferProgress
            key={item.id}
            item={item}
            onTogglePause={onTogglePause}
            onCancel={onCancel}
          />
        ))}
      </div>
    </div>
  );
}