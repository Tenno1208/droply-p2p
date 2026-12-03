"use client";

import { motion } from "framer-motion";
import {
  Home,
  ArrowLeftRight,
  Laptop,
  History,
  Settings,
} from "lucide-react";
import { ConnectionState } from "@/types/device";
import { NavTab } from "./Sidebar";

interface MobileNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  connectionState: ConnectionState;
}

const DOCK_ITEMS: Array<{ id: NavTab; label: string; icon: typeof Home }> = [
  { id: "home", label: "Home", icon: Home },
  { id: "transfer", label: "Transfer", icon: ArrowLeftRight },
  { id: "devices", label: "Devices", icon: Laptop },
  { id: "history", label: "History", icon: History },
  { id: "settings", label: "Settings", icon: Settings },
];

export function MobileNav({
  activeTab,
  onSelectTab,
  connectionState,
}: MobileNavProps) {
  const isConnected = connectionState === "connected";

  return (
    <nav
      aria-label="Navigasi Mobile"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 pointer-events-none"
    >
      <div className="pointer-events-auto mx-auto max-w-md rounded-[22px] bg-[#0D0C16]/90 backdrop-blur-2xl border border-white/[0.1] shadow-[0_14px_40px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.08)] p-1.5 grid grid-cols-5 gap-1">
        {DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className="relative flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-2xl transition-colors cursor-pointer"
            >
              {active && (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#E8D5B0]/[0.16] to-[#8B5CF6]/[0.12] border border-[#E8D5B0]/30"
                />
              )}

              <div className="relative z-10">
                <Icon
                  className={`h-[18px] w-[18px] transition-colors ${
                    active ? "text-[#F7ECD6]" : "text-[#A7A3B9]"
                  }`}
                />
                {item.id === "devices" && isConnected && (
                  <span className="absolute -top-0.5 -right-1 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#0D0C16] shadow-[0_0_8px_#34d399]" />
                )}
              </div>

              <span
                className={`relative z-10 text-[10px] font-medium leading-none tracking-tight ${
                  active ? "text-[#F7ECD6]" : "text-[#A7A3B9]"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
