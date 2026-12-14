import { useState, useEffect, useRef } from "react";
import { Inbox, Thread, ChannelIcon } from "./inbox";
import { Sales } from "./sales";
import { Button, Context, Fact, Section, Field, Row } from "./ui";
import { LogOut, RefreshCw, LockKeyhole, MessagesSquare } from "lucide-react";
import { audio } from "../web/bridge";
import * as M from "../web/model";
import { dictionary } from "../web/local";
import { words } from "../web/voice-text";
import { texts } from "../web/sales-text";
import { localeName } from "../web/locale";
import { course } from "../web/course";

const statusPath = "/api/integrations/meta/";
const route = () => location.hash.slice(1) || "inbox";
const mediaURL = (file) => "/api/media/" + file.id;
const time = (value) => (value ? new Date(value).toLocaleString() : "—");
async function api(path, body, id) {
  const headers = { "X-SAAT-Mode": "live" };
  if (id) headers["Idempotency-Key"] = id;
  const binary = body instanceof Blob;
  if (!binary) headers["Content-Type"] = "application/json";
  const response = await fetch(path, {
    headers,
    cache: "no-store",
    method: body ? "POST" : "GET",
    body: binary ? body : JSON.stringify(body),
  });
  const data = await response
    .json()
    .catch(() => ({ error: "Private server unavailable" }));
  if (response.status === 401) window.dispatchEvent(new Event("signed-out"));
  if (!response.ok || (data.error && !data.app))
    throw Error(data.error || "Request failed");
  return data;
}
async function encode(blob) {
  if (!window.lamejs)
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "/lame.min.js";
      script.onload = resolve;
      script.onerror = () => reject(Error("MP3 encoder unavailable"));
      document.head.append(script);
    });
  const ctx = new (window.AudioContext || window.webkitAudioContext)({
    sampleRate: 24000,
  });
  try {
    const audio = await ctx.decodeAudioData(await blob.arrayBuffer()),
      samples = audio.getChannelData(0);
    const encoder = new window.lamejs.Mp3Encoder(1, audio.sampleRate, 64),
      frames = [];
    for (let i = 0; i < samples.length; i += 1152) {
      const pcm = Int16Array.from(
        samples.subarray(i, i + 1152),
        (x) => 32767 * Math.max(-1, Math.min(1, x)),
      );
      frames.push(encoder.encodeBuffer(pcm));
    }
    frames.push(encoder.flush());
    return new Blob(frames, { type: "audio/mpeg" });
  } finally {
    await ctx.close();
  }
}
export function Connection({ status, update, alert }) {
  const [code, pair] = useState(""),
    [busy, set] = useState(false);
  async function action(path) {
    set(true);
    try {
      const result = await api(statusPath + path, {});
      if (result.code) pair(result.code);
      else update(result);
    } catch (e) {
      alert(e.message);
    } finally {
      set(false);
    }
  }
  return (
    <>
      <Section title="Integrations" />
      <div className="card stack">
        <div className="inline">
          {status.picture ? (
            <img className="avatar" src={mediaURL(status.picture)} alt="" />
          ) : (
            <ChannelIcon channel="Messenger" />
          )}
          <h2>Facebook Messenger</h2>
        </div>
        <Fact label="Page">{status.name || "Awaiting Page check"}</Fact>
        <Fact label="Page ID">{status.page}</Fact>
        <Fact label="Connection">
          {status.ready
            ? status.lastWebhook
              ? "Receiving events"
              : "Awaiting first signed event"
            : status.configured
              ? "Setup pending"
              : "Missing server configuration"}
        </Fact>
        <Fact label="Webhook">
          {status.verified
            ? "Verified " + time(status.verified)
            : "Not verified"}
        </Fact>
        <Fact
          label={
            status.pageChecked ? "Page subscriptions" : "App subscriptions"
          }
        >
          {status.fields.join(", ") || "None confirmed"}
        </Fact>
        <Fact label="Last message">{time(status.lastMessage)}</Fact>
        <Fact label="Last signed event">{time(status.lastWebhook)}</Fact>
        <Fact label="Last successful sync">{time(status.sync)}</Fact>
        <Fact label="Token health">{status.token}</Fact>
        <Fact label="Permissions">
          {status.permissions.join(", ") || "Unchecked"}
        </Fact>
        <Fact label="Test account">
          {status.paired ? "Paired" : "Not paired"}
        </Fact>
        {status.error && (
          <p role="alert" className="red">
            {status.error}
          </p>
        )}
        <Button icon={RefreshCw} disabled={busy} onClick={() => action("test")}>
          {busy ? "Checking…" : "Test connection"}
        </Button>
        {status.configured && !status.ready && (
          <Button kind="soft" disabled={busy} onClick={() => action("connect")}>
            Verify webhook and subscribe this Page
          </Button>
        )}
        <a
          className="btn soft"
          target="_blank"
          rel="noreferrer"
          href={
            "https://developers.facebook.com/apps/" +
            status.app +
            "/use_cases/customize/messenger_api_settings/?use_case_enum=FACEBOOK_MESSAGING"
          }
        >
          Reconnect in Meta ↗
        </a>
        <small>
          After reconnecting, replace the Page token in the server secret
          settings and test again.
        </small>
        {status.ready && !status.paired && (
          <>
            <Button onClick={() => action("pair")} disabled={busy}>
              Pair my Messenger account
            </Button>
            {code && (
              <>
                <p>
                  Send this once from your test account to the Page within five
                  minutes. Then send Hello SAAT.
                </p>
                <code>{code}</code>
                <Button
                  kind="soft"
                  onClick={() => navigator.clipboard.writeText(code)}
                >
                  Copy pairing code
                </Button>
              </>
            )}
          </>
        )}
      </div>
      <small>
        Voice encoding by{" "}
        <a
          href="https://lame.sourceforge.net/"
          target="_blank"
          rel="noreferrer"
        >
          LAME
        </a>{" "}
        ·{" "}
        <a
          href="https://github.com/zhuker/lamejs"
          target="_blank"
          rel="noreferrer"
        >
          lamejs source
        </a>
      </small>
    </>
  );
}
const pagesOrigin = "https://kangsotheara.github.io";
const returnToDemo = () => window.parent.postMessage("saat:demo", pagesOrigin);

