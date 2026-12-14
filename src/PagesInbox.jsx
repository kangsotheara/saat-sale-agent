import { useEffect, useRef, useState } from "react";
import { ChannelIcon } from "./inbox";
import { LockKeyhole, ArrowRight } from "lucide-react";

const worker = "https://saat-agent-messenger.kangsotheara.workers.dev";
const preference = "saat-sale-agent.prefer-private-inbox";
export function onPages() {
  return location.origin === "https://kangsotheara.github.io" &&
    location.pathname === "/saat-sale-agent/" && window.top === window;
}
export function usePagesInbox() {
  const [active, toggle] = useState(() => onPages() && localStorage.getItem(preference) === "yes");
  function switchMode(live) {
    if (live) localStorage.setItem(preference, "yes");
    else localStorage.removeItem(preference);
    toggle(live);
  }
  return [active, switchMode];
}

export function InboxChoice({ open }) {
  return <button className="openMessenger" onClick={open} type="button">
    <ChannelIcon channel="Messenger" />
    <span><strong>Live Messenger</strong><small><LockKeyhole size={13}/> Saat Industries · Agent sign-in</small></span>
    <ArrowRight size={18}/>
  </button>;
}

export function PagesInbox({ close }) {
  const frame = useRef(null);
  const [loaded, ready] = useState(false);
  useEffect(() => {
    function receive(event) {
      if (event.origin !== worker || event.source !== frame.current?.contentWindow) return;
      if (event.data === "saat:demo") close();
      if (event.data === "saat:ready") ready(true);
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [close]);
  return <div className="pagesInbox">
    {!loaded && <div className="card stack">
      <strong>Opening Live Messenger…</strong>
      <a href={worker + "/live#inbox"} target="_blank" rel="noopener noreferrer">Open private inbox separately</a>
      <button type="button" className="btn soft" onClick={close}>Back to demo</button>
    </div>}
    <iframe title="SAAT private Messenger inbox" ref={frame}
      allow={"microphone " + worker} referrerPolicy="no-referrer-when-downgrade"
      src={worker + "/inbox-frame#inbox"} style={{visibility:loaded?"visible":"hidden"}} />
  </div>;
}
