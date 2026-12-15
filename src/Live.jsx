import { useState, useEffect, useRef } from "react";
import { Inbox, Thread, ChannelIcon } from "./inbox";
import { Sales } from "./sales";
import { Button, Context, Fact, Section, Field, Row, Person, stamp } from "./ui";
import { LogOut, RefreshCw, LockKeyhole, MessagesSquare, ArrowRight, Reply, ChevronRight } from "lucide-react";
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
export function Connection({ status, update, alert, embedded }) {
  const [code, pair] = useState(""),
    [busy, set] = useState(false);
  const [invite, setInvite] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!invite) return;
    const timer = setTimeout(() => setInvite(""), 5 * 60000);
    return () => clearTimeout(timer);
  }, [invite]);
  async function createLink() {
    set(true);
    setCopied(false);
    setInvite("");
    try {
      const { ticket } = await api("/api/device/invite", {});
      setInvite(pagesOrigin + "/saat-sale-agent/?link=1#activate/" + ticket);
    } catch (e) { alert(e.message); }
    finally { set(false); }
  }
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
      {!embedded && <section className="card stack">
        <h2>Sign in on another device</h2>
        <p>Open a private link on your own phone or computer to use Messenger in SAAT Agent for 30 days. Opening it signs this device out.</p>
        <small>Use once within 5 minutes. Anyone with the link can read and reply as Saat Industries. Keep it private.</small>
        <Button disabled={busy} onClick={createLink}>{invite ? "Replace link" : "Create sign-in link"}</Button>
        {invite && <Button kind="soft" onClick={async () => {
          try { await navigator.clipboard.writeText(invite); setCopied(true); }
          catch { alert("Enable clipboard access and try again."); }
        }}>{copied ? "Copied" : "Copy private link"}</Button>}
      </section>}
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

export function MessengerPreview({ checking, status, row, online, error }) {
  const last = row?.messages.at(-1);
  const summary = last?.body || ({audio:"Audio message", image:"Photo", video:"Video", file:"Attachment"}[last?.media?.[0]?.kind] || "Attachment");
  const open = () => window.parent.postMessage(row ? "saat:latest" : "saat:inbox", pagesOrigin);
  if (checking) return <div className="previewEmpty" role="status">Loading Messenger…</div>;
  if (!row) return <button className="previewEmpty" type="button" onClick={open}>
    <ChannelIcon channel="Messenger" />
    <span><strong>Saat Industries</strong><small>{status
      ? (status.paired ? "Waiting for a new message" : "Connect your account in Inbox")
      : error && !error.startsWith("Sign in to") ? "Open inbox to reconnect" : "Sign in to read and reply"}</small></span>
    {status ? <ChevronRight size={20}/> : <LockKeyhole size={18}/>}
  </button>;
  return <div className="previewPanel">
    <button type="button" className="conversation" onClick={open}>
      <span className="face">
        {row.picture ? <img src={mediaURL(row.picture)} className="avatar" alt=""/> : <Person r={row}/>}
        <ChannelIcon channel="Messenger"/>
      </span>
      <span className="who"><b>{row.name}</b><small>Facebook Messenger</small></span>
      <span className="messageTime">{stamp(last.at)}{row.unread > 0 && <b className="newCount">{row.unread}</b>}</span>
      <span className="preview">{last.out ? "You · " : ""}{summary}</span>
      <span className="reply"><Reply size={16}/><span>Reply</span></span>
    </button>
    <small className="previewPage"><i className={online ? "online" : ""}/>Saat Industries · {online ? "Live test" : "Syncing…"}</small>
  </div>;
}

