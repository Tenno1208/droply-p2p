import { SerializedICECandidate, SerializedSDP } from "@/types/signaling";

const ICE_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun2.l.google.com:19302" },
  { urls: "stun:stun.cloudflare.com:3478" },
];

export interface WebRTCCallbacks {
  onIceCandidate: (candidate: RTCIceCandidate) => void;
  onConnectionStateChange: (state: RTCPeerConnectionState) => void;
  onDataChannelOpen: (channel: RTCDataChannel) => void;
  onDataChannelClose: () => void;
  onDataChannelError: (error: Event) => void;
  onMessage: (data: string | ArrayBuffer) => void;
}

export class WebRTCPeerManager {
  private pc: RTCPeerConnection | null = null;
  private dataChannel: RTCDataChannel | null = null;
  private pendingCandidates: RTCIceCandidateInit[] = [];
  private callbacks: WebRTCCallbacks;

  constructor(callbacks: WebRTCCallbacks) {
    this.callbacks = callbacks;
  }

  public initialize(): RTCPeerConnection {
    this.close();

    const pc = new RTCPeerConnection({
      iceServers: ICE_SERVERS,
      iceCandidatePoolSize: 10,
    });

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.callbacks.onIceCandidate(event.candidate);
      }
    };

    pc.onconnectionstatechange = () => {
      this.callbacks.onConnectionStateChange(pc.connectionState);
    };

    pc.ondatachannel = (event) => {
      this.setupDataChannel(event.channel);
    };

    this.pc = pc;
    return pc;
  }

  private setupDataChannel(channel: RTCDataChannel): void {
    channel.binaryType = "arraybuffer";
    channel.bufferedAmountLowThreshold = 256 * 1024; // 256 KB

    channel.onopen = () => {
      this.callbacks.onDataChannelOpen(channel);
    };

    channel.onclose = () => {
      this.callbacks.onDataChannelClose();
    };

    channel.onerror = (err) => {
      this.callbacks.onDataChannelError(err);
    };

    channel.onmessage = (event) => {
      if (typeof event.data === "string" || event.data instanceof ArrayBuffer) {
        this.callbacks.onMessage(event.data);
      }
    };

    this.dataChannel = channel;
  }

  public async createOfferAsHost(): Promise<RTCSessionDescriptionInit> {
    if (!this.pc) this.initialize();
    const pc = this.pc!;

    const channel = pc.createDataChannel("droply-p2p-transfer", {
      ordered: true,
    });
    this.setupDataChannel(channel);

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    return offer;
  }

  public async handleOfferAndCreateAnswer(
    remoteOffer: SerializedSDP
  ): Promise<RTCSessionDescriptionInit> {
    if (!this.pc) this.initialize();
    const pc = this.pc!;

    await pc.setRemoteDescription(new RTCSessionDescription(remoteOffer));
    await this.flushPendingCandidates();

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    return answer;
  }

  public async handleRemoteAnswer(remoteAnswer: SerializedSDP): Promise<void> {
    if (!this.pc) return;
    if (this.pc.signalingState === "have-local-offer") {
      await this.pc.setRemoteDescription(
        new RTCSessionDescription(remoteAnswer)
      );
      await this.flushPendingCandidates();
    }
  }

  public async addRemoteIceCandidate(
    candidate: SerializedICECandidate
  ): Promise<void> {
    if (!this.pc) return;

    const init: RTCIceCandidateInit = {
      candidate: candidate.candidate,
      sdpMid: candidate.sdpMid,
      sdpMLineIndex: candidate.sdpMLineIndex,
      usernameFragment: candidate.usernameFragment ?? undefined,
    };

    if (!this.pc.remoteDescription) {
      this.pendingCandidates.push(init);
      return;
    }

    try {
      await this.pc.addIceCandidate(new RTCIceCandidate(init));
    } catch {
      // Abaikan candidate duplikat atau terlambat
    }
  }

  private async flushPendingCandidates(): Promise<void> {
    if (!this.pc || !this.pc.remoteDescription) return;
    const queue = [...this.pendingCandidates];
    this.pendingCandidates = [];

    for (const candidate of queue) {
      try {
        await this.pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch {
        // Abaikan error candidate individual
      }
    }
  }

  public getChannel(): RTCDataChannel | null {
    return this.dataChannel;
  }

  public close(): void {
    this.pendingCandidates = [];
    if (this.dataChannel) {
      try {
        this.dataChannel.close();
      } catch {
        // Abaikan
      }
      this.dataChannel = null;
    }
    if (this.pc) {
      try {
        this.pc.close();
      } catch {
        // Abaikan
      }
      this.pc = null;
    }
  }
}