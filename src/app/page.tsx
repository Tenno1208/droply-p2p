"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  onAuthStateChanged,
  signInAnonymously,
  GoogleAuthProvider,
  signInWithPopup,
  linkWithPopup,
  signOut,
  User,
} from "firebase/auth";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Zap,
  Shield,
  Sliders,
  UserCircle2,
} from "lucide-react";
import { auth } from "@/lib/firebase";
import { detectLocalDevice } from "@/utils/format";
import { usePairing } from "@/hooks/usePairing";
import { useWebRTC } from "@/hooks/useWebRTC";
import { useFileTransfer } from "@/hooks/useFileTransfer";
import { Sidebar, NavTab } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { HeroSection } from "@/components/dashboard/HeroSection";
import { DeviceCard } from "@/components/dashboard/DeviceCard";
import { TransferHistory } from "@/components/dashboard/TransferHistory";
import { DropZone } from "@/components/transfer/DropZone";
import { TransferQueue } from "@/components/transfer/TransferQueue";
import { PairingModal } from "@/components/pairing/PairingModal";

export default function DroplyP2PPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [isPairingOpen, setIsPairingOpen] = useState(false);
  const [customDeviceName, setCustomDeviceName] = useState("");
  const [autoDownload, setAutoDownload] = useState(true);
  const autoJoinedCodeRef = useRef<string | null>(null);

  // Autentikasi otomatis (mendukung Google atau sesi P2P instan tanpa hambatan)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setAuthReady(true);
      } else {
        try {
          const cred = await signInAnonymously(auth);
          setUser(cred.user);
        } catch {
          // Fallback jika anonymous auth belum diaktifkan di Firebase Console
        } finally {
          setAuthReady(true);
        }
      }
    });
    return () => unsub();
  }, []);

  const localDevice = useMemo(() => {
    if (!user) return null;
    const detected = detectLocalDevice(user.uid);
    if (customDeviceName.trim()) {
      return { ...detected, name: customDeviceName.trim() };
    }
    return detected;
  }, [user, customDeviceName]);

  const {
    room,
    role,
    pairingError,
    isPairingBusy,
    startHosting,
    joinWithCode,
    leaveRoom,
  } = usePairing(localDevice);

  // Ref jembatan agar useWebRTC selalu memanggil handler transfer terbaru
  const incomingHandlerRef = useRef<(data: string | ArrayBuffer) => void>(
    () => {}
  );

  const handlePeerDisconnected = useCallback(() => {
    // Tetap pertahankan riwayat; status koneksi otomatis diperbarui
  }, []);

  const {
    connectionState,
    dataChannel,
    remoteDevice,
    webrtcError,
    cleanupWebRTC,
  } = useWebRTC({
    room,
    role,
    onDataMessage: (data) => incomingHandlerRef.current(data),
    onPeerDisconnected: handlePeerDisconnected,
  });

  const {
    transfers,
    history,
    notification,
    enqueueFiles,
    handleIncomingData,
    togglePauseTransfer,
    cancelTransfer,
    clearHistory,
  } = useFileTransfer(dataChannel, remoteDevice?.name || "Paired Device");

  incomingHandlerRef.current = handleIncomingData;

  // Auto-join jika dibuka melalui hasil scan QR Code (?code=123456)
  useEffect(() => {
    if (!localDevice || room) return;
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const urlCode = params.get("code");
    if (urlCode && /^\d{6}$/.test(urlCode) && autoJoinedCodeRef.current !== urlCode) {
      autoJoinedCodeRef.current = urlCode;
      void joinWithCode(urlCode).then(() => {
        window.history.replaceState({}, "", window.location.pathname);
      });
    }
  }, [localDevice, room, joinWithCode]);

  // Tutup modal pairing otomatis begitu koneksi P2P tersambung
  useEffect(() => {
    if (connectionState === "connected") {
      setIsPairingOpen(false);
    }
  }, [connectionState]);

  async function handleDisconnect() {
    cleanupWebRTC();
    await leaveRoom();
  }

  async function handleGoogleSignIn() {
    const provider = new GoogleAuthProvider();
    try {
      if (auth.currentUser?.isAnonymous) {
        await linkWithPopup(auth.currentUser, provider);
        setUser(auth.currentUser);
      } else {
        const res = await signInWithPopup(auth, provider);
        setUser(res.user);
      }
    } catch {
      const res = await signInWithPopup(auth, provider);
      setUser(res.user);
    }
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#080912] flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-[#9295AA]">
          <Zap className="h-5 w-5 text-[#8B5CF6] animate-pulse" />
          <span>Menyiapkan jalur P2P Droply...</span>
        </div>
      </div>
    );
  }

  // Fallback jika Anonymous Auth dimatikan di Console
  if (!user) {
    return (
      <div className="min-h-screen bg-[#080912] flex items-center justify-center p-4">
        <div className="max-w-md w-full glass-panel rounded-3xl p-8 text-center space-y-5">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] flex items-center justify-center">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Droply P2P</h1>
          <p className="text-sm text-[#9295AA]">
            Masuk untuk memulai sesi signaling peer-to-peer antarperangkat Anda.
          </p>
          <button
            onClick={() => void handleGoogleSignIn()}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-sm font-semibold text-white cursor-pointer"
          >
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  const isConnected = connectionState === "connected";

  return (
    <div className="min-h-screen bg-[#080912] text-[#F8FAFC]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        user={user}
        connectionState={connectionState}
        onSignOut={() => void signOut(auth)}
        onUpgradeGoogle={() => void handleGoogleSignIn()}
      />

      <div className="lg:pl-68 flex flex-col min-h-screen">
        <Header
          localDevice={localDevice}
          connectionState={connectionState}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenPairingModal={() => setIsPairingOpen(true)}
        />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 space-y-6">
          {(activeTab === "home" || activeTab === "transfer") && (
            <>
              {activeTab === "home" && (
                <HeroSection
                  onCreateCode={() => {
                    setIsPairingOpen(true);
                    if (!room) void startHosting();
                  }}
                  onEnterCode={() => setIsPairingOpen(true)}
                />
              )}

              <DeviceCard
                localDevice={localDevice}
                remoteDevice={remoteDevice}
                connectionState={connectionState}
                roomCode={room?.code}
                onOpenPairing={() => setIsPairingOpen(true)}
                onDisconnect={() => void handleDisconnect()}
              />

              <section className="glass-panel rounded-3xl p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Send & Receive Files
                    </h3>
                    <p className="text-xs text-[#9295AA]">
                      Transfer biner langsung melalui WebRTC DataChannel (64KB
                      chunks)
                    </p>
                  </div>
                  {isConnected && (
                    <span className="text-xs font-medium text-emerald-400">
                      Siap mengirim & menerima
                    </span>
                  )}
                </div>

                <DropZone
                  disabled={!isConnected}
                  onFilesSelected={enqueueFiles}
                  onRequestPair={() => setIsPairingOpen(true)}
                />

                <TransferQueue
                  transfers={transfers}
                  onTogglePause={togglePauseTransfer}
                  onCancel={cancelTransfer}
                />
              </section>

              {activeTab === "home" && (
                <TransferHistory items={history} onClear={clearHistory} />
              )}
            </>
          )}

          {activeTab === "devices" && (
            <DeviceCard
              localDevice={localDevice}
              remoteDevice={remoteDevice}
              connectionState={connectionState}
              roomCode={room?.code}
              onOpenPairing={() => setIsPairingOpen(true)}
              onDisconnect={() => void handleDisconnect()}
            />
          )}

          {activeTab === "history" && (
            <TransferHistory items={history} onClear={clearHistory} />
          )}

          {activeTab === "settings" && (
            <div className="glass-panel rounded-3xl p-6 space-y-6 max-w-2xl">
              <div className="flex items-center gap-3">
                <Sliders className="h-5 w-5 text-[#A78BFA]" />
                <h2 className="text-lg font-bold text-white">
                  Device & Transfer Settings
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#9295AA] mb-2">
                    Nama Tampilan Perangkat Ini
                  </label>
                  <input
                    type="text"
                    value={customDeviceName}
                    onChange={(e) => setCustomDeviceName(e.target.value)}
                    placeholder={localDevice?.name || "My Laptop / Phone"}
                    className="w-full px-4 py-3 rounded-2xl bg-[#080912] border border-white/10 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#080912]/70 border border-white/[0.06]">
                  <div>
                    <p className="text-sm font-medium text-white">
                      Auto-download file masuk
                    </p>
                    <p className="text-xs text-[#9295AA]">
                      Simpan file otomatis setelah semua chunk selesai diterima
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoDownload}
                    onChange={(e) => setAutoDownload(e.target.checked)}
                    className="h-4 w-4 accent-[#8B5CF6]"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="glass-panel rounded-3xl p-6 space-y-5 max-w-2xl">
              <div className="flex items-center gap-3">
                <UserCircle2 className="h-5 w-5 text-[#A78BFA]" />
                <h2 className="text-lg font-bold text-white">
                  Session & Security Profile
                </h2>
              </div>

              <div className="p-4 rounded-2xl bg-[#080912]/70 border border-white/[0.06] space-y-2 text-xs">
                <p className="text-[#9295AA]">
                  UID Sesi:{" "}
                  <span className="font-mono text-white">{user.uid}</span>
                </p>
                <p className="text-[#9295AA]">
                  Status Akun:{" "}
                  <span className="text-white font-medium">
                    {user.isAnonymous
                      ? "Anonymous P2P Session"
                      : user.email}
                  </span>
                </p>
                <p className="text-[#9295AA] flex items-center gap-1.5 pt-1">
                  <Shield className="h-3.5 w-3.5 text-emerald-400" />
                  Zero-Knowledge Storage: Tidak ada file yang diunggah ke cloud.
                </p>
              </div>

              {user.isAnonymous && (
                <button
                  onClick={() => void handleGoogleSignIn()}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-xs font-semibold text-white cursor-pointer"
                >
                  Link Google Account
                </button>
              )}
            </div>
          )}
        </main>
      </div>

      <PairingModal
        isOpen={isPairingOpen}
        onClose={() => setIsPairingOpen(false)}
        room={room}
        isBusy={isPairingBusy}
        error={pairingError || webrtcError}
        onCreateRoom={startHosting}
        onJoinRoom={joinWithCode}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl glass-panel border border-[#8B5CF6]/40 shadow-xl text-xs font-medium text-white"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}