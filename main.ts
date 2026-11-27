// Gobble Gauntlet: The Great Autumn Breakout — make.fun turkey-run-game-01 entry.
// Copies game/ and screenshots/ to the output directory and generates dossier.json
// using the vendored makefun-game library.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryAssets(rootDir: string, outDir: string): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(rootDir, 'game'), join(outDir, 'game'), { recursive: true });

  const outShots = join(outDir, 'screenshots');
  mkdirSync(outShots, { recursive: true });
  const srcShots = join(rootDir, 'screenshots');
  if (existsSync(srcShots)) {
    cpSync(srcShots, outShots, { recursive: true });
  }
}

function main(): void {
  copyEntryAssets(REPO_ROOT, OUTPUT_DIR);
  const dossierBytes = buildDossier(OUTPUT_DIR, DOSSIER_LIMITS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossierBytes);
}

main();
