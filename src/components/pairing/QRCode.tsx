"use client";

import { QRCodeSVG } from "qrcode.react";

interface QRCodeDisplayProps {
  value: string;
  size?: number;
}

export function QRCodeDisplay({ value, size = 184 }: QRCodeDisplayProps) {
  return (
    <div className="p-4 rounded-2xl bg-white inline-flex items-center justify-center shadow-xl shadow-[#8B5CF6]/15">
      <QRCodeSVG
        value={value}
        size={size}
        bgColor="#FFFFFF"
        fgColor="#080912"
        level="M"
      />
    </div>
  );
}