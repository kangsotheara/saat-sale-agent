import { test } from "node:test";
import assert from "node:assert/strict";
const db = /* @__PURE__ */ new Map();
globalThis.localStorage = { getItem: (k) => db.get(k) ?? null, setItem: (k, v) => db.set(k, v) };
globalThis.window = globalThis;
globalThis.location = new URL("https://example.org/");
globalThis.history = { replaceState() {
}, pushState() {
} };
globalThis.document = { documentElement: {} };
globalThis.addEventListener = () => {
};
const { run, snapshot } = await import("../web/bridge.js");
test("Local sales snapshot and course progress for every market", () => {
  for (const [k, l] of Object.entries({ VN: "vi", KH: "km", LA: "lo" })) {
    for (const lang of [l, "en"]) {
      run("market", { k, lang });
      const state = snapshot();
      assert.equal(state.lang, lang);
      assert.equal(state.k, k);
      assert.equal(state.chats.length, 4);
      assert.equal(state.lessons.length, 7);
      assert.equal(state.guides.length, 8);
      assert.ok(state.dict["v.record"]);
      assert.ok(state.rows.find((r) => r.id === state.chats[0]).messages[0].voice);
    }
    run("learn", { index: 0, choice: 1 });
    assert.equal(snapshot().progress.done, 1);
  }
});
test("Voice inquiry, reply, quote and commission survive market switching", () => {
  run("market", { k: "VN", lang: "vi" });
  const before = snapshot().statements[0].amount;
  const { id } = run("message", { data: { name: "Test", handle: "@new", source: "Facebook Ads", product: "water", channel: "Zalo", text: "", voice: { sample: "askPrice", duration: 3 } } });
  assert.ok(id);
  const row = () => snapshot().rows.find((r) => r.id === id);
  assert.ok(row().waiting);
  run("message", { id, data: { out: true, channel: "Zalo", handle: "@new", text: "Reply" } });
  assert.equal(row().stage, "Contacted");
  const day = snapshot().day;
  run("quote", { id, data: { lines: [{ p: "water", qty: 1, price: 38e6 }], discount: 0, delivery: 0, until: day } });
  assert.equal(row().stage, "Quoted");
  run("finish", { id, won: true, data: { note: "Confirmed" } });
  assert.equal(snapshot().statements[0].amount, before + 19e5);
  run("market", { k: "KH" });
  assert.equal(row(), void 0);
  run("market", { k: "VN" });
  assert.equal(row().order, "Confirmed");
});
