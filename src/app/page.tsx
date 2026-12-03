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
  FolderArchive,
  Share2,
  Sparkles,
} from "lucide-react";
import { auth } from "@/lib/firebase";
import { detectLocalDevice } from "@/utils/format";
import {
  AVATAR_PRESETS,
  getStoredDeviceProfile,
  saveStoredDeviceProfile,
} from "@/utils/device-profile";
import { usePairing } from "@/hooks/usePairing";
import { useWebRTC } from "@/hooks/useWebRTC";
import { useFileTransfer } from "@/hooks/useFileTransfer";
import { useNearbyDevices } from "@/hooks/useNearbyDevices";
import { Sidebar, NavTab } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { HeroSection } from "@/components/dashboard/HeroSection";
import { NearbyRadar } from "@/components/dashboard/NearbyRadar";
import { DeviceCard } from "@/components/dashboard/DeviceCard";
import { TransferHistory } from "@/components/dashboard/TransferHistory";
import { DropZone } from "@/components/transfer/DropZone";
import { TransferQueue } from "@/components/transfer/TransferQueue";
import { QuickTextSync } from "@/components/transfer/QuickTextSync";
import { PairingModal } from "@/components/pairing/PairingModal";
import { WelcomeLanding } from "@/components/landing/WelcomeLanding";

