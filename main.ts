import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

function main() {
  const repo = process.cwd();
  const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const gameSrc = join(repo, "game");
  const shotsSrc = join(repo, "screenshots");
  if (!existsSync(gameSrc)) {
    throw new Error("game/ is missing from the repository");
  }
  if (!existsSync(shotsSrc)) {
    throw new Error("screenshots/ is missing from the repository");
  }
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  cpSync(gameSrc, join(out, "game"), { recursive: true });
  cpSync(shotsSrc, join(out, "screenshots"), { recursive: true });
  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(out, "dossier.json"), dossier);
}

main();
