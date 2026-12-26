import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, fanPod, oval, pane, seams, sharp } from './parts';

/**
 * Lockheed C-5 Galaxy (1970): 67.9 m span, 75.3 m long. The nose lifts up like
 * a visor so that tanks can drive straight through; the crew live upstairs, and
 * 28 wheels spread the load.
 */
const POST = 71.0, Y = 4.1, RISE = -0.05, LE = 20.8, SLOPE = 0.53, TIP = 33.95, IN = 12.0, OUT = 19.2;
const WHITE = '#eeefec', GREY = '#a3abb0', DARK = '#39424a', BLUE = '#1f3f74';
const white = 0xeeefec, grey = 0xa5adb2, deep = 0x959ea4, dark = 0x39424a, WINDOW = 0x12171c;
const body = sections([
  oval(0, 0.5, -1.3, -2.4, -1.85), oval(1.2, 2.0, 0.3, -3.7, -1.6), oval(3.4, 3.0, 2.5, -4.4, -1.0, 2, 2.2), oval(6.2, 3.5, 4.5, -4.8, -0.5, 2, 2.4), oval(10, 3.6, 5.1, -4.9, -0.3, 2.1, 2.6),
  oval(46, 3.6, 5.1, -4.85, -0.3, 2.1, 2.6), oval(56, 3.2, 5.0, -2.6, 0.6, 2.1, 2.4), oval(64, 2.1, 4.7, 0.2, 2.2), oval(POST, 0.7, 4.0, 2.2, 3.1),
]);
const lead = (x: number): number => LE + x * SLOPE;
const W = cranked([[0, LE], [33.2, lead(33.2)], [TIP, lead(TIP) + 1.0]], [[0, 35.6], [12, 37.2], [33.2, 42.9], [TIP, 43.2]], 2.0);
const wingY = (x: number): number => Y + RISE * x;

