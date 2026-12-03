"use client";

import {
  QrCode,
  Smartphone,
  Laptop,
  Tablet,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import { ConnectionState, DeviceInfo } from "@/types/device";
import { ConnectionStatus } from "@/components/pairing/ConnectionStatus";
import { DropMark } from "@/components/brand/DropMark";
import { NavTab } from "./Sidebar";

interface HeaderProps {
  localDevice: DeviceInfo | null;
  connectionState: ConnectionState;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenPairingModal: () => void;
  onShowLanding: () => void;
}

export function Header({
  localDevice,
  connectionState,
  activeTab,
  onSelectTab,
  onOpenPairingModal,
  onShowLanding,
}: HeaderProps) {
  const DeviceIcon =
    localDevice?.type === "mobile"
      ? Smartphone
      : localDevice?.type === "tablet"
        ? Tablet
        : Laptop;

  return (
    <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#07070C]/80 backdrop-blur-2xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Mobile & Tablet Brand */}
        <button
          type="button"
          onClick={() => onSelectTab("home")}
          className="flex items-center gap-2 lg:hidden shrink-0 cursor-pointer"
        >
          <DropMark className="h-6 w-6" />
          <span className="font-editorial text-[24px] leading-none text-[#F4F1FA] tracking-tight">
            Droply
          </span>
        </button>

        {/* Local Device Pill (Desktop / Tablet) */}
        <button
          type="button"
          onClick={() => onSelectTab("settings")}
          title="Ubah nama & avatar perangkat"
          className="hidden sm:flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] text-xs text-[#A7A3B9] transition cursor-pointer max-w-xs"
        >
          <DeviceIcon className="h-3.5 w-3.5 text-[#E8D5B0] shrink-0" />
          <span className="hidden md:inline shrink-0">Perangkat ini:</span>
          <strong className="text-[#F4F1FA] font-medium truncate">
            {localDevice?.name || "Mendeteksi..."}
          </strong>
        </button>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 ml-auto">
          <button
            type="button"
            onClick={onShowLanding}
            title="Halaman Awal & Info Web"
            className="hidden sm:inline-flex lg:hidden items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] text-xs font-medium text-[#A7A3B9] hover:text-white transition cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#E8D5B0]" />
            <span>Info</span>
          </button>

          <ConnectionStatus state={connectionState} compactOnMobile />

          <button
            type="button"
            onClick={onOpenPairingModal}
            className="btn-champagne inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer shrink-0"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span className="sm:hidden">Pair</span>
            <span className="hidden sm:inline">Pair Device</span>
          </button>

          {/* Mobile Profile & Landing Quick Button */}
          <button
            type="button"
            onClick={() => onSelectTab("profile")}
            aria-label="Profil & Sesi"
            className={`lg:hidden h-8 w-8 rounded-full flex items-center justify-center border transition cursor-pointer shrink-0 ${
              activeTab === "profile"
                ? "bg-[#E8D5B0]/20 border-[#E8D5B0]/50 text-[#F7ECD6]"
                : "bg-white/[0.04] border-white/[0.09] text-[#A7A3B9] hover:text-white"
            }`}
          >
            <UserIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}