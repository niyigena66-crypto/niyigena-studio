
import type { Handler, HandlerEvent } from "@netlify/functions";

const ALLOWED_ORIGINS = (
  process.env.ALLOWED_ORIGINS || ""
)
  .split(",")
  .map((value) => value.trim().replace(/\/$/, ""))
  .filter(Boolean);

export const VIDEO_TYPES = [
  { id: "tiktok", label: "TikTok", format: "portrait" },
  { id: "reels", label: "Instagram Reels", format: "portrait" },
  { id: "youtube_shorts", label: "YouTube Shorts", format: "portrait" },
  { id: "youtube", label: "YouTube Video", format: "landscape" },
  { id: "wedding", label: "Wedding", format: "landscape" },
  { id: "birthday", label: "Birthday", format: "portrait" },
  { id: "advert", label: "Advertisement", format: "portrait" },
  { id: "music", label: "Music Video", format: "landscape" },
  { id: "business", label: "Business", format: "landscape" },
  { id: "film", label: "Film Trailer", format: "landscape" },
  { id: "custom", label: "Custom", format: "portrait" },
] as const;

export const MODELS = [
  { id: "seedance2_5_flash", label: "Flash" },
  { id: "seedance2_5", label: "Pro" },
] as const;

export const QUALITIES = ["480p", "720p", "1080p", "4k"] as const;

export const DURATIONS = [4, 8, 12, 30] as const;

export const FORMATS = [
  { id: "portrait", label: "Portrait" },
  { id: "landscape", label: "Landscape" },
  { id: "square", label: "Square" },
] as const;

export const PACKAGES = [
  { id: "starter", price: 2, credits: 100, label: "Starter" },
  { id: "popular", price: 9, credits: 550, label: "Popular" },
  { id: "pro", price: 19, credits: 1200, label: "Pro" },
] as const;

export const PAYMENTS = [
  { id: "stripe", label: "Card - Stripe" },
  { id: "paypal", label: "PayPal" },
  { id: "momo", label: "MTN / Airtel MoMo" },
] as const;

function jsonResponse(
  statusCode: number,
  data: unknown,
  origin?: string
) {
  const allowed =
    origin && ALLOWED_ORIGINS.includes(origin.replace(/\/$/, ""));

  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...(allowed ? { "Access-Control-Allow-Origin": origin } : {}),
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      Vary: "Origin",
    },
    body: JSON.stringify(data),
  };
}

export const handler: Handler = async (event: HandlerEvent) => {
  const origin = event.headers.origin || event.headers.Origin;
  const normalizedOrigin = origin?.replace(/\/$/, "");

  if (
    !normalizedOrigin ||
    !ALLOWED_ORIGINS.includes(normalizedOrigin)
  ) {
    return jsonResponse(403, {
      error: "Origin not allowed.",
    });
  }

  if (event.httpMethod === "OPTIONS") {
    return {
      ...jsonResponse(204, {}, origin),
      body: "",
      headers: {
        ...jsonResponse(204, {}, origin).headers,
        "Access-Control-Max-Age": "86400",
      },
    };
  }

  if (event.httpMethod !== "GET" && event.httpMethod !== "POST") {
    return jsonResponse(405, {
      error: "Method not allowed.",
    }, origin);
  }

  // SECURITY LOCK:
  // Do not enable generation until authentication,
  // atomic credit reservation and private media storage
  // have been implemented and tested.

  return jsonResponse(503, {
    error: "Video generation is temporarily disabled.",
    code: "SECURITY_SETUP_REQUIRED",
    videoTypes: VIDEO_TYPES,
    models: MODELS,
    qualities: QUALITIES,
    durations: DURATIONS,
    formats: FORMATS,
    packages: PACKAGES,
    payments: PAYMENTS,
  }, origin);
};
