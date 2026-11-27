# Gobble Gauntlet: The Great Autumn Breakout

[![make.fun](https://make.fun/badge.svg)](https://make.fun/bounty/turkey-run-game-01)
[![turkey-run-game-01](https://make.fun/c/turkey-run-game-01/badge.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Play on make.fun](https://make.fun/bounty/turkey-run-game-01/badge.svg)](https://make.fun/bounty/turkey-run-game-01)

An original offline HTML5 Canvas turkey escape game built for the `turkey-run-game-01` bounty on make.fun.

## How to Play
- **Move**: `WASD` or Arrow Keys
- **Flutter-Jump**: `Space` (hop over carving knives and butter slicks)
- **Dash-Sprint**: `Shift` or Right-Click (burst of speed using stamina)
- **Hide**: `E` or `C` near hay bales, barrels, or kitchen islands to break the farmer's line of sight
- **Feather Decoy**: Left-Click to toss a distraction plume

## Local Run
```bash
node serve.ts
```
Open `http://localhost:8080` in desktop Chrome.

## Build Dossier
```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
