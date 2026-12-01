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
      className={`rounded-3xl p-8 sm:p-10 text-center border-2 border-dashed transition-all cursor-pointer ${
        disabled
          ? "border-white/10 bg-[#111322]/40 hover:border-[#8B5CF6]/40"
          : dragging
            ? "border-[#8B5CF6] bg-[#8B5CF6]/15 scale-[1.01]"
            : "border-white/15 bg-[#111322]/60 hover:border-[#8B5CF6]/50 hover:bg-[#111322]/85"
      }`}
    >
      <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-[#8B5CF6]/20 to-[#6366F1]/20 border border-[#8B5CF6]/30 flex items-center justify-center text-[#A78BFA] mb-4">
        {disabled ? (
          <Lock className="h-6 w-6" />
        ) : (
          <UploadCloud className="h-7 w-7" />
        )}
      </div>

      {disabled ? (
        <>
          <h3 className="text-base font-semibold text-white mb-1">
            Hubungkan Perangkat untuk Mulai Transfer
          </h3>
          <p className="text-xs text-[#9295AA] max-w-md mx-auto">
            Klik di sini untuk membuat kode pairing atau memindai QR Code dari
            perangkat lain.
          </p>
        </>
      ) : (
        <>
          <h3 className="text-base font-semibold text-white mb-1">
            Drag & drop file ke sini, atau{" "}
            <span className="text-[#A78BFA] underline">pilih file</span>
          </h3>
          <p className="text-xs text-[#9295AA]">
            Mendukung banyak file sekaligus (foto, video, PDF, ZIP, dokumen)
            tanpa batas ukuran cloud.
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