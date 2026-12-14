import { context } from "esbuild";
import { cpSync, rmSync } from "node:fs";
const dev = process.argv.includes("--dev");
rmSync("dist", { recursive: true, force: true });
cpSync("public", "dist", { recursive: true });
const compiler = await context({
  entryPoints: { agent: "src/main.jsx", pilot: "web/pilot.js" },
  bundle: true,
  format: "esm",
  outdir: "dist",
  minify: !dev,
  jsx: "automatic",
  target: "es2022",
  external: ["./*.woff", "./*.svg", "./*.webp", "./*.ttf", "./*.jpg"],
  define: { "process.env.NODE_ENV": JSON.stringify(dev ? "development" : "production") }
});
if (dev) {
  await compiler.watch();
  const { port } = await compiler.serve({ servedir: "dist", host: "127.0.0.1", port: 5173 });
  console.log("SAAT Agent http://127.0.0.1:" + port);
} else {
  await compiler.rebuild();
  await compiler.dispose();
}
