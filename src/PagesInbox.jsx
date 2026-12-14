import { useEffect, useRef, useState } from "react";

const worker = "https://saat-agent-messenger.kangsotheara.workers.dev";

// Only fixed navigation actions cross the frame boundary. Message content, customer
// identifiers and the sign-in form stay inside the Worker document.
export function PagesInbox({ view = "inbox" }) {
  const frame = useRef(null);
  const [loaded, ready] = useState(false);
  const [delayed, retry] = useState(false);
  const preview = view === "preview";
  useEffect(() => {
    function receive(event) {
      if (event.origin !== worker || event.source !== frame.current?.contentWindow) return;
      if (event.data === "saat:ready") ready(true);
      if (preview && event.data === "saat:inbox") location.hash = "inbox";
      if (preview && event.data === "saat:latest") location.hash = "inbox/latest";
    }
    const timeout = setTimeout(() => retry(true), 9000);
    window.addEventListener("message", receive);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("message", receive);
    };
  }, [preview]);
  return <div className={preview ? "pagesPreview" : "pagesInbox"}>
    {!loaded && <div className="stack" role="status">
      <small>{delayed ? "Unable to open Messenger here" : "Loading Messenger…"}</small>
      {delayed && <a className="btn soft" href={preview ? "#inbox" : worker + "/live#inbox"} rel="noreferrer">Open inbox</a>}
    </div>}
    <iframe title={preview ? "Messenger preview" : "SAAT private Messenger inbox"} ref={frame}
      allow={preview ? "microphone 'none'" : "microphone " + worker}
      referrerPolicy="no-referrer-when-downgrade"
      src={worker + "/inbox-frame#" + view} style={{visibility:loaded?"visible":"hidden"}} />
  </div>;
}
