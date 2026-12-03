"use client";

import { useId } from "react";

interface DropMarkProps {
  className?: string;
}

export function DropMark({ className = "h-7 w-7" }: DropMarkProps) {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F7ECD6" />
          <stop offset="55%" stopColor="#B9A4F8" />
          <stop offset="100%" stopColor="#7DD3FC" />
        </linearGradient>
      </defs>
      <path
        d="M12 2.2c3.9 4.6 6.8 8.4 6.8 11.9a6.8 6.8 0 0 1-13.6 0C5.2 10.6 8.1 6.8 12 2.2z"
        fill={`url(#${id}-g)`}
      />
      <path
        d="M9.1 13.8a3 3 0 0 0 2.5 3.2"
        stroke="rgba(255,255,255,0.8)"
        strokeWidth="1.3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
