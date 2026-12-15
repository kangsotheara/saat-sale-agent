import { api } from "./api.ts";
import { store, sign, bytes, requireThat } from "./store.ts";
import type { Objects, Query } from "./store.ts";
import type { Config } from "./meta.ts";
declare const STATIC_FILES: Record<string, [string, string]>;
type Binding = {
  prepare: (sql: string) => any;
  batch: (statements: any[]) => Promise<any[]>;
};
type Context = { waitUntil: (p: Promise<any>) => void };
const origin = "https://saat-agent-messenger.kangsotheara.workers.dev";
const page = "1040155549177218",
  appId = "1811359566592745";
const security = {
  "Content-Security-Policy":
    "default-src 'self'; style-src 'self' 'unsafe-inline'; media-src 'self' blob:; img-src 'self' data: blob:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Permissions-Policy": "microphone=(self), camera=()",
};
export async function edgeStore(DB: Binding, scope: string) {
  const q: Query = async (sql, ...args) => {
    const statement = DB.prepare(sql);
    return (await (args.length ? statement.bind(...args) : statement).all())
      .results;
  };
  const db = await store(q, scope);
  await q(
    "CREATE TABLE IF NOT EXISTS media_objects (id TEXT, part INTEGER, data BLOB NOT NULL, PRIMARY KEY(id,part))",
  );
  const obj: Objects = {
    async put(id, data) {
      const batch = [
        DB.prepare("DELETE FROM media_objects WHERE id=?").bind(id),
      ];
      for (let i = 0; i < data.length; i += 512000)
        batch.push(
          DB.prepare(
            "INSERT INTO media_objects(id,part,data) VALUES(?,?,?)",
          ).bind(id, i, data.slice(i, i + 512000).buffer),
        );
      await DB.batch(batch);
    },
    async get(id) {
      const chunks = await DB.prepare(
        "SELECT data FROM media_objects WHERE id=? ORDER BY part",
      )
        .bind(id)
        .raw();
      requireThat(chunks.length, 404);
      return new Uint8Array(
        await new Blob(
          chunks.map(([v]: any) => new Uint8Array(v)),
        ).arrayBuffer(),
      );
    },
  };
  return { db, obj };
}
export default {
  async fetch(
    request: Request,
    bindings: Partial<Config> & { DB: Binding },
    ctx: Context,
  ) {
    const url = new URL(request.url);
    if (url.origin !== origin)
      return new Response("Unavailable", { status: 404 });
    if (url.pathname === "/") return Response.redirect(origin + "/live", 302);
    const frame = url.pathname === "/inbox-frame";
    const asset = frame ? "/live" : url.pathname;
    if (Object.hasOwn(STATIC_FILES, asset) && request.method === "GET") {
      const [type, content] = STATIC_FILES[asset];
      const headers = { ...security, "Content-Type": type };
      if (frame) {
        headers["Content-Security-Policy"] = security["Content-Security-Policy"].replace(
          "frame-ancestors 'none'", "frame-ancestors https://kangsotheara.github.io",
        );
      }
      const zipped = Uint8Array.from(atob(content), (c) => c.charCodeAt(0));
      const stream = new Blob([zipped])
        .stream()
        .pipeThrough(new DecompressionStream("gzip"));
      return new Response(stream, { headers });
    }
    if (
      !url.pathname.startsWith("/api/") &&
      url.pathname !== "/webhooks/meta" &&
      url.pathname !== "/healthz"
    )
      return new Response("Not found", { status: 404 });
    if (!bindings.DB)
      return new Response("Storage unavailable", { status: 503 });
    const key = bindings.LIVE_KEY || "";
    const env: Config = {
      APP_ORIGIN: origin,
      MARKET: bindings.MARKET || "KH",
      LIVE_AGENT: bindings.LIVE_AGENT || "Sotheara",
      LIVE_KEY: key,
      META_PAGE_ID: page,
      META_APP_ID: appId,
      META_APP_SECRET: bindings.META_APP_SECRET || "",
      META_PAGE_ACCESS_TOKEN: bindings.META_PAGE_ACCESS_TOKEN || "",
      META_VERIFY_TOKEN:
        bindings.META_VERIFY_TOKEN ||
        (bindings.META_APP_SECRET
          ? await sign(bindings.META_APP_SECRET, bytes("verify:" + origin))
          : ""),
      SESSION_SECRET: key ? await sign(key, bytes("session:" + origin)) : "",
      TEST_PSID: bindings.TEST_PSID,
    };
    const scope = [
      appId,
      page,
      env.LIVE_AGENT,
      env.MARKET,
      env.TEST_PSID || "paired",
    ].join("/");
    const { db, obj } = await edgeStore(bindings.DB, scope);
    // This Worker accepts browser-encoded MP3. Facebook inbound audio keeps its original format.
    const handler = api(env, db, obj, async (data) => data);
    if (url.pathname === "/api/login" || url.pathname === "/api/device/activate") {
      const bucket = Math.floor(Date.now() / 60000);
      await bindings.DB.prepare(
        "CREATE TABLE IF NOT EXISTS login_limits (slot INTEGER PRIMARY KEY, attempts INTEGER)",
      ).run();
      const limit = await bindings.DB.prepare(
        "INSERT INTO login_limits(slot,attempts) VALUES(?,1) ON CONFLICT(slot) DO UPDATE SET attempts=attempts+1 RETURNING attempts",
      )
        .bind(bucket)
        .first();
      if (limit.attempts > 12)
        return Response.json(
          { error: "Try again in one minute" },
          { status: 429 },
        );
    }
    if (
      url.pathname.endsWith("/audio") &&
      request.method === "POST" &&
      request.headers.get("content-type") !== "audio/mpeg"
    )
      return new Response(null, { status: 415 });
    const result = await handler.handle(request);
    if (
      result.ok &&
      (url.pathname === "/webhooks/meta" ||
        url.pathname === "/api/conversations")
    )
      ctx.waitUntil(handler.work().catch(() => {}));
    return result;
  },
};
