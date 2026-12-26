import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, nozzle, oval, pane, seams, sharp } from './parts';

/**
 * Tupolev Tu-160 (1987): 55.7 m span with the wings forward, 54.1 m long. The
 * largest and heaviest supersonic warplane ever built, painted white against
 * the flash of a nuclear bomb. Its crews call it the White Swan.
 */
const POST = 52.6, POD = 4.35, HINGE = 7.6, TIP = 27.4;
const WHITE = '#eef0ef', PALE = '#d5dadb', BLUE = '#2d5b96', RED = '#b8291f', GOLD = '#d8b03a', INK = '#3b4650';
const white = 0xeef0ef, shade = 0xdbe0e1, grey = 0xc3cacd, WINDOW = 0x141a20, line = 'rgba(40,50,60,0.4)';
const body = sections([
  oval(0, 0.05, -0.62, -0.72), oval(1.8, 0.62, 0.0, -1.16, -0.58), oval(4.6, 1.14, 0.94, -1.5, -0.3), oval(7.4, 1.36, 1.72, -1.6, -0.06), oval(10.5, 1.5, 1.86, -1.62, 0), oval(17, 1.75, 1.72, -1.5, 0.04, 1.9, 2.5), oval(27, 2.1, 1.56, -1.3, 0.08, 1.8, 2.6),
  oval(37, 1.7, 1.42, -1.0, 0.1, 1.9, 2.4), oval(45, 1.05, 1.24, -0.42, 0.26), oval(50.5, 0.5, 1.0, 0.04, 0.5), oval(POST, 0.1, 0.72, 0.42, 0.57),
]);
const nacelle = sections([oval(25.4, 1.62, -0.28, -2.0, -1.1, 9, 8), oval(27.6, 1.76, -0.08, -2.2, -1.05, 7, 6), oval(33.4, 1.8, 0.06, -2.12, -0.98, 5, 4.4), oval(39.2, 1.7, -0.06, -1.86, -0.94, 4, 4)]);
const W = cranked(
  [[1.2, 11.0], [2.2, 15.6], [3.8, 20.2], [HINGE, 25.0], [TIP, 25.0 + (TIP - HINGE) * 0.4], [27.85, 33.6]],
  [[1.2, 38.0], [6.2, 37.0], [HINGE, 33.0], [TIP, 35.5], [27.85, 35.4]], 1.3);

