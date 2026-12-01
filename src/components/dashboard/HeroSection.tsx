"use client";

import { motion } from "framer-motion";
import { QrCode, Keyboard, Sparkles } from "lucide-react";

interface HeroSectionProps {
  onCreateCode: () => void;
  onEnterCode: () => void;
}

export function HeroSection({ onCreateCode, onEnterCode }: HeroSectionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="relative overflow-hidden rounded-3xl glass-panel p-7 sm:p-10 border border-white/[0.08]"
    >
      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#8B5CF6]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#6366F1]/15 blur-3xl" />

      <div className="relative z-10 max-w-2xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-xs font-medium text-[#A78BFA]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Direct WebRTC Peer-to-Peer Engine</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
          Your files. Your devices.{" "}
          <span className="bg-gradient-to-r from-[#A78BFA] to-[#6366F1] bg-clip-text text-transparent">
            One connection.
          </span>
        </h1>

        <p className="text-sm sm:text-base text-[#9295AA] leading-relaxed">
          Transfer anything between your devices, instantly and securely.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={onCreateCode}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-lg shadow-[#8B5CF6]/25 hover:opacity-95 transition cursor-pointer"
          >
            <QrCode className="h-4 w-4" />
            Create Pairing Code & QR
          </button>

          <button
            onClick={onEnterCode}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 text-white transition cursor-pointer"
          >
            <Keyboard className="h-4 w-4 text-[#A78BFA]" />
            Enter Pairing Code
          </button>
        </div>
      </div>
    </motion.section>
  );
}