// Paper Garden Twins — entry program (Node 22, standard library only).
//
// The game itself is the static site under game/ (index.html plus two ES
// modules, no libraries, no network requests, playable offline in a desktop
// browser). This program hands the entry in: it copies game/ and
// screenshots/ beside this file into the output directory and writes
// dossier.json there with the vendored make.fun library, which is the
// summary the judge reads.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// (Without MAKEFUN_OUTPUT_DIR it writes to /output, the grader's mount.)
// Play the game by opening game/index.html in Chrome, or serve the folder:
//   python3 -m http.server 8080   then open http://localhost:8080/game/

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The entry's own inventory, printed so a local run shows exactly what is
// being handed in before the dossier is built.
function inventory(dir: string, prefix = ''): string[] {
  const rows: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    const rel = prefix ? `${prefix}/${name}` : name;
    if (statSync(full).isDirectory()) rows.push(...inventory(full, rel));
    else rows.push(`${rel} (${statSync(full).size} bytes)`);
  }
  return rows;
}

const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');
if (!existsSync(join(gameDir, 'index.html'))) {
  console.error('main.ts: game/index.html is missing; nothing to hand in.');
  process.exit(1);
}

console.log('Paper Garden Twins — handing in:');
for (const row of inventory(gameDir, 'game')) console.log(`  ${row}`);
if (existsSync(shotsDir)) {
  for (const row of inventory(shotsDir, 'screenshots')) console.log(`  ${row}`);
}

mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer's: the dossier text budget, at most 4 screenshots
// of at most 256 KiB each, and generous ceilings on the game tree so a
// local run refuses exactly what the grader would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`main.ts: wrote ${join(out, 'dossier.json')} (${dossier.length} bytes).`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
