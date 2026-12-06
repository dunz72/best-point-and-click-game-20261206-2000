// main.ts — The Lightkeeper's Last Night, a make.fun program/v1 entry.
//
// Node 22, standard library only. It copies this repository's game/ and
// screenshots/ beside it into the output directory (MAKEFUN_OUTPUT_DIR
// outside the grader, /output inside it) and writes dossier.json there with
// buildDossier from the vendored make.fun library.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// The scorer's own caps, checked here before buildDossier so a local run
// names the exact file that is over a cap instead of failing silently.
function checkShots(dir: string): void {
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) fail('screenshots/ is missing (it holds the 3 or 4 screenshots, the first by name the cover)');
  const shots = readdirSync(shotsDir)
    .filter((name) => !name.startsWith('.') && statSync(join(shotsDir, name)).isFile())
    .sort();
  if (shots.length < 3 || shots.length > 4) {
    fail(`screenshots/ holds ${shots.length} images (needs 3 or 4): ${shots.join(', ')}`);
  }
  for (const name of shots) {
    const bytes = statSync(join(shotsDir, name)).size;
    if (bytes > 262144) fail(`screenshots/${name} is ${bytes} bytes (max 262,144)`);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) fail(`screenshots/${name}: bad name (letters, digits and . _ -, 1 to 128 characters)`);
  }
}

checkShots(here);

// The gate refuses an entry whose index.html is missing or over 1 MiB;
// catch that here, before any copying, with the file's own size.
const indexPath = join(here, 'game', 'index.html');
if (!existsSync(indexPath)) fail('game/index.html is missing (the page a browser opens, at game/\'s root)');
const indexBytes = statSync(indexPath).size;
if (indexBytes > 1048576) fail(`game/index.html is ${indexBytes} bytes (max 1,048,576)`);

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exit(1);
  }
  throw err;
}

console.log('main.ts: dossier.json written.');
