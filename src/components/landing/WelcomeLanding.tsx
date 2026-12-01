"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  Zap,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  QrCode,
  Smartphone,
  Laptop,
  Lock,
  FolderArchive,
  Share2,
  Wifi,
  Layers,
  CheckCircle2,
} from "lucide-react";

interface WelcomeLandingProps {
  onEnterWorkspace: () => void;
  onQuickCreateCode: () => void;
}

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.11,
      delayChildren: 0.15,
    },
  },
};

const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  },
};

const FEATURES = [
  {
    icon: Layers,
    accent: "from-[#8B5CF6] to-[#6366F1]",
    iconColor: "text-[#C4B5FD]",
    title: "Zero-Cloud & 100% Original Quality",
    description:
      "File mengalir langsung antarperangkat tanpa singgah di server cloud. Video 4K, foto RAW, dan arsip besar terkirim utuh tanpa kompresi.",
  },
  {
    icon: Lock,
    accent: "from-[#38BDF8] to-[#3B82F6]",
    iconColor: "text-[#7DD3FC]",
    title: "Enkripsi End-to-End DTLS",
    description:
      "Setiap sesi WebRTC DataChannel dilindungi enkripsi DTLS bawaan standar industri. Hanya perangkat pengirim dan penerima yang dapat membaca data.",
  },
  {
    icon: FolderArchive,
    accent: "from-[#EC4899] to-[#8B5CF6]",
    iconColor: "text-[#F472B6]",
    title: "Instant Clipboard & Auto-ZIP Folder",
    description:
      "Kirim teks, link, atau kode OTP dalam satu klik, serta bungkus satu folder penuh menjadi file .zip secara otomatis langsung di browser.",
  },
  {
    icon: Share2,
    accent: "from-[#10B981] to-[#06B6D4]",
    iconColor: "text-[#6EE7B7]",
    title: "Lintas Platform & PWA Share Target",
    description:
      "Hubungkan Android, iPhone, Windows, dan macOS cukup lewat browser atau langsung dari menu Share bawaan ponsel Anda.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Buat Kode atau Scan QR",
    desc: "Hasilkan kode pairing 6-digit atau pindai QR Code instan dari kamera perangkat kedua.",
  },
  {
    step: "02",
    title: "Jalur P2P Langsung Terkunci",
    desc: "WebRTC membangun terowongan terenkripsi berkecepatan LAN tanpa perantara penyimpanan cloud.",
  },
  {
    step: "03",
    title: "Drop & Meluncur Seketika",
    desc: "Seret file, folder, atau tempel teks—data langsung diterima dan tersimpan otomatis.",
  },
];