export function Live({ embedded = false }) {
  const [checking, setChecking] = useState(true);
  const [useKey, showKey] = useState(!embedded);
  const [status, update] = useState(null),
    [rows, setRows] = useState([]),
    [path, navigate] = useState(route),
    [error, alert] = useState(""),
    [online, setOnline] = useState(false),
    [lang, language] = useState("en");
  const epoch = useRef(0),
    [page, id = "", part = ""] = path.split("/");
  const signed = !!status;
  const go = (where) => (location.hash = where);
  const [busy, wait] = useState(false);
  async function load() {
    const n = ++epoch.current;
    const [info, list] = await Promise.all([
      api(statusPath + "status"),
      api("/api/conversations"),
    ]);
    const row = list.rows[0];
    // Resolve the private thread only inside the Worker frame after a preview click.
    if (embedded && route() === "latest" && n === epoch.current) {
      const target = row ? "inbox/" + row.id : "inbox";
      history.replaceState(null, "", "#" + target);
      navigate(target);
    }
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
    let alive = true;
    let timeout;
    async function start(ticket) {
      try {
        if (ticket) {
          history.replaceState(null, "", "#inbox");
          navigate("inbox");
          // Do not consume a single-use link if this frame cannot keep its session.
          document.cookie = "__Host-saat-probe=1; Path=/; Secure; SameSite=None; Partitioned; Max-Age=20";
          if (!document.cookie.split(/; */).includes("__Host-saat-probe=1"))
            throw Error("This browser blocks embedded sign-in. Use the secure inbox or another browser.");
          document.cookie = "__Host-saat-probe=; Path=/; Secure; SameSite=None; Partitioned; Max-Age=0";
          await api("/api/device/activate", { ticket });
        } else if (embedded) {
          await api("/api/device/resume", {});
        }
        if (alive) await load();
      } catch (e) {
        if (alive) alert(ticket && e.message.startsWith("Sign in to")
          ? "This browser blocked the session. Open the secure inbox below."
          : e.message);
      } finally {
        if (alive) setChecking(false);
      }
    }
    function activate(event) {
      if (event.origin !== pagesOrigin || event.source !== window.parent ||
          event.data?.type !== "saat:activate" || !/^[a-f0-9]{64}$/.test(event.data.ticket)) return;
      window.removeEventListener("message", activate);
      clearTimeout(timeout);
      void start(event.data.ticket);
    }
    if (embedded && route() === "activate") {
      window.addEventListener("message", activate);
      timeout = setTimeout(() => {
        window.removeEventListener("message", activate);
        setChecking(false);
        alert("Open your private link again.");
      }, 10000);
    } else void start();
    if (embedded) window.parent.postMessage("saat:ready", pagesOrigin);
    return () => {
      alive = false;
      window.removeEventListener("message", activate);
      clearTimeout(timeout);
      window.removeEventListener("signed-out", reset);
      window.removeEventListener("hashchange", change);
      window.removeEventListener("pageshow", restore);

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
    document.addEventListener("visibilitychange", refresh);
    const timer = setInterval(refresh, 45000);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      stream.close();
    };
  }, [signed]);
  async function login(e) {
    e.preventDefault();
    if (!useKey) return;
    wait(true);
    alert("");
    const form = e.currentTarget;
    let accepted = false;
    try {
      await api("/api/login", {
        key: new FormData(form).get("key"),
        remember: embedded && new FormData(form).has("remember"),
        embedded,
      });
      accepted = true;
      form.reset();
      await load();
      alert("");
    } catch (e) {
      alert(accepted && embedded && e.message.startsWith("Sign in to")
        ? "This browser blocked the session. Open the secure inbox below."
        : e.message);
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
  if (embedded && page === "preview")
    return <MessengerPreview {...{checking, status, online, error}} row={rows[0]} />;
  if (!status) {
    return (
      <div className="app privateApp">
        <main className="liveLogin">
          <div className="loginBrand">
            <img src="/logo.png" alt="SAAT" />
            <h1>Sale Agent</h1>
          </div>
          {checking ? <p role="status">Checking your session…</p> : (
            <form className="card stack" onSubmit={login}>
              <div className="pageIdentity">
                <ChannelIcon channel="Messenger" />
                <div><h2>Saat Industries</h2><small>Facebook Messenger</small></div>
              </div>
              {!useKey && <>
                <strong>Open your private sign-in link on this device</strong>
                <small>SAAT Agent will open Messenger automatically for 30 days. Use your own device.</small>
                <button className="btn soft" type="button" onClick={() => showKey(true)}>Use an agent key instead</button>
              </>}
              {useKey && <><label>
                Agent sign-in key
                <input required name="key" type="password" placeholder="Enter your key"
                  autoComplete="current-password" autoCapitalize="none" spellCheck={false} />
              </label>
              {embedded && <label className="rememberDevice">
                <input name="remember" type="checkbox" defaultChecked />
                <span>Sign in automatically for 30 days<small>Only on a private device</small></span>
              </label>}

              <button className="btn" disabled={busy} type="submit">
                {busy ? "Signing in…" : "Sign in"} <ArrowRight size={18} />
              </button>
              </>}
              {error && !error.startsWith("Sign in to") &&
                <p role="alert" className="red">{error}</p>}
              <small className="loginNote"><LockKeyhole size={14} />Private access · Paired test account only</small>
            </form>
          )}
          {embedded && error && !error.startsWith("Sign in to") &&
            <a href="/live#inbox" target="_blank" rel="noopener noreferrer">Open secure inbox separately ↗</a>}
        </main>
      </div>
    );
  }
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
      <div className={"app privateApp " + (embedded ? "embeddedInbox " : "") + "view-" + page + (chat ? " chatApp" : "")}>
        <div className="canvas">
          <div className="liveBar">
            <a href="#inbox">
              {embedded ? <><ChannelIcon channel="Messenger"/><span>Saat Industries</span></> : <><MessagesSquare size={18} /> SAAT</>}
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
                  window.dispatchEvent(new Event("signed-out"));
                  location.replace(location.pathname + "#inbox");
                } catch (e) {
                  alert(e.message);
                }
              }}
            >
              <LogOut size={18} />
            </button>
          </div>
          {!chat && !embedded && (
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
              <Connection {...{ status, update, alert, embedded }} />
            ) : chat ? (
              <Thread />
            ) : sales ? (
              <Sales />
            ) : (
              <>
                {!embedded && <div className="pageIdentity">
                  <ChannelIcon channel="Messenger" />
                  <div><h1>{status.name || "Saat Industries"}</h1><small>Facebook Messenger</small></div>
                </div>}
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
