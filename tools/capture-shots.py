"""Capture the four staged WAKEKEEPER screenshots in a real Chromium page.

Play is driven only through the game's own input bindings: KeyboardEvents
dispatched to window (the listener in game/input.js), real mouse clicks on the
canvas / instrument buttons and real wheel events. The steering law is the one
in tools/verify-route.cjs. window.Wakekeeper.state is read only, to steer and
to decide when to capture.

Usage: python tools/capture-shots.py [--out DIR] [--port 8765] [cover|frontier ...]
  run "cover"    -> 2-awakening.jpg, 1-cover.jpg
  run "frontier" -> 3-frontier.jpg, 4-homecoming.jpg
Serve game/ first: python3 -m http.server 8765 --bind 127.0.0.1 --directory game
"""
import argparse, json, os, sys, time
from playwright.sync_api import sync_playwright

PILOT = r"""
(() => {
  if (window.__pilot) return;
  // Installed as an init script so this rAF callback is registered before the game's own frame():
  // keys are decided on the current state and consumed by the same frame's update (as in verify-route.cjs).
  const P = window.__pilot = { mode: 'idle', tx: 0, ty: 0, arrived: false, hold: {} };
  const KEYS = ['d', 'a', 's', 'w', ' ', 'e'];
  const code = k => k === ' ' ? 'Space' : 'Key' + k.toUpperCase();
  const send = (type, key) => window.dispatchEvent(new KeyboardEvent(type, { key, code: code(key), bubbles: true }));
  function apply(want) {
    const s = window.Wakekeeper.state;
    for (const k of KEYS) { const on = !!want[k], is = !!s.keys[k]; if (on && !is) send('keydown', k); else if (!on && is) send('keyup', k); }
  }
  function tick() {
    const W = window.Wakekeeper;
    if (!W || !W.state) { requestAnimationFrame(tick); return; }
    const s = W.state, sh = s.ship; let want = {};
    if (P.mode === 'move' && !s.paused && !s.choice) {
      // Same steering law as tools/verify-route.cjs
      const dx = P.tx - sh.x, dy = P.ty - sh.y, d = Math.hypot(dx, dy), sp = Math.hypot(sh.vx, sh.vy);
      if (d < 9 && sp < 5) P.arrived = true;
      else {
        const wanted = Math.min(125, d * 1.8), vx = d ? wanted * dx / d : 0, vy = d ? wanted * dy / d : 0;
        if (d < 35 && sp > Math.max(8, d * 1.5)) want[' '] = true;
        else { if (vx - sh.vx > 6) want.d = true; if (vx - sh.vx < -6) want.a = true; if (vy - sh.vy > 6) want.s = true; if (vy - sh.vy < -6) want.w = true; }
      }
    } else if (P.mode === 'hold') want = Object.assign({}, P.hold);
    apply(want);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
"""

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Pilot:
    def __init__(self, page):
        self.page = page
        assert page.evaluate("() => !!window.__pilot")

    def ev(self, js, arg=None):
        return self.page.evaluate(js, arg)

    def st(self):
        return self.ev("""() => { const s = Wakekeeper.state; return {status: s.status, fuel: s.fuel, maxFuel: s.maxFuel, tide: s.tide,
          coords: s.coordinates.length, x: s.ship.x, y: s.ship.y, currents: s.currents.length, reversals: s.reversals,
          choice: !!s.choice, paused: s.paused, elapsed: s.elapsed, reason: s.reason || ''}; }""")

    def wait(self, cond, timeout=120):
        end = time.time() + timeout
        while time.time() < end:
            if self.ev("() => Wakekeeper.state.status") == 'failed':
                raise RuntimeError('expedition failed: ' + json.dumps(self.st()))
            if self.ev(cond):
                return
            time.sleep(0.05)
        raise RuntimeError('timeout waiting for ' + cond + ' ' + json.dumps(self.st()))

    def idle(self):
        self.ev("() => { __pilot.mode = 'idle'; }")

    def move(self, x, y, timeout=90):
        self.ev("([x, y]) => { const P = __pilot; P.tx = x; P.ty = y; P.arrived = false; P.mode = 'move'; }", [x, y])
        self.wait("() => __pilot.arrived", timeout)
        self.idle()

    def hold(self, keys):
        self.ev("(k) => { __pilot.hold = k; __pilot.mode = 'hold'; }", keys)

    def site(self, sid):
        return self.ev("(id) => { const t = Wakekeeper.state.world.sites.find(x => x.id === id); return {x: t.x, y: t.y}; }", sid)

    def scan(self, sid, dx=0, dy=-45):
        p = self.site(sid)
        self.move(p['x'] + dx, p['y'] + dy)
        self.hold({' ': True, 'e': True})
        self.wait("() => Wakekeeper.state.world.sites.find(x => x.id === %s).done" % json.dumps(sid), 30)
        self.idle()

    def choose(self, anchor_id):
        for _ in range(20):
            if not self.ev("() => !!Wakekeeper.state.choice"):
                return
            try:
                self.page.click('button[data-anchor="%s"]' % anchor_id, timeout=1500)
            except Exception:
                pass
            time.sleep(0.15)
        raise RuntimeError('anchor choice did not close for ' + anchor_id)

    def screen_of(self, x, y):
        return self.ev("""([x, y]) => { const s = Wakekeeper.state, r = document.getElementById('game').getBoundingClientRect();
          return {x: r.left + r.width / 2 + (x - s.camera.x) * s.scale, y: r.top + r.height / 2 + (y - s.camera.y) * s.scale}; }""", [x, y])

    def click_world(self, wid):
        p = self.ev("(id) => { const s = Wakekeeper.state, w = id === 'home' ? s.world.home : s.world.worlds.find(w => w.id === id); return {x: w.x, y: w.y}; }", wid)
        q = self.screen_of(p['x'], p['y'])
        self.page.mouse.click(q['x'], q['y'])

    def zoom(self, notches):
        r = self.ev("() => document.getElementById('game').getBoundingClientRect().toJSON()")
        self.page.mouse.move(r['x'] + r['width'] / 2, r['y'] + r['height'] / 2)
        for _ in range(abs(notches)):
            self.page.mouse.wheel(0, 100 if notches > 0 else -100)
            time.sleep(0.05)

    def park_mouse(self):
        self.page.mouse.move(2, 2)

    def spine(self):
        return self.ev("() => Wakekeeper.state.world.worlds.filter(w => w.backbone).map(w => ({id: w.id, name: w.name, x: w.x, y: w.y, s0: w.sites[0].id, s1: w.sites[1].id, coord: w.sites[1].coordinate}))")

    def survey_spine(self, i, spine):
        w = spine[i]
        self.scan(w['s0'])
        self.wait("() => !!Wakekeeper.state.choice", 5)
        self.choose(spine[i - 1]['id'] if i else 'home')
        if w['coord']:
            self.scan(w['s1'])
        s = self.st()
        print('survey', i + 1, w['name'], 'coords', s['coords'], 'fuel %.1f' % s['fuel'], 'tide %.1f' % s['tide'], flush=True)

    def enter_home_current(self, from_x):
        w = self.ev('(x) => Wakekeeper.state.world.worlds.find(w => w.backbone && w.x === x)', from_x)
        self.move(w['x'], w['y'])
        self.hold({'s': True})
        self.wait("() => !!Wakekeeper.state.activeCurrent", 10)
        self.idle()


