"use client";

import {
  useEffect,
  useId,
  useState,
  type CSSProperties,
  type ComponentType,
} from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import {
  ArrowRight,
  Check,
  ClipboardCheck,
  FolderArchive,
  Laptop,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

/* =============================================================================
   TIPOGRAFI
   Instrument Serif untuk judul (elegan, editorial), Plus Jakarta Sans untuk
   teks isi — typeface rancangan studio Indonesia, jernih di layar kecil.
============================================================================= */
const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const serif: CSSProperties = { fontFamily: display.style.fontFamily };

/* =============================================================================
   TOKEN WARNA
   Ink       #07070C  latar utama
   Obsidian  #0D0C15  permukaan panel
   Pearl     #F4F1FA  teks utama
   Mist      #A7A3B9  teks sekunder
   Champagne #E8D5B0  aksen mewah (tombol utama, garis halus, angka)
   Amethyst  #8B5CF6  warna brand Droply (nyambung dengan workspace)
   Glacier   #7DD3FC  kilau iridescent
============================================================================= */
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-[#E8D5B0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070C]";

const surface =
  "relative overflow-hidden border border-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]";

const surfaceBg: CSSProperties = {
  background:
    "linear-gradient(180deg, rgba(255,255,255,0.045) 0%, rgba(255,255,255,0.012) 100%)",
};

const pearlText: CSSProperties = {
  backgroundImage:
    "linear-gradient(180deg, #FFFFFF 0%, #F4F1FA 45%, #D9C9A8 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

const champagneText: CSSProperties = {
  backgroundImage: "linear-gradient(180deg, #F7ECD6 0%, #CDB385 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

interface WelcomeLandingProps {
  onEnterWorkspace: () => void;
  onQuickCreateCode: () => void;
}

const heroContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.09, delayChildren: 0.1 },
  },
};

const heroItem: Variants = {
  hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: EASE },
  },
};

const heroStage: Variants = {
  hidden: { opacity: 0, scale: 0.94, filter: "blur(12px)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 1.1, ease: EASE, delay: 0.2 },
  },
};

const DEMO_FILES = [
  { name: "Sunset_Uluwatu.dng", kind: "Foto RAW", size: "48,2 MB" },
  { name: "Vlog_Jogja_4K.mp4", kind: "Video 4K", size: "1,7 GB" },
  { name: "Proposal Klien", kind: "Folder → .zip", size: "236 MB" },
  { name: "Tautan rapat jam 10", kind: "Clipboard", size: "1 tautan" },
];

const PLATFORMS = [
  "Android",
  "iPhone",
  "iPad",
  "Windows",
  "macOS",
  "Linux",
  "ChromeOS",
];

const STEPS = [
  {
    title: "Buat kode atau scan QR",
    desc: "Satu perangkat membuat kode pairing 6 digit. Perangkat kedua cukup mengetik kode itu atau memindai QR-nya.",
  },
  {
    title: "Jalur langsung terbuka",
    desc: "Kedua perangkat tersambung lewat WebRTC dalam jalur terenkripsi, tanpa server penyimpanan di tengah.",
  },
  {
    title: "Seret, lepas, terkirim",
    desc: "Seret file atau folder, atau tempel teks. Perangkat tujuan menerima dan menyimpannya otomatis.",
  },
];

const SPECS = [
  { label: "Enkripsi", value: "DTLS bawaan WebRTC" },
  { label: "File disimpan di server", value: "0 byte" },
  { label: "Batas ukuran file", value: "Tidak ada" },
  { label: "Registrasi", value: "Tidak perlu" },
];

