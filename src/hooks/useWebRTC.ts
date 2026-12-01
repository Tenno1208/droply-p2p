"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Unsubscribe } from "firebase/firestore";
import { ConnectionState, DeviceInfo } from "@/types/device";
import { PairingRoom, RoomRole } from "@/types/signaling";
import {
  addIceCandidateToRoom,
  publishAnswer,
  publishOffer,
  subscribeToRemoteIceCandidates,
  updateRoomStatus,
} from "@/services/signaling.service";
import { WebRTCPeerManager } from "@/services/webrtc.service";

interface UseWebRTCOptions {
  room: PairingRoom | null;
  role: RoomRole | null;
  onDataMessage: (data: string | ArrayBuffer) => void;
  onPeerDisconnected: () => void;
}

export function useWebRTC({
  room,
  role,
  onDataMessage,
  onPeerDisconnected,
}: UseWebRTCOptions) {
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("idle");
  const [dataChannel, setDataChannel] = useState<RTCDataChannel | null>(null);
  const [webrtcError, setWebrtcError] = useState<string>("");

  const managerRef = useRef<WebRTCPeerManager | null>(null);
  const iceUnsubRef = useRef<Unsubscribe | null>(null);
  const offerSentRef = useRef<string | null>(null);
  const answerSentRef = useRef<string | null>(null);
  const onDataMessageRef = useRef(onDataMessage);
  const onPeerDisconnectedRef = useRef(onPeerDisconnected);

  onDataMessageRef.current = onDataMessage;
  onPeerDisconnectedRef.current = onPeerDisconnected;

  const cleanupWebRTC = useCallback(() => {
    if (iceUnsubRef.current) {
      iceUnsubRef.current();
      iceUnsubRef.current = null;
    }
    if (managerRef.current) {
      managerRef.current.close();
      managerRef.current = null;
    }
    offerSentRef.current = null;
    answerSentRef.current = null;
    setDataChannel(null);
  }, []);

  useEffect(() => {
    if (!room || !role) {
      cleanupWebRTC();
      setConnectionState("idle");
      return;
    }

    if (room.status === "waiting" && role === "host") {
      setConnectionState("waiting_peer");
      return;
    }

    // Inisialisasi PeerConnection begitu kedua perangkat ter-pair
    if (!managerRef.current) {
      setWebrtcError("");
      setConnectionState("signaling");

      const manager = new WebRTCPeerManager({
        onIceCandidate: (candidate) => {
          void addIceCandidateToRoom(room.id, role, candidate);
        },
        onConnectionStateChange: (pcState) => {
          if (pcState === "connecting") setConnectionState("connecting");
          if (pcState === "connected") {
            setConnectionState("connected");
            void updateRoomStatus(room.id, "connected");
          }
          if (pcState === "failed") {
            setConnectionState("failed");
            setWebrtcError("Koneksi P2P gagal dibuat (NAT/Firewall).");
          }
          if (pcState === "disconnected" || pcState === "closed") {
            setConnectionState("disconnected");
            onPeerDisconnectedRef.current();
          }
        },
        onDataChannelOpen: (channel) => {
          setDataChannel(channel);
          setConnectionState("connected");
        },
        onDataChannelClose: () => {
          setDataChannel(null);
          setConnectionState("disconnected");
          onPeerDisconnectedRef.current();
        },
        onDataChannelError: () => {
          setWebrtcError("Terjadi gangguan pada jalur transfer data.");
        },
        onMessage: (data) => {
          onDataMessageRef.current(data);
        },
      });

      manager.initialize();
      managerRef.current = manager;

      iceUnsubRef.current = subscribeToRemoteIceCandidates(
        room.id,
        role,
        (candidate) => {
          void manager.addRemoteIceCandidate(candidate);
        }
      );
    }

    const manager = managerRef.current;

    // Alur Host: Buat Offer saat Guest bergabung
    if (
      role === "host" &&
      room.status === "paired" &&
      !room.offer &&
      offerSentRef.current !== room.id
    ) {
      offerSentRef.current = room.id;
      void (async () => {
        try {
          const offer = await manager.createOfferAsHost();
          await publishOffer(room.id, offer);
        } catch (err) {
          setWebrtcError(
            err instanceof Error ? err.message : "Gagal membuat WebRTC offer."
          );
        }
      })();
    }

    // Alur Guest: Terima Offer dan kirim Answer
    if (
      role === "guest" &&
      room.offer &&
      !room.answer &&
      answerSentRef.current !== room.id
    ) {
      answerSentRef.current = room.id;
      void (async () => {
        try {
          const answer = await manager.handleOfferAndCreateAnswer(room.offer!);
          await publishAnswer(room.id, answer);
        } catch (err) {
          setWebrtcError(
            err instanceof Error ? err.message : "Gagal merespons WebRTC offer."
          );
        }
      })();
    }

    // Alur Host: Terima Answer dari Guest
    if (role === "host" && room.answer) {
      void manager.handleRemoteAnswer(room.answer);
    }
  }, [room, role, cleanupWebRTC]);

  useEffect(() => {
    return () => {
      cleanupWebRTC();
    };
  }, [cleanupWebRTC]);

  const remoteDevice: DeviceInfo | null =
    !room || !role
      ? null
      : role === "host"
        ? room.guestDevice
        : room.hostDevice;

  return {
    connectionState,
    dataChannel,
    remoteDevice,
    webrtcError,
    cleanupWebRTC,
  };
}