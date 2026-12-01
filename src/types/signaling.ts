import { Timestamp } from "firebase/firestore";
import { DeviceInfo } from "./device";

export type RoomRole = "host" | "guest";

export type RoomStatus =
  | "waiting"
  | "paired"
  | "connected"
  | "closed"
  | "expired";

export interface SerializedSDP {
  type: "offer" | "answer";
  sdp: string;
}

export interface SerializedICECandidate {
  candidate: string;
  sdpMid: string | null;
  sdpMLineIndex: number | null;
  usernameFragment?: string | null;
}

export interface PairingRoom {
  id: string;
  code: string;
  status: RoomStatus;
  hostUid: string;
  guestUid: string | null;
  hostDevice: DeviceInfo;
  guestDevice: DeviceInfo | null;
  offer: SerializedSDP | null;
  answer: SerializedSDP | null;
  createdAt: Timestamp;
  expiresAt: Timestamp;
  updatedAt: Timestamp;
}