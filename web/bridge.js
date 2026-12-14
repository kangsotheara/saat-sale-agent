import { liveSite } from "./host.js";
import * as M from "./model.js";
import * as S from "./sales.js";
import { course, storageKey, units, progress, answer } from "./course.js";
import { dictionary } from "./local.js";
import { texts, translate } from "./sales-text.js";
import { words } from "./voice-text.js";
import { samples } from "./voice-samples.js";
import { voiceOf, analyze, persistClip, startRecorder, audioDB, removeClip, clearClips } from "./voice.js";
import { initialLocale, languageForMarket, countryName, localeName } from "./locale.js";
const prefix = "saat-sales-1-";
const readLang = (k2) => localStorage.getItem(prefix + "lang-" + k2);
const privateMode = liveSite() || ["/live", "/inbox-frame"].includes(location.pathname);
const initial = privateMode ? null : initialLocale(new URL(location.href).searchParams, localStorage.getItem(prefix + "market-v2"), readLang);
let k, lang, db, record;
const save = () => localStorage.setItem(prefix + k, JSON.stringify(db));
function select(m, l) {
  k = m;
  lang = languageForMarket(k, l || readLang(k));
  document.documentElement.lang = lang;
  db = JSON.parse(localStorage.getItem(prefix + k) || "null") || M.seed(k);
  record = JSON.parse(localStorage.getItem(storageKey(k)) || "{}");
  S.initializeSales(db, k);
  M.deliver(db, k);
  localStorage.setItem(prefix + "market-v2", k);
  localStorage.setItem(prefix + "lang-" + k, lang);
  save();
}
if (!privateMode) select(initial.market, initial.lang);
const blocked = () => db.rows.flatMap((r) => r.tasks.filter((t) => !t.done && !t.cancelled).map((t) => t.when));
export function snapshot() {
  return structuredClone(readSnapshot());
}
function readSnapshot() {
  const m = M.markets[k], i = { en: 0, vi: 1, km: 2, lo: 3 }[lang];
  const dict = dictionary(lang, k, m);
  for (const [key, val] of Object.entries(texts)) dict[key] = val[i];
  for (const [key, val] of Object.entries(words)) dict["v." + key] = val[i];
  const rows = db.rows.map((r) => {
    const q = r.quotes[0], p = r.lines[0].p;
    const last = S.last(r);
    const key = q ? "quoted" : { askPrice: "price", askSite: "site", askVisit: "visit" }[last?.text] || "check";
    const suggestion = translate(lang, key, { product: dict[M.names[p]] || M.names[p], id: q?.id, price: M.cash(k, q ? M.total(q) : M.price(k, p)) });
    return {
      ...r,
      waiting: S.waiting(r),
      suggestion,
      active: M.active(r),
      quotes: r.quotes.map((q2) => ({ ...q2, total: M.total(q2) })),
      messages: (r.messages || []).map((msg) => ({ ...msg, voice: voiceOf(msg), body: msg.kind === "sample" ? translate(lang, msg.text, { channel: m.channel }) : [msg.voice?.sample === "sampleReply" ? dict["v.sampleReply"] : msg.voice?.sample === "askPrice" ? dict.askPrice : "", msg.text].filter(Boolean).join("\n") }))
    };
  });
  const stats = M.stats(db);
  const installed = stats.won.filter((r) => r.order === "Installed").reduce((a, r) => a + M.count(r.quotes[0].lines), 0);
  return {
    k,
    lang,
    m,
    dict,
    native: localeName[k],
    countries: Object.fromEntries(Object.keys(M.markets).map((c) => [c, countryName(c, lang)])),
    rows,
    goal: db.goal,
    rate: db.rate,
    stats: { ...stats, installed, won: stats.won.length },
    names: M.names,
    prices: Object.fromEntries(Object.keys(M.names).map((p) => [p, M.price(k, p)])),
    channels: S.channels(k),
    chats: S.conversations(db, k).map((r) => r.id),
    statements: S.statements(db, k),
    units,
    record,
    progress: progress(record),
    ...course(k, lang),
    now: M.clock(),
    day: M.today(),
    stages: M.stages
  };
}
const invalid = "Complete the required fields.";
function act(op, v) {
  const r = db.rows.find((a2) => a2.id === v.id);
  const a = v.data || {};
  switch (op) {
    case "market":
      select(v.k, v.lang);
      history.replaceState(null, "", location.pathname + location.hash);
      return {};
    case "reset":
      db = M.seed(k);
      S.initializeSales(db, k);
      save();
      clearClips(k).catch(() => {
      });
      return {};
    case "tick":
      return { changed: !!M.deliver(db, k).length };
    case "slot":
      return { when: M.nextSlot(v.day, blocked()) };
    case "csv": {
      const batch = S.statements(db, k)[v.index];
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob(["\uFEFF" + S.statementCSV(batch, k)], { type: "text/csv;charset=utf-8" }));
      link.download = "SAAT-" + k + "-" + batch.start + ".csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 3e4);
      return {};
    }
    case "learn":
      if (v.choice === -1) delete record[units[v.index][0]].choice;
      else if (v.choice != null) record = answer(record, v.index, v.choice);
      record.last = units[v.index][0];
      localStorage.setItem(storageKey(k), JSON.stringify(record));
      return {};
    case "create": {
      const digits = (x) => x.replace(/\D/g, "");
      const match = db.rows.find((row) => row.phone && digits(row.phone) === digits(a.phone));
      const rec = M.create(k, { ...a, ownerId: match?.ownerId });
      rec.preferred = a.preferred;
      if (a.source === "SAAT Business") M.routeRequest(db, k, rec);
      db.rows.unshift(rec);
      return { id: rec.id };
    }
    case "cancel":
      if (!r.agent) {
        r.cancelled = true;
        r.stage = "Lost";
      }
      break;
    case "review":
      M.review(r);
      break;
    case "edit":
      Object.assign(r, a);
      M.log(r, translate(lang, "edit") + " · " + M.markets[k].agent);
      break;
    case "draft":
      r.draft = a.text;
      r.draftChannel = a.channel;
      break;
    case "message": {
      const duplicate = S.findContact(db, k, a.channel, a.handle);
      if (duplicate && duplicate !== r) return { error: "duplicate" };
      if (!r) {
        const rec = S.socialLead(db, k, a);
        return rec ? { id: rec.id } : { error: invalid };
      }
      if (r.contacts?.[a.channel] && !duplicate) return { error: "duplicate" };
      r.contacts ??= {};
      r.contacts[a.channel] = a.handle;
      if (!S.addMessage(r, a.channel, a.text, a.out, Date.now(), "", a.voice)) return { error: invalid };
      if (a.out) delete r.draftChannel;
      return { id: r.id };
    }
    case "contact":
      if (r.stage === "Reviewed" && a.result !== "No answer") r.stage = "Contacted";
      M.log(r, a.channel + " · " + a.result + " · " + a.note);
      break;
    case "survey":
      r.survey = a;
      M.log(r, "Site survey · " + a.check.length + "/4 · " + a.note);
      break;
    case "task": {
      if (a.when <= M.clock()) return { error: "Choose a future time in UTC+7." };
      const existing = r.tasks.find((t) => t.id === v.tid);
      if (a.when !== existing?.when && blocked().includes(a.when)) return { error: "Another task is booked at this time." };
      if (existing) Object.assign(existing, a);
      else r.tasks.push({ ...a, id: crypto.randomUUID() });
      if (a.type === "Installation") r.order = "Installation booked";
      M.log(r, a.type + " · " + a.when.replace("T", " "));
      break;
    }
    case "done": {
      const t = r.tasks.find((t2) => t2.id === v.tid);
      if (t.cancelled || t.done) return { error: "Closed" };
      t.done = true;
      t.result = a.note;
      if (t.type === "Installation") r.order = "Installed";
      M.log(r, t.type + " · " + a.note);
      break;
    }
    case "quote":
      if (a.until < M.today() || !M.quote(r, a)) return { error: "Check your inputs." };
      break;
    case "finish":
      if (!M.finish(r, v.won, a.note)) return { error: "Review the lead status and quote expiry." };
      if (v.won) r.commissionRate = db.rate;
      break;
  }
  return {};
}
export function run(op, v = {}) {
  if (op === "tick" && !db.rows.some((r) => !r.agent && !r.cancelled && r.assignAt <= Date.now())) return { changed: false };
  if (op === "slot" || op === "csv") return act(op, v);
  const before = structuredClone(db), oldRecord = structuredClone(record);
  try {
    const result = act(op, v);
    if (result.error) db = before;
    else if (op !== "tick" || result.changed) save();
    return result;
  } catch (e) {
    db = before;
    record = oldRecord;
    console.error(e);
    return { error: "v.storage" };
  }
}
let player, source, clip, stop, finished, generation = 0, playerKey;
function release() {
  player?.pause();
  if (source?.startsWith("blob:")) URL.revokeObjectURL(source);
  player = source = playerKey = null;
}
function clear() {
  generation++;
  release();
  stop?.(true);
  stop = finished = clip = null;
}
export const position = () => player && !player.paused ? player.currentTime : -1;
export async function audio(op, v = {}) {
  const g = generation;
  try {
    switch (op) {
      case "clear":
        clear();
        break;
      case "start": {
        release();
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (g !== generation) {
          stream.getTracks().forEach((t) => t.stop());
          return {};
        }
        finished = new Promise((resolve, reject) => {
          stop = startRecorder(stream, resolve, reject);
        });
        finished.catch(() => {
        });
        if (!stop) throw Error();
        break;
      }
      case "stop":
      case "file": {
        let blob;
        if (op === "file") {
          blob = await new Promise((resolve) => {
            const input = document.createElement("input");
            input.type = "file";
            input.accept = "audio/*";
            input.onchange = () => resolve(input.files[0]);
            input.oncancel = () => resolve(null);
            input.click();
          });
          if (!blob) return {};
        } else {
          stop(false);
          stop = null;
          blob = await finished;
        }
        const decoded = await analyze(blob);
        if (g !== generation) return {};
        clip = decoded;
        return { duration: clip.duration, bars: clip.bars, preview: true };
      }
      case "sample":
        clip = samples[v.name];
        return clip;
      case "upload":
        return clip?.blob;
      case "save":
        return await persistClip(clip, k);
      case "remove":
        await removeClip(v);
        break;
      case "speed":
        if (player) player.playbackRate = v.speed;
        break;
      case "pause":
        player?.pause();
        break;
      case "play": {
        const key = v.remote || v.key || v.sample || "preview";
        if (!player || playerKey !== key) {
          release();
          const blob = v.key ? await audioDB("get", v.key) : clip?.blob;
          if (g !== generation) return {};
          source = v.remote?.startsWith("/api/media/") ? v.remote : v.sample && Object.hasOwn(samples, v.sample) ? v.sample + ".mp3" : URL.createObjectURL(blob);
          player = new Audio(source);
          playerKey = key;
        }
        player.playbackRate = v.speed || 1;
        if (v.position != null) player.currentTime = v.position;
        await player.play();
        break;
      }
    }
    return {};
  } catch (e) {
    return { error: { start: "v.error", play: "v.missing", save: "v.storage" }[op] || "v.invalid" };
  }
}
window.addEventListener("pagehide", clear);
