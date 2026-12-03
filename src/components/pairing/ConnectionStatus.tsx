"use client";

import { ConnectionState } from "@/types/device";

interface ConnectionStatusProps {
  state: ConnectionState;
  compactOnMobile?: boolean;
}

const STATE_CONFIG: Record<
  ConnectionState,
  { label: string; shortLabel: string; dotClass: string; badgeClass: string }
> = {
  idle: {
    label: "Not Paired",
    shortLabel: "Standby",
    dotClass: "bg-[#A7A3B9]",
    badgeClass: "bg-white/[0.04] text-[#A7A3B9] border-white/[0.08]",
  },
  creating_room: {
    label: "Creating Room...",
    shortLabel: "Creating",
    dotClass: "bg-[#E8D5B0] animate-pulse",
    badgeClass: "bg-[#E8D5B0]/10 text-[#F7ECD6] border-[#E8D5B0]/25",
  },
  waiting_peer: {
    label: "Waiting for Device",
    shortLabel: "Waiting",
    dotClass: "bg-[#B9A4F8] animate-ping",
    badgeClass: "bg-[#8B5CF6]/15 text-[#C4B5FD] border-[#8B5CF6]/30",
  },
  joining_room: {
    label: "Joining Room...",
    shortLabel: "Joining",
    dotClass: "bg-[#E8D5B0] animate-pulse",
    badgeClass: "bg-[#E8D5B0]/10 text-[#F7ECD6] border-[#E8D5B0]/25",
  },
  signaling: {
    label: "Handshaking...",
    shortLabel: "Syncing",
    dotClass: "bg-sky-400 animate-pulse",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
  connecting: {
    label: "Establishing P2P...",
    shortLabel: "Linking",
    dotClass: "bg-indigo-400 animate-pulse",
    badgeClass: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  },
  connected: {
    label: "Connected (P2P)",
    shortLabel: "Connected",
    dotClass: "bg-emerald-400 shadow-[0_0_8px_#34d399]",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  disconnected: {
    label: "Disconnected",
    shortLabel: "Offline",
    dotClass: "bg-rose-400",
    badgeClass: "bg-rose-500/10 text-rose-300 border-rose-500/20",
  },
  failed: {
    label: "Connection Failed",
    shortLabel: "Failed",
    dotClass: "bg-rose-500",
    badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  },
};

export function ConnectionStatus({
  state,
  compactOnMobile = false,
}: ConnectionStatusProps) {
  const cfg = STATE_CONFIG[state];

  return (
    <span
      className={`inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-medium border backdrop-blur-md whitespace-nowrap ${cfg.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full shrink-0 ${cfg.dotClass}`} />
      {compactOnMobile ? (
        <>
          <span className="sm:hidden">{cfg.shortLabel}</span>
          <span className="hidden sm:inline">{cfg.label}</span>
        </>
      ) : (
        <span>{cfg.label}</span>
      )}
    </span>
  );
}