export function Live({ embedded = false }) {
  const popup = useRef(null);
  const [status, update] = useState(null),
    [rows, setRows] = useState([]),
    [path, navigate] = useState(route),
    [error, alert] = useState(""),
    [online, setOnline] = useState(false),
    [lang, language] = useState("en");
  const epoch = useRef(0),
    [page, id = "", part = ""] = path.split("/");
  const approving = !embedded && page === "approve-inbox";
  const signed = !!status && !approving;
  const go = (where) => (location.hash = where);
  const [busy, wait] = useState(false);
  async function load() {
    const n = ++epoch.current;
    if (!embedded && route() === "approve-inbox") {
      const info = await api(statusPath + "status");
      if (epoch.current === n) update(info);
      return;
    }
    const [info, list] = await Promise.all([
      api(statusPath + "status"),
      api("/api/conversations"),
    ]);
    const row = list.rows[0];
    if (row && route() === "inbox/" + row.id) {
      row.messages = await api("/api/conversations/" + row.id + "/messages");
      if (
        row.unread &&
        document.visibilityState === "visible" &&
        n === epoch.current &&
        route() === "inbox/" + row.id
      ) {
        await api("/api/conversations/" + row.id + "/read", {
          through: row.messages.at(-1)?.id,
        });
        row.unread = 0;
      }
    }
    if (n === epoch.current) {
      update(info);
      setRows(list.rows);
    }
  }
  const refresh = () => load().catch((e) => alert(e.message));
  useEffect(() => {
    if (!embedded) return;
    window.parent.postMessage("saat:ready", pagesOrigin);
    async function redeem(event) {
      if (!popup.current || event.origin !== location.origin ||
          event.source !== popup.current || event.data?.type !== "saat:approved") return;
      popup.current = null;
      alert("");
      wait(true);
      try {
        await api("/api/inbox/redeem", { ticket: event.data.ticket });
        await load();
      } catch {
        alert("Unable to start the private session. Retry or use the separate inbox.");
      } finally {
        wait(false);
      }
    }
    window.addEventListener("message", redeem);
    return () => window.removeEventListener("message", redeem);
  }, [embedded]);
  async function approve() {
    if (!window.opener || window.opener.closed) return alert("Reopen from the GitHub Pages inbox.");
    wait(true);
    try {
      const { ticket } = await api("/api/inbox/grant", {});
      window.opener.postMessage({ type: "saat:approved", ticket }, location.origin);
      window.close();
    } catch (e) {
      alert(e.message);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    const reset = () => {
      epoch.current++;
      setRows([]);
      update(null);
      audio("clear");
    };
    const change = () => {
      audio("clear");
      navigate(route());
      alert("");
      refresh();
    };
    const restore = (e) => {
      if (e.persisted) location.reload();
    };
    window.addEventListener("signed-out", reset);
    window.addEventListener("hashchange", change);
    window.addEventListener("pageshow", restore);
    document.addEventListener("visibilitychange", refresh);
    refresh();
    return () => {
      window.removeEventListener("signed-out", reset);
      window.removeEventListener("hashchange", change);
      window.removeEventListener("pageshow", restore);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  useEffect(() => {
    if (!signed) return;
    const stream = new EventSource("/api/events");
    stream.onopen = () => setOnline(true);
    stream.onmessage = refresh;
    stream.onerror = () => {
      setOnline(false);
      refresh();
    };
    const timer = setInterval(refresh, 45000);
    return () => {
      clearInterval(timer);
      stream.close();
    };
  }, [signed]);
  async function login(e) {
    e.preventDefault();
    wait(true);
    alert("");
    try {
      await api("/api/login", {
        key: new FormData(e.currentTarget).get("key"),
      });
      await load();
    } catch (e) {
      alert(e.message);
    } finally {
      wait(false);
    }
  }
  const warning = error && (
    <button
      type="button"
      role="alert"
      className="liveError"
      onClick={() => alert("")}
    >
      {error} ×
    </button>
  );
  if ((embedded && !status) || (approving && status)) {
    return <div className="app privateApp">
      <main className="liveLogin">
        <img src="/logo.png" alt="SAAT" />
        <h1>Live Messenger</h1>
        <div className="card stack">
          <div className="inline"><LockKeyhole size={19}/><b>Saat Industries</b></div>
          {approving ? <>
            <p>Open your paired test inbox inside kangsotheara.github.io/saat-sale-agent on this browser? You can read messages and send replies until your current session expires.</p>
            <button type="button" className="btn" disabled={busy} onClick={approve}>Allow live inbox</button>
            <button type="button" className="btn soft" onClick={() => window.close()}>Cancel</button>
          </> : <>
            <p>Sign in through SAAT to read and reply here. Only your paired Messenger account is connected.</p>
            <button type="button" className="btn" disabled={busy} onClick={() => {
              alert("");
              popup.current = window.open("/live#approve-inbox", "_blank", "popup,width=500,height=720");
              if (!popup.current) alert("Allow pop-ups to sign in or open the inbox separately.");
            }}>{busy ? "Connecting…" : "Continue with SAAT"}</button>
            <a href="/live#inbox" target="_blank" rel="noopener noreferrer">Open private inbox separately ↗</a>
            <button type="button" className="btn soft" onClick={returnToDemo}>Back to demo</button>
          </>}
          {error && !error.includes("Sign in to") && warning}
        </div>
      </main>
    </div>;
  }
  if (!status)
    return (
      <div className="app privateApp">
        <main className="liveLogin">
          <img src="/logo.png" alt="SAAT" />
          <h1>Sale Agent</h1>
          <form className="card stack" onSubmit={login}>
            <div className="inline">
              <LockKeyhole size={19} />
              <b>Private Messenger test</b>
            </div>
            <label>
              Agent sign-in key
              <input
                required
                name="key"
                type="password"
                autoComplete="current-password"
              />
            </label>
            <button className="btn" disabled={busy}>
              Sign in
            </button>
            {error && !error.includes("Sign in to") && warning}
          </form>
          <a href="https://saat-sale-agent.kangsotheara.chatgpt.site/">
            Open public demo ↗
          </a>
        </main>
      </div>
    );
  const k = status.market,
    m = { ...M.markets[k], agent: status.agent },
    index = { en: 0, vi: 1, km: 2, lo: 3 }[lang];
  const dict = dictionary(lang, k, m);
  for (const [key, values] of Object.entries(words))
    dict["v." + key] = values[index];
  for (const [key, values] of Object.entries(texts)) dict[key] = values[index];
  const t = (v) => (Object.hasOwn(dict, v) ? dict[v] : v);
  const s = {
    ...course(k, lang),
    k,
    m,
    lang,
    dict,
    live: true,
    names: M.names,
    stages: M.stages,
    day: M.today(),
    now: M.clock(),
    channels: ["Messenger"],
    prices: Object.fromEntries(
      Object.keys(M.names).map((p) => [p, M.price(k, p)]),
    ),
    chats: rows.map((r) => r.id),
    rows: rows.map((r) => ({
      ...r,
      active: M.active(r),
      quotes: r.quotes.map((q) => ({ ...q, total: M.total(q) })),
    })),
  };
  const tasks = s.rows
    .flatMap((lead) =>
      lead.tasks.filter((a) => !a.cancelled).map((a) => ({ ...a, lead })),
    )
    .sort((a, b) => a.when.localeCompare(b.when));
  s.slot = M.nextSlot(
    page === "task" && /^\d{4}-\d\d-\d\d$/.test(part) ? part : s.day,
    tasks.filter((a) => !a.done).map((a) => a.when),
  );
  const find = (id) => s.rows.find((r) => r.id === id),
    r = find(id),
    chat = page === "inbox" && !!r;
  const name = (p) => t(s.names[p]),
    money = (n) => M.cash(k, n),
    items = (r) => r.lines.map((l) => l.qty + " × " + name(l.p)).join(" · ");
  async function save(op, options = {}, target) {
    if (busy) return;
    wait(true);
    try {
      await api("/api/conversations/" + (options.id || id) + "/lead", {
        op,
        ...options,
      });
      await load();
      if (target) go(target);
    } catch (e) {
      alert(e.message);
    } finally {
      wait(false);
    }
  }
  async function liveSend(id, body, key, voice) {
    const mode = voice
      ? "audio"
      : body instanceof Blob
        ? "attachments"
        : "messages";
    const data = voice
      ? await encode(body)
      : mode === "messages"
        ? { text: body }
        : body;
    const result = await api(
      "/api/conversations/" + id + "/" + mode,
      data,
      key,
    );
    await refresh();
    return result;
  }
  const copy = (text) =>
    navigator.clipboard.writeText(text).catch(() => alert("Copy unavailable"));
  const nav = [
    ["inbox", "Inbox"],
    ["pipeline", "Pipeline"],
    ["schedule", "Schedule"],
    ["tools", "Tools"],
  ];
  const active = nav.some(([p]) => p === page)
    ? page
    : page === "task"
      ? "schedule"
      : "pipeline";
  const sales = [
    "pipeline",
    "schedule",
    "task",
    "lead",
    "quote",
    "receipt",
    "edit",
    "contact",
    "survey",
    "won",
    "lost",
  ].includes(page);
  return (
    <Context.Provider
      value={{
        s,
        t,
        find,
        r,
        id,
        part,
        page,
        go,
        save,
        money,
        items,
        name,
        alert,
        copy,
        liveSend,
        tasks,
        fresh: [],
      }}
    >
      <div className={"app privateApp view-" + page + (chat ? " chatApp" : "")}>
        <div className="canvas">
          <div className="liveBar">
            <a href="#inbox">
              <MessagesSquare size={18} /> SAAT
            </a>
            <b>LIVE · TEST</b>
            <small>{online ? "Online" : "Syncing…"}</small>
            <button
              onClick={() => language(lang === "en" ? localeName[k] : "en")}
            >
              {lang.toUpperCase()}
            </button>
            <button
              aria-label="Sign out"
              onClick={async () => {
                try {
                  await api("/api/logout", {});
                  if (embedded) {
                    window.dispatchEvent(new Event("signed-out"));
                    returnToDemo();
                  } else location.replace("/live");
                } catch (e) {
                  alert(e.message);
                }
              }}
            >
              <LogOut size={18} />
            </button>
          </div>
          {!chat && (
            <div className="tabs liveNav">
              {nav.map(([p, label]) => (
                <button
                  key={p}
                  aria-pressed={active === p}
                  onClick={() => go(p)}
                >
                  {t(label)}
                  {p === "inbox" && rows[0]?.unread
                    ? " (" + rows[0].unread + ")"
                    : ""}
                </button>
              ))}
            </div>
          )}
          {warning}
          <main key={path + lang}>
            {page === "tools" ? (
              <>
                {embedded && <button className="btn soft" onClick={returnToDemo}>Switch to demo</button>}
                <Connection {...{ status, update, alert }} />
              </>
            ) : chat ? (
              <Thread />
            ) : sales ? (
              <Sales />
            ) : (
              <>
                {!rows.length && (
                  <Row
                    icon={MessagesSquare}
                    title={
                      status.paired
                        ? "Waiting for a new message"
                        : "Connect your test account"
                    }
                    sub="Check Messenger status in Tools"
                    to="tools"
                  />
                )}
                <Inbox />
              </>
            )}
          </main>
        </div>
      </div>
    </Context.Provider>
  );
}