export const C5: Airframe = {
  key: 'c5', insignia: 'star47', scale: 0.215, offset: V(0, 0.86, -6.4), body, post: POST, metal: [0, 2.4], girth: 8.4, flex: true, modern: true, sealed: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.115, camber: 0.01, spars: [0.2, 0.68], taut: true, split: true, cuts: [3.8, ...W.cuts, 22],
    aileron: { x0: 24.5, x1: 32.6, chord: 1.2 }, top: { x: 26.6, f: 0.45, r: 1.5 }, under: { x: 26.6, f: 0.45, r: 1.5 }, sheet: 2048,
  }],
  cockpit: { z: 6, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 71.4, y: 14.2, rudderY: 4.6, post: 69.6, rake: 0.2, thick: 0.6,
    elev: sharp([0.2, 66.8], [10.1, 72.6], [10.5, 74.8], [10.1, 75.2], [0.2, 73.4]),
    fin: sharp([54.0, 4.6], [57.6, 5.9], [65.4, 14.2], [71.6, 14.2], [69.55, 4.5], [69.55, 3.4], [54.0, 3.4]),
    rudder: sharp([69.65, 4.7], [71.5, 13.7], [73.6, 13.7], [72.4, 4.7]),
  },
  side: { z: 50.2, y: 1.7, r: 1.35 },
  retract: {
    x: 3.6, y: -5.9, z: 30.4, r: 0.66, top: -3.6, door: grey, leg: 0.26, third: { y: -5.95, z: 9.0, r: 0.6, top: -4.0 },
    more: [{ x: 3.6, y: -5.9, z: 32.2, r: 0.66, top: -3.6 }, { x: 3.6, y: -5.9, z: 36.0, r: 0.66, top: -3.6 }, { x: 3.6, y: -5.9, z: 37.8, r: 0.66, top: -3.6 }, { x: 0.9, y: -5.95, z: 9.0, r: 0.6, top: -4.0 }],
  },
  muzzles: [V(-3.8, -2.4, 9), V(3.8, -2.4, 9)],
  paint: {
    seed: 5005, tape: [GREY, GREY],
    top: (r, w) => {
      r.base({ c: GREY, r: 0.5 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const [f, d] of [[0.1, 0.09], [0.7, 0.1]] as const) r.line((c) => { for (const x of [3.8, 12, 32.6]) c.lineTo(x, at(x, f)); }, d, { c: DARK, a: 0.6 });
      for (const x of [8.4, 16.2, 23.8]) r.line((c) => { c.moveTo(x, at(x, 0.7)); c.lineTo(x, at(x, 1)); }, 0.1, { c: DARK, a: 0.5 });
    },
    under: (r) => r.base({ c: GREY, r: 0.5 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.42 });
      r.rect(-2, -12, 80, 0.35, { c: GREY, r: 0.5 });
      seams(r, [9.4, 15, 21, 27, 33, 39, 45, 51, 57, 63, 68], [-2.0]);
      r.line((c) => { c.moveTo(8.4, 1.9); c.lineTo(7.2, -7); }, 0.12, { c: DARK, a: 0.85 }); // where the visor lifts
      r.text('UNITED STATES AIR FORCE', 24.5, 2.4, 1.6, BLUE);
      r.line((c) => c.rect(42.6, -2.6, 1.4, 2.8), 0.09, { c: DARK, a: 0.7 });
      r.line((c) => { c.moveTo(47, -4.5); c.lineTo(65.5, 0.2); }, 0.12, { c: DARK, a: 0.75 }); // rear doors
    },
    metal: (r) => { r.base({ c: DARK, r: 0.6 }); },
    vert: (r) => {
      r.base({ c: WHITE, r: 0.42 });
      r.rect(50, 11.6, 80, 12.8, { c: BLUE, r: 0.45 }); r.rect(50, 11.2, 80, 11.45, { c: '#d3a535', r: 0.45 });
      r.text('MAC', 66.2, 8.7, 1.5, BLUE); r.text('70-0447', 65.4, 6.9, 0.95, DARK);
    },
    horiz: (r) => { r.base({ c: GREY, r: 0.5 }); r.line((c) => { c.moveTo(0.8, -72); c.lineTo(10, -74.4); }, 0.1, { c: DARK, a: 0.6 }); },
  },
  low: {
    hull: [[0, dark], [2.4, white], [6.2, white], [10, 0xe0e2df], [18, white], [26, 0xe0e2df], [34, white], [46, 0xe0e2df], [56, white], [64, 0xe0e2df]], belly: grey,
    wing: [grey, deep], under: grey, tailplane: grey, fin: white, rudder: [grey],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 4.35, 5.7, 0.05, 0.32), ...pane(body, 4.4, 5.8, 0.36, 0.62), ...pane(body, 4.7, 6.1, 0.67, 0.86), ...pane(body, 6.5, 7.5, 0.7, 0.84),
      ...pane(body, 12, 12.6, 0.84, 0.94, 1), ...pane(body, 16, 16.6, 0.84, 0.94, 1), ...pane(body, 40, 40.6, 0.84, 0.94, 1),
    ], WINDOW);
    b.fairing([oval(17.6, 1.0, 5.2, 4.2, 4.7), oval(22, 3.0, 5.75, 3.0, 4.3, 2.6, 2), oval(35, 3.0, 5.75, 3.0, 4.3, 2.6, 2), oval(44, 0.8, 5.2, 4.2, 4.7)], white); // the wing's saddle
    b.blob(0.65, 0.65, 4.6, white, 0, 14.3, 69.8);
    for (const s of [-1, 1] as const) {
      b.fairing([oval(24.6, 0.1, -2.6, -3.8, -3.2), oval(28, 1.25, -1.8, -5.1, -3.4, 2.4, 2.8), oval(40, 1.25, -1.8, -5.1, -3.4, 2.4, 2.8), oval(45, 0.1, -2.4, -3.6, -3.0)], grey, s * 3.3); // wheels fold into these
      b.on(s);
      for (const x of [IN, OUT]) { const wy = wingY(x) - 0.4; fanPod(b, s * x, wy - 2.0, lead(x) - 6.6, 1.02, wy, grey, 0x77736c, deep); }
      for (const x of [7.4, 14.6, 21.8]) { const p = b.at(0, s, x, 0.9, false); b.blob(0.32, 0.6, 2.6, deep, p.x, p.y - 0.46, p.z); }
      const p = b.at(0, s, 33.0, 0.1, true);
      b.blob(0.22, 0.18, 0.44, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
