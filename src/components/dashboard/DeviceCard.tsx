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

function getDeviceIcon(type?: DeviceInfo["type"]) {
  if (type === "mobile") return Smartphone;
  if (type === "tablet") return Tablet;
  return Laptop;
}

export function DeviceCard({
  localDevice,
  remoteDevice,
  connectionState,
  roomCode,
  onOpenPairing,
  onDisconnect,
}: DeviceCardProps) {
  const LocalIcon = getDeviceIcon(localDevice?.type);
  const RemoteIcon = getDeviceIcon(remoteDevice?.type);
  const isConnected = connectionState === "connected";
  const hasSession = connectionState !== "idle";

  return (
    <div className="glass-panel rounded-3xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white">Connected Devices</h3>
          <p className="text-xs text-[#9295AA]">
            Koneksi dua arah aktif (Send & Receive)
          </p>
        </div>
        <ConnectionStatus state={connectionState} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Local Device */}
        <div className="rounded-2xl bg-[#080912]/80 border border-white/[0.07] p-4 flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-2xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 flex items-center justify-center text-[#A78BFA]">
            <LocalIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#A78BFA]">
              This Device
            </span>
            <p className="text-sm font-semibold text-white truncate">
              {localDevice?.name || "Detecting..."}
            </p>
            <p className="text-xs text-[#9295AA] capitalize">
              {localDevice?.type || "desktop"} • {localDevice?.os}
            </p>
          </div>
        </div>

        {/* Remote Peer Device */}
        {remoteDevice ? (
          <div className="rounded-2xl bg-[#080912]/80 border border-emerald-500/25 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="h-11 w-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-300">
                <RemoteIcon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                  Paired Peer {isConnected ? "• Online" : ""}
                </span>
                <p className="text-sm font-semibold text-white truncate">
                  {remoteDevice.name}
                </p>
                <p className="text-xs text-[#9295AA] capitalize">
                  {remoteDevice.type} • {remoteDevice.os}
                </p>
              </div>
            </div>

            <button
              onClick={onDisconnect}
              title="Disconnect"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-semibold text-rose-300 transition cursor-pointer shrink-0"
            >
              <Unplug className="h-3.5 w-3.5" />
              <span>Disconnect</span>
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#080912]/50 border border-dashed border-white/10 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-white/[0.04] flex items-center justify-center text-[#9295AA]">
                <Wifi className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">
                  {roomCode
                    ? `Menunggu di Room #${roomCode}`
                    : "Belum ada perangkat terhubung"}
                </p>
                <p className="text-xs text-[#9295AA]">
                  Pair perangkat kedua untuk transfer instan
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onOpenPairing}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/30 border border-[#8B5CF6]/35 text-xs font-semibold text-[#A78BFA] transition cursor-pointer"
              >
                <QrCode className="h-3.5 w-3.5" />
                <span>{roomCode ? "Show QR" : "Pair"}</span>
              </button>
              {hasSession && (
                <button
                  onClick={onDisconnect}
                  className="p-2 rounded-xl bg-white/[0.05] hover:bg-rose-500/20 text-[#9295AA] hover:text-rose-300 transition cursor-pointer"
                  title="Batalkan Sesi"
                >
                  <Unplug className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}