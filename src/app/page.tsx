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
import { MobileNav } from "@/components/layout/MobileNav";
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
      <div className="min-h-screen bg-[#07070C] flex items-center justify-center px-4">
        <div className="flex items-center gap-3 text-sm text-[#A7A3B9]">
          <Zap className="h-5 w-5 text-[#E8D5B0] animate-pulse" />
          <span>Menyiapkan jalur P2P Droply...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#07070C] flex items-center justify-center p-4">
        <div className="max-w-md w-full glass-panel rounded-3xl p-8 text-center space-y-5">
          <div className="mx-auto h-12 w-12 rounded-2xl btn-champagne flex items-center justify-center">
            <Zap className="h-6 w-6" />
          </div>
          <h1 className="font-editorial text-3xl text-[#F4F1FA]">Droply P2P</h1>
          <p className="text-sm text-[#A7A3B9]">
            Masuk untuk memulai sesi signaling peer-to-peer antarperangkat Anda.
          </p>
          <button
            type="button"
            onClick={() => void handleGoogleSignIn()}
            className="btn-champagne w-full py-3.5 rounded-full text-sm font-semibold cursor-pointer"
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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative min-h-screen bg-[#07070C] text-[#F4F1FA] overflow-x-hidden"
    >
      {/* Ambient Luxury Background */}
      <div className="pointer-events-none fixed inset-0" aria-hidden="true">
        <div
          className="absolute -top-[28%] left-1/2 h-[70vh] w-[110vw] -translate-x-1/2"
          style={{
            background:
              "radial-gradient(50% 50% at 50% 50%, rgba(232,213,176,0.08) 0%, transparent 72%)",
          }}
        />
        <div
          className="absolute top-[12%] right-[-12%] h-[520px] w-[520px] rounded-full blur-[150px]"
          style={{ background: "rgba(139,92,246,0.12)" }}
        />
        <div
          className="absolute bottom-[-12%] left-[-10%] h-[460px] w-[460px] rounded-full blur-[150px]"
          style={{ background: "rgba(125,211,252,0.06)" }}
        />
        <div
          className="absolute inset-0 opacity-[0.045] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
      </div>

      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        user={user}
        connectionState={connectionState}
        onSignOut={() => void signOut(auth)}
        onUpgradeGoogle={() => void handleGoogleSignIn()}
        onShowLanding={() => setShowLanding(true)}
      />

      <div className="relative z-10 lg:pl-72 flex flex-col min-h-screen">
        <Header
          localDevice={localDevice}
          connectionState={connectionState}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenPairingModal={() => setIsPairingOpen(true)}
          onShowLanding={() => setShowLanding(true)}
        />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 pt-5 sm:pt-8 pb-28 lg:pb-12 space-y-5 sm:space-y-6">
          {/* Mobile Compact Device & Landing Strip */}
          <div className="flex sm:hidden items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className="flex items-center gap-2 min-w-0 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] text-[11px] text-[#A7A3B9]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#E8D5B0] shrink-0" />
              <span className="truncate font-medium text-[#F4F1FA]">
                {localDevice?.name || "Mendeteksi..."}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowLanding(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] text-[11px] font-medium text-[#A7A3B9] shrink-0 cursor-pointer"
            >
              <Sparkles className="h-3 w-3 text-[#E8D5B0]" />
              <span>Info Web</span>
            </button>
          </div>

          {/* Banner jika ada file/teks masuk dari menu Share HP */}
          {(pendingSharedFiles.length > 0 || pendingSharedText) &&
            !isConnected && (
              <div className="glass-panel rounded-2xl p-4 border border-[#E8D5B0]/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Share2 className="h-5 w-5 text-[#E8D5B0] shrink-0" />
                  <div className="text-xs">
                    <p className="font-semibold text-white">
                      {pendingSharedFiles.length > 0
                        ? `${pendingSharedFiles.length} file dari menu Share siap dikirim`
                        : "Teks/link dari menu Share siap dikirim"}
                    </p>
                    <p className="text-[#A7A3B9]">
                      Hubungkan perangkat tujuan untuk langsung mengirim
                      otomatis.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPairingOpen(true)}
                  className="btn-champagne w-full sm:w-auto px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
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

              <section className="glass-panel rounded-[26px] sm:rounded-3xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-[15px] sm:text-base font-bold text-[#F4F1FA]">
                      Send & Receive Files
                    </h3>
                    <p className="text-xs text-[#A7A3B9]">
                      Transfer biner langsung 100% lossless via WebRTC
                      DataChannel
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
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
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] text-xs font-medium text-[#F4F1FA] flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <FolderArchive className="h-3.5 w-3.5 text-[#E8D5B0]" />
                      <span>Kirim Folder (Auto-ZIP)</span>
                    </button>

                    {isConnected && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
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
            <div className="space-y-5 sm:space-y-6">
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
            <section className="glass-panel rounded-[26px] sm:rounded-3xl p-5 sm:p-7 space-y-6 max-w-2xl">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-[#E8D5B0]/12 border border-[#E8D5B0]/30 flex items-center justify-center">
                    <Sliders className="h-5 w-5 text-[#E8D5B0]" />
                  </div>
                  <div>
                    <h2 className="font-editorial text-2xl text-[#F4F1FA] leading-none">
                      Device & Preferences
                    </h2>
                    <p className="text-xs text-[#A7A3B9] mt-1">
                      Atur identitas perangkat dan perilaku transfer otomatis
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                {/* Live Identity Preview */}
                <div className="glass-subcard rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E8D5B0]">
                      Tampilan di Radar Terdekat
                    </p>
                    <p className="text-sm font-semibold text-white truncate mt-0.5">
                      {localDevice?.name || `${deviceAvatar} Droply Device`}
                    </p>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[#A7A3B9] shrink-0">
                    {localDevice?.os || "Device"}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#A7A3B9] mb-2.5">
                    Pilih Avatar Perangkat
                  </label>
                  <div className="grid grid-cols-6 sm:flex sm:flex-wrap gap-2">
                    {AVATAR_PRESETS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() =>
                          handleUpdateProfile(customDeviceName, emoji)
                        }
                        className={`h-11 sm:w-11 rounded-xl text-lg flex items-center justify-center border transition cursor-pointer ${
                          deviceAvatar === emoji
                            ? "bg-[#E8D5B0]/20 border-[#E8D5B0]/60 shadow-[0_0_20px_-6px_rgba(232,213,176,0.4)]"
                            : "bg-[#080912]/70 border-white/10 hover:border-white/25"
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#A7A3B9] mb-2">
                    Custom Nickname Perangkat Ini (Tersimpan Otomatis)
                  </label>
                  <input
                    type="text"
                    value={customDeviceName}
                    onChange={(e) =>
                      handleUpdateProfile(e.target.value, deviceAvatar)
                    }
                    placeholder="Contoh: Laptop Utama / Samsung A55"
                    className="w-full px-4 py-3 rounded-2xl bg-[#080912]/80 border border-white/10 text-sm text-white placeholder:text-[#A7A3B9]/50 focus:border-[#E8D5B0]/60 focus:outline-none transition"
                  />
                </div>

                <div className="flex items-center justify-between gap-4 p-4 rounded-2xl glass-subcard">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F4F1FA]">
                      Auto-download file masuk
                    </p>
                    <p className="text-xs text-[#A7A3B9] mt-0.5">
                      Simpan file otomatis setelah semua chunk selesai diterima
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoDownload}
                    onClick={() => setAutoDownload((prev) => !prev)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                      autoDownload
                        ? "bg-[#E8D5B0] border-[#E8D5B0]"
                        : "bg-white/[0.08] border-white/[0.15]"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                        autoDownload
                          ? "translate-x-6 bg-[#17121F]"
                          : "translate-x-1 bg-[#A7A3B9]"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </section>
          )}

          {activeTab === "profile" && (
            <section className="glass-panel rounded-[26px] sm:rounded-3xl p-5 sm:p-7 space-y-5 max-w-2xl">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-[#E8D5B0]/12 border border-[#E8D5B0]/30 flex items-center justify-center">
                  <UserCircle2 className="h-5 w-5 text-[#E8D5B0]" />
                </div>
                <div>
                  <h2 className="font-editorial text-2xl text-[#F4F1FA] leading-none">
                    Session & Security Profile
                  </h2>
                  <p className="text-xs text-[#A7A3B9] mt-1">
                    Detail sesi aktif dan status keamanan WebRTC
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl glass-subcard space-y-2.5 text-xs">
                <p className="text-[#A7A3B9] break-all">
                  UID Sesi:{" "}
                  <span className="font-mono text-[#F4F1FA]">{user.uid}</span>
                </p>
                <p className="text-[#A7A3B9]">
                  Status Akun:{" "}
                  <span className="text-[#F4F1FA] font-medium">
                    {user.isAnonymous
                      ? "Anonymous P2P Session"
                      : user.email}
                  </span>
                </p>
                <p className="text-[#A7A3B9] flex items-center gap-1.5 pt-1">
                  <Shield className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>
                    Zero-Knowledge Storage: Tidak ada file yang diunggah ke
                    cloud.
                  </span>
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                {user.isAnonymous ? (
                  <button
                    type="button"
                    onClick={() => void handleGoogleSignIn()}
                    className="btn-champagne px-5 py-3 rounded-full text-xs font-semibold cursor-pointer"
                  >
                    Link Google Account
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void signOut(auth)}
                    className="px-5 py-3 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-semibold text-rose-300 transition cursor-pointer"
                  >
                    Sign Out
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowLanding(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] text-xs font-medium text-[#F4F1FA] transition cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#E8D5B0]" />
                  <span>Buka Halaman Awal</span>
                </button>
              </div>
            </section>
          )}
        </main>
      </div>

      <MobileNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        connectionState={connectionState}
      />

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
            className="fixed bottom-24 lg:bottom-6 right-4 left-4 sm:left-auto sm:right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl glass-panel border border-[#E8D5B0]/40 shadow-2xl text-xs font-medium text-white"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span className="truncate">{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}