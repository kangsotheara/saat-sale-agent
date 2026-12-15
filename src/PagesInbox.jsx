import { useEffect, useRef, useState } from "react";
import { liveSite } from "../web/host";

const worker = "https://saat-agent-messenger.kangsotheara.workers.dev";

// A fresh device receives only a short-lived, single-use invitation. The key,
// cookie, customer details and messages stay inside the Worker document.
let invite = "";
if (typeof window !== "undefined" && window.top === window &&
    liveSite() &&
    /^#activate\/[a-f0-9]{64}$/.test(location.hash)) {
  invite = location.hash.slice("#activate/".length);
  history.replaceState(null, "", location.pathname + "#inbox");
}
export function PagesInbox({ view = "inbox" }) {
  const frame = useRef(null);
  const [activating] = useState(() => view === "inbox" && !!invite);
  const [loaded, ready] = useState(false);
  const [delayed, retry] = useState(false);
  const preview = view === "preview";
  useEffect(() => {
    function receive(event) {
      if (event.origin !== worker || event.source !== frame.current?.contentWindow) return;
      if (event.data === "saat:ready") {
        if (activating && invite) {
          event.source.postMessage({ type: "saat:activate", ticket: invite }, worker);
          invite = "";
        }
        ready(true);
      }
      if (preview && event.data === "saat:inbox") location.hash = "inbox";
      if (preview && event.data === "saat:latest") location.hash = "inbox/latest";
    }
    const timeout = setTimeout(() => retry(true), 9000);
    window.addEventListener("message", receive);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("message", receive);
    };
  }, [preview, activating]);
  return <div className={preview ? "pagesPreview" : "pagesInbox"}>
    {!loaded && <div className="stack" role="status">
      <small>{delayed ? "Unable to open Messenger here" : "Loading Messenger…"}</small>
      {delayed && <a className="btn soft" href={preview ? "#inbox" : worker + "/live#inbox"} rel="noreferrer">Open inbox</a>}
    </div>}
    <iframe title={preview ? "Messenger preview" : "SAAT private Messenger inbox"} ref={frame}
      allow={preview ? "microphone 'none'" : "microphone " + worker}
      referrerPolicy="no-referrer-when-downgrade"
      src={worker + "/inbox-frame#" + (activating ? "activate" : view)} style={{visibility:loaded?"visible":"hidden"}} />
  </div>;
}
