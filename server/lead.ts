import * as M from "../web/model.js";
import { requireThat } from "./store.ts";
import type { State, Message } from "./store.ts";
import type { Config } from "./meta.ts";
export function receipts(s: State) {
  for (const m of s.messages) {
    if (!m.out || !m.mid) continue;
    if (m.at <= (s.read || 0)) m.status = "read";
    else if (
      m.status !== "read" &&
      (m.at <= (s.delivered || 0) || s.deliveredIds?.includes(m.mid))
    )
      m.status = "delivered";
  }
}
export function ingest(s: State, env: Config, event: any) {
  const at = Number(event.timestamp),
    msg = event.message;
  if (
    !s.psid ||
    event.sender?.id !== s.psid ||
    event.recipient?.id !== env.META_PAGE_ID ||
    msg?.is_echo
  )
    return;
  if (event.read || event.delivery) {
    const watermark = Number(
      event.read?.watermark || event.delivery?.watermark,
    );
    if (watermark > 0 && watermark <= Date.now() + 60000) {
      if (event.read) s.read = Math.max(s.read || 0, watermark);
      else s.delivered = Math.max(s.delivered || 0, watermark);
    }
    if (Array.isArray(event.delivery?.mids))
      s.deliveredIds = [
        ...new Set([...(s.deliveredIds || []), ...event.delivery.mids]),
      ].slice(-200);
    receipts(s);
    return;
  }
  const ref = msg?.referral || event.referral || event.postback?.referral;
  if (ref) {
    s.referral = Object.fromEntries(
      ["source", "ref", "type", "ad_id", "ads_context_data"]
        .filter((k) => ref[k] != null)
        .map((k) => [k, ref[k]]),
    );
    if (s.lead) {
      s.lead.referral = s.referral;
      s.lead.campaign = String(ref.ad_id || ref.ref || ref.source || "");
    }
  }
  if (
    typeof msg?.mid !== "string" ||
    !msg.mid ||
    !Number.isSafeInteger(at) ||
    at <= 0 ||
    at > Date.now() + 60000 ||
    s.messages.some((m) => m.mid === msg.mid)
  )
    return;
  if (!s.lead) {
    s.lead = {
      ...M.create(env.MARKET, {
        name: "Messenger customer",
        phone: "",
        area: "",
        business: "",
        lines: [{ p: "water", qty: 1 }],
        note: "",
        source: "Facebook Messenger",
        at,
      }),
      stage: "New",
      agent: env.LIVE_AGENT,
      contacts: { Messenger: s.psid },
      preferred: "Messenger",
      history: [{ at, text: "Facebook Messenger · New lead" }],
      campaign: String(
        s.referral?.ad_id || s.referral?.ref || s.referral?.source || "",
      ),
      referral: s.referral,
      interestConfirmed: false,
    };
  }
  const media = Array.isArray(msg.attachments)
    ? msg.attachments
        .filter((a: any) => typeof a.payload?.url === "string")
        .map((a: any) => ({
          id: crypto.randomUUID(),
          kind: ["image", "audio", "video"].includes(a.type) ? a.type : "file",
          pending: a.payload.url,
        }))
    : [];
  const item: Message = {
    id: crypto.randomUUID(),
    mid: msg.mid,
    out: false,
    at,
    text:
      typeof msg.text === "string"
        ? msg.text
        : media.length
          ? ""
          : "[Unsupported Messenger attachment]",
    media,
    status: "received",
  };
  s.messages.push(item);
  s.messages.sort((a, b) => a.at - b.at);
  s.received = Math.max(s.received || 0, at);
  s.lead.open = true;
}
function clean(value: unknown, max = 3000) {
  requireThat(typeof value === "string" && value.length <= max);
  return value.trim();
}
export function edit(r: any, { op, data: a = {}, tid, won }: any) {
  const lines = () => {
    requireThat(
      Array.isArray(a.lines) && a.lines.length > 0 && a.lines.length <= 25,
    );
    return a.lines.map((l: any) => {
      requireThat(
        Object.hasOwn(M.names, l.p) &&
          Number.isInteger(l.qty) &&
          l.qty > 0 &&
          l.qty <= 100,
      );
      if (op === "quote")
        requireThat(Number.isSafeInteger(l.price) && l.price > 0);
      return {
        p: l.p,
        qty: l.qty,
        ...(op === "quote" ? { price: l.price } : {}),
      };
    });
  };
  switch (op) {
    case "review":
      requireThat(M.review(r));
      break;
    case "edit":
      for (const k of [
        "name",
        "phone",
        "area",
        "business",
        "note",
        "privateNote",
      ])
        r[k] = clean(a[k] || "");
      requireThat(r.name);
      r.lines = lines();
      r.interestConfirmed = true;
      M.log(r, "Customer updated");
      break;
    case "quote":
      requireThat(
        Number.isSafeInteger(a.delivery) &&
          Number.isSafeInteger(a.discount) &&
          /^\d{4}-\d\d-\d\d$/.test(a.until) &&
          a.until >= M.today(),
      );
      requireThat(
        M.quote(r, {
          lines: lines(),
          discount: a.discount,
          delivery: a.delivery,
          until: a.until,
          terms: clean(a.terms || ""),
        }),
      );
      break;
    case "task": {
      requireThat(
        /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(a.when) &&
          a.when > M.clock() &&
          Number.isFinite(Date.parse(a.when)),
        400,
        "Choose a future time in UTC+7.",
      );
      requireThat(
        !r.tasks.some(
          (t: any) =>
            !t.cancelled && !t.done && t.id !== tid && t.when === a.when,
        ),
        409,
        "Time already booked",
      );
      const task = {
        type: clean(a.type, 50),
        when: a.when,
        note: clean(a.note || ""),
      };
      if (tid) {
        const old = r.tasks.find(
          (t: any) => t.id === tid && !t.done && !t.cancelled,
        );
        requireThat(old);
        Object.assign(old, task);
      } else r.tasks.push({ ...task, id: crypto.randomUUID() });
      if (a.type === "Installation") r.order = "Installation booked";
      M.log(r, task.type + " · " + task.when);
      break;
    }
    case "done": {
      const task = r.tasks.find(
        (t: any) => t.id === tid && !t.done && !t.cancelled,
      );
      requireThat(task);
      task.done = true;
      task.result = clean(a.note);
      if (task.type === "Installation") r.order = "Installed";
      M.log(r, task.type + " completed");
      break;
    }
    case "contact":
      if (r.stage === "Reviewed" && a.result !== "No answer")
        r.stage = "Contacted";
      M.log(r, [clean(a.channel), clean(a.result), clean(a.note)].join(" · "));
      break;
    case "survey":
      requireThat(Array.isArray(a.check));
      r.survey = {
        check: a.check.filter((v: string) => ["0", "1", "2", "3"].includes(v)),
        note: clean(a.note),
      };
      M.log(r, "Site survey");
      break;
    case "finish":
      requireThat(typeof won === "boolean" && M.finish(r, won, clean(a.note)));
      r.open = false;
      break;
    default:
      requireThat(false);
  }
}
