import { createHmac, timingSafeEqual } from "node:crypto";

type ApiRequest = {
  method?: string;
  body?: unknown;
  headers: {
    origin?: string;
  };
  query?: {
    taskId?: string | string[];
    pollToken?: string | string[];
  };
};

type ApiResponse = {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
};

type VideoModel = "seedance2_5" | "seedance2_5_flash";
type VideoQuality = "480p" | "720p" | "1080p" | "4k";
type VideoFormat = "portrait" | "landscape";

const RUNWAY_API = "https://api.dev.runwayml.com/v1";
const RUNWAY_VERSION = "2024-11-06";

const APP_ORIGIN = "https://niyigena-studio.vercel.app";

// Old task created before pollToken was introduced.
// This exception applies ONLY to this exact task ID.
const LEGACY_TASK_IDS = [
  "00106cd3-045b-4fb6-a9ca-26c0a332af1a"
];

const PRICING: Record<
  VideoModel,
  Partial<Record<VideoQuality, { rate: number; minimum: number }>>
> = {
  seedance2_5: {
    "480p": { rate: 20, minimum: 80 },
    "720p": { rate: 30, minimum: 80 },
    "1080p": { rate: 68, minimum: 80 },
    "4k": { rate: 110, minimum: 80 }
  },
  seedance2_5_flash: {
    "480p": { rate: 13, minimum: 52 },
    "720p": { rate: 20, minimum: 52 }
  }
};

const RATIOS: Record<
  VideoQuality,
  Record<VideoFormat, string>
> = {
  "480p": {
    portrait: "480:854",
    landscape: "854:480"
  },
  "720p": {
    portrait: "720:1280",
    landscape: "1280:720"
  },
  "1080p": {
    portrait: "1080:1920",
    landscape: "1920:1080"
  },
  "4k": {
    portrait: "2160:3840",
    landscape: "3840:2160"
  }
};

function createPollToken(taskId: string, secret: string) {
  const expiresAt = Math.floor(Date.now() / 1000) + 86400;

  const signature = createHmac("sha256", secret)
    .update(`${taskId}.${expiresAt}`)
    .digest("hex");

  return `${expiresAt}.${signature}`;
}

function verifyPollToken(
  taskId: string,
  token: string,
  secret: string
) {
  const parts = token.split(".");

  if (parts.length !== 2) {
    return false;
  }

  const [expiryText, signature] = parts;
  const expiresAt = Number(expiryText);

  if (
    !Number.isInteger(expiresAt) ||
    expiresAt < Math.floor(Date.now() / 1000) ||
    !/^[a-f0-9]{64}$/.test(signature || "")
  ) {
    return false;
  }

  const expected = createHmac("sha256", secret)
    .update(`${taskId}.${expiresAt}`)
    .digest("hex");

  return timingSafeEqual(
    Buffer.from(signature, "hex"),
    Buffer.from(expected, "hex")
  );
}

export default async function handler(
  req: ApiRequest,
  res: ApiResponse
) {
  const origin = req.headers?.origin;

  if (
    (req.method === "POST" && origin !== APP_ORIGIN) ||
    (req.method === "GET" && origin && origin !== APP_ORIGIN)
  ) {
    return res.status(403).json({
      error: "Request not allowed."
    });
  }

  if (req.method !== "POST" && req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed."
    });
  }

  const apiKey = process.env.RUNWAY_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "RUNWAY_API_KEY is missing on the server."
    });
  }

  const headers = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "X-Runway-Version": RUNWAY_VERSION
  };

  try {
    // =====================================
    // GENERATE VIDEO
    // =====================================

    if (req.method === "POST") {
      const body = req.body as {
        promptText?: string;
        model?: VideoModel;
        quality?: VideoQuality;
        duration?: number;
        format?: VideoFormat;
      };

      const promptText = body?.promptText?.trim();

      const model = body?.model || "seedance2_5_flash";
      const quality = body?.quality || "720p";
      const duration = body?.duration ?? 4;
      const format = body?.format || "portrait";

      if (
        !promptText ||
        promptText.length > 1000
      ) {
        return res.status(400).json({
          error: "Prompt must contain between 1 and 1000 characters."
        });
      }

      if (
        model !== "seedance2_5" &&
        model !== "seedance2_5_flash"
      ) {
        return res.status(400).json({
          error: "Unsupported video model."
        });
      }

      if (
        quality !== "480p" &&
        quality !== "720p" &&
        quality !== "1080p" &&
        quality !== "4k"
      ) {
        return res.status(400).json({
          error: "Unsupported video quality."
        });
      }

      if (
        format !== "portrait" &&
        format !== "landscape"
      ) {
        return res.status(400).json({
          error: "Unsupported video format."
        });
      }

      if (
        typeof duration !== "number" ||
        !Number.isInteger(duration) ||
        duration < 4 ||
        duration > 30
      ) {
        return res.status(400).json({
          error: "Duration must be between 4 and 30 seconds."
        });
      }

      const pricing = PRICING[model][quality];

      if (!pricing) {
        return res.status(400).json({
          error: "This quality is not supported by the selected model."
        });
      }

      const ratio = RATIOS[quality][format];

      const estimatedCredits = Math.max(
        pricing.minimum,
        duration * pricing.rate
      );

      const runwayResponse = await fetch(
        `${RUNWAY_API}/text_to_video`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            model,
            promptText,
            ratio,
            duration
          })
        }
      );

      const result = await runwayResponse.json();

      if (!runwayResponse.ok) {
        return res.status(runwayResponse.status).json(result);
      }

      if (!result.id || typeof result.id !== "string") {
        return res.status(502).json({
          error: "Runway did not return a valid task ID."
        });
      }

      const pollToken = createPollToken(result.id, apiKey);

      return res.status(200).json({
        ...result,
        estimatedCredits,
        pollToken,
        pollTokenExpiresIn: 86400,
        format,
        quality,
        model,
        duration
      });
    }

    // =====================================
    // CHECK VIDEO STATUS
    // =====================================

    if (req.method === "GET") {
      const taskId = req.query?.taskId;
      const pollToken = req.query?.pollToken;

      if (
        typeof taskId !== "string" ||
        !/^[a-zA-Z0-9_-]{1,128}$/.test(taskId)
      ) {
        return res.status(400).json({
          error: "A valid taskId is required."
        });
      }

      const isLegacyTask =
        LEGACY_TASK_IDS.includes(taskId);

      const hasValidToken =
        typeof pollToken === "string" &&
        verifyPollToken(taskId, pollToken, apiKey);

      if (!isLegacyTask && !hasValidToken) {
        return res.status(403).json({
          error: "Invalid or expired video access token."
        });
      }

      const runwayResponse = await fetch(
        `${RUNWAY_API}/tasks/${encodeURIComponent(taskId)}`,
        {
          method: "GET",
          headers
        }
      );

      const result = await runwayResponse.json();

      return res.status(runwayResponse.status).json(result);
    }

  } catch {
    return res.status(500).json({
      error: "Could not communicate with Runway."
    });
  }

  return res.status(405).json({
    error: "Method not allowed."
  });
}
