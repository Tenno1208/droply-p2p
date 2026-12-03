"use client";

import { useRef, useState } from "react";
import { UploadCloud, Lock } from "lucide-react";

interface DropZoneProps {
  disabled: boolean;
  onFilesSelected: (files: FileList) => void;
  onRequestPair: () => void;
}

export function DropZone({
  disabled,
  onFilesSelected,
  onRequestPair,
}: DropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!disabled && e.dataTransfer.files.length > 0) {
          onFilesSelected(e.dataTransfer.files);
        }
      }}
      onClick={() => {
        if (disabled) {
          onRequestPair();
        } else {
          inputRef.current?.click();
        }
      }}
      className={`group relative overflow-hidden rounded-[22px] sm:rounded-3xl p-6 sm:p-10 text-center border border-dashed transition-all duration-300 cursor-pointer ${
        disabled
          ? "border-white/[0.11] bg-[#080912]/55 hover:border-[#E8D5B0]/35 hover:bg-[#0D0C17]/75"
          : dragging
            ? "border-[#E8D5B0] bg-[#E8D5B0]/10 scale-[1.005] shadow-[0_0_40px_-10px_rgba(232,213,176,0.25)]"
            : "border-white/[0.15] bg-[#080912]/65 hover:border-[#E8D5B0]/45 hover:bg-[#0E0D18]/85"
      }`}
    >
      <div className="mx-auto h-13 w-13 sm:h-14 sm:w-14 rounded-2xl bg-gradient-to-br from-[#E8D5B0]/18 to-[#8B5CF6]/15 border border-[#E8D5B0]/30 flex items-center justify-center text-[#F7ECD6] mb-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] group-hover:scale-105 transition-transform">
        {disabled ? (
          <Lock className="h-5 w-5 sm:h-6 sm:w-6" />
        ) : (
          <UploadCloud className="h-6 w-6 sm:h-7 sm:w-7" />
        )}
      </div>

      {disabled ? (
        <>
          <h3 className="text-[15px] sm:text-base font-semibold text-[#F4F1FA] mb-1.5">
            Hubungkan Perangkat untuk Mulai Transfer
          </h3>
          <p className="text-xs text-[#A7A3B9] max-w-md mx-auto leading-relaxed">
            Ketuk di sini untuk membuat kode pairing atau memindai QR Code dari
            perangkat lain.
          </p>
        </>
      ) : (
        <>
          <h3 className="text-[15px] sm:text-base font-semibold text-[#F4F1FA] mb-1.5">
            Seret & lepas file ke sini, atau{" "}
            <span className="text-[#E8D5B0] underline decoration-[#E8D5B0]/50 underline-offset-4">
              pilih file
            </span>
          </h3>
          <p className="text-xs text-[#A7A3B9] max-w-md mx-auto leading-relaxed">
            Mendukung banyak file sekaligus (foto, video 4K, PDF, ZIP) tanpa
            batas ukuran cloud.
          </p>
        </>
      )}

      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onFilesSelected(e.target.files);
            e.target.value = "";
          }
        }}
      />
    </div>
  );
}