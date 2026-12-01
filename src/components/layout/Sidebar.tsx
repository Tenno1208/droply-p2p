"use client";

import {
  Home,
  ArrowLeftRight,
  Laptop,
  History,
  Settings,
  User as UserIcon,
  Zap,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { User } from "firebase/auth";
import { ConnectionState } from "@/types/device";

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
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof Home }> = [
  { id: "home", label: "Home", icon: Home },
  { id: "transfer", label: "Send & Receive", icon: ArrowLeftRight },
  { id: "devices", label: "Devices", icon: Laptop },
  { id: "history", label: "Transfer History", icon: History },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "profile", label: "Profile", icon: UserIcon },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  user,
  connectionState,
  onSignOut,
  onUpgradeGoogle,
}: SidebarProps) {
  const isConnected = connectionState === "connected";

  return (
    <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 border-r border-white/[0.07] bg-[#0B0D19]/90 backdrop-blur-xl px-4 py-6 z-30">
      {/* Brand */}
      <div className="flex items-center gap-3 px-3 mb-8">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] flex items-center justify-center shadow-lg shadow-[#8B5CF6]/25">
          <Zap className="h-5 w-5 text-white fill-white/20" />
        </div>
        <div>
          <span className="text-lg font-bold tracking-tight text-[#F8FAFC]">
            Droply<span className="text-[#8B5CF6]">.</span>
          </span>
          <p className="text-[11px] font-medium text-[#9295AA] tracking-wider uppercase">
            P2P Direct
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="text-[11px] font-semibold tracking-wider text-[#9295AA]/70 uppercase px-3 mb-2">
        Workspace
      </div>
      <nav className="space-y-1 flex-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                active
                  ? "bg-gradient-to-r from-[#8B5CF6]/20 to-[#6366F1]/10 text-white border border-[#8B5CF6]/30 shadow-sm"
                  : "text-[#9295AA] hover:text-[#F8FAFC] hover:bg-white/[0.04]"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 ${
                    active ? "text-[#A78BFA]" : "text-[#9295AA]"
                  }`}
                />
                {item.label}
              </span>
              {item.id === "devices" && isConnected && (
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* P2P Security Badge */}
      <div className="glass-panel rounded-2xl p-3.5 mb-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#A78BFA] mb-1">
          <ShieldCheck className="h-4 w-4" />
          <span>End-to-End Encrypted</span>
        </div>
        <p className="text-[11px] leading-relaxed text-[#9295AA]">
          WebRTC DTLS channel aktif. File dikirim langsung antarperangkat tanpa
          melewati server cloud.
        </p>
      </div>

      {/* User Footer */}
      <div className="border-t border-white/[0.07] pt-4">
        {user.isAnonymous ? (
          <div className="glass-panel rounded-xl p-3 space-y-2">
            <p className="text-xs text-[#9295AA]">
              Mode Sesi Tamu (P2P Siap)
            </p>
            <button
              onClick={onUpgradeGoogle}
              className="w-full py-2 px-3 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] text-xs font-medium text-white transition cursor-pointer"
            >
              Hubungkan Akun Google
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 px-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-[#8B5CF6] to-[#6366F1] flex items-center justify-center text-xs font-bold text-white shrink-0">
                {user.displayName?.[0]?.toUpperCase() || "D"}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {user.displayName || "Droply User"}
                </p>
                <p className="text-[11px] text-[#9295AA] truncate">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              onClick={onSignOut}
              title="Sign Out"
              className="p-2 rounded-lg text-[#9295AA] hover:text-rose-400 hover:bg-white/[0.05] transition cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}