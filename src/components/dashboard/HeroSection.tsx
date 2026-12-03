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
} from "lucide-react";

interface HeroSectionProps {
  onCreateCode: () => void;
  onEnterCode: () => void;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE },
  },
};

export function HeroSection({ onCreateCode, onEnterCode }: HeroSectionProps) {
  return (
    <motion.section
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="relative overflow-hidden rounded-[28px] sm:rounded-[32px] glass-panel p-5 sm:p-8 lg:p-10"
    >
      {/* Ambient Champagne & Amethyst Glows */}
      <motion.div
        animate={{
          scale: [1, 1.14, 1],
          opacity: [0.22, 0.36, 0.22],
        }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-24 -left-20 h-64 w-64 sm:h-80 sm:w-80 rounded-full bg-[#8B5CF6]/25 blur-3xl"
      />
      <motion.div
        animate={{
          scale: [1.08, 0.96, 1.08],
          opacity: [0.16, 0.28, 0.16],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 sm:h-80 sm:w-80 rounded-full bg-[#E8D5B0]/15 blur-3xl"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left Column: Editorial Headline & Actions */}
        <div className="lg:col-span-7 space-y-5">
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8D5B0]/[0.08] border border-[#E8D5B0]/25 text-[11px] font-medium text-[#F7ECD6]"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#E8D5B0] opacity-70 animate-ping" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#E8D5B0]" />
            </span>
            <span>Zero-Cloud WebRTC • 100% Original Quality</span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="font-editorial text-[34px] sm:text-[44px] lg:text-[52px] tracking-[-0.015em] leading-[1.06] pearl-gradient-text"
          >
            Kirim file & teks{" "}
            <span className="italic champagne-gradient-text">
              langsung antarperangkat
            </span>{" "}
            tanpa batas.
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-[13px] sm:text-[15px] text-[#A7A3B9] max-w-xl leading-relaxed"
          >
            Hubungkan ponsel dan laptop lewat kode 6-digit atau QR Code. Foto
            RAW, video 4K, folder ZIP, hingga clipboard meluncur peer-to-peer
            dengan kualitas utuh.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.015, y: -1 }}
              whileTap={{ scale: 0.985 }}
              onClick={onCreateCode}
              className="btn-champagne group relative inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full text-[13px] font-semibold cursor-pointer overflow-hidden transition"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/45 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <QrCode className="h-4 w-4 shrink-0" />
              <span>Create Pairing Code & QR</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.015, y: -1 }}
              whileTap={{ scale: 0.985 }}
              onClick={onEnterCode}
              className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.12] text-[13px] font-semibold text-[#F4F1FA] transition cursor-pointer"
            >
              <Keyboard className="h-4 w-4 text-[#E8D5B0] shrink-0" />
              <span>Enter 6-Digit Code</span>
            </motion.button>
          </motion.div>

          {/* Trust Badges */}
          <motion.div
            variants={itemVariants}
            className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-[11px] sm:text-xs text-[#A7A3B9]"
          >
            <div className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-[#E8D5B0]" />
              <span>LAN Speed tanpa batas ukuran</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>DTLS End-to-End Encrypted</span>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Luxury P2P Tunnel Visualizer */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-5 flex items-center justify-center"
        >
          <div className="relative w-full max-w-sm rounded-3xl glass-subcard px-5 py-7 sm:p-7 flex flex-col items-center justify-center overflow-hidden">
            {/* Subtle Ambient Core */}
            <div
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                background:
                  "radial-gradient(circle at 50% 45%, rgba(139,92,246,0.16), rgba(232,213,176,0.06) 45%, transparent 72%)",
              }}
            />

            {/* Concentric Radar Rings */}
            {[1, 2, 3].map((ring) => (
              <motion.div
                key={ring}
                animate={{
                  scale: [0.75, 1.35],
                  opacity: [0.4, 0],
                }}
                transition={{
                  duration: 3.4,
                  repeat: Infinity,
                  delay: ring * 1.0,
                  ease: "easeOut",
                }}
                className="absolute h-36 w-36 sm:h-44 sm:w-44 rounded-full border border-[#E8D5B0]/30 pointer-events-none"
              />
            ))}

            {/* Device Nodes & Responsive Animated Packet Stream */}
            <div className="relative z-10 w-full flex items-center justify-between gap-2 sm:px-2">
              {/* Mobile Node */}
              <motion.div
                animate={{ y: [-3, 3, -3] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="flex flex-col items-center gap-2 shrink-0"
              >
                <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-gradient-to-br from-[#E8D5B0]/20 to-[#8B5CF6]/10 border border-[#E8D5B0]/35 flex items-center justify-center shadow-[0_10px_30px_-10px_rgba(232,213,176,0.3)]">
                  <Smartphone className="h-6 w-6 sm:h-7 sm:w-7 text-[#F7ECD6]" />
                </div>
                <span className="text-[11px] font-medium text-[#E2DFEC]">
                  Phone
                </span>
              </motion.div>

              {/* Animated P2P Beam */}
              <div className="flex-1 mx-2 sm:mx-3 relative flex items-center justify-center h-9">
                <div className="w-full h-[1.5px] bg-gradient-to-r from-[#E8D5B0]/40 via-[#B9A4F8]/70 to-[#7DD3FC]/40 rounded-full" />

                {/* Traveling Data Photon */}
                <motion.div
                  animate={{ left: ["6%", "88%", "6%"] }}
                  transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-[#F7ECD6] shadow-[0_0_14px_#E8D5B0]"
                />

                <div className="relative z-10 h-9 w-9 rounded-full bg-[#0D0C15] border border-white/15 flex items-center justify-center shadow-lg">
                  <ArrowLeftRight className="h-3.5 w-3.5 text-[#E8D5B0]" />
                </div>
              </div>

              {/* Laptop Node */}
              <motion.div
                animate={{ y: [3, -3, 3] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="flex flex-col items-center gap-2 shrink-0"
              >
                <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-gradient-to-br from-[#7DD3FC]/20 to-[#6366F1]/10 border border-[#7DD3FC]/35 flex items-center justify-center shadow-[0_10px_30px_-10px_rgba(125,211,252,0.25)]">
                  <Laptop className="h-6 w-6 sm:h-7 sm:w-7 text-[#BAE6FD]" />
                </div>
                <span className="text-[11px] font-medium text-[#E2DFEC]">
                  Laptop
                </span>
              </motion.div>
            </div>

            {/* Bottom Live Telemetry Pill */}
            <div className="relative z-10 mt-6 sm:mt-7 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center gap-2 text-[10px] sm:text-[11px] text-[#A7A3B9]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span className="truncate">
                WebRTC DataChannel • 64KB Lossless Chunks
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}