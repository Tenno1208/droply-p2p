import {
  collection,
  doc,
  setDoc,
  getDocs,
  updateDoc,
  onSnapshot,
  query,
  where,
  limit,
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
  const roomRef = doc(collection(db, ROOMS_COLLECTION));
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
    id: roomRef.id,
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

  // Sertakan filter expiresAt > Timestamp.now() agar cocok persis dengan Firestore Rules
  const snap = await getDocs(
    query(
      collection(db, ROOMS_COLLECTION),
      where("code", "==", code),
      where("status", "==", "waiting"),
      where("expiresAt", ">", Timestamp.now()),
      limit(1)
    )
  );

  if (snap.empty) {
    throw new Error("Kode pairing tidak ditemukan, sudah dipakai, atau kedaluwarsa.");
  }

  const roomDoc = snap.docs[0];
  const data = roomDoc.data() as Omit<PairingRoom, "id">;

  if (data.hostUid === guestDevice.uid) {
    throw new Error("Tidak dapat melakukan pairing dengan sesi perangkat yang sama.");
  }

  await updateDoc(roomDoc.ref, {
    guestUid: guestDevice.uid,
    guestDevice,
    status: "paired",
    updatedAt: serverTimestamp(),
  });

  return {
    id: roomDoc.id,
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