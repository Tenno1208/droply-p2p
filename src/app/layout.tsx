import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { PWARegister } from "@/components/PWARegister";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Droply — Instant P2P File Transfer",
  description:
    "Kirim foto, video, folder, dan teks secara langsung antar perangkat via WebRTC tanpa cloud.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#07070C",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`dark ${plusJakarta.variable} ${instrumentSerif.variable}`}
    >
      <body
        className={`${plusJakarta.className} bg-[#07070C] text-[#F4F1FA] antialiased selection:bg-[#E8D5B0]/25 selection:text-white`}
      >
        <PWARegister />
        {children}
      </body>
    </html>
  );
}