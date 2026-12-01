export type DeviceType = "mobile" | "tablet" | "desktop";

export type ConnectionState =
  | "idle"
  | "creating_room"
  | "waiting_peer"
  | "joining_room"
  | "signaling"
  | "connecting"
  | "connected"
  | "disconnected"
  | "failed";

export interface DeviceInfo {
  uid: string;
  name: string;
  customName?: string | null;
  avatar?: string;
  type: DeviceType;
  browser: string;
  os: string;
  online: boolean;
  lastActive: number;
}