def snap(page, path, settle=1.3):
    time.sleep(settle)
    for q in (88, 82, 76, 70, 64, 58):
        page.screenshot(path=path, type='jpeg', quality=q)
        if os.path.getsize(path) <= 256 * 1024:
            break
    print('captured', path, os.path.getsize(path), 'bytes q', q, flush=True)


def readout(p):
    return p.ev("""() => { const s = Wakekeeper.state;
      return {hud: document.getElementById('resources').innerText.replace(/\\n+/g, ' '),
        panel: document.getElementById('instruments').innerText, note: document.getElementById('scene-note').innerText,
        journal: document.getElementById('journal').innerText, fuel: +s.fuel.toFixed(2), tide: +s.tide.toFixed(2), scale: +s.scale.toFixed(3),
        ship: {x: Math.round(s.ship.x), y: Math.round(s.ship.y)}, currents: s.currents.map(c => c.from + '>' + c.to), reversals: s.reversals,
        coordinates: s.coordinates.slice(), status: s.status, selected: s.selected && s.selected.name}; }""")


def run_cover(page, out, meta):
    p = Pilot(page)
    spine = p.spine()
    # Awakening: first survey at Singing Reef, anchor choice left open (one wheel notch out so Home Lantern is in frame).
    p.zoom(1)
    p.scan(spine[0]['s0'])
    p.wait("() => !!Wakekeeper.state.choice", 5)
    p.park_mouse()
    snap(page, os.path.join(out, '2-awakening.jpg'), 1.6)
    meta['2-awakening.jpg'] = readout(p)
    p.choose('home')
    if spine[0]['coord']:
        p.scan(spine[0]['s1'])
    for i in range(1, 8):
        p.survey_spine(i, spine)
    assert p.st()['coords'] == 2
    # Cover: ride the homeward chain back into the inner band, zoomed out, then inspect a destination.
    p.enter_home_current(spine[7]['x'])
    p.zoom(4)
    p.wait("() => Wakekeeper.state.ship.x < 1650", 60)
    p.click_world(spine[1]['id'])
    p.wait("() => Wakekeeper.state.paused", 3)
    p.park_mouse()
    snap(page, os.path.join(out, '1-cover.jpg'), 1.8)
    meta['1-cover.jpg'] = readout(p)


