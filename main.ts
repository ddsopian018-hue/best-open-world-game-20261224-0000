// Emberfall Vale — hand-in program (Node 22, standard library only).
// The game is the static site under game/ (open game/index.html in a
// desktop browser; no network, no build step). This program copies game/
// and screenshots/ beside itself into /output — MAKEFUN_OUTPUT_DIR stands
// in for /output outside the grader — and writes /output/dossier.json
// with the kit's vendored buildDossier, byte for byte as the gate rebuilds
// it. Both grader runs write identical bytes: nothing here reads a clock,
// a random source or the network.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The gate's caps: dossier text 160 KiB, at most 4 screenshots of 256 KiB,
// game/ at most 993 entries and 48 MiB, paths at most 1000 UTF-8 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Emberfall Vale: game/, screenshots/ and dossier.json written to', out);
} catch (err) {
  if (err instanceof DossierError) console.error('dossier refused:', err.message);
  throw err;
}
