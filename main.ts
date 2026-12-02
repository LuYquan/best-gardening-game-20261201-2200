// Sunnypatch Garden: entrypoint handed to the grader.
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const REPO_ROOT = fileURLToPath(new URL(".", import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
function clearDirContents(dir) {
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}
mkdirSync(OUT_DIR, { recursive: true });
clearDirContents(OUT_DIR);
cpSync(join(REPO_ROOT, "game"), join(OUT_DIR, "game"), { recursive: true });
cpSync(join(REPO_ROOT, "screenshots"), join(OUT_DIR, "screenshots"), { recursive: true });
const dossier = buildDossier(OUT_DIR, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(OUT_DIR, "dossier.json"), dossier);
console.log("Sunnypatch Garden dossier written to " + join(OUT_DIR, "dossier.json"));