export function WelcomeLanding({
  onEnterWorkspace,
  onQuickCreateCode,
}: WelcomeLandingProps) {
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowIntro(false);
    }, 1350);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        scale: 1.02,
        filter: "blur(6px)",
        transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
      }}
      className="relative min-h-screen bg-[#080912] text-[#F8FAFC] overflow-x-hidden selection:bg-[#8B5CF6]/30 selection:text-white"
    >
      {/* =====================================================================
          CINEMATIC ENTRANCE CURTAIN (ANIMASI MASUK WEB)
      ====================================================================== */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            key="droply-cinematic-intro"
            initial={{ opacity: 1 }}
            exit={{
              y: "-100%",
              transition: { duration: 0.75, ease: [0.76, 0, 0.24, 1] },
            }}
            className="fixed inset-0 z-50 bg-[#06070E] flex flex-col items-center justify-center px-6"
          >
            {/* Ambient Radial Glow */}
            <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-[#8B5CF6]/20 blur-[110px]" />

            {/* Animated Brand Emblem */}
            <motion.div
              initial={{ scale: 0.75, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex flex-col items-center gap-5"
            >
              <div className="relative h-20 w-20 rounded-3xl bg-gradient-to-br from-[#8B5CF6] via-[#6366F1] to-[#38BDF8] p-[1px] shadow-[0_0_50px_rgba(139,92,246,0.45)]">
                <div className="h-full w-full rounded-3xl bg-[#0A0C18] flex items-center justify-center relative overflow-hidden">
                  <motion.div
                    animate={{ x: ["-120%", "140%"] }}
                    transition={{ duration: 1.1, ease: "easeInOut" }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-12"
                  />
                  <Zap className="h-9 w-9 text-[#A78BFA]" />
                </div>
              </div>

              <div className="text-center space-y-1.5">
                <motion.h2
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.45 }}
                  className="text-2xl font-bold tracking-tight text-white"
                >
                  Droply<span className="text-[#8B5CF6]">.p2p</span>
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.28, duration: 0.45 }}
                  className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#9295AA]"
                >
                  Zero-Cloud Direct Transfer Engine
                </motion.p>
              </div>

              {/* Sleek Loading Bar */}
              <div className="w-52 h-1 rounded-full bg-white/[0.08] overflow-hidden mt-2">
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full bg-gradient-to-r from-[#8B5CF6] via-[#818CF8] to-[#38BDF8]"
                />
              </div>
            </motion.div>

            <button
              type="button"
              onClick={() => setShowIntro(false)}
              className="absolute bottom-8 text-xs text-[#64748B] hover:text-white transition cursor-pointer"
            >
              Lewati Intro
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          AMBIENT BACKGROUND EFFECTS
      ====================================================================== */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.22, 0.35, 0.22],
          }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-36 left-1/4 h-[460px] w-[460px] rounded-full bg-[#8B5CF6]/25 blur-[130px]"
        />
        <motion.div
          animate={{
            scale: [1.1, 0.95, 1.1],
            opacity: [0.16, 0.28, 0.16],
          }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/3 -right-24 h-[420px] w-[420px] rounded-full bg-[#38BDF8]/20 blur-[130px]"
        />
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.18) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      {/* =====================================================================
          FLOATING GLASS TOPBAR
      ====================================================================== */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#080912]/75 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] flex items-center justify-center shadow-lg shadow-[#8B5CF6]/25">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-base tracking-tight text-white">
              Droply
            </span>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/[0.05] border border-white/10 text-[#9295AA]">
              P2P WebRTC
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-[#9295AA]">
            <a href="#tentang" className="hover:text-white transition">
              Tentang Droply
            </a>
            <a href="#cara-kerja" className="hover:text-white transition">
              Cara Kerja
            </a>
            <a href="#keamanan" className="hover:text-white transition">
              Arsitektur & Privasi
            </a>
          </nav>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onEnterWorkspace}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-white transition cursor-pointer"
          >
            <span>Buka Workspace</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#A78BFA]" />
          </motion.button>
        </div>
      </header>

      {/* =====================================================================
          MAIN LANDING CONTENT
      ====================================================================== */}
      <motion.main
        variants={staggerContainer}
        initial="hidden"
        animate={showIntro ? "hidden" : "visible"}
        className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 pt-12 pb-24 space-y-24"
      >
        {/* HERO SECTION */}
        <section className="text-center max-w-4xl mx-auto space-y-7 pt-4">
          <motion.div
            variants={fadeUpItem}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-xs font-medium text-[#C4B5FD]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#A78BFA]" />
            <span>AirDrop-Style Cross-Platform File & Clipboard Transfer</span>
          </motion.div>

          <motion.h1
            variants={fadeUpItem}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12]"
          >
            Kirim File Raksasa & Teks{" "}
            <span className="bg-gradient-to-r from-[#C4B5FD] via-[#818CF8] to-[#38BDF8] bg-clip-text text-transparent">
              Langsung Antar Perangkat
            </span>{" "}
            Tanpa Cloud.
          </motion.h1>

          <motion.p
            variants={fadeUpItem}
            className="text-base sm:text-lg text-[#9295AA] max-w-2xl mx-auto leading-relaxed"
          >
            Droply adalah platform transfer peer-to-peer berbasis browser yang
            menghubungkan ponsel dan laptop Anda secara langsung melalui jalur
            terenkripsi WebRTC—100% kualitas asli tanpa batas ukuran.
          </motion.p>

          {/* Primary Action Buttons */}
          <motion.div
            variants={fadeUpItem}
            className="flex flex-wrap items-center justify-center gap-4 pt-2"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={onEnterWorkspace}
              className="group relative inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-sm font-semibold text-white shadow-[0_12px_35px_rgba(139,92,246,0.35)] cursor-pointer overflow-hidden"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/25 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <span>Mulai Transfer Sekarang</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={onQuickCreateCode}
              className="inline-flex items-center gap-2.5 px-6 py-4 rounded-2xl glass-panel hover:bg-white/[0.07] border border-white/10 text-sm font-semibold text-white transition cursor-pointer"
            >
              <QrCode className="h-4 w-4 text-[#38BDF8]" />
              <span>Buat Kode QR Instan</span>
            </motion.button>
          </motion.div>

          {/* Interactive P2P Tunnel Showcase Card */}
          <motion.div
            variants={fadeUpItem}
            className="pt-8"
          >
            <div className="relative mx-auto max-w-3xl rounded-3xl glass-panel border border-white/[0.08] p-6 sm:p-8 overflow-hidden shadow-2xl">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                {/* Sender Device */}
                <div className="flex items-center gap-3.5">
                  <div className="h-14 w-14 rounded-2xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 flex items-center justify-center">
                    <Smartphone className="h-6 w-6 text-[#C4B5FD]" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-semibold text-white">
                      Perangkat Pengirim
                    </p>
                    <p className="text-[11px] text-[#9295AA]">
                      Android / iOS / Browser
                    </p>
                  </div>
                </div>

                {/* Animated Encrypted Data Stream */}
                <div className="flex-1 w-full sm:w-auto flex flex-col items-center gap-2">
                  <div className="w-full relative h-8 flex items-center">
                    <div className="w-full h-[2px] bg-gradient-to-r from-[#8B5CF6]/40 via-[#38BDF8] to-[#8B5CF6]/40 rounded-full" />
                    <motion.div
                      animate={{ left: ["4%", "92%", "4%"] }}
                      transition={{
                        duration: 3.2,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="absolute h-3.5 w-3.5 -ml-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_16px_#38BDF8]"
                    />
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-[#9295AA]">
                    <Wifi className="h-3 w-3 text-emerald-400" />
                    <span>64KB Binary Stream • Zero Server Storage</span>
                  </div>
                </div>

                {/* Receiver Device */}
                <div className="flex items-center gap-3.5">
                  <div className="text-right hidden sm:block">
                    <p className="text-xs font-semibold text-white">
                      Perangkat Tujuan
                    </p>
                    <p className="text-[11px] text-[#9295AA]">
                      Windows / Mac / Linux
                    </p>
                  </div>
                  <div className="h-14 w-14 rounded-2xl bg-[#38BDF8]/15 border border-[#38BDF8]/35 flex items-center justify-center">
                    <Laptop className="h-6 w-6 text-[#7DD3FC]" />
                  </div>
                  <div className="text-left sm:hidden">
                    <p className="text-xs font-semibold text-white">
                      Perangkat Tujuan
                    </p>
                    <p className="text-[11px] text-[#9295AA]">
                      Windows / Mac / Linux
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* ABOUT DROPLY — BENTO FEATURE GRID */}
        <section id="tentang" className="space-y-10 scroll-mt-24">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A78BFA]">
              Tentang Droply
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Dirancang untuk Kecepatan, Privasi, dan Kemudahan Lintas Ekosistem
            </h2>
            <p className="text-sm text-[#9295AA]">
              Tidak perlu lagi mengirim foto lewat chat yang menurunkan
              resolusi atau mengunggah file sementara ke penyimpanan cloud.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25 }}
                  className="group relative rounded-3xl glass-panel border border-white/[0.08] hover:border-white/[0.16] p-7 space-y-4 overflow-hidden"
                >
                  <div
                    className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${feat.accent} p-[1px]`}
                  >
                    <div className="h-full w-full rounded-2xl bg-[#0B0D18] flex items-center justify-center">
                      <Icon className={`h-5 w-5 ${feat.iconColor}`} />
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-white">{feat.title}</h3>
                  <p className="text-sm text-[#9295AA] leading-relaxed">
                    {feat.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="cara-kerja" className="space-y-10 scroll-mt-24">
          <div className="text-center max-w-xl mx-auto space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#38BDF8]">
              Cara Kerja
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Tiga Langkah Selesai dalam Hitungan Detik
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-3xl glass-panel border border-white/[0.08] p-6 space-y-3"
              >
                <span className="inline-block font-mono text-xs font-bold px-3 py-1 rounded-full bg-[#8B5CF6]/15 text-[#C4B5FD] border border-[#8B5CF6]/30">
                  STEP {item.step}
                </span>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="text-xs text-[#9295AA] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SECURITY & FINAL CTA */}
        <section
          id="keamanan"
          className="relative rounded-3xl glass-panel border border-[#8B5CF6]/30 p-8 sm:p-12 text-center space-y-6 overflow-hidden scroll-mt-24"
        >
          <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-56 w-96 rounded-full bg-[#8B5CF6]/25 blur-3xl" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-xs font-medium text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              <span>100% Client-Side Streaming • Tanpa Simpan File di Server</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              Siap Mengirim File Pertama Anda?
            </h2>
            <p className="text-sm text-[#9295AA]">
              Masuk ke workspace Droply sekarang—gratis, tanpa registrasi
              rumit, dan langsung siap dipakai di semua perangkat Anda.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={onEnterWorkspace}
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-sm font-semibold text-white shadow-lg shadow-[#8B5CF6]/30 cursor-pointer"
              >
                <span>Masuk ke Droply Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-[#9295AA]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Tanpa Batas Ukuran File
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Mendukung Folder Auto-ZIP
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Sinkronisasi Clipboard Instan
              </span>
            </div>
          </div>
        </section>
      </motion.main>
    </motion.div>
  );
}