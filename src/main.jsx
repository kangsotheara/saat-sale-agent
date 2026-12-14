import { createRoot } from "react-dom/client";
import { App } from "./App";
import { Live } from "./Live";
import "./style.css";
import "./workspace.css";
createRoot(document.getElementById("root")).render(location.pathname === "/live" ? <Live /> : <App />);
