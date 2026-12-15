import {
  bytes,
  sign,
  limited,
  requireThat,
  Problem,
  equal,
  digest,
} from "./store.ts";
import type { State, DB, Objects, Message, Media } from "./store.ts";
import { meta, day, version } from "./meta.ts";
import type { Config, Convert } from "./meta.ts";
import { ingest, edit, receipts } from "./lead.ts";

const json = (v: any, status = 200) => Response.json(v, { status });
const cleanMedia = ({ kind, id, mime, failed }: Media) => ({
  kind,
  id,
  mime,
  failed,
});
const publicMessage = ({
  id,
  at,
  out,
  text,
  media,
  status,
  reason,
}: Message) => ({
  id,
  at,
  out,
  body: text,
  media: media.map(cleanMedia),
  status,
  reason,
  channel: "Messenger",
});
const parse = (raw: Uint8Array) => {
  try {
    return JSON.parse(new TextDecoder().decode(raw));
  } catch {
    throw new Problem(400, "Invalid JSON");
  }
};
const input = async (req: Request) => parse(await limited(req.body, 65536));
const nonce = () => crypto.randomUUID().replaceAll("-", "");
export function api(
  env: Config,
  db: DB,
  objects: Objects,
  convert: Convert,
  http: typeof fetch = (...args) => fetch(...args),
) {
  const graph = meta(env, objects, convert, http);
  const page = env.META_PAGE_ID,
    origin = env.APP_ORIGIN;
  const configured = !!(
    env.META_APP_ID &&
    env.META_APP_SECRET &&
    page &&
    env.META_PAGE_ACCESS_TOKEN &&
    env.META_VERIFY_TOKEN?.length >= 24
  );
  const cookie = "__Host-saat";
  const frameCookie = "__Host-saat-inbox";
  const framePolicy = "; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=";
  let throttled = 0,
    reset = 0;
  function readCookie(req: Request, name: string) {
    return (
      req.headers
        .get("cookie")
        ?.split(/; */)
        .find((v) => v.startsWith(name + "="))
        ?.split("=")[1] || ""
    );
  }
  async function session(req: Request, primaryOnly = false) {
    const primary = readCookie(req, cookie);
    const framed = !primary && !primaryOnly && req.headers.get("sec-fetch-site") === "same-origin";
    const raw = framed ? readCookie(req, frameCookie) : primary;
    if (!raw) return false;
    // Honor an already-approved legacy browser only until its original expiry.
    if (framed && !raw.includes(".")) {
      const { state } = await db.read();
      const active = state.inboxSession;
      return !!(state.session && active && active.expires > Date.now() &&
        equal(active.hash, await digest(raw)));
    }
    const [id, expires, mac] = raw.split(".");
    return !!(
      id &&
      Number(expires) > Date.now() &&
      equal(
        mac,
        await sign(
          env.SESSION_SECRET,
          bytes([framed ? "frame:" + env.LIVE_AGENT : env.LIVE_AGENT, id, expires].join(".")),
        ),
      ) &&
      equal(await digest(id), (await db.read()).state.session || "")
    );
  }
  function view(s: State) {
    const info = s.connection || {};
    return {
      app: env.META_APP_ID,
      page,
      name: info.name,
      picture: info.picture,
      market: env.MARKET,
      agent: env.LIVE_AGENT,
      token:
        info.valid === false
          ? "Check failed"
          : !info.checked
            ? "Untested"
            : info.expires && info.expires <= Date.now()
              ? "Expired"
              : "Valid at last check",
      pageChecked: !!info.pageChecked,
      permissions: info.scopes || [],
      fields: info.fields || [],
      lastMessage: s.received,
      verified: s.verified,
      lastWebhook: s.lastWebhook,
      sync: info.checked,
      paired: !!s.psid,
      version,
      configured,
      error: info.error,
      ready: Boolean(
        configured &&
          s.verified &&
          info.ready &&
          info.valid &&
          (!info.expires || info.expires > Date.now()),
      ),
    };
  }
  async function check(provision = false) {
    requireThat(configured, 503, "Server configuration incomplete");
    try {
      const result = await graph.check(provision);
      await db.update((s) => {
        s.connection = result;
      });
    } catch (e) {
      await db.update((s) => {
        s.connection = {
          ...s.connection,
          valid: false,
          ready: false,
          error: e instanceof Problem ? e.message : "Meta check unavailable",
        };
      });
    }
    return view((await db.read()).state);
  }
  // Retry downloads from a durable queue, keeping expiring CDN URLs entirely server-side.
  let busy = false;
  async function work() {
    if (busy) return;
    busy = true;
    try {
      const { state } = await db.read();
      if (state.psid && state.lead && !state.profileTried) {
        const p = await graph.profile(state.psid).catch(() => null);
        await db.update((s) => {
          s.profileTried = true;
          if (p?.name && s.lead.name === "Messenger customer")
            s.lead.name = p.name;
          if (p?.picture) s.lead.picture = p.picture;
        });
      }
      for (const m of state.messages) {
        if (m.status === "sending" && Date.now() - m.at > 90000)
          await db.update((s) => {
            const stale = s.messages.find((x) => x.id === m.id);
            if (stale?.status === "sending") {
              stale.status = "unknown";
              stale.reason = "Check Messenger before resending.";
            }
          });
        for (const media of m.media) {
          if (!media.pending || (media.retryAt || 0) > Date.now()) continue;
          let saved: Media;
          try {
            saved = await graph.download(media.pending, media.kind, media.id);
          } catch {
            const attempts = (media.attempts || 0) + 1;
            saved =
              attempts >= 4
                ? { id: media.id, kind: media.kind, failed: true }
                : {
                    ...media,
                    attempts,
                    retryAt: Date.now() + 2000 * 2 ** attempts,
                  };
          }
          await db.update((s) => {
            const entry = s.messages.find((x) => x.id === m.id);
            if (entry)
              entry.media = entry.media.map((a) =>
                a.id === media.id && a.pending ? saved : a,
              );
          });
        }
      }
    } finally {
      busy = false;
    }
  }
  async function webhook(req: Request, url: URL) {
    requireThat(
      env.META_VERIFY_TOKEN?.length >= 24 && env.META_APP_SECRET && page,
      503,
    );
    if (req.method === "GET") {
      const p = url.searchParams,
        challenge = p.get("hub.challenge");
      requireThat(
        p.get("hub.mode") === "subscribe" &&
          equal(p.get("hub.verify_token") || "", env.META_VERIFY_TOKEN) &&
          challenge,
        403,
        "Verification failed",
      );
      await db.update((s) => {
        s.verified = Date.now();
      });
      return new Response(challenge);
    }
    requireThat(req.method === "POST", 405);
    const raw = await limited(req.body, 2 * 1024 * 1024);
    requireThat(
      equal(
        req.headers.get("x-hub-signature-256") || "",
        "sha256=" + (await sign(env.META_APP_SECRET, raw)),
      ),
      403,
      "Invalid signature",
    );
    const body = parse(raw);
    if (body?.object !== "page" || !Array.isArray(body.entry))
      return new Response("OK");
    for (const entry of body.entry) {
      if (entry?.id !== page || !Array.isArray(entry.messaging)) continue;
      for (const event of entry.messaging) {
        if (
          event?.recipient?.id !== page ||
          !/^\d+$/.test(event.sender?.id) ||
          event.message?.is_echo
        )
          continue;
        const proof =
          typeof event.message?.text === "string"
            ? await digest(event.message.text.trim())
            : "";
        await db.update((s) => {
          if (!s.psid && env.TEST_PSID) s.psid = env.TEST_PSID;
          if (
            !s.psid &&
            s.pair &&
            s.pair.expires > Date.now() &&
            equal(proof, s.pair.digest)
          ) {
            s.psid = event.sender.id;
            delete s.pair;
            s.lastWebhook = Date.now();
            return;
          }
          if (s.psid !== event.sender.id) return;
          s.lastWebhook = Date.now();
          if (event.message?.text?.startsWith?.("SAAT-PAIR-")) return;
          ingest(s, env, event);
        });
      }
    }
    return new Response("EVENT_RECEIVED");
  }
  async function post(req: Request, mode: string, thread: string) {
    const id = req.headers.get("idempotency-key") || "";
    requireThat(/^[0-9a-f-]{36}$/i.test(id));
    const { state } = await db.read();
    const previous = state.messages.find((x) => x.id === id && x.out);
    if (previous) return json(publicMessage(previous));
    requireThat(
      state.received && Date.now() - state.received < day - 60000,
      409,
      "Reply window closed. Wait for another customer message.",
    );
    requireThat(
      (await check()).ready,
      409,
      "Test the connection in Tools before replying.",
    );
    let text = "",
      media: Media[] = [];
    if (mode === "messages") {
      const v = (await input(req))?.text;
      requireThat(typeof v === "string" && v.trim() && v.length <= 2000);
      text = v.trim();
    } else {
      const data = await limited(req.body, 10 * 1024 * 1024);
      const mime = req.headers.get("content-type")?.split(";")[0] || "";
      requireThat(
        data.length &&
          (mode === "audio"
            ? mime.startsWith("audio/")
            : [
                "image/jpeg",
                "image/png",
                "image/gif",
                "image/webp",
                "application/pdf",
                "video/mp4",
              ].includes(mime)),
        415,
      );
      const kind =
        mode === "audio"
          ? "audio"
          : mime.startsWith("image/")
            ? "image"
            : mime === "video/mp4"
              ? "video"
              : "file";
      media = [await graph.save(data, kind, mime, crypto.randomUUID())];
    }
    const reservation = await db.update((s) => {
      requireThat(
        s.lead?.id === thread &&
          s.psid === state.psid &&
          s.received &&
          Date.now() - s.received < day - 60000,
        409,
        "Reply window closed",
      );
      const old = s.messages.find((x) => x.id === id);
      if (old) return publicMessage(old);
      s.messages.push({
        id,
        out: true,
        at: Date.now(),
        text,
        media,
        status: "sending",
      });
      return null;
    });
    if (reservation) return json(reservation);
    let mid: string | undefined, reason: string | undefined;
    try {
      mid = await graph.send(state.psid!, text, media[0]);
    } catch (e) {
      reason =
        e instanceof Problem
          ? e.message
          : "Send outcome unknown. Check Messenger before retrying.";
    }
    return json(
      await db.update((s) => {
        const m = s.messages.find((x) => x.id === id)!;
        m.status = mid
          ? "sent"
          : reason?.includes("unknown")
            ? "unknown"
            : "failed";
        m.mid = mid;
        m.reason = reason;
        if (mid && s.lead.stage === "Reviewed") s.lead.stage = "Contacted";
        receipts(s);
        return publicMessage(m);
      }),
    );
  }
  function events(req: Request) {
    const enc = new TextEncoder();
    let timer: ReturnType<typeof setTimeout>,
      closed = false;
    const stream = new ReadableStream({
      start(controller) {
        const start = Date.now();
        let rev = -1;
        async function tick() {
          if (closed) return;
          try {
            if (
              req.signal.aborted ||
              Date.now() - start > 35000 ||
              !(await session(req))
            ) {
              controller.close();
              return;
            }
            const row = await db.read();
            if (closed) return;
            controller.enqueue(
              enc.encode(
                row.rev !== rev
                  ? "data: " + row.rev + "\n\n"
                  : ": heartbeat\n\n",
              ),
            );
            rev = row.rev;
            timer = setTimeout(tick, 2000);
          } catch {
            if (!closed) controller.close();
          }
        }
        void tick();
      },
      cancel() {
        closed = true;
        clearTimeout(timer);
      },
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "X-Accel-Buffering": "no",
      },
    });
  }
  const ticketHash = (ticket: string) => sign(env.SESSION_SECRET, bytes("device:" + ticket));

  async function issueSession(framed: boolean, remember: boolean, ticket?: string, migrate?: string) {
    const seconds = remember ? 30 * 86400 : 8 * 3600;
    const id = nonce(), expires = Date.now() + seconds * 1000;
    const mac = await sign(env.SESSION_SECRET,
      bytes([framed ? "frame:" + env.LIVE_AGENT : env.LIVE_AGENT, id, expires].join(".")));
    const hash = await digest(id);
    await db.update(s => {
      if (migrate) requireThat(!s.deviceMode && equal(s.session || "", migrate), 409);
      if (ticket) requireThat(s.deviceInvite && s.session && s.deviceInvite.until > Date.now()
        && equal(ticket, s.deviceInvite.hash), 401, "This link expired or was already used. Request a new link.");
      s.session = hash;
      s.deviceMode = remember ? "remember" : "temporary";
      delete s.deviceInvite;
      delete s.inboxGrant;
      delete s.inboxSession;
    });
    const res = json({ok:true});
    res.headers.set("Set-Cookie",
      (framed ? frameCookie : cookie) + "=" + [id, expires, mac].join(".") +
      (framed ? framePolicy : "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=") + seconds);
    return res;
  }
  async function route(req: Request) {
    const url = new URL(req.url),
      p = url.pathname,
      method = req.method;
    if (p === "/webhooks/meta") return webhook(req, url);
    if (p === "/healthz" && method === "GET") {
      await db.read();
      return json({ ok: true });
    }
    requireThat(
      url.origin === origin &&
        env.LIVE_KEY?.length >= 32 &&
        env.SESSION_SECRET?.length >= 32 &&
        env.LIVE_AGENT,
      503,
      "Private server not configured",
    );
    if (method !== "GET")
      requireThat(
        req.headers.get("origin") === origin &&
          req.headers.get("x-saat-mode") === "live",
        403,
      );
    if (p === "/api/login" && method === "POST") {
      if (reset < Date.now()) {
        reset = Date.now() + 60000;
        throttled = 0;
      }
      requireThat(++throttled <= 10, 429, "Try again in one minute");
      const body = await input(req);
      requireThat(
        typeof body.key === "string" &&
          equal(await digest(body.key), await digest(env.LIVE_KEY)),
        401,
        "Invalid sign-in",
      );
      const framed = body.embedded === true;
      if (framed) requireThat(req.headers.get("sec-fetch-site") === "same-origin", 403);
      return issueSession(framed, framed && body.remember === true);
    }
    if (p === "/api/device/activate" && method === "POST") {
      requireThat(req.headers.get("sec-fetch-site") === "same-origin", 403);
      const { ticket } = await input(req);
      requireThat(typeof ticket === "string" && /^[a-f0-9]{64}$/.test(ticket), 400);
      // The conditional DB write consumes the ticket and replaces the old session together.
      return issueSession(true, true, await ticketHash(ticket));
    }
    requireThat(await session(req), 401, "Sign in to SAAT Sale Agent");
    if (method === "POST" && p === "/api/device/invite") {
      requireThat(await session(req, true), 403);
      const current = await digest(readCookie(req, cookie).split(".")[0]);
      const ticket = nonce() + nonce();
      const hash = await ticketHash(ticket);
      const until = Date.now() + 5 * 60000;
      await db.update(s => {
        requireThat(equal(current, s.session || ""), 401);
        s.deviceInvite = { hash, until };
      });
      return json({ ticket, until });
    }
    if (method === "POST" && p === "/api/device/resume") {
      requireThat(!readCookie(req, cookie) && req.headers.get("sec-fetch-site") === "same-origin", 403);
      const raw = readCookie(req, frameCookie);
      const [id] = raw.split(".");
      const state = (await db.read()).state;
      // Only migrate existing eight-hour embedded sessions once. Never refresh
      // the absolute expiry or override an explicit shared-browser choice.
      if (state.deviceMode || !raw.includes(".") || !equal(await digest(id), state.session || ""))
        return json({ok:true});
      return issueSession(true, true, undefined, state.session);
    }
    if (method === "POST" && p === "/api/logout") {
      await db.update((s) => {
        delete s.session;
        delete s.deviceMode;
        delete s.deviceInvite;
        delete s.inboxGrant;
        delete s.inboxSession;
      });
      const res = json({ ok: true });
      res.headers.set(
        "Set-Cookie",
        readCookie(req, frameCookie)
          ? frameCookie + "=" + framePolicy + "0"
          : cookie + "=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0",
      );
      return res;
    }
    if (method === "GET" && p === "/api/events") return events(req);
    const { state: s, rev } = await db.read();
    if (p === "/api/integrations/meta/status" && method === "GET")
      return json(view(s));
    if (p === "/api/integrations/meta/connect" && method === "POST")
      { requireThat(await session(req, true), 403); return json(await check(true)); }
    if (p === "/api/integrations/meta/test" && method === "POST")
      return json(await check());
    if (p === "/api/integrations/meta/pair" && method === "POST") {
      requireThat(await session(req, true), 403);
      requireThat(
        !env.TEST_PSID && !s.psid && view(s).ready,
        409,
        "Check connection or existing pairing",
      );
      const code = "SAAT-PAIR-" + nonce(),
        hash = await digest(code);
      await db.update((x) => {
        requireThat(!x.psid, 409);
        x.pair = { digest: hash, expires: Date.now() + 300000 };
      });
      return json({ code });
    }
    const r = s.lead;
    if (method === "GET" && p === "/api/conversations") {
      const unread = s.messages.filter((m) => !m.out && !m.seen).length;
      const last = s.messages.at(-1);
      return json({
        rev,
        rows:
          r && r.agent === env.LIVE_AGENT
            ? [
                {
                  ...r,
                  unread,
                  lastInbound: s.received,
                  waiting:
                    !last?.out || ["unknown", "failed"].includes(last.status),
                  messages: last ? [publicMessage(last)] : [],
                },
              ]
            : [],
      });
    }
    if (method === "GET" && p.startsWith("/api/media/")) {
      const id = p.slice(11);
      const file = [
        s.connection?.picture,
        r?.picture,
        ...s.messages.flatMap((m) => m.media),
      ].find((m) => m?.id === id && m.mime);
      requireThat(file, 404);
      const data = await objects.get(id);
      const headers = new Headers({
        "Content-Type": file.mime,
        "Accept-Ranges": "bytes",
      });
      if (file.kind === "file")
        headers.set(
          "Content-Disposition",
          'attachment; filename="attachment' +
            (file.mime === "application/pdf" ? ".pdf" : "") +
            '"',
        );
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get("range") || "");
      if (range) {
        const a = Number(range[1]),
          b = Math.min(
            data.length - 1,
            range[2] ? Number(range[2]) : data.length - 1,
          );
        requireThat(a <= b, 416);
        headers.set(
          "Content-Range",
          "bytes " + a + "-" + b + "/" + data.length,
        );
        return new Response(new Uint8Array(data.slice(a, b + 1)), {
          status: 206,
          headers,
        });
      }
      return new Response(new Uint8Array(data), { headers });
    }
    const m = p.match(
      /^\/api\/conversations\/([^/]+)\/(messages|audio|attachments|read|lead)$/,
    );
    requireThat(m && r && m[1] === r.id && r.agent === env.LIVE_AGENT, 404);
    if (method === "GET" && m[2] === "messages")
      return json(s.messages.map(publicMessage));
    requireThat(method === "POST", 405);
    if (m[2] === "read") {
      const { through } = await input(req);
      await db.update((x) => {
        const end = x.messages.findIndex((a) => a.id === through);
        for (const message of x.messages.slice(0, end + 1)) message.seen = true;
      });
      return json({ ok: true });
    }
    if (m[2] === "lead") {
      const data = await input(req);
      await db.update((x) => {
        requireThat(x.lead.id === r.id);
        edit(x.lead, data);
      });
      return json({ ok: true });
    }
    return post(req, m[2], r.id);
  }
  async function handle(req: Request) {
    let res: Response;
    try {
      res = await route(req);
    } catch (e) {
      res =
        e instanceof Problem
          ? json({ error: e.message }, e.status)
          : json({ error: "Service unavailable" }, 503);
    }
    res.headers.set("Cache-Control", "private, no-store");
    res.headers.set("X-Content-Type-Options", "nosniff");
    res.headers.set("Cross-Origin-Resource-Policy", "same-origin");
    res.headers.set(
      "Content-Security-Policy",
      "default-src 'none'; frame-ancestors 'none'; sandbox",
    );
    return res;
  }
  return { handle, work };
}
