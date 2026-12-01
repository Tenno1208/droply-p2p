"use client";

import { Zap, QrCode, Smartphone, Laptop, Tablet } from "lucide-react";
import { ConnectionState, DeviceInfo } from "@/types/device";
import { ConnectionStatus } from "@/components/pairing/ConnectionStatus";
import { NavTab } from "./Sidebar";

interface HeaderProps {
  localDevice: DeviceInfo | null;
  connectionState: ConnectionState;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenPairingModal: () => void;
}

const MOBILE_TABS: Array<{ id: NavTab; label: string }> = [
  { id: "home", label: "Home" },
  { id: "transfer", label: "Transfer" },
  { id: "devices", label: "Devices" },
  { id: "history", label: "History" },
];

export function Header({
  localDevice,
  connectionState,
  activeTab,
  onSelectTab,
  onOpenPairingModal,
}: HeaderProps) {
  const DeviceIcon =
    localDevice?.type === "mobile"
      ? Smartphone
      : localDevice?.type === "tablet"
        ? Tablet
        : Laptop;

  return (
    <header className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#080912]/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        {/* Mobile Brand */}
        <div className="flex items-center gap-2.5 lg:hidden">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] flex items-center justify-center">
            <Zap className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-base tracking-tight">
            Droply<span className="text-[#8B5CF6]">.</span>
          </span>
        </div>

        {/* Local Device Pill */}
        <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#111322] border border-white/[0.07] text-xs text-[#9295AA]">
          <DeviceIcon className="h-3.5 w-3.5 text-[#A78BFA]" />
          <span>Perangkat ini:</span>
          <strong className="text-[#F8FAFC] font-medium">
            {localDevice?.name || "Mendeteksi..."}
          </strong>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3 ml-auto">
          <ConnectionStatus state={connectionState} />
          <button
            onClick={onOpenPairingModal}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] hover:opacity-95 text-white shadow-lg shadow-[#8B5CF6]/20 transition cursor-pointer"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>Pair Device</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className="flex lg:hidden items-center gap-1 px-4 pb-2.5 overflow-x-auto">
        {MOBILE_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onSelectTab(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition cursor-pointer ${
              activeTab === tab.id
                ? "bg-[#8B5CF6]/20 text-[#A78BFA] border border-[#8B5CF6]/30"
                : "text-[#9295AA] hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </header>
  );
}