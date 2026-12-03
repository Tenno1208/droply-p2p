"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { DeviceInfo, ConnectionState } from "@/types/device";

export interface NearbyPeer extends DeviceInfo {
  lastSeen: number;
}

export interface IncomingNearbyInvite {
  fromDevice: DeviceInfo;
  roomCode: string;
  createdAt: number;
}

interface UseNearbyDevicesOptions {
  localDevice: DeviceInfo | null;
  connectionState: ConnectionState;
  activeRoomCode?: string;
  onStartHosting: () => Promise<unknown>;
  onJoinWithCode: (code: string) => Promise<unknown>;
}

const HEARTBEAT_INTERVAL_MS = 12_000;
const PEER_STALE_TIMEOUT_MS = 35_000;

function sanitizeDeviceForFirestore(device: DeviceInfo): DeviceInfo {
  return {
    uid: device.uid,
    name: device.name,
    customName: device.customName ?? null,
    avatar: device.avatar ?? "⚡",
    type: device.type,
    browser: device.browser,
    os: device.os,
    online: true,
    lastActive: Date.now(),
  };
}

export function useNearbyDevices({
  localDevice,
  connectionState,
  activeRoomCode,
  onStartHosting,
  onJoinWithCode,
}: UseNearbyDevicesOptions) {
  const [networkId, setNetworkId] = useState<string | null>(null);
  const [nearbyPeers, setNearbyPeers] = useState<NearbyPeer[]>([]);
  const [incomingInvite, setIncomingInvite] =
    useState<IncomingNearbyInvite | null>(null);
  const [requestingPeerUid, setRequestingPeerUid] = useState<string | null>(
    null
  );
  const [isScanning, setIsScanning] = useState(true);

  const pendingTargetPeerRef = useRef<NearbyPeer | null>(null);

  // 1. Ambil hash networkId berdasarkan Wi-Fi / Hotspot saat ini
  useEffect(() => {
    let active = true;

    async function fetchNetworkId() {
      try {
        const res = await fetch("/api/network-id", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { networkId?: string };
        if (active && data.networkId) {
          setNetworkId(data.networkId);
        }
      } catch {
        // Abaikan jika offline sementara
      } finally {
        if (active) setIsScanning(false);
      }
    }

    void fetchNetworkId();
    return () => {
      active = false;
    };
  }, []);

  // 2. Daftarkan kehadiran perangkat lokal & kirim heartbeat berkala
  useEffect(() => {
    if (!networkId || !localDevice) return;

    const peerDocRef = doc(
      db,
      "nearby_lobbies",
      networkId,
      "peers",
      localDevice.uid
    );

    const publishPresence = async () => {
      try {
        const sanitized = sanitizeDeviceForFirestore(localDevice);
        await setDoc(peerDocRef, {
          ...sanitized,
          lastSeen: Date.now(),
        });
      } catch {
        // Abaikan error jaringan sesaat
      }
    };

    void publishPresence();
    const interval = window.setInterval(
      () => void publishPresence(),
      HEARTBEAT_INTERVAL_MS
    );

    const handleBeforeUnload = () => {
      void deleteDoc(peerDocRef);
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      void deleteDoc(peerDocRef);
    };
  }, [networkId, localDevice]);

  // 3. Dengarkan daftar perangkat lain di jaringan Wi-Fi / Hotspot yang sama
  useEffect(() => {
    if (!networkId || !localDevice) return;

    const peersColRef = collection(db, "nearby_lobbies", networkId, "peers");
    const unsubscribe = onSnapshot(peersColRef, (snapshot) => {
      const now = Date.now();
      const activeList: NearbyPeer[] = [];

      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as NearbyPeer;
        if (
          data.uid &&
          data.uid !== localDevice.uid &&
          now - (data.lastSeen || 0) < PEER_STALE_TIMEOUT_MS
        ) {
          activeList.push(data);
        }
      });

      activeList.sort((a, b) => b.lastSeen - a.lastSeen);
      setNearbyPeers(activeList);
    });

    return () => unsubscribe();
  }, [networkId, localDevice]);

  // 4. Dengarkan undangan koneksi masuk untuk perangkat ini
  useEffect(() => {
    if (!networkId || !localDevice) return;

    const myInviteRef = doc(
      db,
      "nearby_lobbies",
      networkId,
      "invites",
      localDevice.uid
    );

    const unsubscribe = onSnapshot(myInviteRef, (docSnap) => {
      if (!docSnap.exists()) {
        setIncomingInvite(null);
        return;
      }

      const data = docSnap.data() as IncomingNearbyInvite;
      // Abaikan undangan yang sudah kadaluarsa (> 45 detik)
      if (Date.now() - (data.createdAt || 0) > 45_000) {
        void deleteDoc(myInviteRef);
        setIncomingInvite(null);
        return;
      }

      setIncomingInvite(data);
    });

    return () => unsubscribe();
  }, [networkId, localDevice]);

  // 5. Kirim undangan otomatis begitu room pairing selesai dibuat
  useEffect(() => {
    if (!networkId || !localDevice || !activeRoomCode) return;
    const targetPeer = pendingTargetPeerRef.current;
    if (!targetPeer) return;

    pendingTargetPeerRef.current = null;

    const targetInviteRef = doc(
      db,
      "nearby_lobbies",
      networkId,
      "invites",
      targetPeer.uid
    );

    void setDoc(targetInviteRef, {
      fromDevice: sanitizeDeviceForFirestore(localDevice),
      roomCode: activeRoomCode,
      createdAt: Date.now(),
    }).finally(() => {
      window.setTimeout(() => {
        setRequestingPeerUid(null);
      }, 4000);
    });
  }, [networkId, localDevice, activeRoomCode]);

  // Reset status permintaan jika sudah terhubung
  useEffect(() => {
    if (connectionState === "connected") {
      setRequestingPeerUid(null);
      pendingTargetPeerRef.current = null;
    }
  }, [connectionState]);

  // Ketuk perangkat terdekat untuk langsung menghubungkan
  const connectToNearbyPeer = useCallback(
    async (targetPeer: NearbyPeer) => {
      if (!networkId || !localDevice) return;
      setRequestingPeerUid(targetPeer.uid);

      if (activeRoomCode) {
        const targetInviteRef = doc(
          db,
          "nearby_lobbies",
          networkId,
          "invites",
          targetPeer.uid
        );
        await setDoc(targetInviteRef, {
          fromDevice: sanitizeDeviceForFirestore(localDevice),
          roomCode: activeRoomCode,
          createdAt: Date.now(),
        });
        window.setTimeout(() => setRequestingPeerUid(null), 4000);
        return;
      }

      pendingTargetPeerRef.current = targetPeer;
      await onStartHosting();
    },
    [networkId, localDevice, activeRoomCode, onStartHosting]
  );

  // Terima permintaan koneksi dari perangkat terdekat
  const acceptIncomingInvite = useCallback(async () => {
    if (!networkId || !localDevice || !incomingInvite) return;
    const code = incomingInvite.roomCode;

    const myInviteRef = doc(
      db,
      "nearby_lobbies",
      networkId,
      "invites",
      localDevice.uid
    );
    await deleteDoc(myInviteRef);
    setIncomingInvite(null);
    await onJoinWithCode(code);
  }, [networkId, localDevice, incomingInvite, onJoinWithCode]);

  // Tolak permintaan koneksi
  const declineIncomingInvite = useCallback(async () => {
    if (!networkId || !localDevice) return;
    const myInviteRef = doc(
      db,
      "nearby_lobbies",
      networkId,
      "invites",
      localDevice.uid
    );
    await deleteDoc(myInviteRef);
    setIncomingInvite(null);
  }, [networkId, localDevice]);

  return {
    nearbyPeers,
    incomingInvite,
    requestingPeerUid,
    isScanning,
    connectToNearbyPeer,
    acceptIncomingInvite,
    declineIncomingInvite,
  };
}