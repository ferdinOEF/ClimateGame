import type { IncomingMessage, ServerResponse } from "node:http";
import { gunzipSync } from "node:zlib";
import { prepareBoard, type FestaSceneData } from "@core/festa/board";
import { prepareDay, type FestaDay } from "@core/festa/rules";
import { neonSql, type ServerEnv } from "../db";
import type { Reply } from "../handlers";
import { getFestaBoard, postFestaBoard, type FestaCtx } from "./handlers";

/**
 * Section 42.6: the Vercel Node function api/festa-board.js, as a request adapter around server/festa/handlers.ts.
 * Bundled by tools/festa/buildApi.ts into api/_lib/festa.mjs, its own bundle, with the Festa board's data inside (the
 * parts of public/festa/scene.json the rules read, and height.bin, gzipped), so a replay needs no file and no fetch.
 *
 * Unlike Panjim's bundle it makes no table: Section 43.5 keeps every Festa record in Panjim's own tables under the tag
 * FestaDoPovo26 (server/festa/handlers.ts). With no database the board answers offline and the game plays the same.
 */
type Req = IncomingMessage & { body?: unknown };

declare const __FESTA_SCENE__: string;
declare const __FESTA_HEIGHTS__: string;

let cachedDay: FestaDay | null = null;

/** The day with nothing built, made once per function instance (about a second). */
export function festaDay(): FestaDay {
  if (!cachedDay) {
    const scene = JSON.parse(__FESTA_SCENE__) as FestaSceneData;
    const raw = gunzipSync(Buffer.from(__FESTA_HEIGHTS__, "base64"));
    const heights = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
    cachedDay = prepareDay(prepareBoard(scene, heights));
  }
  return cachedDay;
}

const MAX_BODY = 16 * 1024;

async function readBody(req: Req): Promise<Record<string, unknown>> {
  let raw: unknown = req.body;
  if (raw === undefined) {
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) {
      size += (chunk as Buffer).length;
      if (size > MAX_BODY) return {};
      chunks.push(chunk as Buffer);
    }
    raw = Buffer.concat(chunks).toString("utf8");
  }
  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch {
      return {};
    }
  }
  return raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
}

function clientIp(req: Req): string {
  const forwarded = req.headers["x-forwarded-for"];
  const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0]?.trim();
  return first || (req.headers["x-real-ip"] as string | undefined) || req.socket?.remoteAddress || "unknown";
}

function send(res: ServerResponse, reply: Reply): void {
  res.statusCode = reply.status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  res.end(JSON.stringify(reply.body));
}

export function festaContext(req: Req, env: ServerEnv = process.env as ServerEnv): FestaCtx {
  return { sql: neonSql(env), env, ip: clientIp(req), now: new Date(), day: festaDay };
}

export async function festaBoardHandler(req: Req, res: ServerResponse): Promise<void> {
  try {
    const ctx = festaContext(req);
    if (req.method === "GET") return send(res, await getFestaBoard(ctx, Object.fromEntries(new URL(req.url ?? "/", "http://localhost").searchParams.entries())));
    if (req.method === "POST") return send(res, await postFestaBoard(ctx, await readBody(req)));
    send(res, { status: 405, body: { error: "method" } });
  } catch (error) {
    // The database refused: the game carries on as offline.
    console.error("festa api error", error instanceof Error ? error.message : error);
    send(res, { status: 503, body: { offline: true } });
  }
}
