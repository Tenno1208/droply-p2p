"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  QrCode,
  Keyboard,
  Copy,
  Check,
  RefreshCw,
  Loader2,
  ArrowRight,
  Clock,
} from "lucide-react";
import { PairingRoom } from "@/types/signaling";
import { QRCodeDisplay } from "./QRCode";

interface PairingModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: PairingRoom | null;
  isBusy: boolean;
  error: string;
  onCreateRoom: () => Promise<PairingRoom | null>;
  onJoinRoom: (code: string) => Promise<PairingRoom | null>;
}

export function PairingModal({
  isOpen,
  onClose,
  room,
  isBusy,
  error,
  onCreateRoom,
  onJoinRoom,
}: PairingModalProps) {
  const [mode, setMode] = useState<"host" | "join">("host");
  const [codeInput, setCodeInput] = useState("");
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== "undefined" && room?.code
      ? `${window.location.origin}/?code=${room.code}`
      : "";

  async function handleCopyCode() {
    if (!room?.code) return;
    try {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan jika clipboard diblokir
    }
  }

  async function handleJoinSubmit(e: React.FormEvent) {
    e.preventDefault();
    const joined = await onJoinRoom(codeInput);
    if (joined) {
      setCodeInput("");
      onClose();
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-md glass-panel rounded-3xl p-6 shadow-2xl border border-white/10 relative"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Pair Your Devices
                </h3>
                <p className="text-xs text-[#9295AA]">
                  Hubungkan HP dan laptop secara langsung via P2P
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-[#9295AA] hover:text-white hover:bg-white/[0.06] transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#080912] border border-white/[0.06] mb-6">
              <button
                type="button"
                onClick={() => setMode("host")}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  mode === "host"
                    ? "bg-[#8B5CF6] text-white shadow-md shadow-[#8B5CF6]/25"
                    : "text-[#9295AA] hover:text-white"
                }`}
              >
                <QrCode className="h-3.5 w-3.5" />
                Create Code / QR
              </button>
              <button
                type="button"
                onClick={() => setMode("join")}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  mode === "join"
                    ? "bg-[#8B5CF6] text-white shadow-md shadow-[#8B5CF6]/25"
                    : "text-[#9295AA] hover:text-white"
                }`}
              >
                <Keyboard className="h-3.5 w-3.5" />
                Enter Pairing Code
              </button>
            </div>

            {/* Mode 1: Host (Show Code & QR) */}
            {mode === "host" && (
              <div className="text-center space-y-5">
                {!room ? (
                  <div className="py-6 space-y-4">
                    <p className="text-sm text-[#9295AA]">
                      Buat kode 6 digit & QR Code untuk dipindai oleh perangkat
                      tujuan.
                    </p>
                    <button
                      onClick={() => void onCreateRoom()}
                      disabled={isBusy}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-lg shadow-[#8B5CF6]/25 hover:opacity-95 disabled:opacity-50 transition cursor-pointer"
                    >
                      {isBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <QrCode className="h-4 w-4" />
                      )}
                      Generate Pairing Code
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-center">
                      <QRCodeDisplay value={shareUrl} />
                    </div>

                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-[#9295AA] mb-1.5">
                        Atau masukkan 6-digit kode ini di perangkat lain
                      </p>
                      <div className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#080912] border border-[#8B5CF6]/35">
                        <span className="text-2xl font-mono font-bold tracking-[0.25em] text-white">
                          {room.code}
                        </span>
                        <button
                          onClick={() => void handleCopyCode()}
                          title="Copy Code"
                          className="p-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[#A78BFA] transition cursor-pointer"
                        >
                          {copied ? (
                            <Check className="h-4 w-4 text-emerald-400" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#9295AA] pt-2 border-t border-white/[0.07]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#A78BFA]" />
                        Berlaku 10 menit
                      </span>
                      <button
                        onClick={() => void onCreateRoom()}
                        disabled={isBusy}
                        className="inline-flex items-center gap-1 text-[#A78BFA] hover:underline cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Kode Baru
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Mode 2: Join (Enter 6-Digit Code) */}
            {mode === "join" && (
              <form onSubmit={(e) => void handleJoinSubmit(e)} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#9295AA] mb-2">
                    Masukkan 6-Digit Kode Pairing
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    value={codeInput}
                    onChange={(e) =>
                      setCodeInput(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    className="w-full text-center text-2xl font-mono font-bold tracking-[0.35em] py-3.5 px-4 rounded-2xl bg-[#080912] border border-white/10 focus:border-[#8B5CF6] focus:outline-none text-white placeholder:text-white/15"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isBusy || codeInput.length !== 6}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-semibold bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-lg shadow-[#8B5CF6]/25 hover:opacity-95 disabled:opacity-40 transition cursor-pointer"
                >
                  {isBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <span>Connect Device</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-300 text-center">
                {error}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}