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
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 20 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="w-full sm:max-w-md glass-panel rounded-t-[28px] sm:rounded-3xl p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl border border-white/[0.12] relative"
          >
            {/* Mobile Sheet Handle */}
            <div className="sm:hidden mx-auto mb-4 h-1 w-10 rounded-full bg-white/15" />

            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-editorial text-2xl text-[#F4F1FA] leading-none">
                  Pair Your Devices
                </h3>
                <p className="text-xs text-[#A7A3B9] mt-1">
                  Hubungkan HP dan laptop secara langsung via P2P
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-[#A7A3B9] hover:text-white hover:bg-white/[0.06] transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#07070C]/80 border border-white/[0.07] mb-6">
              <button
                type="button"
                onClick={() => setMode("host")}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  mode === "host"
                    ? "btn-champagne"
                    : "text-[#A7A3B9] hover:text-white"
                }`}
              >
                <QrCode className="h-3.5 w-3.5" />
                <span>Create Code / QR</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("join")}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  mode === "join"
                    ? "btn-champagne"
                    : "text-[#A7A3B9] hover:text-white"
                }`}
              >
                <Keyboard className="h-3.5 w-3.5" />
                <span>Enter Code</span>
              </button>
            </div>

            {/* Mode 1: Host (Show Code & QR) */}
            {mode === "host" && (
              <div className="text-center space-y-5">
                {!room ? (
                  <div className="py-6 space-y-4">
                    <p className="text-sm text-[#A7A3B9]">
                      Buat kode 6 digit & QR Code untuk dipindai oleh perangkat
                      tujuan.
                    </p>
                    <button
                      type="button"
                      onClick={() => void onCreateRoom()}
                      disabled={isBusy}
                      className="btn-champagne inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold disabled:opacity-50 transition cursor-pointer"
                    >
                      {isBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <QrCode className="h-4 w-4" />
                      )}
                      <span>Generate Pairing Code</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-center">
                      <QRCodeDisplay value={shareUrl} />
                    </div>

                    <div>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#A7A3B9] mb-2">
                        Atau masukkan 6-digit kode ini di perangkat lain
                      </p>
                      <div className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl glass-subcard border-[#E8D5B0]/35">
                        <span className="text-2xl font-mono font-bold tracking-[0.25em] text-[#F7ECD6]">
                          {room.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopyCode()}
                          title="Copy Code"
                          className="p-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[#E8D5B0] transition cursor-pointer"
                        >
                          {copied ? (
                            <Check className="h-4 w-4 text-emerald-400" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#A7A3B9] pt-3 border-t border-white/[0.07]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#E8D5B0]" />
                        Berlaku 10 menit
                      </span>
                      <button
                        type="button"
                        onClick={() => void onCreateRoom()}
                        disabled={isBusy}
                        className="inline-flex items-center gap-1 text-[#E8D5B0] hover:underline cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Kode Baru</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Mode 2: Join (Enter 6-Digit Code) */}
            {mode === "join" && (
              <form
                onSubmit={(e) => void handleJoinSubmit(e)}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-medium text-[#A7A3B9] mb-2">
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
                    className="w-full text-center text-2xl font-mono font-bold tracking-[0.35em] py-3.5 px-4 rounded-2xl bg-[#07070C]/80 border border-white/10 focus:border-[#E8D5B0]/60 focus:outline-none text-[#F7ECD6] placeholder:text-white/15"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isBusy || codeInput.length !== 6}
                  className="btn-champagne w-full flex items-center justify-center gap-2 py-3.5 rounded-full text-sm font-semibold disabled:opacity-40 transition cursor-pointer"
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