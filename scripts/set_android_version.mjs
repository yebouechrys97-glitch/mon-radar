#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const version = JSON.parse(readFileSync(join(root, "app-version.json"), "utf8")).version;
const match = String(version).match(/^(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/);
if (!match) throw new Error("La version doit suivre le format majeur.mineur.correctif.");

const [, majorText, minorText, patchText] = match;
const major = Number(majorText);
const minor = Number(minorText);
const patch = Number(patchText);
if (minor > 999 || patch > 999) throw new Error("La version Android autorise au maximum 999 pour mineur et correctif.");
const versionCode = major * 1_000_000 + minor * 1_000 + patch;
if (!Number.isSafeInteger(versionCode) || versionCode < 1 || versionCode > 2_100_000_000) {
  throw new Error("Le numéro de version dépasse la limite Android.");
}

const gradlePath = join(root, "android", "app", "build.gradle");
let gradle = readFileSync(gradlePath, "utf8");
if (!/versionCode\s+\d+/.test(gradle) || !/versionName\s+["'][^"']*["']/.test(gradle)) {
  throw new Error("Les champs versionCode/versionName sont absents du projet Android.");
}
gradle = gradle
  .replace(/versionCode\s+\d+/, `versionCode ${versionCode}`)
  .replace(/versionName\s+["'][^"']*["']/, `versionName "${version}"`);
writeFileSync(gradlePath, gradle, "utf8");
console.log(`Version Android réglée sur ${version} (code ${versionCode}).`);
