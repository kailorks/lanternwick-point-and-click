// Lanternwick's hand-in (Node 22, standard library only).
//
// The game is the static site in game/: index.html, its ES modules under game/src/ and a style
// sheet, with no library, no image file and no network request (every backdrop is painted at run
// time). This program copies game/ and the screenshots rendered by tools/shoot.mjs to /output, checks
// the screenshots against the judge's gate before anything else, and writes /output/dossier.json with
// the vendored make.fun library.
//
//   node serve.ts                                        play it at http://localhost:8080
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts  hand it in locally (out/ stands in for /output)

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const dest = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate the judge's scorer applies (reference/gate.json in the kit).
const gate: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};
const SHOT_MIN_COUNT = 3;
const SHOT_LONG_SIDE_MAX = 1280;
const SHOT_SHORT_SIDE_MIN = 480;

/** Width and height of a baseline or progressive JPEG, read from its first start-of-frame marker. */
function jpegSize(bytes: Buffer): { width: number; height: number } | null {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let at = 2;
  while (at + 9 < bytes.length) {
    if (bytes[at] !== 0xff) return null;
    const marker = bytes[at + 1]!;
    const length = bytes.readUInt16BE(at + 2);
    const isFrame = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isFrame) return { height: bytes.readUInt16BE(at + 5), width: bytes.readUInt16BE(at + 7) };
    at += 2 + length;
  }
  return null;
}

/** Every way the screenshots/ folder would miss the gate: count, bytes, format and size. */
function shotProblems(dir: string): string[] {
  if (!existsSync(dir)) return ['screenshots/ is missing: run `node tools/shoot.mjs`'];
  const names = readdirSync(dir).filter((name) => !name.startsWith('.')).sort();
  const problems: string[] = [];
  if (names.length < SHOT_MIN_COUNT || names.length > gate.screenshots!.max!) {
    problems.push(`screenshots/ holds ${names.length} images; the gate takes ${SHOT_MIN_COUNT} to ${gate.screenshots!.max}`);
  }
  for (const name of names) {
    const bytes = readFileSync(join(dir, name));
    if (bytes.length > gate.screenshots!.max_bytes!) problems.push(`${name} is ${bytes.length} bytes, over ${gate.screenshots!.max_bytes}`);
    const size = jpegSize(bytes);
    if (size === null) {
      problems.push(`${name} is not a JPEG this check can read`);
      continue;
    }
    const long = Math.max(size.width, size.height);
    const short = Math.min(size.width, size.height);
    if (long > SHOT_LONG_SIDE_MAX || short < SHOT_SHORT_SIDE_MIN) {
      problems.push(`${name} is ${size.width}x${size.height}; the long side must be at most ${SHOT_LONG_SIDE_MAX} and the short side at least ${SHOT_SHORT_SIDE_MIN}`);
    }
  }
  return problems;
}

const problems = shotProblems(join(root, 'screenshots'));
if (problems.length > 0) {
  console.error(`main.ts: Lanternwick is not ready to hand in:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}

mkdirSync(dest, { recursive: true });
cpSync(join(root, 'game'), join(dest, 'game'), { recursive: true });
cpSync(join(root, 'screenshots'), join(dest, 'screenshots'), { recursive: true });

try {
  writeFileSync(join(dest, 'dossier.json'), buildDossier(dest, gate));
  console.log(`main.ts: Lanternwick handed in to ${dest}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
