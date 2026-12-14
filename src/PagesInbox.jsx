import { useEffect, useRef, useState } from "react";

const worker = "https://saat-agent-messenger.kangsotheara.workers.dev";
const supported = new Set(["inbox", "pipeline", "schedule", "tools"]);

// Never pass customer identifiers, arbitrary query parameters or credentials through Pages.
function view() {
  const tab = location.hash.slice(1);
  return supported.has(tab) ? tab : tab === "integrations" ? "tools" : "inbox";
}

export function PagesInbox() {
  const frame = useRef(null);
  const [tab, setTab] = useState(view);
  const [loaded, ready] = useState(false);
  const [delayed, retry] = useState(false);
  useEffect(() => {
    const navigate = () => setTab(view());
    function receive(event) {
      if (event.origin === worker && event.source === frame.current?.contentWindow &&
          event.data === "saat:ready") ready(true);
    }
    const timeout = setTimeout(() => retry(true), 9000);
    window.addEventListener("message", receive);
    window.addEventListener("hashchange", navigate);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("message", receive);
      window.removeEventListener("hashchange", navigate);
    };
  }, []);
  return <div className="pagesInbox">
    {!loaded && <div className="card stack" role="status">
      <strong>{delayed ? "Unable to open the inbox here" : "Opening SAAT Sale Agent…"}</strong>
      {delayed && <a className="btn" href={worker + "/live#inbox"} rel="noreferrer">Open secure inbox</a>}
    </div>}
    <iframe title="SAAT private Messenger inbox" ref={frame}
      allow={"microphone " + worker} referrerPolicy="no-referrer-when-downgrade"
      src={worker + "/inbox-frame#" + tab} style={{visibility:loaded?"visible":"hidden"}} />
  </div>;
}
