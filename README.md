[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Renga154/makefun-best-space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Renga154/makefun-best-space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

# WAKEKEEPER

Every world you survey creates a one-way current, so your discoveries build the road home.

WASD / arrows thrust; Space brakes; hold E to survey either marked site. Click a world to pause and inspect routes, then resume with P. Choose a nearby anchor after a first survey. R reverses a selected current when a mirror charge is available. H selects Home; dock with E. Recover three coordinates and return within the 14-minute tide. The teaching survey runs before the timer starts.

Verified content: **36 systems / 108 worlds / 216 survey sites / 12 world families / 18 discovery rules**. Every record exists at expedition start. `node tools/verify-expedition.cjs` checks 1,000 seeds plus the survey, resource, coordinate, and ending rules. `node tools/verify-flight.cjs` checks physical flight and numerical current effects.

Run without dependencies: `python3 -m http.server 8080 --directory game`, then open http://localhost:8080. Open `game/index.html` directly also works. No network or build step is needed.

Seed: `?seed=1`. The small atlas selects distant destinations; mouse wheel changes scene scale. New Expedition starts another deterministic seed. No screenshots are captured by the build. `window.Wakekeeper.state` exposes the live simulation for later staging; no `?shot` overrides exist. See [screenshot staging](docs/screenshot-staging.md).

The live badges above are copied verbatim from the sibling entry as requested; they still refer to that sibling's bounty and account until submission metadata is assigned.
