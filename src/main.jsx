import { createRoot } from "react-dom/client";
import { App } from "./App";
import { Live } from "./Live";
import "./style.css";
import "./workspace.css";
const frame = location.pathname === "/inbox-frame";
const validParent = frame && window.parent !== window && window.parent === window.top &&
  document.referrer.startsWith("https://kangsotheara.github.io/saat-sale-agent/");
createRoot(document.getElementById("root")).render(frame && !validParent
  ? <a href="/live#inbox">Open private inbox</a>
  : frame || location.pathname === "/live" ? <Live embedded={frame} /> : <App />);
