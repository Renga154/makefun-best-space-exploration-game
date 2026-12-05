# WAKEKEEPER — Codex Fix 1 report

Date: 2026-12-05. Review: `/home/hatch/workspace/makefun-pilot/logs/space-review-agy.md`.
The requested logs directory is outside the writable roots, so this report uses the authorized entry-space fallback.

## Changes

- Added `game/flight-model.js`, loaded before generation and simulation. Flight, anchor cost pills, route planning and generation validation now use the same baseline constants. Route figures are full-thrust travel budgets with a small manoeuvre allowance, not promises of exact fuel consumption under arbitrary coasting inputs.
- Curved the twelve-anchor backbone using a seeded sinusoidal offset, bounded by ±360 m. All three proof seeds have different curves. Four spaced backbone worlds (indices 0, 3, 6, 9) have finite 36-fuel deposits. One outer branch has a reservoir: exactly five fuel-bearing worlds across the entire Reach.
- Only worlds within 850 m of Home start known. Travel discovers nearby worlds; observatories/star charts prioritize the nearest unknown valuable destinations (fuel, coordinates, Mirror Engines). Unknown worlds cannot be selected through the map or Atlas. A frontier backbone Mirror Engine makes the reversal decision accessible along the main expedition.
- Counter-thrust escapes opposing wakes. Currents charge their discounted operating burn even during passive riding, so the return no longer has an unpriced, entirely free normal operating mode. Empty-fuel current rescue remains possible.
- Corridors now have 0.16/0.34 opacity, a 2.8-scale-adjusted centerline, and bright 14-scale-adjusted arrowheads. Added ship slipstream arcs, canvas route paths and direct/via-current cost labels, four strategic anchor candidates maximum, HOMEWARD/OUTWARD labels, canvas and panel cost pills, and hover widening of the chosen candidate band.
- Mirror reversals show magenta dashed reverse-direction corridors, gold arrowheads and an explicit canvas label. Instruments calculate the hypothetical home-plan fuel change without mutating the current network or spending a charge.
- Tightened panel spacing, button spacing and Atlas height for the 572 px workspace. Added browser assertions for vertical/horizontal panel overflow in anchor-choice and reversal states; browser execution is blocked here (below).
- All twelve families have distinct interior motifs and individual body fills: ice fractures, reef polyps, folded strata, ocean rings, dune contours, fossil spirals, ember fruit, magnetic spindle, hollow pearl, storm bolts, mirror reflections, and derelict spokes. Added site-type marks and depth-dependent teal/indigo/crimson backgrounds.
- Thruster plume is gated by actual `s.thrusting`. Dock/site scan rings and instrument progress use `W.scanDuration`, including Echo Library modifiers. Manual ship headings turn smoothly.
- Expanded `style.css` into readable multi-line rules. Skipped audio and the panel rebuild refactor as requested; included only a one-line identical-HTML guard. Updated screenshot pilot approach geometry and removed its now-unnecessary Mirror detour.

## Economy constants

| Quantity | New baseline |
| --- | --- |
| Thrust burn | 2.4 fuel/s |
| Coast drag | 0.22/s exponential damping |
| Ordinary cruise cap | 100 m/s |
| Current guidance/cap | 90 m/s |
| Current operating fraction | 0.05 (0.12 fuel/s before discoveries) |
| Minimum discovered current fraction | 0.03 |
| Brake burn while moving | 0.045 fuel/s |
| Departure/capacity | 60 / 80 fuel |
| Backbone deposits | Four × 36 fuel, finite |
| Tide | 480 seconds, starts after tutorial anchor choice |
| Survey/dock duration | 3 × scan modifier / 2 seconds |

The tide was reduced from 14 minutes to an eight-minute departure budget to produce the requested 3–6 minute frontier reserve without changing the fuel-tension assertions.

## Verification

Fresh final runs of every `tools/verify-*.cjs` suite exited 0:

- `verify-expedition.cjs`: 18 checks passed, including generation/viability across 1,000 seeds, exactly five deposit worlds, fog, four-anchor cap, and nearest valuable reveals.
- `verify-flight.cjs`: thrust, drag, brake, modifiers, reversal, and zero-fuel current rescue passed. The chain test still physically crosses a junction; its duration was increased for the slower 90 m/s flow.
- `verify-dom.cjs`: ordered production scripts, keyboard flight, tutorial, choices, twelve-family render execution, docking/restart, thrust-only plume, dock/modified scan rings, canvas route labels, and Mirror preview checks passed. This uses a mocked canvas/DOM, not a browser layout engine.
- `verify-route.cjs`: all three complete physical expeditions passed, using only ordinary key states and legal anchor selections. Added hard assertions for 15–35 arrival fuel, 180–360 seconds frontier tide, direct cost above remaining fuel, 8–14 chain cost below remaining fuel, and direct transit faster than the curved chain. No fuel/state teleporting is used by this suite.

| Seed | Coordinate-3 fuel /80 | Frontier tide | Direct home F / seconds | Chain F / seconds | Winning fuel | Winning tide | Elapsed to win |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 24.34 | 343.52 s | 132.33 / 57.08 | 10.53 / 96.79 | 12.02 | 265.17 s | 214.83 s |
| 42 | 25.58 | 342.85 s | 132.34 / 57.08 | 10.51 / 96.55 | 13.41 | 264.77 s | 215.23 s |
| 2026 | 23.68 | 342.62 s | 132.99 / 57.35 | 12.65 / 99.16 | 11.63 | 263.70 s | 216.30 s |

Every win recovered three coordinates, surveyed twelve worlds and created twelve currents. Actual return costs include positioning, wake acquisition and docking; the route budgets exclude a detailed simulation of those steering inputs.

Expectations legitimately updated: 480-second initial tide and 08:00 HUD; first backbone deposit restores 36 rather than 18; geometric fixtures follow the curved first link; current travel assertions allow the new 90 m/s flow; full-route scans approach actual site Y positions. The new tension bounds were added, not relaxed.

`git diff --check`, JavaScript syntax checks, and Python AST parsing of the updated capture helper passed.

## Limits and remaining acceptance work

- The optimized physical pilot completes in approximately 3:35–3:36. A 7–10 minute actual completion curve is **not established** by these results. The departure deadline is eight minutes; that is distinct from demonstrated completion time.
- Direct-home budgets are approximately 132–133 fuel, above the review's illustrative 55–75 range. This follows directly from the requested 2.4 fuel/s and 100 m/s over roughly 5,500 m. The explicit acceptance condition (direct cost exceeds remaining fuel) passes; the figures have not been reduced artificially.
- `node tools/browser-smoke.cjs` was attempted. Chromium aborts before page load with `setsockopt: Operation not permitted` and SIGTRAP. Therefore zero-overflow layout and 300 px thumbnail legibility are **not browser/pixel verified** here. The browser helper contains the layout assertions and writes awakening/Mirror screenshots to `/tmp` when run in a browser-capable environment. Mira should run it before submission. Existing submission screenshots were not replaced with fabricated states.

## Final tree / Git

Git commit was attempted at the economy milestone and failed: `.git/index.lock: Read-only file system`. No commit or staging succeeded; Mira must commit.

Modified game files: `current-network.js`, `draw-instruments.js`, `draw-world.js`, `expedition-state.js`, `generate-world.js`, `index.html`, `input.js`, `ship-flight.js`, `style.css`, `survey.js`.

New file: `game/flight-model.js`. Modified tools: `browser-smoke.cjs`, `capture-shots.py`, and all four `verify-*.cjs` suites. This report is also new/untracked. No generated build artifacts, screenshot replacements, audio, or panel architecture rewrite were added.
