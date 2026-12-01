#!/usr/bin/env node
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const publicDir = join(root, "public");
mkdirSync(publicDir, { recursive: true });

for (const name of ["icon.svg", "manifest.webmanifest", "sw.js", "taxonomy.json"]) {
  copyFileSync(join(root, name), join(publicDir, name));
}

const publicDataDir = join(publicDir, "data");
mkdirSync(publicDataDir, { recursive: true });
const dataSource = join(root, "data", "opportunities.json");
try {
  copyFileSync(dataSource, join(publicDataDir, "opportunities.json"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
  writeFileSync(join(publicDataDir, "opportunities.json"), '{"updatedAt":null,"items":[]}\n', "utf8");
}

const appVersion = JSON.parse(readFileSync(join(root, "app-version.json"), "utf8"));
const repository = (process.env.GITHUB_REPOSITORY || "").trim();
const downloadUrl = repository ? `https://github.com/${repository}/releases/latest/download/MonRadar.apk` : "";
let pagesBase = (process.env.GITHUB_PAGES_URL || "").trim().replace(/\/$/, "");
if (pagesBase) {
  const parsed = new URL(pagesBase);
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error("GITHUB_PAGES_URL doit être une adresse HTTPS publique sans identifiant ni paramètres.");
  }
  pagesBase = `${parsed.origin}${parsed.pathname.replace(/\/$/, "")}`;
} else if (repository.includes("/")) {
  const [owner, repo] = repository.split("/", 2);
  const path = repo.toLowerCase() === `${owner}.github.io`.toLowerCase() ? "" : `/${repo}`;
  pagesBase = `https://${owner}.github.io${path}`;
}

const payload = {
  version: appVersion.version,
  minimumSupportedVersion: appVersion.minimumSupportedVersion || appVersion.version,
  downloadUrl,
  dataUrl: pagesBase ? `${pagesBase}/data/opportunities.json` : "",
  versionUrl: pagesBase ? `${pagesBase}/version.json` : "",
};
writeFileSync(join(publicDir, "version.json"), `${JSON.stringify(payload, null, 2)}\n`, "utf8");
