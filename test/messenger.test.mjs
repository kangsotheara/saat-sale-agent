import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { database, privateObjects } from "../server/node.ts";
import { api } from "../server/api.ts";
import { store } from "../server/store.ts";
const secret = () => randomBytes(32).toString("hex");
const env = {
  META_APP_ID: "1",
  META_APP_SECRET: secret(),
  META_PAGE_ID: "2",
  META_PAGE_ACCESS_TOKEN: secret(),
  META_VERIFY_TOKEN: secret(),
  TEST_PSID: "3",
  LIVE_AGENT: "tester",
  MARKET: "KH",
  APP_ORIGIN: "https://test.invalid",
  LIVE_KEY: secret(),
  SESSION_SECRET: secret(),
};
const now = Date.now();
const message = (mid = "m1", text = "Hello SAAT", extra = {}) => ({
  sender: { id: "3" },
  recipient: { id: "2" },
  timestamp: now,
  message: { mid, text, ...extra },
});
async function fixture(t, config = env) {
  const root = await mkdtemp(join(tmpdir(), "saat-"));
  const file = "sqlite:" + join(root, "state.sqlite");
  let db = await database(file);
  t.after(async () => {
    db.close();
    await rm(root, { recursive: true, force: true });
  });
  const objects = await privateObjects(join(root, "private"));
  const calls = [],
    sent = [];
  let outcome = "ok",
    cookie = "";
  const graph = async (url, init) => {
    const path = new URL(url).pathname.slice(7);
    calls.push(path);
    if (new URL(url).hostname === "media.fbcdn.net")
      return new Response(new Uint8Array([1, 2, 3]), {
        headers: { "Content-Type": "audio/mp4" },
      });
    assert.equal(new URL(url).hostname, "graph.facebook.com");
    assert.equal(
      init.headers.get("Authorization"),
      "Bearer " +
        (path === "debug_token" || path === "1/subscriptions"
          ? "1|" + env.META_APP_SECRET
          : env.META_PAGE_ACCESS_TOKEN),
    );
    if (path === "me")
      return Response.json({ id: "2", name: "Saat Industries" });
    if (path === "3")
      return Response.json({ first_name: "Test", last_name: "User" });
    if (path === "debug_token")
      return Response.json({
        data: {
          is_valid: true,
          app_id: "1",
          scopes: ["pages_messaging", "pages_manage_metadata"],
        },
      });
    if (path === "2/subscribed_apps")
      return Response.json({
        data: [{ id: "1", subscribed_fields: ["messages", "message_reads"] }],
      });
    if (path === "1/subscriptions")
      return Response.json({
        data: [
          {
            object: "page",
            active: true,
            callback_url: env.APP_ORIGIN + "/webhooks/meta",
            fields: [{ name: "messages" }, { name: "message_reads" }],
          },
        ],
      });
    if (path === "2/messages") {
      sent.push(init.body);
      if (outcome === "timeout") throw Error("timeout");
      if (outcome === "fail")
        return Response.json(
          { error: { code: 190, message: env.META_PAGE_ACCESS_TOKEN } },
          { status: 400 },
        );
      return Response.json({
        recipient_id: "3",
        message_id: "reply" + sent.length,
      });
    }
    throw Error(path);
  };
  let sql, app;
  async function open() {
    sql = await store(db.query, "test");
    app = api(
      config,
      sql,
      objects,
      async (data) => new Uint8Array([...data, 4]),
      graph,
    );
  }
  await open();
  const request = (path, body, headers = {}, method = body ? "POST" : "GET") =>
    app.handle(
      new Request(env.APP_ORIGIN + path, {
        method,
        headers: {
          cookie,
          origin: env.APP_ORIGIN,
          "x-saat-mode": "live",
          ...headers,
        },
        body:
          body instanceof Uint8Array || typeof body === "string"
            ? body
            : JSON.stringify(body),
      }),
    );
  async function login() {
    const res = await request("/api/login", { key: env.LIVE_KEY });
    assert.equal(res.status, 200);
    assert.match(
      res.headers.get("set-cookie"),
      /HttpOnly; Secure; SameSite=Strict/,
    );
    cookie = res.headers.get("set-cookie").split(";")[0];
  }
  async function hook(events, bad = false) {
    const raw = JSON.stringify({
      object: "page",
      entry: [{ id: "2", messaging: events }],
    });
    return request("/webhooks/meta", raw, {
      "x-hub-signature-256":
        "sha256=" +
        createHmac("sha256", bad ? "bad" : env.META_APP_SECRET)
          .update(raw)
          .digest("hex"),
    });
  }
  async function verified() {
    await login();
    const challenge = await request(
      "/webhooks/meta?hub.mode=subscribe&hub.verify_token=" +
        env.META_VERIFY_TOKEN +
        "&hub.challenge=123",
    );
    assert.equal(await challenge.text(), "123");
    const info = await (
      await request("/api/integrations/meta/test", {})
    ).json();
    assert.equal(info.ready, true, JSON.stringify(info));
  }
  const list = async () =>
    (await (await request("/api/conversations")).json()).rows;
  return {
    request,
    login,
    verified,
    hook,
    list,
    calls,
    sent,
    work: () => app.work(),
    update: (f) => sql.update(f),
    state: async () => (await sql.read()).state,
    outcome: (v) => (outcome = v),
    restart: async () => {
      db.close();
      db = await database(file);
      await open();
    },
  };
}
test("private API denies anonymous clients, cross-site writes, invalid verification and HMAC", async (t) => {
  const f = await fixture(t);
  for (const p of [
    "/api/conversations",
    "/api/integrations/meta/status",
    "/api/events",
    "/api/media/abc",
  ])
    assert.equal((await f.request(p)).status, 401);
  assert.equal(
    (
      await f.request(
        "/api/login",
        { key: env.LIVE_KEY },
        { origin: "https://bad.invalid" },
      )
    ).status,
    403,
  );
  assert.equal(
    (
      await f.request(
        "/webhooks/meta?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=12",
      )
    ).status,
    403,
  );
  assert.equal((await f.hook([message()], true)).status, 403);
  await f.verified();
  await f.request("/api/logout", {});
  assert.equal((await f.request("/api/conversations")).status, 401);
});
test("pairing discards all other senders and consumes a one-time code without creating a lead", async (t) => {
  const f = await fixture(t, { ...env, TEST_PSID: undefined });
  await f.verified();
  await f.hook([message()]);
  assert.equal((await f.list()).length, 0);
  const { code } = await (
    await f.request("/api/integrations/meta/pair", {})
  ).json();
  await f.hook([
    message("pair", code),
    message("pair", code),
    { ...message(), sender: { id: "999" } },
  ]);
  assert.equal((await f.list()).length, 0);
  await f.hook([message()]);
  assert.equal((await f.list()).length, 1);
  assert.ok(!JSON.stringify(await f.state()).includes(code));
  assert.equal(f.sent.length, 0);
});
test("referrals, deduplication, refresh, unread, persistent lead, quote and follow-up", async (t) => {
  const f = await fixture(t);
  await f.verified();
  const msg = message("m1", "Hello SAAT", {
    referral: { source: "ADS", ad_id: "ad1" },
  });
  await Promise.all([f.hook([msg]), f.hook([msg])]);
  await f.hook([
    message("echo", "", { is_echo: true }),
    { ...message("wrong"), recipient: { id: "88" } },
  ]);
  await f.work();
  const [r] = await f.list();
  assert.equal(r.name, "Test User");
  assert.equal(r.stage, "New");
  assert.equal(r.unread, 1);
  assert.equal(r.campaign, "ad1");
  assert.equal(r.agent, "tester");
  const path = "/api/conversations/" + r.id;
  const mutation = async (op, data) =>
    assert.equal((await f.request(path + "/lead", { op, data })).status, 200);
  await mutation("edit", {
    name: "Owner",
    phone: "123",
    area: "PP",
    note: "Interested",
    lines: [{ p: "ice", qty: 2 }],
    agent: "bad",
  });
  await mutation("review");
  await mutation("quote", {
    lines: [{ p: "ice", qty: 2, price: 30 }],
    until: "2099-12-31",
    delivery: 5,
    discount: 1,
  });
  await mutation("task", { type: "Call", when: "2099-10-01T11:30" });
  await f.request(path + "/read", { through: r.messages[0].id });
  await f.restart();
  assert.equal((await f.list())[0].unread, 0);
  await f.hook([message("m2", "Again")]);
  const [later] = await f.list();
  assert.equal(later.id, r.id);
  assert.equal(later.agent, "tester");
  assert.equal(later.phone, "123");
  assert.equal(later.unread, 1);
  assert.equal(later.quotes.length, 1);
  assert.equal(later.tasks.length, 1);
  assert.equal((await (await f.request(path + "/messages")).json()).length, 2);
  assert.equal(f.sent.length, 0);
});
test("manual reply is idempotent, respects window and handles out-of-order delivery receipts", async (t) => {
  const f = await fixture(t);
  await f.verified();
  await f.hook([message()]);
  const [r] = await f.list(),
    path = "/api/conversations/" + r.id + "/messages";
  const key = { "idempotency-key": crypto.randomUUID() };
  const send = () =>
    f.request(path, { text: "Test reply", recipient: "bad" }, key);
  await Promise.all([send(), send()]);
  assert.equal(f.sent.length, 1);
  assert.deepEqual(JSON.parse(f.sent[0]), {
    recipient: { id: "3" },
    messaging_type: "RESPONSE",
    message: { text: "Test reply" },
  });
  await f.hook([
    {
      sender: { id: "3" },
      recipient: { id: "2" },
      delivery: { mids: ["reply1"] },
    },
  ]);
  assert.equal((await f.list())[0].messages[0].status, "delivered");
  await f.hook([
    {
      sender: { id: "3" },
      recipient: { id: "2" },
      read: { watermark: Date.now() + 500 },
    },
  ]);
  assert.equal((await f.list())[0].messages[0].status, "read");
  await f.update((s) => {
    s.received = now - 86400000;
  });
  assert.equal(
    (
      await f.request(
        path,
        { text: "late" },
        { "idempotency-key": crypto.randomUUID() },
      )
    ).status,
    409,
  );
  assert.equal(f.sent.length, 1);
});
test("private attachments, byte ranges, audio conversion and multipart Send API", async (t) => {
  const f = await fixture(t);
  await f.verified();
  await f.hook([
    message("voice", "", {
      attachments: [
        { type: "audio", payload: { url: "https://media.fbcdn.net/secret" } },
      ],
    }),
  ]);
  const [r] = await f.list();
  assert.ok(!JSON.stringify(r).includes("fbcdn.net"));
  await f.work();
  const media = r.messages[0].media[0];
  const audio = await f.request("/api/media/" + media.id, undefined, {
    range: "bytes=1-2",
  });
  assert.equal(audio.status, 206);
  assert.deepEqual([...new Uint8Array(await audio.arrayBuffer())], [2, 3]);
  await f.request(
    "/api/conversations/" + r.id + "/audio",
    new Uint8Array([1, 2, 3]),
    { "content-type": "audio/webm", "idempotency-key": crypto.randomUUID() },
  );
  assert.equal(f.sent[0].get("filedata").type, "audio/mpeg");
  assert.equal(JSON.parse(f.sent[0].get("message")).attachment.type, "audio");
  assert.equal(f.sent[0].get("filedata").size, 4);
});
test("failed and uncertain sends do not leak Meta responses or automatically replay", async (t) => {
  const f = await fixture(t);
  await f.verified();
  await f.hook([message()]);
  const [r] = await f.list();
  for (const [mode, status] of [
    ["fail", "failed"],
    ["timeout", "unknown"],
  ]) {
    f.outcome(mode);
    const res = await (
      await f.request(
        "/api/conversations/" + r.id + "/messages",
        { text: "test" },
        { "idempotency-key": crypto.randomUUID() },
      )
    ).json();
    assert.equal(res.status, status);
    assert.ok(!JSON.stringify(res).includes(env.META_PAGE_ACCESS_TOKEN));
  }
  assert.equal(f.sent.length, 2);
});
test("actual bundled LAME encoder produces MPEG frames from PCM", async () => {
  const scope = {};
  runInNewContext(await readFile("public/lame.min.js", "utf8"), scope);
  const encoder = new scope.lamejs.Mp3Encoder(1, 24000, 64);
  const signal = Int16Array.from(
    { length: 24000 },
    (_, i) => Math.sin((2 * Math.PI * 440 * i) / 24000) * 28000,
  );
  const mp3 = Buffer.concat([
    Buffer.from(encoder.encodeBuffer(signal)),
    Buffer.from(encoder.flush()),
  ]);
  assert.ok(mp3.length > 7900);
  assert.equal(mp3[0], 255);
  assert.equal(mp3[1] & 224, 224);
});

