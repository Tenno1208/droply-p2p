"use client";

import { motion } from "framer-motion";
import {
  Home,
  ArrowLeftRight,
  Laptop,
  History,
  Settings,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { User } from "firebase/auth";
import { ConnectionState } from "@/types/device";
import { DropMark } from "@/components/brand/DropMark";

export type NavTab =
  | "home"
  | "transfer"
  | "devices"
  | "history"
  | "settings"
  | "profile";

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  user: User;
  connectionState: ConnectionState;
  onSignOut: () => void;
  onUpgradeGoogle: () => void;
  onShowLanding: () => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof Home }> = [
  { id: "home", label: "Overview", icon: Home },
  { id: "transfer", label: "Send & Receive", icon: ArrowLeftRight },
  { id: "devices", label: "Devices", icon: Laptop },
  { id: "history", label: "Transfer History", icon: History },
  { id: "settings", label: "Preferences", icon: Settings },
  { id: "profile", label: "Session & Account", icon: UserIcon },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  user,
  connectionState,
  onSignOut,
  onUpgradeGoogle,
  onShowLanding,
}: SidebarProps) {
  const isConnected = connectionState === "connected";

  return (
    <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 border-r border-white/[0.07] bg-[#090910]/85 backdrop-blur-2xl px-5 py-6 z-30">
      {/* Brand */}
      <div className="flex items-center justify-between px-2 mb-8">
        <button
          type="button"
          onClick={() => onSelectTab("home")}
          className="flex items-center gap-3 text-left cursor-pointer group"
        >
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-white/[0.09] to-white/[0.02] border border-white/[0.1] flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] group-hover:border-[#E8D5B0]/40 transition">
            <DropMark className="h-6 w-6" />
          </div>
          <div>
            <span className="font-editorial text-[26px] leading-none tracking-tight text-[#F4F1FA] block">
              Droply
            </span>
            <p className="text-[10px] font-semibold text-[#E8D5B0]/85 tracking-[0.18em] uppercase mt-0.5">
              Direct P2P
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onShowLanding}
          title="Halaman Awal & Info Web"
          className="p-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] text-[#A7A3B9] hover:text-[#F7ECD6] transition cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Navigation */}
      <div className="text-[10px] font-semibold tracking-[0.18em] text-[#A7A3B9]/60 uppercase px-3 mb-2.5">
        Workspace
      </div>
      <nav className="space-y-1 flex-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-[13px] font-medium transition-colors cursor-pointer ${
                active
                  ? "text-white"
                  : "text-[#A7A3B9] hover:text-[#F4F1FA] hover:bg-white/[0.03]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#E8D5B0]/[0.12] via-[#8B5CF6]/[0.12] to-transparent border border-[#E8D5B0]/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                />
              )}
              <span className="relative z-10 flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 transition-colors ${
                    active ? "text-[#E8D5B0]" : "text-[#A7A3B9]"
                  }`}
                />
                {item.label}
              </span>
              {item.id === "devices" && isConnected && (
                <span className="relative z-10 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* P2P Security Badge */}
      <div className="glass-panel rounded-2xl p-4 mb-4 space-y-1.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#F7ECD6]">
          <ShieldCheck className="h-4 w-4 text-[#E8D5B0]" />
          <span>End-to-End Encrypted</span>
        </div>
        <p className="text-[11px] leading-relaxed text-[#A7A3B9]">
          WebRTC DTLS aktif. File mengalir langsung antarperangkat tanpa
          melewati server cloud.
        </p>
      </div>

      {/* User Footer */}
      <div className="border-t border-white/[0.07] pt-4">
        {user.isAnonymous ? (
          <div className="glass-subcard rounded-2xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#F4F1FA]">Sesi Tamu</p>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
                P2P Siap
              </span>
            </div>
            <button
              type="button"
              onClick={onUpgradeGoogle}
              className="w-full py-2 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-[#F4F1FA] transition cursor-pointer"
            >
              Hubungkan Akun Google
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 px-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-[#E8D5B0] to-[#B9A4F8] flex items-center justify-center text-xs font-bold text-[#17121F] shrink-0 shadow-md">
                {user.displayName?.[0]?.toUpperCase() || "D"}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {user.displayName || "Droply User"}
                </p>
                <p className="text-[11px] text-[#A7A3B9] truncate">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              title="Sign Out"
              className="p-2 rounded-xl text-[#A7A3B9] hover:text-rose-400 hover:bg-white/[0.05] transition cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}