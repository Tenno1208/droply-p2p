"use client";

import {
  File,
  Image as ImageIcon,
  Film,
  Music,
  FileText,
  Archive,
} from "lucide-react";

interface FilePreviewProps {
  mimeType: string;
  fileName: string;
}

export function FilePreview({ mimeType, fileName }: FilePreviewProps) {
  const lower = fileName.toLowerCase();

  if (mimeType.startsWith("image/")) {
    return (
      <div className="h-10 w-10 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center text-purple-300 shrink-0">
        <ImageIcon className="h-5 w-5" />
      </div>
    );
  }
  if (mimeType.startsWith("video/")) {
    return (
      <div className="h-10 w-10 rounded-xl bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center text-indigo-300 shrink-0">
        <Film className="h-5 w-5" />
      </div>
    );
  }
  if (mimeType.startsWith("audio/")) {
    return (
      <div className="h-10 w-10 rounded-xl bg-pink-500/15 border border-pink-500/25 flex items-center justify-center text-pink-300 shrink-0">
        <Music className="h-5 w-5" />
      </div>
    );
  }
  if (
    mimeType.includes("zip") ||
    mimeType.includes("rar") ||
    mimeType.includes("7z") ||
    lower.endsWith(".zip") ||
    lower.endsWith(".rar")
  ) {
    return (
      <div className="h-10 w-10 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-300 shrink-0">
        <Archive className="h-5 w-5" />
      </div>
    );
  }
  if (
    mimeType.includes("pdf") ||
    mimeType.includes("text") ||
    mimeType.includes("document")
  ) {
    return (
      <div className="h-10 w-10 rounded-xl bg-sky-500/15 border border-sky-500/25 flex items-center justify-center text-sky-300 shrink-0">
        <FileText className="h-5 w-5" />
      </div>
    );
  }

  return (
    <div className="h-10 w-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-[#A78BFA] shrink-0">
      <File className="h-5 w-5" />
    </div>
  );
}