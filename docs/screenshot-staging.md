# Screenshot staging — no captures in Phase 1

The root shots.json is the untouched starter's three-query list. Its `?shot=start|play|end` values do not currently alter Wakekeeper; do not mistake those for staged states. Replace that list during the later screenshot pass.

Use 1280×800, seed1 and normal controls. `window.Wakekeeper.state` exposes actual state for observation; it is not a screenshot mode. The verification autopilot under tools exercises actual physics but does not create a browser state or screenshots.

1. Cover: survey several consecutive backbone worlds, choosing each previous surveyed world as its current anchor. Return into the inner chain after recovering two coordinates; click a destination to inspect actual direct/current prices, then resume. Mouse wheel zooms out enough to show multiple currents. Fuel/time figures must match the simulation, not the concept's illustrative figures.
2. Awakening: hold E at Singing Reef's first site, then leave the real anchor choice open. The tide and fuel readings remain visible. Home Lantern and Glass Reach are nearby candidates.
3. Frontier: the far depth band contains nursery and scarlet worlds. Find a Mirror Engine second-site finding (ruleId mirror-engine), then select the source of an existing current. The reversal button and R act on that actual current and spend one charge. Recover coordinate3 before returning.
4. Homecoming: recover all three second-site coordinates, follow the physical current chain home and hold E for2 seconds inside115m. The real result panel retains the map and offers New Expedition and Review Atlas.

Keep screenshots at most256KiB each. Verify their 300px contact-sheet covers in the later capture pass; none were captured or visually inspected in this phase.

## Captured (fix1 build, 2026-12-05)

The four shots in screenshots/ were captured in headless Chromium at 1280×800 by `tools/capture-shots.py` (serve game/ on 127.0.0.1:8765 first). The pilot steers only through the game's own bindings: KeyboardEvents on window, real canvas/button clicks and wheel zoom. It uses the steering law from verify-route.cjs, and state is read only to steer and to time each capture. Run `cover` gives 2-awakening + 1-cover; run `frontier` gives 3-frontier + 4-homecoming. The live HUD/panel/journal text at each capture is in docs/capture-readout.json.
