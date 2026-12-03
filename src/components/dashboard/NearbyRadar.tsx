"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Wifi,
  Smartphone,
  Laptop,
  Tablet,
  Radio,
  Check,
  X,
  Loader2,
  Sparkles,
} from "lucide-react";
import {
  IncomingNearbyInvite,
  NearbyPeer,
} from "@/hooks/useNearbyDevices";
import { DeviceType } from "@/types/device";

interface NearbyRadarProps {
  peers: NearbyPeer[];
  incomingInvite: IncomingNearbyInvite | null;
  requestingPeerUid: string | null;
  isScanning: boolean;
  isConnected: boolean;
  onConnectPeer: (peer: NearbyPeer) => void;
  onAcceptInvite: () => void;
  onDeclineInvite: () => void;
}

function DeviceTypeIcon({ type }: { type: DeviceType }) {
  if (type === "mobile") {
    return <Smartphone className="h-5 w-5 text-[#F7ECD6]" />;
  }
  if (type === "tablet") {
    return <Tablet className="h-5 w-5 text-[#BAE6FD]" />;
  }
  return <Laptop className="h-5 w-5 text-[#BAE6FD]" />;
}

export function NearbyRadar({
  peers,
  incomingInvite,
  requestingPeerUid,
  isScanning,
  isConnected,
  onConnectPeer,
  onAcceptInvite,
  onDeclineInvite,
}: NearbyRadarProps) {
  return (
    <>
      <section className="glass-panel rounded-[26px] sm:rounded-3xl p-5 sm:p-6 space-y-5 relative overflow-hidden">
        {/* Header Radar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="relative h-10 w-10 rounded-2xl bg-[#E8D5B0]/10 border border-[#E8D5B0]/30 flex items-center justify-center shrink-0">
              <Radio className="h-5 w-5 text-[#E8D5B0]" />
              <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-[15px] sm:text-base font-bold text-[#F4F1FA]">
                  Perangkat Terdekat
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                  <Wifi className="h-2.5 w-2.5" />
                  Auto-Discovery
                </span>
              </div>
              <p className="text-xs text-[#A7A3B9] mt-0.5 leading-relaxed">
                Buka Droply di perangkat lain pada Wi-Fi / hotspot yang sama
                untuk terhubung 1-klik
              </p>
            </div>
          </div>

          <span className="self-start sm:self-center text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.07] text-[#A7A3B9] shrink-0">
            {peers.length > 0
              ? `${peers.length} perangkat siap`
              : isScanning
                ? "Memindai jaringan..."
                : "Menunggu perangkat"}
          </span>
        </div>

        {/* Grid Perangkat Terdeteksi */}
        {peers.length === 0 ? (
          <div className="rounded-2xl glass-subcard border-dashed border-white/[0.09] p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 text-center sm:text-left">
            <div className="relative h-12 w-12 flex items-center justify-center shrink-0">
              <motion.span
                animate={{ scale: [0.8, 1.45], opacity: [0.5, 0] }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
                className="absolute inset-0 rounded-full border border-[#E8D5B0]/45"
              />
              <Wifi className="h-5 w-5 text-[#E8D5B0]" />
            </div>
            <div className="space-y-1 max-w-md">
              <p className="text-xs sm:text-[13px] font-semibold text-[#F4F1FA]">
                Belum ada perangkat lain yang aktif di jaringan ini
              </p>
              <p className="text-[11px] text-[#A7A3B9] leading-relaxed">
                Pastikan HP dan laptop terhubung ke Wi-Fi atau hotspot yang
                sama, lalu buka halaman ini.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {peers.map((peer) => {
              const isRequesting = requestingPeerUid === peer.uid;
              return (
                <motion.button
                  key={peer.uid}
                  type="button"
                  whileHover={{ scale: 1.015, y: -2 }}
                  whileTap={{ scale: 0.985 }}
                  disabled={isConnected || isRequesting}
                  onClick={() => onConnectPeer(peer)}
                  className="group text-left p-3.5 sm:p-4 rounded-2xl glass-subcard hover:border-[#E8D5B0]/40 hover:bg-[#E8D5B0]/[0.05] transition flex items-center justify-between gap-3 cursor-pointer disabled:opacity-60 disabled:cursor-default"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-2xl bg-gradient-to-br from-[#E8D5B0]/20 to-[#8B5CF6]/15 border border-white/10 flex items-center justify-center shrink-0">
                      <DeviceTypeIcon type={peer.type} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] sm:text-sm font-semibold text-white truncate">
                        {peer.name}
                      </p>
                      <p className="text-[11px] text-[#A7A3B9] truncate">
                        {peer.os} • {peer.browser}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isRequesting ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E8D5B0]/15 text-[#F7ECD6] text-[11px] font-semibold">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        <span>Memanggil</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/[0.06] group-hover:bg-[#E8D5B0] group-hover:text-[#17121F] text-white text-[11px] font-semibold transition">
                        <span>Hubungkan</span>
                      </span>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </section>

      {/* Notifikasi Pop-Up Undangan Koneksi Masuk (AirDrop Style) */}
      <AnimatePresence>
        {incomingInvite && (
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md glass-panel rounded-3xl p-5 border border-[#E8D5B0]/45 shadow-[0_24px_60px_rgba(0,0,0,0.8)] space-y-4"
          >
            <div className="flex items-start gap-3.5">
              <div className="h-11 w-11 rounded-2xl btn-champagne flex items-center justify-center shrink-0">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E8D5B0]">
                  Permintaan Koneksi Terdekat
                </p>
                <p className="text-sm font-bold text-white truncate mt-0.5">
                  {incomingInvite.fromDevice.name}
                </p>
                <p className="text-xs text-[#A7A3B9]">
                  Ingin terhubung langsung via Wi-Fi P2P (
                  {incomingInvite.fromDevice.os})
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onDeclineInvite}
                className="py-2.5 px-4 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-[#CBD5E1] flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>Tolak</span>
              </button>

              <button
                type="button"
                onClick={onAcceptInvite}
                className="btn-champagne py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Terima</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}