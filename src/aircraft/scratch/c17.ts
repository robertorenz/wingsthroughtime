import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, fanPod, oval, pane, seams, sharp } from './parts';

/**
 * Boeing C-17A Globemaster III (1995): 51.7 m span, 53 m long. A hold wide enough
 * for a tank, a drooping wing across the roof with four engines that blow over
 * its flaps, twelve main wheels in bulges at the sides, and a huge T-tail.
 */
const POST = 49.6, Y = 3.1, RISE = -0.055, LE = 16.0, SLOPE = 0.53, CURL = 24.1, TIP = 25.85, IN = 7.9, OUT = 14.2;
const GREY = '#8f999f', DEEP = '#818b92', DARK = '#3f484f', GOLD = '#d5a734', BLUE = '#22406e';
const grey = 0x949ea4, deep = 0x858f96, pale = 0xa4adb2, dark = 0x3f484f, WINDOW = 0x12171c;
const body = sections([
  oval(0, 0.3, -0.95, -1.7, -1.32), oval(0.8, 1.6, 0.25, -2.45, -1.1, 2, 2.1), oval(2.6, 2.6, 1.85, -3.05, -0.65, 2, 2.2), oval(5, 3.25, 3.05, -3.36, -0.15, 2, 2.4),
  oval(8, 3.43, 3.42, -3.4, 0, 2, 2.5), oval(32.5, 3.43, 3.42, -3.38, 0, 2, 2.5), oval(39, 3.0, 3.36, -1.6, 0.6, 2, 2.4), oval(45, 1.8, 3.12, 0.3, 1.5, 2, 2.2), oval(POST, 0.5, 2.7, 1.3, 2.0),
]);
const lead = (x: number): number => LE + x * SLOPE;
const W = cranked(
  [[0, LE], [CURL, lead(CURL)], [25.0, lead(25.0) + 0.3], [TIP, lead(TIP) + 1.3]],
  [[0, 27.8], [8.6, 28.6], [CURL, 32.1], [25.0, 32.5], [TIP, 32.9]], 1.6);
/** The tips turn up into winglets nearly as tall as two people. */
const bend = (x: number): number => 2.3 * (Math.max(0, x - CURL) / 1.6) ** 1.8;
const wingY = (x: number): number => Y + RISE * x;

