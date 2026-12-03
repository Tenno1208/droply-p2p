"use client";

import {
  Smartphone,
  Laptop,
  Tablet,
  Unplug,
  QrCode,
  Wifi,
} from "lucide-react";
import { ConnectionState, DeviceInfo } from "@/types/device";
import { ConnectionStatus } from "@/components/pairing/ConnectionStatus";

interface DeviceCardProps {
  localDevice: DeviceInfo | null;
  remoteDevice: DeviceInfo | null;
  connectionState: ConnectionState;
  roomCode?: string;
  onOpenPairing: () => void;
  onDisconnect: () => void;
}

function DeviceIcon({
  type,
  className,
}: {
  type?: DeviceInfo["type"];
  className?: string;
}) {
  if (type === "mobile") return <Smartphone className={className} />;
  if (type === "tablet") return <Tablet className={className} />;
  return <Laptop className={className} />;
}

export function DeviceCard({
  localDevice,
  remoteDevice,
  connectionState,
  roomCode,
  onOpenPairing,
  onDisconnect,
}: DeviceCardProps) {
  const isConnected = connectionState === "connected";
  const hasSession = connectionState !== "idle";

  return (
    <section className="glass-panel rounded-[26px] sm:rounded-3xl p-5 sm:p-6 space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h3 className="text-[15px] sm:text-base font-bold text-[#F4F1FA]">
            Connected Devices
          </h3>
          <p className="text-xs text-[#A7A3B9]">
            Koneksi dua arah aktif (Send & Receive)
          </p>
        </div>
        <ConnectionStatus state={connectionState} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
        {/* Local Device */}
        <div className="rounded-2xl glass-subcard p-4 flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-2xl bg-[#E8D5B0]/12 border border-[#E8D5B0]/30 flex items-center justify-center text-[#F7ECD6] shrink-0">
            <DeviceIcon type={localDevice?.type} className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E8D5B0]">
              This Device
            </span>
            <p className="text-sm font-semibold text-white truncate">
              {localDevice?.name || "Detecting..."}
            </p>
            <p className="text-xs text-[#A7A3B9] capitalize truncate">
              {localDevice?.type || "desktop"} • {localDevice?.os}
            </p>
          </div>
        </div>

        {/* Remote Peer Device */}
        {remoteDevice ? (
          <div className="rounded-2xl glass-subcard border-emerald-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="h-11 w-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-300 shrink-0">
                <DeviceIcon type={remoteDevice.type} className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-400">
                  Paired Peer {isConnected ? "• Online" : ""}
                </span>
                <p className="text-sm font-semibold text-white truncate">
                  {remoteDevice.name}
                </p>
                <p className="text-xs text-[#A7A3B9] capitalize truncate">
                  {remoteDevice.type} • {remoteDevice.os}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onDisconnect}
              title="Disconnect"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/12 hover:bg-rose-500/20 border border-rose-500/25 text-xs font-semibold text-rose-300 transition cursor-pointer shrink-0"
            >
              <Unplug className="h-3.5 w-3.5" />
              <span>Disconnect</span>
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#080912]/45 border border-dashed border-white/[0.1] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-11 w-11 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-[#A7A3B9] shrink-0">
                <Wifi className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#F4F1FA] truncate">
                  {roomCode
                    ? `Menunggu di Room #${roomCode}`
                    : "Belum ada perangkat terhubung"}
                </p>
                <p className="text-xs text-[#A7A3B9]">
                  Pair perangkat kedua untuk transfer instan
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenPairing}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E8D5B0]/15 hover:bg-[#E8D5B0]/25 border border-[#E8D5B0]/30 text-xs font-semibold text-[#F7ECD6] transition cursor-pointer"
              >
                <QrCode className="h-3.5 w-3.5" />
                <span>{roomCode ? "Show QR" : "Pair"}</span>
              </button>
              {hasSession && (
                <button
                  type="button"
                  onClick={onDisconnect}
                  className="p-2 rounded-xl bg-white/[0.05] hover:bg-rose-500/20 text-[#A7A3B9] hover:text-rose-300 transition cursor-pointer"
                  title="Batalkan Sesi"
                >
                  <Unplug className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}