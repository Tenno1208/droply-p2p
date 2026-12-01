import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  addDoc,
  serverTimestamp,
  Timestamp,
  Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { DeviceInfo } from "@/types/device";
import {
  PairingRoom,
  RoomRole,
  RoomStatus,
  SerializedICECandidate,
  SerializedSDP,
} from "@/types/signaling";
import { generatePairingCode } from "@/utils/format";

const ROOMS_COLLECTION = "pairing_rooms";
const ROOM_TTL_MS = 10 * 60 * 1000; // 10 menit masa berlaku kode

export async function createPairingRoom(
  hostDevice: DeviceInfo
): Promise<PairingRoom> {
  const code = generatePairingCode();
  const roomRef = doc(db, ROOMS_COLLECTION, code);
  const now = Date.now();
  const expiresAt = Timestamp.fromMillis(now + ROOM_TTL_MS);

  const roomPayload = {
    code,
    status: "waiting" as RoomStatus,
    hostUid: hostDevice.uid,
    guestUid: null,
    hostDevice,
    guestDevice: null,
    offer: null,
    answer: null,
    createdAt: serverTimestamp(),
    expiresAt,
    updatedAt: serverTimestamp(),
  };

  await setDoc(roomRef, roomPayload);

  return {
    id: code,
    ...roomPayload,
    createdAt: Timestamp.fromMillis(now),
    updatedAt: Timestamp.fromMillis(now),
  };
}

export async function joinPairingRoomByCode(
  rawCode: string,
  guestDevice: DeviceInfo
): Promise<PairingRoom> {
  const code = rawCode.trim();
  if (!/^\d{6}$/.test(code)) {
    throw new Error("Kode pairing harus berupa 6 digit angka.");
  }

  const roomRef = doc(db, ROOMS_COLLECTION, code);
  const roomSnap = await getDoc(roomRef);

  if (!roomSnap.exists()) {
    throw new Error("Kode pairing tidak ditemukan.");
  }

  const data = roomSnap.data() as Omit<PairingRoom, "id">;

  if (data.status !== "waiting" || data.guestUid !== null) {
    throw new Error("Kode pairing sudah digunakan oleh perangkat lain.");
  }

  if (data.expiresAt && data.expiresAt.toMillis() < Date.now()) {
    throw new Error("Kode pairing sudah kedaluwarsa. Buat kode baru.");
  }

  if (data.hostUid === guestDevice.uid) {
    throw new Error("Tidak dapat pairing dengan sesi browser yang sama.");
  }

  await updateDoc(roomRef, {
    guestUid: guestDevice.uid,
    guestDevice,
    status: "paired",
    updatedAt: serverTimestamp(),
  });

  return {
    id: code,
    ...data,
    guestUid: guestDevice.uid,
    guestDevice,
    status: "paired",
  };
}

export async function publishOffer(
  roomId: string,
  offer: RTCSessionDescriptionInit
): Promise<void> {
  if (!offer.sdp || offer.type !== "offer") return;
  const serialized: SerializedSDP = { type: "offer", sdp: offer.sdp };
  await updateDoc(doc(db, ROOMS_COLLECTION, roomId), {
    offer: serialized,
    updatedAt: serverTimestamp(),
  });
}

export async function publishAnswer(
  roomId: string,
  answer: RTCSessionDescriptionInit
): Promise<void> {
  if (!answer.sdp || answer.type !== "answer") return;
  const serialized: SerializedSDP = { type: "answer", sdp: answer.sdp };
  await updateDoc(doc(db, ROOMS_COLLECTION, roomId), {
    answer: serialized,
    updatedAt: serverTimestamp(),
  });
}

export async function updateRoomStatus(
  roomId: string,
  status: RoomStatus
): Promise<void> {
  await updateDoc(doc(db, ROOMS_COLLECTION, roomId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function addIceCandidateToRoom(
  roomId: string,
  role: RoomRole,
  candidate: RTCIceCandidate
): Promise<void> {
  const subcollectionName =
    role === "host" ? "hostCandidates" : "guestCandidates";
  const payload: SerializedICECandidate = {
    candidate: candidate.candidate,
    sdpMid: candidate.sdpMid,
    sdpMLineIndex: candidate.sdpMLineIndex,
    usernameFragment: candidate.usernameFragment ?? null,
  };
  await addDoc(
    collection(db, ROOMS_COLLECTION, roomId, subcollectionName),
    payload
  );
}

export function subscribeToRoom(
  roomId: string,
  onUpdate: (room: PairingRoom | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, ROOMS_COLLECTION, roomId),
    (snapshot) => {
      if (!snapshot.exists()) {
        onUpdate(null);
        return;
      }
      onUpdate({
        id: snapshot.id,
        ...(snapshot.data() as Omit<PairingRoom, "id">),
      });
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function subscribeToRemoteIceCandidates(
  roomId: string,
  localRole: RoomRole,
  onCandidate: (candidate: SerializedICECandidate) => void
): Unsubscribe {
  const remoteSubcollection =
    localRole === "host" ? "guestCandidates" : "hostCandidates";

  return onSnapshot(
    collection(db, ROOMS_COLLECTION, roomId, remoteSubcollection),
    (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          onCandidate(change.doc.data() as SerializedICECandidate);
        }
      });
    }
  );
}