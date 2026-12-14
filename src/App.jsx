import { useEffect, useState, useLayoutEffect, useRef } from "react";
import {Nav,TopBar,Home} from './Workspace'
import { Context, useAgent, Header, Lead, Task } from './ui'
import { snapshot, run, audio } from "../web/bridge";

import { Inbox, Thread, Incoming, ChatRow } from "./inbox";
import { Sales } from "./sales";
import { PagesInbox } from "./PagesInbox";
import { liveSite } from "../web/host";
import { Tools } from "./tools";
const readRoute = () => location.hash.slice(1).replace(/^\//, "") || "home";
export function App() {
  if (liveSite() && window.top !== window)
    return <a target="_blank" rel="noopener noreferrer" href="https://kangsotheara.github.io/saat-sale-agent/">Open SAAT Sale Agent</a>;
  return <Workspace messenger={liveSite()} />;
}

function Workspace({ messenger }) {
  const [s, set] = useState(snapshot), [path, setPath] = useState(readRoute), [toast, notify] = useState(""), timer = useRef();
  const [page, id = "", part = ""] = path.split("/");
  const t = (key) => Object.hasOwn(s.dict, key) ? s.dict[key] : key;
  const name = (p) => t(s.names[p]);
  const items = (r2) => r2.lines.map((l) => l.qty + " × " + name(l.p)).join(" · ");
  const money = (n) => s.k === "KH" ? "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2 }) : Math.round(n).toLocaleString(s.k === "VN" ? "vi-VN" : "en-US") + (s.k === "VN" ? " ₫" : " ₭");
  const alert = (msg) => {
    notify(t(msg));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => notify(""), 3e3);
  };
  const go = (to, replace = false) => {
    if (replace) {
      history.replaceState(null, "", "#" + to);
      setPath(to);
    } else location.hash = to;
  };
  const save = (op, opts = {}, target) => {
    const result = run(op, { id, ...opts });
    if (result.error) {
      alert(result.error);
      return false;
    }
    set(snapshot());
    if (target) go(target.replace("@", result.id || id), true);
    return true;
  };
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      alert("copied");
    } catch {
      alert("v.missing");
    }
  };
  const find = (key) => s.rows.find((r2) => r2.id === key), r = find(id);
  const fresh = s.rows.filter((x) => x.agent && x.stage === "New"), waiting = messenger ? [] : s.chats.map(find).filter((x) => x.waiting);
  const tasks = s.rows.flatMap((lead) => lead.tasks.filter((a) => !a.cancelled).map((a) => ({ ...a, lead }))).sort((a, b) => a.when.localeCompare(b.when));
  const due = tasks.filter((a) => !a.done && a.when.slice(0, 10) <= s.day);
  useEffect(() => {
    const change = () => {
      setPath(readRoute());
      set(snapshot());
    };
    window.addEventListener("hashchange", change);
    const tick = setInterval(() => {
      if (run("tick").changed) set(snapshot());
    }, 1e3);
    return () => {
      clearInterval(tick);
      window.removeEventListener("hashchange", change);
    };
  }, []);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    return () => {
      audio("clear");
    };
  }, [path, s.k]);
  const active = ["home","inbox","pipeline","schedule","tools"].includes(page) ? page : ["owners", "incoming"].includes(page) ? "inbox" : ["lead", "edit", "new", "quote", "receipt", "contact", "survey", "won", "lost"].includes(page) ? "pipeline" : page === "task" ? "schedule" : "tools";
  const privateView = !messenger ? null
    : page === "integrations" ? "tools"
    : path === "inbox/latest" ? "latest"
    : page === "inbox" || page === "incoming" ? "inbox" : null;
  const chat = !messenger && page === "inbox" && r?.contacts;
  const pageView = privateView ? <PagesInbox view={privateView} /> : page === "home" ? <Home /> : page === "notifications" ? <Notifications /> : chat ? <Thread /> : ["inbox", "owners"].includes(page) ? <Inbox /> : page === "incoming" ? <Incoming /> : active === "tools" && !["owner", "request"].includes(page) ? <Tools /> : <Sales />;
  return <Context.Provider value={{ s, r, messenger, page, path, id, part, t, name, items, money, go, save, alert, copy, find, fresh, waiting, tasks, due }}>
   <div className={'app view-'+page+(privateView?' withMessenger':'')+(chat?' chatApp':'')}>
    <Nav active={active} chat={chat}/>
    <div className="canvas">
      <TopBar chat={chat}/>
      <main key={path + s.k}>
        {pageView}
      </main>
    </div>
    {toast && <div role="status" className="toast">{toast}</div>}
   </div>
  </Context.Provider>
}
function Notifications() {
  const { fresh, waiting, due, t } = useAgent();
  return <>
    <Header title="Notifications" />
    {waiting.map((r) => <ChatRow r={r} key={r.id} />)}
    {fresh.map((r) => <Lead r={r} key={r.id} />)}
    {due.map((a) => <Task task={a} key={a.id} />)}
    {!(fresh.length + waiting.length + due.length) && <p>{t("All caught up")}</p>}
  </>;
}