export const TU160: Airframe = {
  key: 'tu160', insignia: 'soviet', scale: 0.255, offset: V(0, 0.95, -8.6), body, post: POST, metal: [0, 2.6], girth: 3.4, flex: true, modern: true, sealed: true,
  wings: [{
    ...W, y: 0.14, rise: -0.015, thick: 0.07, camber: 0.006, spars: [0.2, 0.72], taut: true,
    aileron: { x0: 18.6, x1: 26.2, chord: 0.8 }, top: { x: 15.2, f: 0.5, r: 1.35 }, under: { x: 15.2, f: 0.5, r: 1.35 }, sheet: 2048,
  }],
  pod: { at: nacelle, z0: 25.4, z1: 39.2, x: POD, girth: 3.3 },
  cockpit: { z: 7, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 48.8, y: 3.0, rudderY: 3.2, post: 48.0, rake: 0.36, thick: 0.38,
    elev: sharp([0.15, 44.6], [6.4, 49.0], [6.63, 50.6], [6.4, 50.9], [0.15, 49.4]),
    fin: sharp([34.0, 1.2], [39.0, 2.0], [43.4, 3.0], [47.96, 3.0], [47.9, 0.9], [34, 0.9]),
    rudder: sharp([43.7, 3.2], [48.6, 9.1], [51.6, 9.1], [51.9, 8.6], [50.3, 3.2]), // the upper half turns
  },
  retract: {
    x: 2.7, y: -4.0, z: 29.6, r: 0.6, top: -1.0, door: shade, leg: 0.2, third: { y: -4.1, z: 9.6, r: 0.5, top: -1.2 },
    more: [{ x: 2.7, y: -4.0, z: 31.0, r: 0.6, top: -1.0 }, { x: 2.7, y: -4.0, z: 32.4, r: 0.6, top: -1.0 }],
  },
  muzzles: [V(-1.6, -0.6, 7), V(1.6, -0.6, 7)],
  paint: {
    seed: 160, tape: [WHITE, WHITE],
    top: (r, w) => {
      r.base({ c: WHITE, r: 0.4 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.line((c) => { c.moveTo(HINGE + 0.7, 1); c.lineTo(HINGE + 0.7, -28); }, 0.08, { c: line });
      for (const f of [0.12, 0.72]) r.line((c) => { c.moveTo(HINGE + 0.8, at(HINGE + 0.8, f)); c.lineTo(TIP - 0.6, at(TIP - 0.6, f)); }, 0.07, { c: line });
      for (const x of [12, 18.4]) r.line((c) => { c.moveTo(x, at(x, 0.72)); c.lineTo(x, at(x, 1)); }, 0.07, { c: line });
    },
    under: (r) => r.base({ c: WHITE, r: 0.42 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.38 });
      seams(r, [5.4, 9, 12.4, 16, 20, 25, 30, 35, 40, 45], [-0.8, 1.0]);
      r.text('ВАЛЕРИЙ ЧКАЛОВ', 9.6, 0.34, 0.62, INK);
      [WHITE, BLUE, RED].forEach((c, i) => r.rect(11.0, -0.16 - i * 0.18, 13.0, 0.02 - i * 0.18, { c }));
    },
    metal: (r) => { r.base({ c: PALE, r: 0.42 }); r.rect(-1, -2, 0.5, 2, { c: INK, r: 0.5 }); },
    pod: (r) => { r.base({ c: WHITE, r: 0.4 }); seams(r, [27.2, 29.6, 32, 34.6], [-0.9]); r.rect(37.4, -4, 40, 4, { c: '#77736c', r: 0.42, m: 0.6 }); r.stain(36.4, -0.9, 1.8, 0, 1.5, '40,36,32', 0.35); },
    vert: (r) => {
      r.base({ c: WHITE, r: 0.4 });
      r.fill((c) => { for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? 0.42 : 1.08; c.lineTo(48.6 + q * Math.cos(a), 6.5 + q * Math.sin(a)); } }, { c: RED, r: 0.45 });
      r.rect(42, 8.55, 54, 8.8, { c: GOLD, r: 0.4 }); r.text('05', 46.9, 4.1, 0.8, RED);
    },
    horiz: (r) => { r.base({ c: WHITE, r: 0.4 }); seams(r, [2.6, 4.8], []); },
  },
  low: {
    hull: [[0, 0x4b555d], [0.6, grey], [1.8, white], [4.6, shade], [7.4, white], [10.5, shade], [17, white], [22, shade], [27, white], [32, shade], [37, white], [45, shade]], belly: shade,
    pod: [[25.4, shade], [27.6, white], [33.4, shade], [37.4, 0x77736c]],
    wing: [white, shade], under: shade, tailplane: white, fin: white, rudder: [white],
  },
  fit: (b) => {
    b.facets([...pane(body, 5.6, 6.9, 0.05, 0.42), ...pane(body, 5.7, 7.0, 0.48, 0.84), ...pane(body, 6.1, 7.3, 0.9, 1.14)], WINDOW);
    b.rod(0.05, 1.6, 'alu', 'z', 0, -0.67, -0.7, 0.03);
    b.blob(0.42, 0.36, 1.9, white, 0, 3.0, 46.8);
    b.blob(0.3, 0.3, 0.8, grey, 0, 0.57, POST);
    for (const s of [-1, 1] as const) {
      const x = s * POD;
      b.box(3.0, 1.4, 0.04, 'inside', x, -1.14, 25.42); b.box(0.12, 1.62, 1.6, shade, x, -1.12, 25.1);
      for (const q of [-0.84, 0.84]) nozzle(b, x + q, -0.96, 39.1, 2.4, 0.78, 0.62, 4.6);
      b.on(s);
      const t = b.at(0, s, TIP, 0.15, true); b.blob(0.14, 0.1, 0.3, s < 0 ? 0xb0202a : 0x2f8f56, t.x, t.y, t.z);
      b.on(0);
    }
  },
};
