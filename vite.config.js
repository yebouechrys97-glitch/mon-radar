import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

const appVersion = JSON.parse(readFileSync(new URL("./app-version.json", import.meta.url), "utf8")).version;

export default defineConfig({
  base: "./",
  publicDir: "public",
  define: { __APP_VERSION__: JSON.stringify(appVersion) },
  build: { outDir: "dist/site", emptyOutDir: true, sourcemap: false }
});
