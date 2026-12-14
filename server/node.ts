import { createServer } from "node:http";
import { Readable } from "node:stream";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import { resolve, extname } from "node:path";
import { store, Problem, requireThat } from "./store.ts";
import type { Query, Objects } from "./store.ts";
import type { Config } from "./meta.ts";
import { api } from "./api.ts";
export async function database(url: string) {
  if (url.startsWith("sqlite:")) {
    const { DatabaseSync } = await import("node:sqlite");
    const db = new DatabaseSync(url.slice(7));
    db.exec("PRAGMA busy_timeout=5000");
    const query: Query = async (sql, ...args) => db.prepare(sql).all(...args);
    return { query, close: () => db.close() };
  }
  requireThat(/^postgres(ql)?:\/\//.test(url), 500, "Database URL required");
  const driver = "pg";
  const { Pool } = await import(driver);
  const pool = new Pool({
    connectionString: url,
    max: 5,
    connectionTimeoutMillis: 5000,
  });
  pool.on("error", () => console.error("Database connection unavailable"));
  const query: Query = async (sql, ...args) => {
    let i = 0;
    return (
      await pool.query(
        sql.replace(/\?/g, () => "$" + ++i),
        args,
      )
    ).rows;
  };
  return { query, close: () => pool.end() };
}
export async function privateObjects(dir: string): Promise<Objects> {
  const root = resolve(dir);
  requireThat(
    !root.startsWith(resolve("dist")) && !root.startsWith(resolve("public")),
  );
  await mkdir(root, { recursive: true, mode: 0o700 });
  const file = (id: string) => {
    requireThat(/^[a-f0-9-]{36}$/.test(id));
    return resolve(root, id);
  };
  return {
    put: async (id, data) => writeFile(file(id), data, { mode: 0o600 }),
    get: async (id) => readFile(file(id)),
  };
}
export function mp3(data: Uint8Array): Promise<Uint8Array> {
  return new Promise((ok, fail) => {
    const proc = spawn(
      "ffmpeg",
      [
        "-nostdin",
        "-loglevel",
        "error",
        "-protocol_whitelist",
        "pipe",
        "-format_whitelist",
        "matroska,webm,mov,mp4,m4a,3gp,3g2,mj2,ogg,wav,mp3,aac,flac",
        "-i",
        "pipe:0",
        "-map_metadata",
        "-1",
        "-vn",
        "-ac",
        "1",
        "-ar",
        "24000",
        "-t",
        "121",
        "-codec:a",
        "libmp3lame",
        "-b:a",
        "64k",
        "-f",
        "mp3",
        "pipe:1",
      ],
      {
        timeout: 20000,
        env: { PATH: process.env.PATH },
        stdio: ["pipe", "pipe", "ignore"],
      },
    );
    const chunks: Buffer[] = [];
    proc.stdout.on("data", (b) => chunks.push(b));
    proc.stdin.on("error", () => {});
    proc.on("error", () =>
      fail(new Problem(503, "Audio converter unavailable")),
    );
    proc.on("close", (code) => {
      const b = Buffer.concat(chunks);
      if (code || b.length < 1000 || b.length > 965000)
        fail(
          new Problem(415, "Invalid recording or audio exceeds two minutes"),
        );
      else ok(b);
    });
    proc.stdin.end(data);
  });
}
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg",
  ".ttf": "font/ttf",
  ".woff": "font/woff",
};
export async function start() {
  const env = process.env as unknown as Config;
  requireThat(
    /^https:\/\//.test(env.APP_ORIGIN) &&
      env.LIVE_KEY?.length >= 32 &&
      env.SESSION_SECRET?.length >= 32 &&
      env.LIVE_AGENT &&
      ["KH", "VN", "LA"].includes(env.MARKET) &&
      /^\d+$/.test(env.META_PAGE_ID) &&
      /^\d+$/.test(env.META_APP_ID),
    500,
    "Missing required test configuration",
  );
  const objects = await privateObjects(
    process.env.MEDIA_DIR || ".private/objects",
  );
  const sql = await database(process.env.DATABASE_URL || "");
  const scope = [
    env.META_APP_ID,
    env.META_PAGE_ID,
    env.LIVE_AGENT,
    env.MARKET,
    env.TEST_PSID || "paired",
  ].join("/");
  const db = await store(sql.query, scope);
  const app = api(env, db, objects, mp3);
  setInterval(
    () => void app.work().catch(() => console.error("Media job deferred")),
    3000,
  ).unref();
  const server = createServer(async (req, res) => {
    try {
      const path = new URL(req.url || "/", env.APP_ORIGIN).pathname;
      if (
        path.startsWith("/api/") ||
        path.startsWith("/webhooks/") ||
        path === "/healthz"
      ) {
        const url = env.APP_ORIGIN + req.url;
        const init: any = {
          method: req.method,
          headers: req.headers,
          duplex: "half",
        };
        if (req.method !== "GET" && req.method !== "HEAD")
          init.body = Readable.toWeb(req);
        const response = await app.handle(new Request(url, init));
        res.writeHead(response.status, Object.fromEntries(response.headers));
        if (!response.body) {
          res.end();
          return;
        }
        const stream = Readable.fromWeb(response.body as any);
        res.on("close", () => stream.destroy());
        stream.on("error", () => res.destroy());
        stream.pipe(res);
        return;
      }
      const asset = ["/", "/live", "/demo"].includes(path)
        ? "/index.html"
        : path;
      if (
        req.method !== "GET" ||
        !/^\/(fonts\/)?[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(asset) ||
        !mime[extname(asset)]
      ) {
        res.writeHead(404).end();
        return;
      }
      const file = await readFile(resolve("dist", asset.slice(1)));
      res
        .writeHead(200, {
          "Content-Type": mime[extname(asset)],
          "Cache-Control": "no-store",
          "Referrer-Policy": "no-referrer",
          "Permissions-Policy": "microphone=(self), camera=()",
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy":
            "default-src 'self'; style-src 'self' 'unsafe-inline'; media-src 'self' blob:; img-src 'self' data: blob:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'",
        })
        .end(file);
    } catch {
      if (!res.headersSent) res.writeHead(404);
      res.end();
    }
  });
  server.listen(
    Number(process.env.PORT || 3000),
    process.env.HOST || "127.0.0.1",
  );
}
if (import.meta.main) await start();
