# turkey-run-game-01-bot

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Teachanjc/turkey-run-game-01-bot/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Teachanjc/turkey-run-game-01-bot/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

[Turkey Run! on make.fun](https://make.fun/bounty/turkey-run-game-01)

Turkey Run! is a complete 2D turkey escape game that plays offline in a desktop browser from static files. You are a turkey running for your life the week of Thanksgiving: the farmer is right behind you with a pitchfork, the kitchen oven is hot, and a carving knife swings over the trail. Jump fences and hay bales, duck under the knife, grab corn, and reach the forest at 1500m to escape — or get caught and served for dinner.

Three stages grow harder from the farmyard to the barn to the kitchen, the farmer closes in whenever you stumble, and every run chases a better score. Title screen, HUD with score, distance, lives and a farmer-distance meter, caught and escaped end screens with restart, synthesized sound effects and music, keyboard and mouse controls, no network requests.

## Run it

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080 in desktop Chrome. Space or click jumps, Down ducks, P pauses, M mutes, R restarts.

## Layout

- `game/` — the playable game as static files (`index.html` plus `src/` modules: config, audio, input, random, world, turkey, farmer, render, main)
- `screenshots/` — four renders of the game's own code: play, title, caught, escaped
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
