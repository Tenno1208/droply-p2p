const PROFILE_STORAGE_KEY = "droply_device_profile_v1";

export const AVATAR_PRESETS = ["⚡", "🚀", "💻", "📱", "🦊", "🐼", "👾", "🎧"];

export interface StoredDeviceProfile {
  customName: string;
  avatar: string;
}

export function getStoredDeviceProfile(): StoredDeviceProfile {
  if (typeof window === "undefined") {
    return { customName: "", avatar: "⚡" };
  }
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return { customName: "", avatar: "⚡" };
    const parsed = JSON.parse(raw) as Partial<StoredDeviceProfile>;
    return {
      customName: parsed.customName ?? "",
      avatar: parsed.avatar ?? "⚡",
    };
  } catch {
    return { customName: "", avatar: "⚡" };
  }
}

export function saveStoredDeviceProfile(profile: StoredDeviceProfile): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
}