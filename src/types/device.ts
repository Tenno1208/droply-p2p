export type DevicePlatform = "mobile" | "desktop" | "tablet" | "unknown";

export interface DeviceInfo {
  uid: string;
  name: string;
  customName?: string;
  avatar?: string;
  platform: DevicePlatform;
  browser: string;
  os: string;
}