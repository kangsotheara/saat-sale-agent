import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { mkdirSync, rmSync } from "node:fs";
const data = /* @__PURE__ */ new Map();
globalThis.localStorage = { getItem: (key) => data.get(key) ?? null, setItem: (k, v) => data.set(k, v) };
globalThis.location = new URL("https://example.org/");
globalThis.history = { replaceState() {
} };
globalThis.window = globalThis;
globalThis.document = { documentElement: {} };
globalThis.addEventListener = () => {
};
const tmp = "build/test-" + process.pid + ".mjs";
mkdirSync("build", { recursive: true });
await build({
  stdin: { contents: "export {App} from './src/App.jsx';export {run,snapshot} from './web/bridge.js';export {Context} from './src/ui.jsx';export {Thread} from './src/inbox.jsx';export {MessengerPreview} from './src/Live.jsx'", resolveDir: process.cwd() },
  bundle: true,
  jsx: "automatic",
  platform: "node",
  format: "esm",
  external: ["react", "react/*", "lucide-react"],
  outfile: tmp
});
const { App, run, snapshot, Context, Thread, MessengerPreview } = await import("../" + tmp);
rmSync(tmp);
test("Only the authenticated live composer labels Send as a Messenger action", () => {
  const r = { id: "test", contacts: { Messenger: "test" }, messages: [], lastInbound: Date.now() };
  const t = key => key === "send" ? "Send demo" : key;
  const render = liveSend => renderToStaticMarkup(
    createElement(Context.Provider, { value: { r, t, liveSend } }, createElement(Thread))
  );
  const live = render(() => assert.fail("Rendering must not send"));
  assert.match(live, /aria-label="Send via Messenger" title="Send via Messenger"/);
  assert.doesNotMatch(live, /Send demo/);
  const demo = render(undefined);
  assert.match(demo, /aria-label="Send demo"/);
  assert.doesNotMatch(demo, /Send via Messenger/);
});
for (const [k, local] of Object.entries({ VN: "vi", KH: "km", LA: "lo" })) {
  for (const lang of [local, "en"]) {
    test("React screens render in " + k + " / " + lang, () => {
      run("market", { k, lang });
      const s = snapshot(), id = s.chats[0], won = s.rows.find((r) => r.order === "Confirmed"), task = s.rows.find((r) => r.tasks.length);
      const screens = ["home", "notifications", "inbox", "inbox/" + id, "incoming", "incoming/" + id, "owners", "pipeline", "schedule", "task", "task/" + task.id + "/" + task.tasks[0].id, "task/" + won.id + "/install", "lead/" + id, "new", "edit/" + id, "contact/" + id, "survey/" + id, "quote", "quote/" + id, "receipt/" + won.id + "/0", "won/" + id, "lost/" + id, "owner", "owner/" + s.rows.find((r) => r.source === "SAAT Business").id, "request", "tools", "integrations", "profile", "performance", "commission", "commission/1", "catalog", "guide/water", "roi", "learn", ...s.units.map((u) => "learn/" + u[0])];
      for (const screen of screens) {
        location.hash = screen;
        const html = renderToStaticMarkup(createElement(App));
        assert.ok(html.includes("<main>"), screen);
        assert.doesNotMatch(html, /undefined|NaN/, screen);
        if (screen === "home") {
          assert.ok(html.includes(s.m.first));
          assert.match(html, /class="salesBanner"/);
          assert.ok(html.includes(s.dict.weekly));
          assert.ok(html.includes(s.dict.needs));
          assert.match(html, /class="wave"/);
          assert.match(html, /class="visit"/);
          assert.match(html, /href="#learn"/);
        }
        if (screen === "inbox/" + id) assert.ok(html.includes(s.dict["v.record"]));
      }
    });
  }
}

test("Demo Tools links to the protected Messenger origin without carrying local data", () => {
  location.hash = "tools";
  assert.match(renderToStaticMarkup(createElement(App)), /href="#integrations"/);
  location.hash = "integrations";
  const html = renderToStaticMarkup(createElement(App));
  assert.ok(html.includes('href="https://saat-agent-messenger.kangsotheara.workers.dev/live#tools"'));
  assert.match(html, /rel="noopener noreferrer"/);
  assert.doesNotMatch(html, /type="password"|\/api\/conversations|META_PAGE_ACCESS_TOKEN/);
});

