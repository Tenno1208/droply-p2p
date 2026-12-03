"use client";

import { useState } from "react";
import {
  Send,
  Copy,
  Check,
  ClipboardPaste,
  MessageSquareText,
  Trash2,
} from "lucide-react";
import { SharedTextItem } from "@/types/transfer";

interface QuickTextSyncProps {
  disabled: boolean;
  messages: SharedTextItem[];
  onSendText: (text: string) => void;
  onClearMessages: () => void;
  onRequestPair: () => void;
}

export function QuickTextSync({
  disabled,
  messages,
  onSendText,
  onClearMessages,
  onRequestPair,
}: QuickTextSyncProps) {
  const [draft, setDraft] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (disabled) {
      onRequestPair();
      return;
    }
    if (!draft.trim()) return;
    onSendText(draft);
    setDraft("");
  }

  async function handlePasteAndSend() {
    if (disabled) {
      onRequestPair();
      return;
    }
    try {
      const clip = await navigator.clipboard.readText();
      if (clip.trim()) {
        onSendText(clip);
      }
    } catch {
      // Fallback jika izin clipboard ditolak browser
    }
  }

  async function handleCopy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Abaikan
    }
  }

  return (
    <section className="glass-panel rounded-[26px] sm:rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex items-start sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-[#E8D5B0]/12 border border-[#E8D5B0]/30 flex items-center justify-center shrink-0">
            <MessageSquareText className="h-4 w-4 text-[#E8D5B0]" />
          </div>
          <div>
            <h3 className="text-[15px] sm:text-base font-bold text-[#F4F1FA]">
              Instant Text & Link Sync
            </h3>
            <p className="text-xs text-[#A7A3B9] leading-relaxed">
              Kirim URL, kode OTP, atau catatan langsung ke clipboard perangkat
              lawan
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={onClearMessages}
            className="text-xs text-[#A7A3B9] hover:text-white flex items-center gap-1 cursor-pointer shrink-0 px-2.5 py-1.5 rounded-lg hover:bg-white/[0.05] transition"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            disabled
              ? "Hubungkan perangkat untuk mengirim teks/link..."
              : "Ketik atau tempel link, catatan, snippet kode..."
          }
          className="flex-1 px-4 py-3 rounded-2xl bg-[#080912]/80 border border-white/[0.09] text-[13px] sm:text-sm text-white placeholder:text-[#A7A3B9]/55 focus:border-[#E8D5B0]/60 focus:outline-none transition"
        />

        <div className="grid grid-cols-2 sm:flex gap-2">
          <button
            type="button"
            onClick={() => void handlePasteAndSend()}
            title="Tempel dari Clipboard & Langsung Kirim"
            className="px-3.5 py-3 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] text-xs font-medium text-[#F4F1FA] flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <ClipboardPaste className="h-4 w-4 text-[#E8D5B0] shrink-0" />
            <span>Paste & Send</span>
          </button>

          <button
            type="submit"
            disabled={!disabled && !draft.trim()}
            className="btn-champagne px-5 py-3 rounded-2xl disabled:opacity-40 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Send className="h-3.5 w-3.5 shrink-0" />
            <span>{disabled ? "Pair dulu" : "Kirim"}</span>
          </button>
        </div>
      </form>

      {messages.length > 0 && (
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {messages.map((msg) => {
            const isUrl = /^https?:\/\/\S+$/i.test(msg.text.trim());
            return (
              <div
                key={msg.id}
                className="flex items-start justify-between gap-3 p-3.5 rounded-2xl glass-subcard"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 text-[11px] text-[#A7A3B9]">
                    <span
                      className={
                        msg.direction === "send"
                          ? "text-[#E8D5B0] font-medium"
                          : "text-emerald-400 font-medium"
                      }
                    >
                      {msg.direction === "send"
                        ? "Terkirim"
                        : `Dari ${msg.peerName}`}
                    </span>
                    <span>•</span>
                    <span className="tabular-nums">
                      {new Date(msg.timestamp).toLocaleTimeString("id-ID", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  {isUrl ? (
                    <a
                      href={msg.text.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-xs text-sky-400 underline break-all"
                    >
                      {msg.text}
                    </a>
                  ) : (
                    <p className="text-xs text-white whitespace-pre-wrap break-words">
                      {msg.text}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => void handleCopy(msg.id, msg.text)}
                  className="shrink-0 px-2.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-[11px] text-white flex items-center gap-1 cursor-pointer transition"
                >
                  {copiedId === msg.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#A7A3B9]" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}