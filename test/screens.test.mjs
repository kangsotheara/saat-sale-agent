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
  stdin: { contents: "export {App} from './src/App.jsx';export {run,snapshot} from './web/bridge.js';export {Context} from './src/ui.jsx';export {Thread} from './src/inbox.jsx'", resolveDir: process.cwd() },
  bundle: true,
  jsx: "automatic",
  platform: "node",
  format: "esm",
  external: ["react", "react/*", "lucide-react"],
  outfile: tmp
});
const { App, run, snapshot, Context, Thread } = await import("../" + tmp);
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

test("GitHub Pages inbox defaults to demo and isolates the live view", () => {
  const before = globalThis.location;
  globalThis.location = new URL("https://kangsotheara.github.io/saat-sale-agent/#inbox");
  globalThis.top = window;
  try {
    const demo = renderToStaticMarkup(createElement(App));
    assert.match(demo,/Live Messenger/);
    assert.doesNotMatch(demo,/<iframe/);
    localStorage.setItem("saat-sale-agent.prefer-private-inbox", "yes");
    const live = renderToStaticMarkup(createElement(App));
    assert.match(live,/iframe title="SAAT private Messenger inbox"/);
    assert.match(live,/https:\/\/saat-agent-messenger.kangsotheara.workers.dev\/inbox-frame#inbox/);
    assert.doesNotMatch(live,/type="password"|class="conversation"|api\/conversations/);
    location.hash = "home";
    assert.doesNotMatch(renderToStaticMarkup(createElement(App)), /<iframe/);
  } finally {
    data.delete("saat-sale-agent.prefer-private-inbox");
    globalThis.location = before;
  }
});