def run_frontier(page, out, meta):
    p = Pilot(page)
    spine = p.spine()
    p.scan(spine[0]['s0'])
    p.wait("() => !!Wakekeeper.state.choice", 5)
    p.choose('home')
    for i in range(1, 9):
        p.survey_spine(i, spine)
    # The frontier spine now carries a Mirror Engine; no artificial detour is needed.
    assert p.st()['reversals'] == 1
    # Select the source of an existing current (spine 8 -> spine 7) and look at its reversal preview.
    # Click first: selecting pauses the clock, so the live current cannot drift the idle tug while we zoom.
    p.click_world(spine[8]['id'])
    p.wait("() => Wakekeeper.state.paused && Wakekeeper.state.selected.id === %s" % json.dumps(spine[8]['id']), 3)
    p.zoom(3)
    p.park_mouse()
    snap(page, os.path.join(out, '3-frontier.jpg'), 1.8)
    meta['3-frontier.jpg'] = readout(p)
    page.keyboard.press('p')  # resume with the game's own binding; do NOT fire the reversal
    p.wait("() => !Wakekeeper.state.paused", 3)
    p.zoom(-3)
    for i in range(9, 12):
        p.survey_spine(i, spine)
    assert p.st()['coords'] == 3
    # Homecoming: ride the physical current chain home and hold E inside 115m.
    # Plot Home with the game's own H binding (selects Home, pauses), then P to resume flight.
    page.keyboard.press('h')
    p.wait("() => Wakekeeper.state.paused && Wakekeeper.state.selected.id === 'home'", 3)
    page.keyboard.press('p')
    p.wait("() => !Wakekeeper.state.paused", 3)
    p.enter_home_current(spine[11]['x'])
    p.zoom(4)
    p.wait("() => Wakekeeper.state.ship.x <= 95", 120)
    p.hold({' ': True, 'e': True})
    p.wait("() => Wakekeeper.state.status !== 'playing'", 10)
    p.idle()
    st = p.st()
    assert st['status'] == 'won', st
    p.park_mouse()
    snap(page, os.path.join(out, '4-homecoming.jpg'), 1.8)
    meta['4-homecoming.jpg'] = readout(p)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=os.path.join(ROOT, 'screenshots'))
    ap.add_argument('--port', type=int, default=8765)
    ap.add_argument('runs', nargs='*', default=['cover', 'frontier'])
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    meta = {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, args=['--allow-file-access-from-files'])
        for run in a.runs:
            page = browser.new_page(viewport={'width': 1280, 'height': 800}, device_scale_factor=1)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.add_init_script(PILOT)
            page.goto('http://127.0.0.1:%d/index.html?seed=1' % a.port)
            page.wait_for_function("() => window.Wakekeeper && Wakekeeper.state")
            time.sleep(0.5)
            {'cover': run_cover, 'frontier': run_frontier}[run](page, a.out, meta)
            if errors:
                raise RuntimeError('page errors: %r' % errors)
            page.close()
        browser.close()
    with open(os.path.join(a.out, 'capture-readout.json'), 'w') as f:
        json.dump(meta, f, indent=1, ensure_ascii=False)
    print(json.dumps(meta, indent=1, ensure_ascii=False))


if __name__ == '__main__':
    main()
