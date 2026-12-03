import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";

function normalizeNetworkAddress(rawIp: string): string {
  const ip = rawIp.trim();
  if (!ip || ip === "::1" || ip === "127.0.0.1" || ip === "::ffff:127.0.0.1") {
    return "local-dev-subnet";
  }

  // Hilangkan prefix IPv4-mapped IPv6 jika ada
  const cleanIp = ip.startsWith("::ffff:") ? ip.slice(7) : ip;

  // Jika IPv6, ambil prefix /64 agar seluruh perangkat di router/hotspot yang sama cocok
  if (cleanIp.includes(":")) {
    const segments = cleanIp.split(":").slice(0, 4);
    return `ipv6-${segments.join(":")}`;
  }

  return `ipv4-${cleanIp}`;
}

export async function GET(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const rawIp = forwardedFor?.split(",")[0] || realIp || "127.0.0.1";

  const normalized = normalizeNetworkAddress(rawIp);
  const networkId = createHash("sha256")
    .update(`droply-lan-${normalized}`)
    .digest("hex")
    .slice(0, 24);

  return NextResponse.json(
    { networkId },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}