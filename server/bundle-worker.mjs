import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
const files = {};
for (const [path, type] of Object.entries({
  "index.html": "text/html; charset=utf-8",
  "agent.js": "text/javascript",
  "agent.css": "text/css",
  "lame.min.js": "text/javascript",
  "lame-license.txt": "text/plain",
  "logo.png": "image/png",
  "products.jpg": "image/jpeg",
  "manifest.json": "application/json",
  "400Regular.woff": "font/woff",
  "700Bold.woff": "font/woff",
  "fonts/NotoSansKhmer-Regular.ttf": "font/ttf",
  "fonts/NotoSansKhmer-Bold.ttf": "font/ttf",
  "fonts/NotoSansLao-Regular.ttf": "font/ttf",
  "fonts/NotoSansLao-Bold.ttf": "font/ttf",
})) {
  files[path === "index.html" ? "/live" : "/" + path] = [
    type,
    gzipSync(readFileSync("dist/" + path), { level: 9 }).toString("base64"),
  ];
}
mkdirSync("build", { recursive: true });
const { outputFiles } = await build({
  entryPoints: ["server/worker.ts"],
  format: "esm",
  platform: "browser",
  bundle: true,
  write: false,
  minify: true,
  charset: "ascii",
  target: "es2022",
  define: { STATIC_FILES: JSON.stringify(files) },
});
writeFileSync("build/worker.mjs", outputFiles[0].contents);
writeFileSync("build/SAAT-Worker.txt", outputFiles[0].contents);