const same = { "sec-fetch-site": "same-origin", cookie: "" };
const inboxKey = { key: env.LIVE_KEY, embedded: true };

test("Direct embedded sign-in requires the key and same-origin request inside the Worker", async t => {
  const f = await fixture(t);
  for (const [body, headers, code] of [
    [{...inboxKey, key:"invalid"}, same, 401],
    [inboxKey, {...same,origin:"https://kangsotheara.github.io"},403],
    [inboxKey, {...same,"sec-fetch-site":"cross-site"},403],
    [inboxKey, {...same,"x-saat-mode":"demo"},403],
  ]) {
    const response = await f.request("/api/login", body, headers);
    assert.equal(response.status,code);
    assert.equal(response.headers.get("set-cookie"),null);
  }
  assert.equal((await f.request("/api/conversations")).status,401);
  assert.equal(f.sent.length,0);
});

test("Pages direct sign-in loads real history, rejects cross-site use and signs out", async t => {
  const f = await fixture(t);
  await f.verified();
  await f.hook([message()]);
  const res = await f.request("/api/login",inboxKey,same);
  assert.equal(res.status,200);
  assert.deepEqual(await res.json(), {ok:true});
  const cookie = res.headers.get("set-cookie");
  assert.match(cookie,/^__Host-saat-inbox=.*HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=28800$/);
  const frame = {...same,cookie:cookie.split(";")[0]};
  const list = headers => f.request("/api/conversations",undefined,headers);
  assert.equal((await list({...frame,"sec-fetch-site":"cross-site"})).status,401);
  assert.equal((await list({...frame,cookie:frame.cookie+"x"})).status,401);
  assert.equal((await list({...frame,cookie:frame.cookie.replace("-inbox=","=")})).status,401);
  assert.equal((await list({})).status,401);
  const rows = (await (await list(frame)).json()).rows;
  assert.equal(rows.length,1);
  assert.equal(rows[0].messages[0].body,"Hello SAAT");
  assert.equal((await f.request("/api/integrations/meta/connect",{},frame)).status,403);
  assert.equal((await f.request("/api/integrations/meta/pair",{},frame)).status,403);
  await f.restart();
  assert.equal((await list(frame)).status,200);
  const logout = await f.request("/api/logout", {},frame);
  assert.match(logout.headers.get("set-cookie"),/^__Host-saat-inbox=.*Max-Age=0$/);
  assert.equal((await list(frame)).status,401);
  assert.equal(f.sent.length,0);
});

