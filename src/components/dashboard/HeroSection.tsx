"use client";

import { motion, type Variants } from "framer-motion";
import {
  QrCode,
  Keyboard,
  Zap,
  ShieldCheck,
  Smartphone,
  Laptop,
  ArrowLeftRight,
  Sparkles,
} from "lucide-react";

interface HeroSectionProps {
  onCreateCode: () => void;
  onEnterCode: () => void;
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

export function HeroSection({ onCreateCode, onEnterCode }: HeroSectionProps) {
  return (
    <motion.section
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="relative overflow-hidden rounded-3xl glass-panel border border-white/[0.08] p-6 sm:p-10"
    >
      {/* Ambient Animated Aurora Orbs */}
      <motion.div
        animate={{
          scale: [1, 1.18, 1],
          opacity: [0.25, 0.42, 0.25],
          x: [0, 24, 0],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#8B5CF6]/30 blur-3xl"
      />
      <motion.div
        animate={{
          scale: [1.1, 0.95, 1.1],
          opacity: [0.2, 0.35, 0.2],
          x: [0, -20, 0],
        }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-[#38BDF8]/20 blur-3xl"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Kolom Kiri: Copywriting & Primary Actions */}
        <div className="lg:col-span-7 space-y-6">
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-xs font-medium text-[#C4B5FD]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#A78BFA]" />
            <span>Zero-Cloud WebRTC • 100% Original Quality</span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-white leading-[1.15]"
          >
            Kirim File & Teks{" "}
            <span className="bg-gradient-to-r from-[#A78BFA] via-[#818CF8] to-[#38BDF8] bg-clip-text text-transparent">
              Langsung Antar Perangkat
            </span>{" "}
            Secepat Kilat.
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-sm sm:text-base text-[#9295AA] max-w-xl leading-relaxed"
          >
            Hubungkan HP dan laptop lewat satu kode 6-digit atau QR Code. Foto
            4K, video mentah, folder ZIP, hingga link clipboard meluncur
            peer-to-peer tanpa unggah ke server cloud.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex flex-wrap items-center gap-3.5 pt-1"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.025, y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={onCreateCode}
              className="group relative inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-sm font-semibold text-white shadow-lg shadow-[#8B5CF6]/25 cursor-pointer overflow-hidden"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <QrCode className="h-4 w-4" />
              <span>Create Pairing Code & QR</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={onEnterCode}
              className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-sm font-semibold text-[#F8FAFC] transition cursor-pointer"
            >
              <Keyboard className="h-4 w-4 text-[#A78BFA]" />
              <span>Enter 6-Digit Code</span>
            </motion.button>
          </motion.div>

          {/* Trust Badges */}
          <motion.div
            variants={itemVariants}
            className="flex flex-wrap items-center gap-5 pt-2 text-xs text-[#9295AA]"
          >
            <div className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              <span>LAN Speed tanpa batas ukuran</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>DTLS End-to-End Encrypted</span>
            </div>
          </motion.div>
        </div>

        {/* Kolom Kanan: Interactive P2P Radar & Data Stream Visualizer */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-5 flex items-center justify-center"
        >
          <div className="relative w-full max-w-sm aspect-square rounded-3xl bg-[#080912]/70 border border-white/[0.07] p-6 flex flex-col items-center justify-center overflow-hidden">
            {/* Concentric Radar Rings */}
            {[1, 2, 3].map((ring) => (
              <motion.div
                key={ring}
                animate={{
                  scale: [0.85, 1.25],
                  opacity: [0.45, 0],
                }}
                transition={{
                  duration: 3.2,
                  repeat: Infinity,
                  delay: ring * 0.95,
                  ease: "easeOut",
                }}
                className="absolute h-44 w-44 rounded-full border border-[#8B5CF6]/40 pointer-events-none"
              />
            ))}

            {/* Device Nodes & Animated Packet Stream */}
            <div className="relative z-10 w-full flex items-center justify-between px-3">
              {/* Mobile Node */}
              <motion.div
                animate={{ y: [-4, 4, -4] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="flex flex-col items-center gap-2"
              >
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#8B5CF6]/25 to-[#6366F1]/10 border border-[#8B5CF6]/40 flex items-center justify-center shadow-lg shadow-[#8B5CF6]/15">
                  <Smartphone className="h-7 w-7 text-[#C4B5FD]" />
                </div>
                <span className="text-[11px] font-medium text-[#CBD5E1]">
                  Phone
                </span>
              </motion.div>

              {/* Animated P2P Beam */}
              <div className="flex-1 mx-3 relative flex items-center justify-center">
                <div className="w-full h-[2px] bg-gradient-to-r from-[#8B5CF6]/30 via-[#38BDF8]/60 to-[#8B5CF6]/30 rounded-full" />

                {/* Traveling Data Packet */}
                <motion.div
                  animate={{ x: [-42, 42, -42] }}
                  transition={{
                    duration: 2.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute h-3 w-3 rounded-full bg-[#38BDF8] shadow-[0_0_12px_#38BDF8]"
                />

                <div className="relative z-10 h-9 w-9 rounded-full bg-[#0F111E] border border-white/15 flex items-center justify-center">
                  <ArrowLeftRight className="h-4 w-4 text-[#A78BFA]" />
                </div>
              </div>

              {/* Laptop Node */}
              <motion.div
                animate={{ y: [4, -4, 4] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="flex flex-col items-center gap-2"
              >
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#38BDF8]/20 to-[#6366F1]/10 border border-[#38BDF8]/40 flex items-center justify-center shadow-lg shadow-[#38BDF8]/10">
                  <Laptop className="h-7 w-7 text-[#7DD3FC]" />
                </div>
                <span className="text-[11px] font-medium text-[#CBD5E1]">
                  Laptop
                </span>
              </motion.div>
            </div>

            {/* Bottom Live Telemetry Pill */}
            <div className="mt-8 px-4 py-2 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center gap-2 text-[11px] text-[#9295AA]">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>WebRTC DataChannel • 64KB Lossless Chunks</span>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}