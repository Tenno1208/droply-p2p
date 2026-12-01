# ⚡ Droply — Zero-Cloud Instant P2P File & Text Transfer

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