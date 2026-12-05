
type ApiRequest = {
  method?: string;
  body?: unknown;
  headers: {
    origin?: string;
  };
  query?: {
    taskId?: string | string[];
  };
};

type ApiResponse = {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
};

const RUNWAY_API = "https://api.dev.runwayml.com/v1";
const RUNWAY_VERSION = "2024-11-06";
const APP_ORIGIN = "https://niyigena-studio.vercel.app";

export default async function handler(
  req: ApiRequest,
  res: ApiResponse
) {
  const origin = req.headers.origin;

  if (
  (req.method === "POST" && origin !== APP_ORIGIN) ||
  (req.method === "GET" && origin && origin !== APP_ORIGIN)
) {
  return res.status(403).json({
    error: "Request not allowed."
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
    if (req.method === "POST") {
      const body = req.body as {
        promptText?: string;
      };

      const promptText = body?.promptText?.trim();

      if (
        !promptText ||
        promptText.length > 1000
      ) {
        return res.status(400).json({
          error: "Prompt must contain between 1 and 1000 characters."
        });
      }
      
        
          
      
      
      const runwayResponse = await fetch(
        `${RUNWAY_API}/text_to_video`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            model: "seedance2_5",
            promptText,
            ratio: "720:1280",
            duration: 5
          })
        }
      );

      const result = await runwayResponse.json();

      return res.status(runwayResponse.status).json(result);
    }

    if (req.method === "GET") {
      const taskId = req.query?.taskId;

      if (
        typeof taskId !== "string" ||
        !/^[a-zA-Z0-9_-]+$/.test(taskId)
      ) {
        return res.status(400).json({
          error: "A valid taskId is required."
        });
      }
           
      if (taskId !== "00106cd3-045b-4fb6-a9ca-26c0a332af1a") {
        return res.status(403).json({
          error: "Task not allowed."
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

    return res.status(405).json({
      error: "Method not allowed."
    });
  } catch {
    return res.status(500).json({
      error: "Could not communicate with Runway."
    });
  }
}