export const C17: Airframe = {
  key: 'c17', insignia: 'starGrey', scale: 0.27, offset: V(0, 0.9, -6.7), body, post: POST, metal: [0, 1.6], girth: 5.9, flex: true, modern: true, sealed: true,
  wings: [{
    ...W, y: Y, rise: RISE, bend, thick: 0.11, camber: 0.01, spars: [0.2, 0.68], taut: true, split: true, cuts: [3.6, ...W.cuts, 15],
    aileron: { x0: 17.6, x1: 23.4, chord: 1.0 }, top: { x: 18.6, f: 0.45, r: 1.2 }, under: { x: 18.6, f: 0.45, r: 1.2 }, sheet: 2048,
  }],
  cockpit: { z: 4, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 49.6, y: 12.0, rudderY: 3.1, post: 48.65, rake: 0.218, thick: 0.5,
    elev: sharp([0.15, 46.0], [9.6, 50.9], [9.9, 52.6], [9.6, 52.9], [0.15, 51.6]),
    fin: sharp([35.6, 2.9], [39.6, 4.3], [45.4, 12.0], [50.6, 12.0], [48.6, 3.0], [48.6, 2.3], [35.6, 2.3]),
    rudder: sharp([48.72, 3.2], [50.6, 11.6], [52.0, 11.6], [51.0, 3.2]),
  },
  side: { z: 34.6, y: 0.9, r: 1.0 },
  retract: {
    x: 3.9, y: -4.32, z: 22.6, r: 0.64, top: -2.6, door: grey, leg: 0.22, third: { y: -4.42, z: 6.2, r: 0.52, top: -2.8 },
    more: [{ x: 3.9, y: -4.32, z: 24.2, r: 0.64, top: -2.6 }, { x: 3.9, y: -4.32, z: 27.4, r: 0.64, top: -2.6 }, { x: 3.9, y: -4.32, z: 29.0, r: 0.64, top: -2.6 }],
  },
  muzzles: [V(-3.6, -1.6, 7), V(3.6, -1.6, 7)],
  paint: {
    seed: 1717, tape: [GREY, GREY],
    top: (r, w) => {
      r.base({ c: GREY, r: 0.6 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const [f, d] of [[0.1, 0.07], [0.68, 0.08]] as const) r.line((c) => { for (const x of [3.6, 8.6, 23.8]) c.lineTo(x, at(x, f)); }, d, { c: DARK, a: 0.7 });
      for (const x of [10.6, 17.4]) r.line((c) => { c.moveTo(x, at(x, 0.68)); c.lineTo(x, at(x, 1)); }, 0.08, { c: DARK, a: 0.6 });
    },
    under: (r) => r.base({ c: DEEP, r: 0.6 }),
    flank: (r) => {
      r.base({ c: GREY, r: 0.6 });
      seams(r, [6.8, 10.4, 14, 18, 22.5, 27, 32, 37, 42, 46], [1.6, -1.5]);
      r.text('U.S. AIR FORCE', 11.6, 1.75, 0.92, DARK);
      r.line((c) => c.rect(5.8, -2.4, 1.1, 2.3), 0.07, { c: DARK, a: 0.8 });
      r.line((c) => c.rect(33.0, -2.2, 1.1, 2.2), 0.07, { c: DARK, a: 0.8 }); // paratroop door
      r.line((c) => { c.moveTo(33.4, -3.3); c.lineTo(46.4, 0.7); }, 0.09, { c: DARK, a: 0.8 }); // edge of the ramp and cargo door
    },
    metal: (r) => { r.base({ c: DEEP, r: 0.6 }); },
    vert: (r) => {
      r.base({ c: GREY, r: 0.6 });
      r.rect(30, 9.9, 60, 11.1, { c: BLUE, r: 0.5 });
      r.rect(30, 9.6, 60, 9.86, { c: GOLD, r: 0.5 }); r.rect(30, 11.14, 60, 11.4, { c: GOLD, r: 0.5 });
      r.text('AMC', 44.6, 7.2, 1.0, DARK); r.text('95-0102', 44.1, 6.1, 0.7, DARK);
    },
    horiz: (r) => { r.base({ c: GREY, r: 0.6 }); r.line((c) => { c.moveTo(0.6, -50); c.lineTo(9.6, -52); }, 0.08, { c: DARK, a: 0.7 }); },
  },
  low: {
    hull: [[0, deep], [0.8, grey], [2.6, deep], [5, grey], [8, pale], [14, grey], [20, pale], [26, grey], [32.5, deep], [39, grey], [45, deep]], belly: deep,
    wing: [grey, deep], under: deep, tailplane: grey, fin: grey, rudder: [deep],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.75, 4.0, 0.05, 0.42), ...pane(body, 2.8, 4.1, 0.48, 0.82), ...pane(body, 3.1, 4.4, 0.88, 1.14), ...pane(body, 4.75, 5.5, 0.88, 1.08),
      ...pane(body, 2.1, 2.9, 1.2, 1.42),
    ], WINDOW);
    b.fairing([ // the wing box, sitting on the roof
      oval(13.6, 0.8, 3.5, 2.8, 3.1), oval(17, 2.5, 3.95, 2.0, 2.9, 2.6, 2), oval(27, 2.5, 3.95, 2.0, 2.9, 2.6, 2), oval(33.5, 0.6, 3.5, 2.8, 3.1),
    ], grey);
    b.blob(0.5, 0.5, 3.6, grey, 0, 12.05, 48.4); // bullet on top of the fin
    b.fairing([oval(8.6, 0.3, 3.62, 3.2, 3.4), oval(9.6, 0.75, 3.95, 3.0, 3.4), oval(11.6, 0.3, 3.62, 3.2, 3.4)], dark); // aerial for the satellites
    for (const s of [-1, 1] as const) {
      b.fairing([ // undercarriage bulge
        oval(17.2, 0.1, -1.7, -2.6, -2.2), oval(20, 1.1, -1.1, -3.6, -2.3, 2.4, 2.8), oval(31, 1.1, -1.1, -3.6, -2.3, 2.4, 2.8), oval(35, 0.1, -1.5, -2.4, -2.0),
      ], grey, s * 3.25);
      b.strut(V(s * 1.2, 0.1, 42.2), V(s * 1.9, -1.3, 44.6), 0.12, deep, 8); // strakes under the tail
      b.on(s);
      for (const x of [IN, OUT]) {
        const wy = wingY(x) - 0.3;
        fanPod(b, s * x, wy - 1.6, lead(x) - 5.6, 0.86, wy, grey, 0x77736c, deep);
      }
      for (const x of [5.6, 11.0, 16.8, 21.4]) { // flap hinges
        const p = b.at(0, s, x, 0.9, false);
        b.blob(0.24, 0.46, 2.0, deep, p.x, p.y - 0.36, p.z);
      }
      const p = b.at(0, s, 24.0, 0.1, true);
      b.blob(0.18, 0.14, 0.34, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