function atPages(t) {
  const before = globalThis.location, frame = globalThis.top;
  globalThis.top = window;
  t.after(() => {
    globalThis.location = before;
    globalThis.top = frame;
  });
  return (path = "") => {
    globalThis.location = new URL("https://kangsotheara.github.io/saat-sale-agent/" + path);
    return renderToStaticMarkup(createElement(App));
  };
}

test("Pages preserves the dashboard, market tools and demo sales routes with a protected preview", t => {
  const render = atPages(t);
  for (const [k,lang] of [["VN","vi"],["KH","km"],["LA","lo"],["KH","en"]]) {
    run("market", {k,lang});
    const s = snapshot();
    for (const page of ["", "#home"]) {
      const home = render(page);
      assert.ok(home.includes(s.m.first));
      assert.match(home,/class="salesBanner"/);
      assert.match(home,/class="earnings"/);
      assert.match(home,/class="visit"/);
      assert.match(home,/href="#learn"/);
      assert.match(home,/href="#inbox"/);
      assert.match(home,/iframe title="Messenger preview"/);
      assert.match(home,/inbox-frame#preview/);
      assert.doesNotMatch(home,/class="conversation"|type="password"|inbox-frame#inbox|Send demo/);
    }
    for (const route of ["tools","pipeline","schedule","commission","learn","profile","owners","quote","notifications","lead/"+s.chats[0]]) {
      const html = render("#" + route);
      assert.match(html,/class="rail"/);
      assert.doesNotMatch(html,/<iframe|class="conversation"|href="#(?:inbox|incoming)\//);
    }
    assert.match(render("#tools"),/Saat Industries · Live test/);
  }
});

test("Pages uses a live inbox pane inside existing navigation and ignores sample customer identifiers", t => {
  const render = atPages(t);
  for (const [hash, tab] of [
    ["#inbox","inbox"],["#inbox/latest","latest"],["#inbox/"+snapshot().chats[0],"inbox"],
    ["#incoming","inbox"],["#integrations","tools"]
  ]) {
    const html = render(hash);
    assert.match(html,/class="rail"/);
    assert.match(html,/class="dock"/);
    assert.match(html,/href="#home"/);
    assert.match(html,/iframe title="SAAT private Messenger inbox"/);
    assert.ok(html.includes("https://saat-agent-messenger.kangsotheara.workers.dev/inbox-frame#" + tab + '"'));
    assert.doesNotMatch(html,/type="password"|class="conversation"|api\/conversations|class="composer"|Send demo/);
  }
  globalThis.top = {};
  assert.doesNotMatch(render("#inbox"), /iframe|class="conversation"/);
});

test("Only the private preview renders the real name, last message and unread count", () => {
  const preview = props => renderToStaticMarkup(createElement(MessengerPreview,props));
  assert.match(preview({}),/Sign in to read and reply/);
  assert.doesNotMatch(preview({}),/input|type="password"|class="conversation"/);
  const message = {at:Date.now(),body:"Actual test message"};
  const row = {name:"Paired sender",messages:[message],unread:2};
  const html = preview({status:{paired:true},row,online:true});
  assert.match(html,/Paired sender/);
  assert.match(html,/Actual test message/);
  assert.match(html,/class="newCount">2/);
  assert.doesNotMatch(html,/href=|composer|form/);
  assert.match(preview({status:{paired:true},row:{...row,messages:[{at:Date.now(),media:[{kind:"audio"}]}]}}),/Audio message/);
});

test("Private Worker documents never initialize the demo data store", async t => {
  const before = globalThis.location, storage = globalThis.localStorage;
  t.after(() => {globalThis.location = before; globalThis.localStorage = storage;});
  globalThis.localStorage = new Proxy({}, {get() { assert.fail("unexpected access to demo storage"); }});
  for (const path of ["live","inbox-frame"]) {
    globalThis.location = new URL("https://saat-agent-messenger.kangsotheara.workers.dev/" + path);
    await import("../web/bridge.js?" + path);
  }
});