test("A replacement login revokes the previous Pages session and retired approval flow", async t => {
  const f = await fixture(t);
  const res = await f.request("/api/login",inboxKey,same);
  const frame = {...same,cookie:res.headers.get("set-cookie").split(";")[0]};
  await f.login();
  assert.equal((await f.request("/api/conversations",undefined,frame)).status,401);
  for(const p of ["grant","redeem"]) assert.equal((await f.request("/api/inbox/"+p,{})).status,404);
});

const device = res => ({ ...same, cookie: res.headers.get("set-cookie").split(";")[0] });
const activate = (f,ticket,headers=same) => f.request("/api/device/activate",{ticket},headers);
const issue = async f => (await (await f.request("/api/device/invite",{})).json()).ticket;
const resume = (f,headers) => f.request("/api/device/resume",{},headers);

test("A private one-use link opens the Pages inbox without the key and revokes the old login", async t => {
  const f = await fixture(t);
  assert.equal((await f.request("/api/device/invite",{})).status,401);
  assert.equal((await resume(f,same)).status,401);
  await f.login();
  const ticket = await issue(f);
  assert.match(ticket,/^[a-f0-9]{64}$/);
  assert.ok(!JSON.stringify(await f.state()).includes(ticket));
  assert.equal((await activate(f,ticket,{...same,origin:"https://example.org"})).status,403);
  assert.equal((await activate(f,ticket,{...same,"sec-fetch-site":"cross-site"})).status,403);
  assert.equal((await activate(f,secret())).status,401);
  assert.equal((await activate(f,"")).status,400);
  const results = await Promise.all([activate(f,ticket),activate(f,ticket)]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,401]);
  const res = results.find(r=>r.status===200);
  assert.match(res.headers.get("set-cookie"),/^__Host-saat-inbox=.*HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=2592000$/);
  assert.equal((await f.request("/api/conversations")).status,401);
  const browser = device(res);
  assert.equal((await f.request("/api/device/invite",{},browser)).status,403);
  assert.equal((await activate(f,ticket)).status,401);
  await f.restart();
  assert.equal((await resume(f,browser)).status,200);
  assert.equal((await f.request("/api/conversations",undefined,browser)).status,200);
  assert.equal((await f.request("/api/logout",{},browser)).status,200);
  assert.equal((await resume(f,browser)).status,401);
  assert.equal((await activate(f,ticket)).status,401);
  assert.equal(f.sent.length,0);
});

