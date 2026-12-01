"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Unsubscribe } from "firebase/firestore";
import { DeviceInfo } from "@/types/device";
import { PairingRoom, RoomRole } from "@/types/signaling";
import {
  createPairingRoom,
  joinPairingRoomByCode,
  subscribeToRoom,
  updateRoomStatus,
} from "@/services/signaling.service";

export function usePairing(localDevice: DeviceInfo | null) {
  const [room, setRoom] = useState<PairingRoom | null>(null);
  const [role, setRole] = useState<RoomRole | null>(null);
  const [pairingError, setPairingError] = useState<string>("");
  const [isPairingBusy, setIsPairingBusy] = useState(false);

  const roomUnsubRef = useRef<Unsubscribe | null>(null);

  const cleanupRoomListener = useCallback(() => {
    if (roomUnsubRef.current) {
      roomUnsubRef.current();
      roomUnsubRef.current = null;
    }
  }, []);

  const attachRoomListener = useCallback(
    (roomId: string) => {
      cleanupRoomListener();
      roomUnsubRef.current = subscribeToRoom(
        roomId,
        (updatedRoom) => {
          setRoom(updatedRoom);
          if (updatedRoom?.status === "closed") {
            cleanupRoomListener();
            setRoom(null);
            setRole(null);
          }
        },
        (err) => {
          setPairingError(err.message);
        }
      );
    },
    [cleanupRoomListener]
  );

  const startHosting = useCallback(async () => {
    if (!localDevice) return null;
    setIsPairingBusy(true);
    setPairingError("");
    try {
      const created = await createPairingRoom(localDevice);
      setRoom(created);
      setRole("host");
      attachRoomListener(created.id);
      return created;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal membuat room pairing.";
      setPairingError(msg);
      return null;
    } finally {
      setIsPairingBusy(false);
    }
  }, [localDevice, attachRoomListener]);

  const joinWithCode = useCallback(
    async (code: string) => {
      if (!localDevice) return null;
      setIsPairingBusy(true);
      setPairingError("");
      try {
        const joined = await joinPairingRoomByCode(code, localDevice);
        setRoom(joined);
        setRole("guest");
        attachRoomListener(joined.id);
        return joined;
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Gagal bergabung ke room.";
        setPairingError(msg);
        return null;
      } finally {
        setIsPairingBusy(false);
      }
    },
    [localDevice, attachRoomListener]
  );

  const leaveRoom = useCallback(async () => {
    const activeId = room?.id;
    cleanupRoomListener();
    setRoom(null);
    setRole(null);
    setPairingError("");
    if (activeId) {
      try {
        await updateRoomStatus(activeId, "closed");
      } catch {
        // Abaikan jika dokumen sudah ditutup
      }
    }
  }, [room?.id, cleanupRoomListener]);

  useEffect(() => {
    return () => {
      cleanupRoomListener();
    };
  }, [cleanupRoomListener]);

  return {
    room,
    role,
    pairingError,
    isPairingBusy,
    setPairingError,
    startHosting,
    joinWithCode,
    leaveRoom,
  };
}