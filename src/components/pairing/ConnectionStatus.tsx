"use client";

import { ConnectionState } from "@/types/device";

interface ConnectionStatusProps {
  state: ConnectionState;
}

const STATE_CONFIG: Record<
  ConnectionState,
  { label: string; dotClass: string; badgeClass: string }
> = {
  idle: {
    label: "Not Paired",
    dotClass: "bg-[#9295AA]",
    badgeClass: "bg-white/[0.04] text-[#9295AA] border-white/[0.08]",
  },
  creating_room: {
    label: "Creating Room...",
    dotClass: "bg-amber-400 animate-pulse",
    badgeClass: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  },
  waiting_peer: {
    label: "Waiting for Device",
    dotClass: "bg-[#A78BFA] animate-ping",
    badgeClass: "bg-[#8B5CF6]/15 text-[#A78BFA] border-[#8B5CF6]/30",
  },
  joining_room: {
    label: "Joining Room...",
    dotClass: "bg-amber-400 animate-pulse",
    badgeClass: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  },
  signaling: {
    label: "Handshaking...",
    dotClass: "bg-indigo-400 animate-pulse",
    badgeClass: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  },
  connecting: {
    label: "Establishing P2P...",
    dotClass: "bg-indigo-400 animate-pulse",
    badgeClass: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  },
  connected: {
    label: "Connected (P2P)",
    dotClass: "bg-emerald-400 shadow-[0_0_8px_#34d399]",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  disconnected: {
    label: "Disconnected",
    dotClass: "bg-rose-400",
    badgeClass: "bg-rose-500/10 text-rose-300 border-rose-500/20",
  },
  failed: {
    label: "Connection Failed",
    dotClass: "bg-rose-500",
    badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  },
};

export function ConnectionStatus({ state }: ConnectionStatusProps) {
  const cfg = STATE_CONFIG[state];

  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border ${cfg.badgeClass}`}
    >
      <span className={`h-2 w-2 rounded-full ${cfg.dotClass}`} />
      {cfg.label}
    </span>
  );
}