test("Replacement, expiry and logout invalidate unused links",async t=>{
  const f = await fixture(t);
  await f.login();
  const first = await issue(f), second = await issue(f);
  assert.equal((await activate(f,first)).status,401);
  await f.update(s=>s.deviceInvite.until = Date.now() - 1);
  assert.equal((await activate(f,second)).status,401);
  const last = await issue(f);
  await f.request("/api/logout",{});
  assert.equal((await activate(f,last)).status,401);
});

test("Remembered access expires after 30 days, shared browsers stay temporary",async t=>{
  const f = await fixture(t);
  const short = await f.request("/api/login",{...inboxKey,remember:false},same);
  assert.match(short.headers.get("set-cookie"),/Max-Age=28800$/);
  assert.equal((await resume(f,device(short))).headers.get("set-cookie"),null);
  const remembered = await f.request("/api/login",{...inboxKey,remember:true},same);
  assert.match(remembered.headers.get("set-cookie"),/Max-Age=2592000$/);
  const browser = device(remembered);
  t.mock.timers.enable({apis:["Date"],now:Date.now()});
  t.mock.timers.tick(29*86400000);
  const valid = await resume(f,browser);
  assert.equal(valid.status,200);
  assert.equal(valid.headers.get("set-cookie"),null);
  t.mock.timers.tick(2*86400000);
  assert.equal((await resume(f,browser)).status,401);
});

test("An existing authenticated Pages browser upgrades only once", async t=>{
  const f = await fixture(t);
  const old = device(await f.request("/api/login",inboxKey,same));
  await f.update(s=>{delete s.deviceMode});
  const next = await resume(f,old);
  assert.match(next.headers.get("set-cookie"),/Max-Age=2592000$/);
  assert.equal((await resume(f,old)).status,401);
  assert.equal((await resume(f,device(next))).headers.get("set-cookie"),null);
});