export default function DroplyP2PPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [showLanding, setShowLanding] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [isPairingOpen, setIsPairingOpen] = useState(false);

  // Custom Device Nickname & Avatar (persisten di localStorage)
  const [customDeviceName, setCustomDeviceName] = useState("");
  const [deviceAvatar, setDeviceAvatar] = useState("⚡");
  const [autoDownload, setAutoDownload] = useState(true);

  // Buffer hasil Web Share Target dari menu Share HP
  const [pendingSharedFiles, setPendingSharedFiles] = useState<File[]>([]);
  const [pendingSharedText, setPendingSharedText] = useState<string>("");

  const autoJoinedCodeRef = useRef<string | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);

  // Lewati landing screen otomatis jika dibuka lewat QR (?code=) atau Share Target (?shared=1)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("code") || params.get("shared") === "1") {
      setShowLanding(false);
    }
  }, []);

  // Muat profil perangkat kustom dari localStorage
  useEffect(() => {
    const saved = getStoredDeviceProfile();
    setCustomDeviceName(saved.customName);
    setDeviceAvatar(saved.avatar);
  }, []);

  function handleUpdateProfile(nextName: string, nextAvatar: string) {
    setCustomDeviceName(nextName);
    setDeviceAvatar(nextAvatar);
    saveStoredDeviceProfile({ customName: nextName, avatar: nextAvatar });
  }

  // Autentikasi otomatis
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
          // Fallback jika anonymous auth belum aktif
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
    const trimmedCustom = customDeviceName.trim();
    const displayName = trimmedCustom
      ? `${deviceAvatar} ${trimmedCustom}`
      : `${deviceAvatar} ${detected.name}`;
    return {
      ...detected,
      name: displayName,
      customName: trimmedCustom || null,
      avatar: deviceAvatar,
    };
  }, [user, customDeviceName, deviceAvatar]);

  const {
    room,
    role,
    pairingError,
    isPairingBusy,
    startHosting,
    joinWithCode,
    leaveRoom,
  } = usePairing(localDevice);

  const incomingHandlerRef = useRef<(data: string | ArrayBuffer) => void>(
    () => {}
  );

  const handlePeerDisconnected = useCallback(() => {}, []);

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

  // Radar Perangkat Terdekat otomatis untuk Wi-Fi / Hotspot yang sama
  const {
    nearbyPeers,
    incomingInvite,
    requestingPeerUid,
    isScanning,
    connectToNearbyPeer,
    acceptIncomingInvite,
    declineIncomingInvite,
  } = useNearbyDevices({
    localDevice,
    connectionState,
    activeRoomCode: room?.code,
    onStartHosting: startHosting,
    onJoinWithCode: joinWithCode,
  });

  const {
    transfers,
    history,
    messages,
    notification,
    enqueueFiles,
    sendText,
    handleIncomingData,
    togglePauseTransfer,
    cancelTransfer,
    clearHistory,
    clearMessages,
    showToast,
  } = useFileTransfer(
    dataChannel,
    remoteDevice?.name || "Paired Device",
    autoDownload
  );

  incomingHandlerRef.current = handleIncomingData;

  // Baca data dari Web Share Target (/?shared=1)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("shared") !== "1") return;

    (async () => {
      try {
        const cache = await caches.open("droply-share-target-v1");
        const manifestRes = await cache.match("/__shared_manifest.json");
        if (!manifestRes) return;

        const manifest = (await manifestRes.json()) as {
          text?: string;
          fileNames?: Array<{ key: string; name: string; type: string }>;
        };

        const restoredFiles: File[] = [];
        for (const entry of manifest.fileNames || []) {
          const fileRes = await cache.match(entry.key);
          if (fileRes) {
            const blob = await fileRes.blob();
            restoredFiles.push(
              new File([blob], entry.name, { type: entry.type })
            );
          }
        }

        if (restoredFiles.length > 0) setPendingSharedFiles(restoredFiles);
        if (manifest.text) setPendingSharedText(manifest.text);

        await caches.delete("droply-share-target-v1");
        window.history.replaceState({}, "", "/");
        showToast("Konten dari menu Share siap dikirim!");
      } catch {
        // Abaikan jika cache kosong
      }
    })();
  }, [showToast]);

  // Kirim otomatis konten Share Target begitu P2P tersambung
  useEffect(() => {
    if (connectionState !== "connected") return;
    if (pendingSharedFiles.length > 0) {
      void enqueueFiles(pendingSharedFiles, {
        asZip: pendingSharedFiles.length > 3,
      });
      setPendingSharedFiles([]);
    }
    if (pendingSharedText) {
      sendText(pendingSharedText);
      setPendingSharedText("");
    }
  }, [
    connectionState,
    pendingSharedFiles,
    pendingSharedText,
    enqueueFiles,
    sendText,
  ]);

  // Auto-join jika dibuka melalui hasil scan QR Code (?code=123456)
  useEffect(() => {
    if (!localDevice || room) return;
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const urlCode = params.get("code");
    if (
      urlCode &&
      /^\d{6}$/.test(urlCode) &&
      autoJoinedCodeRef.current !== urlCode
    ) {
      autoJoinedCodeRef.current = urlCode;
      void joinWithCode(urlCode).then(() => {
        window.history.replaceState({}, "", window.location.pathname);
      });
    }
  }, [localDevice, room, joinWithCode]);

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

  // Tampilkan Halaman Awal (Cinematic Intro + About Droply) sebelum masuk workspace
  if (showLanding) {
    return (
      <AnimatePresence mode="wait">
        <WelcomeLanding
          key="welcome-landing"
          onEnterWorkspace={() => setShowLanding(false)}
          onQuickCreateCode={() => {
            setShowLanding(false);
            setIsPairingOpen(true);
            if (!room) void startHosting();
          }}
        />
      </AnimatePresence>
    );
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
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen bg-[#080912] text-[#F8FAFC]"
    >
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
          {/* Bar Navigasi Cepat untuk Kembali ke Halaman Awal / Info Web */}
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => setShowLanding(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[11px] font-medium text-[#9295AA] hover:text-white transition cursor-pointer"
            >
              <Sparkles className="h-3 w-3 text-[#A78BFA]" />
              <span>Halaman Awal & Info Web</span>
            </button>
          </div>

          {/* Banner jika ada file/teks masuk dari menu Share HP */}
          {(pendingSharedFiles.length > 0 || pendingSharedText) && !isConnected && (
            <div className="glass-panel rounded-2xl p-4 border border-[#8B5CF6]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Share2 className="h-5 w-5 text-[#A78BFA] shrink-0" />
                <div className="text-xs">
                  <p className="font-semibold text-white">
                    {pendingSharedFiles.length > 0
                      ? `${pendingSharedFiles.length} file dari menu Share siap dikirim`
                      : "Teks/link dari menu Share siap dikirim"}
                  </p>
                  <p className="text-[#9295AA]">
                    Hubungkan perangkat tujuan untuk langsung mengirim otomatis.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsPairingOpen(true)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-xs font-semibold text-white cursor-pointer"
              >
                Pair Sekarang
              </button>
            </div>
          )}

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

              {/* Radar Perangkat Terdekat Otomatis (Wi-Fi / Hotspot Sama) */}
              <NearbyRadar
                peers={nearbyPeers}
                incomingInvite={incomingInvite}
                requestingPeerUid={requestingPeerUid}
                isScanning={isScanning}
                isConnected={isConnected}
                onConnectPeer={(peer) => void connectToNearbyPeer(peer)}
                onAcceptInvite={() => void acceptIncomingInvite()}
                onDeclineInvite={() => void declineIncomingInvite()}
              />

              <DeviceCard
                localDevice={localDevice}
                remoteDevice={remoteDevice}
                connectionState={connectionState}
                roomCode={room?.code}
                onOpenPairing={() => setIsPairingOpen(true)}
                onDisconnect={() => void handleDisconnect()}
              />

              <section className="glass-panel rounded-3xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Send & Receive Files
                    </h3>
                    <p className="text-xs text-[#9295AA]">
                      Transfer biner langsung 100% lossless via WebRTC
                      DataChannel
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {/* Input tersembunyi untuk pilih folder utuh & auto-ZIP */}
                    <input
                      ref={folderInputRef}
                      type="file"
                      multiple
                      webkitdirectory="true"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          void enqueueFiles(e.target.files, { asZip: true });
                          e.target.value = "";
                        }
                      }}
                    />

                    <button
                      type="button"
                      onClick={() => {
                        if (!isConnected) {
                          setIsPairingOpen(true);
                          return;
                        }
                        folderInputRef.current?.click();
                      }}
                      className="px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-medium text-white flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <FolderArchive className="h-3.5 w-3.5 text-[#A78BFA]" />
                      <span>Kirim Folder (Auto-ZIP)</span>
                    </button>

                    {isConnected && (
                      <span className="text-xs font-medium text-emerald-400">
                        Siap kirim & terima
                      </span>
                    )}
                  </div>
                </div>

                <DropZone
                  disabled={!isConnected}
                  onFilesSelected={(files) => void enqueueFiles(files)}
                  onRequestPair={() => setIsPairingOpen(true)}
                />

                <TransferQueue
                  transfers={transfers}
                  onTogglePause={togglePauseTransfer}
                  onCancel={cancelTransfer}
                />
              </section>

              {/* Panel Instant Text & Clipboard Sync */}
              <QuickTextSync
                disabled={!isConnected}
                messages={messages}
                onSendText={sendText}
                onClearMessages={clearMessages}
                onRequestPair={() => setIsPairingOpen(true)}
              />

              {activeTab === "home" && (
                <TransferHistory items={history} onClear={clearHistory} />
              )}
            </>
          )}

          {activeTab === "devices" && (
            <div className="space-y-6">
              <NearbyRadar
                peers={nearbyPeers}
                incomingInvite={incomingInvite}
                requestingPeerUid={requestingPeerUid}
                isScanning={isScanning}
                isConnected={isConnected}
                onConnectPeer={(peer) => void connectToNearbyPeer(peer)}
                onAcceptInvite={() => void acceptIncomingInvite()}
                onDeclineInvite={() => void declineIncomingInvite()}
              />
              <DeviceCard
                localDevice={localDevice}
                remoteDevice={remoteDevice}
                connectionState={connectionState}
                roomCode={room?.code}
                onOpenPairing={() => setIsPairingOpen(true)}
                onDisconnect={() => void handleDisconnect()}
              />
            </div>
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

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-medium text-[#9295AA] mb-2">
                    Pilih Avatar Perangkat
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {AVATAR_PRESETS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() =>
                          handleUpdateProfile(customDeviceName, emoji)
                        }
                        className={`h-10 w-10 rounded-xl text-lg flex items-center justify-center border transition cursor-pointer ${
                          deviceAvatar === emoji
                            ? "bg-[#8B5CF6]/20 border-[#8B5CF6]"
                            : "bg-[#080912] border-white/10 hover:border-white/25"
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#9295AA] mb-2">
                    Custom Nickname Perangkat Ini (Tersimpan Otomatis)
                  </label>
                  <input
                    type="text"
                    value={customDeviceName}
                    onChange={(e) =>
                      handleUpdateProfile(e.target.value, deviceAvatar)
                    }
                    placeholder="Contoh: Laptop Utama / Samsung A55"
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
    </motion.div>
  );
}