/* =============================================================================
   KOMPONEN KECIL
============================================================================= */
function safeId(raw: string) {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

function DropMark({ className }: { className?: string }) {
  const id = safeId(useId());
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

function DeviceChip({
  icon: Icon,
  label,
  sub,
  className,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  sub: string;
  className: string;
}) {
  return (
    <div
      className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2 ${className}`}
    >
      <div
        className={`${surface} h-12 w-12 sm:h-14 sm:w-14 rounded-2xl flex items-center justify-center backdrop-blur-xl`}
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.09), rgba(255,255,255,0.02))",
        }}
      >
        <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-[#F4F1FA]" />
      </div>
      <div className="text-center leading-tight">
        <p className="text-[12px] font-semibold text-[#F4F1FA]">{label}</p>
        <p className="text-[11px] text-[#A7A3B9]">{sub}</p>
      </div>
    </div>
  );
}

/* Panggung hero: tetesan iridescent dengan file yang mengalir antarperangkat */
function TransferStage({ reduceMotion }: { reduceMotion: boolean }) {
  const uid = safeId(useId());
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(
      () => setIndex((i) => (i + 1) % DEMO_FILES.length),
      3600
    );
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  const file = DEMO_FILES[index];
  const arc = "M 78 292 C 110 20, 290 20, 322 292";

  return (
    <div className="relative mx-auto w-full max-w-[480px]">
      <div className="relative aspect-square w-full">
        {/* Cincin riak */}
        {["4%", "15%", "26%"].map((inset, i) => (
          <div
            key={inset}
            className="absolute rounded-full border"
            style={{
              inset,
              borderColor:
                i === 1 ? "rgba(232,213,176,0.16)" : "rgba(255,255,255,0.06)",
            }}
          />
        ))}

        {/* Tetesan iridescent */}
        <div className="absolute left-1/2 top-1/2 h-[36%] w-[36%] -translate-x-1/2 -translate-y-1/2">
          <div className="dl-breathe absolute inset-0">
            <div
              className="absolute -inset-[45%] rounded-full blur-3xl"
              style={{
                background:
                  "radial-gradient(circle, rgba(139,92,246,0.42) 0%, rgba(125,211,252,0.12) 45%, transparent 70%)",
              }}
            />
            <div
              className="absolute inset-0 rounded-full overflow-hidden"
              style={{
                boxShadow:
                  "0 30px 80px -20px rgba(139,92,246,0.55), inset 0 0 0 1px rgba(255,255,255,0.18)",
              }}
            >
              <div
                className="dl-spin absolute -inset-1/4"
                style={{
                  background:
                    "conic-gradient(from 0deg, #8B5CF6, #7DD3FC, #E8D5B0, #F0ABFC, #6366F1, #8B5CF6)",
                  filter: "blur(16px)",
                }}
              />
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle at 32% 26%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.18) 16%, transparent 38%)",
                }}
              />
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle at 50% 118%, rgba(7,7,12,0.6) 0%, transparent 58%)",
                }}
              />
            </div>
          </div>
        </div>

        {/* Lintasan data */}
        <svg
          viewBox="0 0 400 400"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-arc`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#E8D5B0" />
              <stop offset="50%" stopColor="#B9A4F8" />
              <stop offset="100%" stopColor="#7DD3FC" />
            </linearGradient>
            <radialGradient id={`${uid}-dot`}>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#F7ECD6" />
              <stop offset="100%" stopColor="#E8D5B0" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d={arc} fill="none" stroke="rgba(255,255,255,0.08)" />
          <path
            d={arc}
            fill="none"
            stroke={`url(#${uid}-arc)`}
            strokeWidth="1.25"
            strokeDasharray="2 6"
            strokeLinecap="round"
            className="dl-dash"
            opacity="0.85"
          />
          {reduceMotion ? (
            <circle cx="200" cy="88" r="7" fill={`url(#${uid}-dot)`} />
          ) : (
            <>
              <circle r="16" fill={`url(#${uid}-dot)`} opacity="0.35">
                <animateMotion
                  dur="3.6s"
                  repeatCount="indefinite"
                  path={arc}
                  keyPoints="0;1"
                  keyTimes="0;1"
                  calcMode="spline"
                  keySplines="0.65 0 0.35 1"
                />
              </circle>
              <circle r="6" fill={`url(#${uid}-dot)`}>
                <animateMotion
                  dur="3.6s"
                  repeatCount="indefinite"
                  path={arc}
                  keyPoints="0;1"
                  keyTimes="0;1"
                  calcMode="spline"
                  keySplines="0.65 0 0.35 1"
                />
              </circle>
            </>
          )}
        </svg>

        <DeviceChip
          icon={Smartphone}
          label="Ponsel Anda"
          sub="Android / iOS"
          className="left-[19.5%] top-[77%]"
        />
        <DeviceChip
          icon={Laptop}
          label="Laptop Anda"
          sub="Windows / Mac / Linux"
          className="left-[80.5%] top-[77%]"
        />
      </div>

      {/* Kartu file yang sedang mengalir */}
      <div
        className={`${surface} -mt-2 mx-auto max-w-[340px] rounded-2xl px-4 py-3.5 backdrop-blur-xl`}
        style={{ background: "rgba(13,12,21,0.72)" }}
      >
        <div className="flex items-baseline justify-between gap-3">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={file.name}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="truncate text-[13px] font-semibold text-[#F4F1FA]"
            >
              {file.name}
            </motion.p>
          </AnimatePresence>
          <span className="shrink-0 text-[11px] tabular-nums text-[#A7A3B9]">
            {file.size}
          </span>
        </div>
        <div className="mt-2.5 h-[3px] w-full overflow-hidden rounded-full bg-white/[0.07]">
          <motion.div
            key={index}
            initial={{ scaleX: reduceMotion ? 1 : 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: reduceMotion ? 0 : 3.1, ease: EASE }}
            className="h-full w-full origin-left rounded-full"
            style={{
              background: "linear-gradient(90deg, #E8D5B0, #B9A4F8, #7DD3FC)",
            }}
          />
        </div>
        <p className="mt-2 text-[11px] text-[#A7A3B9]">
          {file.kind}, dikirim utuh tanpa kompresi
        </p>
      </div>
    </div>
  );
}

/* =============================================================================
   HALAMAN UTAMA
============================================================================= */
export function WelcomeLanding({
  onEnterWorkspace,
  onQuickCreateCode,
}: WelcomeLandingProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const [showIntro, setShowIntro] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setShowIntro(false),
      reduceMotion ? 0 : 1650
    );
    return () => window.clearTimeout(timer);
  }, [reduceMotion]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        scale: 1.015,
        filter: "blur(8px)",
        transition: { duration: 0.45, ease: EASE },
      }}
      style={sans.style}
      className="relative min-h-screen overflow-x-hidden bg-[#07070C] text-[#F4F1FA] antialiased selection:bg-[#E8D5B0]/25 selection:text-white"
    >
      <style>{`
        @keyframes dl-spin { to { transform: rotate(360deg); } }
        .dl-spin { animation: dl-spin 16s linear infinite; }
        @keyframes dl-dash { to { stroke-dashoffset: -64; } }
        .dl-dash { animation: dl-dash 2.4s linear infinite; }
        @keyframes dl-breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.045); } }
        .dl-breathe { animation: dl-breathe 7s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .dl-spin, .dl-dash, .dl-breathe { animation: none; }
        }
      `}</style>

      {/* ===================================================================
          INTRO: setetes jatuh, riak menyebar, tirai terangkat
      =================================================================== */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            key="droply-intro"
            initial={{ opacity: 1 }}
            exit={{
              y: "-100%",
              transition: { duration: 0.85, ease: [0.76, 0, 0.24, 1] },
            }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#05050A] px-6"
          >
            <div
              className="pointer-events-none absolute h-[420px] w-[420px] rounded-full blur-[120px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(139,92,246,0.28), rgba(232,213,176,0.08) 55%, transparent 70%)",
              }}
            />

            <div className="relative flex h-28 w-28 items-center justify-center">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="absolute h-10 w-10 rounded-full border border-[#E8D5B0]/50"
                  initial={{ scale: 0.2, opacity: 0 }}
                  animate={{ scale: 3.4, opacity: [0, 0.8, 0] }}
                  transition={{
                    delay: 0.5 + i * 0.16,
                    duration: 1.15,
                    ease: "easeOut",
                  }}
                />
              ))}
              <motion.div
                initial={{ y: -80, opacity: 0, scaleY: 1.2 }}
                animate={{ y: 0, opacity: 1, scaleY: 1 }}
                transition={{ duration: 0.55, ease: [0.55, 0, 0.9, 0.5] }}
              >
                <DropMark className="h-12 w-12 drop-shadow-[0_0_24px_rgba(185,164,248,0.6)]" />
              </motion.div>
            </div>

            <motion.h2
              initial={{ opacity: 0, letterSpacing: "0.12em" }}
              animate={{ opacity: 1, letterSpacing: "-0.01em" }}
              transition={{ delay: 0.6, duration: 0.9, ease: EASE }}
              style={{ ...serif, ...pearlText }}
              className="mt-4 text-5xl"
            >
              Droply
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="mt-2 text-sm text-[#A7A3B9]"
            >
              Transfer langsung antarperangkat
            </motion.p>

            <div className="mt-7 h-px w-40 overflow-hidden bg-white/[0.08]">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.45, ease: EASE }}
                className="h-full w-full origin-left"
                style={{
                  background: "linear-gradient(90deg, #E8D5B0, #B9A4F8)",
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => setShowIntro(false)}
              className={`absolute bottom-8 rounded-full px-3 py-1.5 text-xs text-[#7D7990] transition hover:text-white cursor-pointer ${focusRing}`}
            >
              Lewati intro
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================================================================
          LATAR: cahaya lembut + tekstur butiran halus
      =================================================================== */}
      <div className="pointer-events-none fixed inset-0" aria-hidden="true">
        <div
          className="absolute -top-[30%] left-1/2 h-[80vh] w-[120vw] -translate-x-1/2"
          style={{
            background:
              "radial-gradient(50% 50% at 50% 50%, rgba(232,213,176,0.10) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute top-[8%] right-[-10%] h-[620px] w-[620px] rounded-full blur-[140px]"
          style={{ background: "rgba(139,92,246,0.16)" }}
        />
        <div
          className="absolute bottom-[-10%] left-[-10%] h-[520px] w-[520px] rounded-full blur-[140px]"
          style={{ background: "rgba(125,211,252,0.07)" }}
        />
        <div
          className="absolute inset-0 opacity-[0.07] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
      </div>

      {/* ===================================================================
          TOPBAR
      =================================================================== */}
      <header
        className={`sticky top-0 z-30 transition-colors duration-500 ${
          scrolled
            ? "border-b border-white/[0.06] bg-[#07070C]/70 backdrop-blur-2xl"
            : "border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8">
          <a
            href="#"
            className={`flex items-center gap-2.5 rounded-lg ${focusRing}`}
            aria-label="Droply, kembali ke atas"
          >
            <DropMark className="h-7 w-7" />
            <span style={serif} className="text-[26px] leading-none text-white">
              Droply
            </span>
          </a>

          <nav className="hidden items-center gap-8 text-[13px] font-medium text-[#A7A3B9] md:flex">
            {[
              { href: "#tentang", label: "Tentang Droply" },
              { href: "#cara-kerja", label: "Cara kerja" },
              { href: "#keamanan", label: "Privasi & keamanan" },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`rounded-md transition hover:text-white ${focusRing}`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={onEnterWorkspace}
            className={`rounded-full border border-white/[0.12] bg-white/[0.04] px-4 py-2 text-[13px] font-semibold text-white transition hover:border-[#E8D5B0]/40 hover:bg-white/[0.08] cursor-pointer ${focusRing}`}
          >
            Buka workspace
          </button>
        </div>
      </header>

      <main className="relative z-10">
        {/* =================================================================
            HERO
        ================================================================= */}
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-24 pt-10 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pb-32 lg:pt-16">
          <motion.div
            variants={heroContainer}
            initial="hidden"
            animate={showIntro ? "hidden" : "visible"}
          >
            <motion.div
              variants={heroItem}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#E8D5B0]/20 bg-[#E8D5B0]/[0.06] py-1.5 pl-2 pr-3.5 text-[12px] font-medium text-[#E9DCC2]"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-[#E8D5B0] opacity-60 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E8D5B0]" />
              </span>
              Seperti AirDrop, untuk semua perangkat
            </motion.div>

            <motion.h1
              variants={heroItem}
              style={{ ...serif, ...pearlText }}
              className="mt-7 pb-2 text-[46px] leading-[1.02] tracking-[-0.015em] sm:text-[64px] lg:text-[78px]"
            >
              Kirim file besar dan teks langsung antarperangkat, tanpa cloud.
            </motion.h1>

            <motion.p
              variants={heroItem}
              className="mt-6 max-w-[34rem] text-[16px] leading-[1.7] text-[#A7A3B9] sm:text-[17px]"
            >
              Droply menghubungkan ponsel dan laptop Anda secara langsung lewat
              jalur WebRTC terenkripsi. Foto, video, dan folder sampai dengan
              kualitas asli, berapa pun ukurannya.
            </motion.p>

            <motion.div
              variants={heroItem}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <motion.button
                type="button"
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={onEnterWorkspace}
                className={`group relative overflow-hidden rounded-full px-7 py-4 text-[14px] font-semibold text-[#17121F] cursor-pointer shadow-[0_14px_44px_-12px_rgba(232,213,176,0.6),inset_0_1px_0_rgba(255,255,255,0.75)] ${focusRing}`}
                style={{
                  background: "linear-gradient(180deg, #F7ECD6 0%, #E2CDA2 100%)",
                }}
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/60 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative">Mulai transfer sekarang</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={onQuickCreateCode}
                className={`inline-flex items-center gap-2.5 rounded-full border border-white/[0.12] bg-white/[0.03] px-6 py-4 text-[14px] font-semibold text-white backdrop-blur-xl transition hover:border-white/25 hover:bg-white/[0.07] cursor-pointer ${focusRing}`}
              >
                <QrCode className="h-4 w-4 text-[#E8D5B0]" />
                Buat kode QR instan
              </motion.button>
            </motion.div>

            <motion.ul
              variants={heroItem}
              className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-[#A7A3B9]"
            >
              {["Gratis", "Tanpa registrasi", "Tanpa batas ukuran"].map(
                (item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-[#E8D5B0]" />
                    {item}
                  </li>
                )
              )}
            </motion.ul>
          </motion.div>

          <motion.div
            variants={heroStage}
            initial="hidden"
            animate={showIntro ? "hidden" : "visible"}
          >
            <TransferStage reduceMotion={reduceMotion} />
          </motion.div>
        </section>

        {/* =================================================================
            TENTANG DROPLY: bento dengan hierarki jelas
        ================================================================= */}
        <section
          id="tentang"
          className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-28 sm:px-8"
        >
          <div className="grid gap-6 border-t border-white/[0.07] pt-14 md:grid-cols-[1.3fr_1fr] md:items-end">
            <h2
              style={serif}
              className="text-[36px] leading-[1.08] text-white sm:text-[48px]"
            >
              Dirancang untuk kecepatan, privasi, dan semua perangkat Anda.
            </h2>
            <p className="max-w-md text-[15px] leading-[1.7] text-[#A7A3B9] md:justify-self-end">
              Tidak perlu lagi mengirim foto lewat chat yang menurunkan
              resolusi, atau mengunggah file sementara ke penyimpanan cloud.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-6">
            {/* Kartu utama: kualitas asli */}
            <article
              className={`${surface} rounded-[32px] p-7 sm:p-9 md:col-span-4 md:row-span-2 flex flex-col`}
              style={surfaceBg}
            >
              <div
                className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl"
                style={{ background: "rgba(232,213,176,0.10)" }}
              />
              <h3
                style={serif}
                className="relative text-[30px] leading-[1.1] text-white sm:text-[38px]"
              >
                Kualitas asli, tanpa singgah di cloud.
              </h3>
              <p className="relative mt-4 max-w-md text-[15px] leading-[1.7] text-[#A7A3B9]">
                File mengalir langsung dari satu perangkat ke perangkat lain.
                Video 4K, foto RAW, dan arsip besar sampai utuh, byte demi byte.
              </p>

              <div className="relative mt-auto pt-10">
                <p className="text-[12px] text-[#7D7990]">
                  Contoh: Sunset_Uluwatu.dng
                </p>
                <div className="mt-4 space-y-4">
                  <div>
                    <div className="flex justify-between text-[13px]">
                      <span className="text-[#A7A3B9]">Lewat aplikasi chat</span>
                      <span className="tabular-nums text-[#A7A3B9]">
                        1,8 MB, dikompres
                      </span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-white/[0.05]">
                      <div className="h-full w-[6%] rounded-full bg-white/25" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[13px]">
                      <span className="font-semibold text-white">
                        Lewat Droply
                      </span>
                      <span className="tabular-nums font-semibold text-[#E9DCC2]">
                        48,2 MB, asli
                      </span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-white/[0.05]">
                      <div
                        className="h-full w-full rounded-full"
                        style={{
                          background:
                            "linear-gradient(90deg, #E8D5B0, #B9A4F8, #7DD3FC)",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </article>

            {/* Enkripsi */}
            <article
              className={`${surface} rounded-3xl p-7 md:col-span-2`}
              style={surfaceBg}
            >
              <Lock className="h-5 w-5 text-[#E8D5B0]" />
              <h3 className="mt-5 text-[17px] font-semibold text-white">
                Terenkripsi end-to-end
              </h3>
              <p className="mt-2 text-[14px] leading-[1.65] text-[#A7A3B9]">
                Setiap sesi dilindungi enkripsi DTLS bawaan WebRTC. Hanya
                pengirim dan penerima yang bisa membaca datanya.
              </p>
            </article>

            {/* Clipboard & ZIP */}
            <article
              className={`${surface} rounded-3xl p-7 md:col-span-2`}
              style={surfaceBg}
            >
              <ClipboardCheck className="h-5 w-5 text-[#E8D5B0]" />
              <h3 className="mt-5 text-[17px] font-semibold text-white">
                Clipboard instan & folder auto-ZIP
              </h3>
              <p className="mt-2 text-[14px] leading-[1.65] text-[#A7A3B9]">
                Kirim teks, tautan, atau kode OTP dalam satu klik. Folder
                dibungkus jadi .zip otomatis di browser.
              </p>
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[12px] text-[#A7A3B9]">
                <FolderArchive className="h-3.5 w-3.5 text-[#B9A4F8]" />
                Foto Liburan
                <ArrowRight className="h-3 w-3 text-[#7D7990]" />
                <span className="text-[#E9DCC2]">Foto Liburan.zip</span>
              </div>
            </article>

            {/* Lintas platform */}
            <article
              className={`${surface} rounded-3xl p-7 sm:p-8 md:col-span-6 flex flex-col gap-6 md:flex-row md:items-center md:justify-between`}
              style={surfaceBg}
            >
              <div className="max-w-md">
                <h3 className="text-[17px] font-semibold text-white">
                  Cukup browser, di perangkat apa pun
                </h3>
                <p className="mt-2 text-[14px] leading-[1.65] text-[#A7A3B9]">
                  Tanpa instal aplikasi. Bisa juga langsung dari menu Share
                  bawaan ponsel setelah Droply dipasang sebagai PWA.
                </p>
              </div>
              <ul className="flex flex-wrap gap-2 md:max-w-sm md:justify-end">
                {PLATFORMS.map((p) => (
                  <li
                    key={p}
                    className="rounded-full border border-white/[0.09] bg-white/[0.03] px-3.5 py-1.5 text-[13px] text-[#E4E0EE]"
                  >
                    {p}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        {/* =================================================================
            CARA KERJA: urutan nyata, jadi pakai angka
        ================================================================= */}
        <section
          id="cara-kerja"
          className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-28 sm:px-8"
        >
          <h2
            style={serif}
            className="max-w-xl text-[36px] leading-[1.08] text-white sm:text-[48px]"
          >
            Tiga langkah, selesai dalam hitungan detik.
          </h2>

          <ol className="relative mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
            <div
              className="pointer-events-none absolute left-0 right-0 top-[38px] hidden h-px md:block"
              style={{
                background:
                  "linear-gradient(90deg, rgba(232,213,176,0.45), rgba(185,164,248,0.3) 60%, transparent)",
              }}
              aria-hidden="true"
            />
            {STEPS.map((step, i) => (
              <li key={step.title} className="relative">
                <div className="flex items-center gap-4">
                  <span
                    style={{ ...serif, ...champagneText }}
                    className="text-[76px] leading-none"
                  >
                    {i + 1}
                  </span>
                  <span className="relative z-10 hidden h-2.5 w-2.5 rounded-full border border-[#E8D5B0] bg-[#07070C] md:block" />
                </div>
                <h3 className="mt-5 text-[17px] font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-xs text-[14px] leading-[1.65] text-[#A7A3B9]">
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* =================================================================
            KEAMANAN + AJAKAN AKHIR
        ================================================================= */}
        <section
          id="keamanan"
          className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-20 sm:px-8"
        >
          <div
            className="rounded-[36px] p-px"
            style={{
              background:
                "linear-gradient(135deg, rgba(232,213,176,0.55), rgba(139,92,246,0.35) 40%, rgba(125,211,252,0.18) 70%, rgba(232,213,176,0.35))",
            }}
          >
            <div className="relative grid gap-12 overflow-hidden rounded-[35px] bg-[#0B0A12] p-8 sm:p-12 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:p-14">
              <div
                className="pointer-events-none absolute -left-20 -top-32 h-80 w-80 rounded-full blur-3xl"
                style={{ background: "rgba(139,92,246,0.22)" }}
              />

              <div className="relative">
                <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#E9DCC2]">
                  <ShieldCheck className="h-4 w-4" />
                  Semua proses berjalan di perangkat Anda
                </div>
                <h2
                  style={{ ...serif, ...pearlText }}
                  className="mt-5 pb-1 text-[40px] leading-[1.05] sm:text-[56px]"
                >
                  Siap mengirim file pertama Anda?
                </h2>
                <p className="mt-4 max-w-md text-[15px] leading-[1.7] text-[#A7A3B9]">
                  Masuk ke workspace Droply sekarang. Gratis, tanpa registrasi,
                  dan langsung bisa dipakai di semua perangkat Anda.
                </p>
                <motion.button
                  type="button"
                  whileHover={reduceMotion ? undefined : { y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onEnterWorkspace}
                  className={`group relative mt-8 overflow-hidden rounded-full px-7 py-4 text-[14px] font-semibold text-[#17121F] cursor-pointer shadow-[0_14px_44px_-12px_rgba(232,213,176,0.6),inset_0_1px_0_rgba(255,255,255,0.75)] ${focusRing}`}
                  style={{
                    background:
                      "linear-gradient(180deg, #F7ECD6 0%, #E2CDA2 100%)",
                  }}
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/60 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                  <span className="relative">Masuk ke workspace</span>
                </motion.button>
              </div>

              <dl className="relative divide-y divide-white/[0.07] rounded-3xl border border-white/[0.07] bg-white/[0.02]">
                {SPECS.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-baseline justify-between gap-4 px-6 py-5"
                  >
                    <dt className="text-[14px] text-[#A7A3B9]">{spec.label}</dt>
                    <dd
                      style={serif}
                      className="text-right text-[24px] leading-none text-white"
                    >
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <footer className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-5 pb-10 text-[13px] text-[#7D7990] sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-2">
            <DropMark className="h-4 w-4" />
            <span>Droply, transfer langsung antarperangkat.</span>
          </div>
          <span>File Anda tidak pernah disimpan di server kami.</span>
        </footer>
      </main>
    </motion.div>
  );
}