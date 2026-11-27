import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import explainRuleHandler from "../api/ai/explain-rule.js";
import cloudAuditSyncHandler from "../api/cloud/audit-sync.js";

const PORT = Number(process.env.PORT || 8080);
const DIST_DIR = path.resolve(process.cwd(), "dist");

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function applySecurityHeaders(res: ServerResponse): void {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self';"
  );
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), interest-cohort=()"
  );
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    // Reject oversized API payloads (> 16 KB) since only generic metadata is permitted
    if (totalBytes > 16 * 1024) {
      throw new Error("PAYLOAD_TOO_LARGE");
    }
    chunks.push(buf);
  }
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf-8"));
}

function createResponseAdapter(res: ServerResponse): VercelResponse {
  const adapter = {
    setHeader(name: string, value: string | string[]) {
      res.setHeader(name, value);
      return adapter;
    },
    status(code: number) {
      res.statusCode = code;
      return adapter;
    },
    json(payload: unknown) {
      if (!res.headersSent) {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
      }
      res.end(JSON.stringify(payload));
      return adapter;
    },
  };
  return adapter as unknown as VercelResponse;
}

const server = createServer(async (req, res) => {
  applySecurityHeaders(res);
  const urlPath = (req.url || "/").split("?")[0];

  if (urlPath === "/api/ai/explain-rule" || urlPath === "/api/cloud/audit-sync") {
    let body: unknown = {};
    if (req.method === "POST") {
      try {
        body = await readJsonBody(req);
      } catch (err) {
        const isTooLarge = err instanceof Error && err.message === "PAYLOAD_TOO_LARGE";
        res.statusCode = isTooLarge ? 413 : 400;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(
          JSON.stringify({
            success: false,
            error: isTooLarge ? "PAYLOAD_TOO_LARGE" : "INVALID_JSON",
          })
        );
        return;
      }
    }

    const adaptedReq = {
      method: req.method,
      headers: req.headers,
      body,
    } as unknown as VercelRequest;
    const adaptedRes = createResponseAdapter(res);

    if (urlPath === "/api/ai/explain-rule") {
      await explainRuleHandler(adaptedReq, adaptedRes);
    } else {
      await cloudAuditSyncHandler(adaptedReq, adaptedRes);
    }
    return;
  }

  // Static SPA serving from dist/
  const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
  let targetFile = path.join(DIST_DIR, safePath === "/" ? "index.html" : safePath);
  if (!existsSync(targetFile) || !path.extname(targetFile)) {
    targetFile = path.join(DIST_DIR, "index.html");
  }

  try {
    const content = await readFile(targetFile);
    const ext = path.extname(targetFile);
    res.setHeader("Content-Type", MIME_TYPES[ext] || "application/octet-stream");
    res.statusCode = 200;
    res.end(content);
  } catch {
    res.statusCode = 404;
    res.end("Not Found");
  }
});

server.listen(PORT, () => {
  console.log(`PrivacyShield Cloud Run server listening on port ${PORT}`);
});
