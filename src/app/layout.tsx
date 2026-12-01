import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Droply — Instant P2P File Transfer",
  description:
    "Transfer anything between your devices, instantly and securely via WebRTC.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#080912] text-[#F8FAFC] selection:bg-[#8B5CF6]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}