# ⚡ Droply — Zero-Cloud Instant P2P File & Text Transfer

[![License: MIT](https://img.shields.io/badge/License-MIT-8B5CF6.svg)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![WebRTC](https://img.shields.io/badge/WebRTC-DataChannel-38BDF8.svg)](https://webrtc.org/)

**Droply** is an AirDrop-inspired, browser-based peer-to-peer (P2P) file and clipboard transfer web application built with **Next.js App Router**, **WebRTC DataChannel**, and **Cloud Firestore** signaling. Files stream directly between devices in raw binary chunks—preserving **100% original resolution and metadata** without ever uploading user files to cloud storage.

🌐 **Live Demo:** [droply-p2p.vercel.app](https://droply-p2p.vercel.app)

---

## ✨ Key Features

- **100% Lossless Binary P2P Transfer**: Streams raw `ArrayBuffer` chunks (64 KB) over `RTCDataChannel` with automatic backpressure management (`bufferedAmountLowThreshold`)—zero compression or quality loss on 4K videos, RAW photos, or archives.
- **6-Digit Room Code & Instant QR Auto-Join**: Pair phones and laptops in seconds via a 6-digit code or by scanning a QR code (`/?code=XXXXXX`).
- **Instant Text & Clipboard Sync**: Send URLs, OTP codes, or notes directly to the paired device with **Paste & Send** and **1-Click Copy**.
- **Folder & Multi-File Auto-ZIP**: Select an entire directory (`webkitdirectory`) and bundle it into a `.zip` archive client-side using `fflate` before streaming.
- **PWA & Android/Desktop Web Share Target**: Installable Progressive Web App (`manifest.json` + Service Worker) that appears directly inside the native OS **Share** sheet.
- **Custom Device Nickname & Avatar**: Personalize device display names and emoji avatars persisted in `localStorage`.
- **Transfer Controls & Local History**: Pause, resume, or cancel active transfers in real time with local session history tracking.

---

## 🏗️ Architecture Overview

```text
┌─────────────────────┐         Firebase Firestore         ┌─────────────────────┐
│   Host Device       │      (Signaling & ICE Exchange)    │   Guest Device      │
│  (Laptop / Phone)   │◄──────────────────────────────────►│  (Phone / Laptop)   │
└──────────┬──────────┘                                    └──────────┬──────────┘
           │                                                          │
           │             Direct WebRTC RTCDataChannel                 │
           │     (64KB Raw Binary Chunks + DTLS Encryption)           │
           └──────────────────────────────────────────────────────────┘
                        Zero Cloud Storage • LAN Speed
```

1. **Signaling Layer (`Cloud Firestore`)**: Exchanges WebRTC SDP `offer`/`answer` and ICE candidates using a 6-digit pairing code as the document ID (`pairing_rooms/{code}`).
2. **Transport Layer (`WebRTC DataChannel`)**: Establishes an encrypted peer-to-peer connection directly over local Wi-Fi/hotspot (via host ICE candidates) or across networks (via STUN).
3. **Chunked Streaming Engine**: Slices files into 64 KB chunks with flow control so large multi-gigabyte files never overflow browser memory.

---

## 📁 Project Structure

```text
droply/
├── public/
│   ├── manifest.json          # PWA & Web Share Target configuration
│   └── sw.js                  # Service Worker for intercepting OS Share intents
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx         # Metadata, viewport, & PWA registration
│   │   └── page.tsx           # Main P2P workspace & settings
│   ├── components/
│   │   ├── dashboard/         # HeroSection, DeviceCard, TransferHistory
│   │   ├── layout/            # Header, Sidebar
│   │   ├── pairing/           # PairingModal, ConnectionStatus
│   │   ├── transfer/          # DropZone, TransferQueue, QuickTextSync
│   │   └── PWARegister.tsx
│   ├── hooks/
│   │   ├── usePairing.ts      # Room creation & 6-digit code joining
│   │   ├── useWebRTC.ts       # RTCPeerConnection & DataChannel lifecycle
│   │   └── useFileTransfer.ts # Chunk queue, text sync, & local history
│   ├── lib/
│   │   └── firebase.ts        # Firebase App, Auth, & Firestore initialization
│   ├── services/
│   │   ├── signaling.service.ts
│   │   ├── transfer.service.ts
│   │   └── webrtc.service.ts
│   ├── types/
│   │   ├── device.ts
│   │   ├── signaling.ts
│   │   └── transfer.ts
│   └── utils/
│       ├── device-profile.ts  # Custom nickname & avatar persistence
│       ├── file.ts            # Download triggers & history helpers
│       ├── format.ts          # Device detection, byte & ETA formatters
│       └── zip.ts             # Client-side folder/multi-file ZIP bundling
├── firestore.rules            # Cloud Firestore security rules
├── LICENSE                    # MIT License
├── package.json
└── README.md
```

---

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router) & React 19
- **Language**: TypeScript
- **Styling & Motion**: Tailwind CSS, Framer Motion, Lucide Icons
- **P2P & Compression**: Native WebRTC (`RTCPeerConnection`, `RTCDataChannel`), `fflate`, `qrcode.react`
- **Backend / Signaling**: Firebase Authentication (Anonymous & Google) + Cloud Firestore

---

## 🚀 Getting Started

### 1. Clone & Install Dependencies

```bash
git clone [https://github.com/Tenno1208/droply-p2p.git](https://github.com/Tenno1208/droply-p2p.git)
cd droply-p2p
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the project root and add your Firebase project credentials:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 3. Configure Firebase Console

1. **Authentication → Sign-in method**: Enable **Anonymous** (and **Google** if desired).
2. **Firestore Database → Rules**: Deploy the security rules from `firestore.rules`.
3. **Authentication → Settings → Authorized domains**: Add your production domain (e.g., `droply-p2p.vercel.app`).

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔒 Security & Privacy

- **Zero-Cloud File Storage**: Files are streamed directly from sender RAM/disk to receiver RAM/disk over WebRTC. Nothing is uploaded to Firebase Storage or third-party servers.
- **Encrypted Transport**: WebRTC `RTCDataChannel` enforces **DTLS (Datagram Transport Layer Security)** encryption out of the box.
- **Scoped Signaling Rules**: Firestore rules restrict room updates strictly to the host and paired guest UIDs.

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](./LICENSE) for more information.