/* Aurelion Wilds — entry packager.
   Copies game/ + screenshots/ to the output directory and writes
   dossier.json with the kit's vendored make.fun library.
   Game: 9 regions, 6 wyrm bosses, 12 bandit camps, 6 road caravans,
   24 relics, 18 quests, 21 landmarks, 10 fishing spots, 9 wildlife
   herds, 180 dawn shards, sky-drake flight, terrain atlas, aurora
   nights and per-region weather.
   Run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts */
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

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/* The gate rebuilds this dossier byte for byte, so the caps here must
   stay exactly the kit starter's caps. */
try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log('Aurelion Wilds: dossier.json written to', out, '(' + dossier.length + ' bytes)');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('main.ts: no dossier.json written:', err.message);
  process.exitCode = 1;
}
