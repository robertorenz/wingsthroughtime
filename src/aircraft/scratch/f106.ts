import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, nozzle, oval, sharp } from './parts';

/**
 * Convair F-106A Delta Dart (1959): 11.67 m span, 21.55 m long. The Six: one huge
 * delta, no tailplane, a body pinched at the waist like a bottle, and the top of the
 * fin cut off square. Still the fastest with a single jet.
 */
const POST = 18.3, IN = 0.94, Y = -0.5;
const GREY = '#b3bbbe', DARK = '#8f999d', BLACK = '#25282b', WHITE = '#eef0ee', BLUE = '#23508c', GOLD = '#dcb03a';
const grey = 0xb3bbbe, shade = 0xa1abaf, black = 0x25282b, blue = 0x23508c, white = 0xeef0ee;
const body = sections([
  oval(0, 0.03, 0.02, -0.06), oval(1.6, 0.36, 0.34, -0.42, -0.04), oval(3.4, 0.6, 0.6, -0.7, -0.04), oval(5.4, 0.76, 0.86, -0.86, 0), oval(8.0, 0.8, 0.96, -0.86, 0.04), oval(11.0, 0.66, 0.88, -0.78, 0.04), oval(14.4, 0.8, 0.84, -0.8, 0.02), oval(16.8, 0.8, 0.76, -0.76), oval(POST, 0.68, 0.66, -0.68),
]);
const duct = sections([oval(6.9, 0.34, 0.5, -0.5, 0, 3), oval(7.6, 0.42, 0.56, -0.58, 0, 2.8), oval(10.2, 0.4, 0.5, -0.54, 0, 2.5), oval(13.0, 0.12, 0.3, -0.34)]);
const W = cranked([[0.5, 7.7], [5.45, 17.05], [5.835, 17.85]], [[0.5, 18.0], [5.45, 18.55], [5.835, 18.55]], 0.42);

export const F106: Airframe = {
  key: 'f106', insignia: 'star47', scale: 0.74, offset: V(0, 1.2, -8.6), body, post: POST, metal: [0, 2.0], girth: 1.75, flex: true, modern: true,
  wings: [{
    ...W, y: Y, rise: 0.0, thick: 0.04, camber: 0.003, spars: [0.3, 0.82], taut: true, split: true,
    aileron: { x0: 1.6, x1: 5.2, chord: 0.62 }, top: { x: 3.6, f: 0.6, r: 0.5 }, under: { x: 3.6, f: 0.6, r: 0.5 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 6.9, z1: 13.0, x: IN, girth: 1.15 },
  cockpit: { z: 4.7, half: 0.55, width: 0.36, depth: 0.85 },
  canopy: {
    frame: shade, frames: [4.02, 4.24, 5.3],
    keys: [oval(3.2, 0.12, 0.62, 0.46, 0.52, 2.2, 2), oval(4.02, 0.36, 1.12, 0.52, 0.6, 1.8, 2), oval(4.7, 0.42, 1.32, 0.6, 0.68, 1.8, 2), oval(5.4, 0.4, 1.3, 0.68, 0.76, 1.8, 2), oval(6.7, 0.24, 1.1, 0.84, 0.92, 2, 2)],
  },
  tail: {
    hingeZ: 18.2, y: 0, rudderY: 1.15, post: 17.55, rake: 0.18, thick: 0.13,
    fin: sharp([11.4, 0.75], [12.8, 1.1], [15.9, 3.85], [18.06, 3.85], [17.53, 1.1], [17.4, 0.5], [11.4, 0.5]),
    rudder: sharp([17.58, 1.15], [18.02, 3.5], [18.7, 3.42], [18.55, 1.15]),
  },
  side: { z: 14.6, y: 0.12, r: 0.42 },
  retract: { x: 1.9, y: -2.1, z: 12.6, r: 0.42, top: -0.5, door: white, leg: 0.07, third: { y: -2.15, z: 4.4, r: 0.28, top: -0.7 } },
  muzzles: [V(-0.3, -0.86, 6), V(0.3, -0.86, 6)],
  paint: {
    seed: 106, tape: [GREY, GREY],
    top: (r) => { r.base({ c: GREY, r: 0.42 }); panels(r, [1.5], []); r.line((c) => { c.moveTo(0.9, -8.6); c.lineTo(5.5, -17.3); }, 0.09, { c: DARK }); }, under: (r) => r.base({ c: GREY, r: 0.42 }),
    flank: (r) => {
      r.base({ c: GREY, r: 0.4 }); panels(r, [3.0, 3.9, 6.0, 9.2, 11.4, 13.2, 15.8, 17.2], [-0.4, 0.5]);
      r.fill((c) => { c.moveTo(2, 0.36); c.lineTo(3.9, 0.56); c.lineTo(3.9, 3); c.lineTo(2, 3); }, { c: BLACK, r: 0.8 });
      r.text('U.S. AIR FORCE', 9.4, 0.7, 0.3, BLACK);
      r.fill((c) => { c.moveTo(12.4, 0.0); c.lineTo(13.7, 0.32); c.lineTo(13.7, -0.32); }, { c: BLUE });
      r.stain(17.2, 0, 1.4, 0, 0.8, '48,38,30', 0.4);
    },
    metal: (r) => { r.base({ c: BLACK, r: 0.5 }); panels(r, [1.96], []); },
    pod: (r) => { r.base({ c: GREY, r: 0.4 }); r.rect(6.5, -2, 7.1, 2, { c: DARK, r: 0.45 }); r.text('90043', 9.3, 0.0, 0.34, BLACK); },
    vert: (r) => {
      r.base({ c: GREY, r: 0.4 });
      r.fill((c) => { c.moveTo(11, 3.0); c.lineTo(20, 3.0); c.lineTo(20, 4); c.lineTo(11, 4); }, { c: BLUE, r: 0.4 });
      r.fill((c) => { c.moveTo(11, 2.78); c.lineTo(20, 2.78); c.lineTo(20, 3.0); c.lineTo(11, 3.0); }, { c: GOLD, r: 0.4 });
      r.text('90043', 16.2, 1.95, 0.44, BLACK); r.text('6', 17.0, 3.42, 0.5, WHITE);
    },
    horiz: (r) => r.base({ c: GREY, r: 0.4 }),
  },
  low: {
    hull: [[0, black], [1.6, black], [2.0, grey], [3.4, shade], [5.4, grey], [8.0, shade], [11.0, grey], [14.4, shade], [16.8, 0x77736c]], belly: grey,
    pod: [[6.9, shade], [7.6, grey], [10.2, shade]], wing: [grey, shade], under: shade, tailplane: grey, fin: grey, rudder: [blue],
  },
  fit: (b) => {
    b.rod(0.025, 1.4, 'steel', 'z', 0, -0.02, -0.65, 0.015);
    b.fairing([oval(3.6, 0.04, 0.84, 0.7), oval(3.8, 0.09, 0.98, 0.8), oval(3.95, 0.05, 1.04, 0.9)], black); // infra-red eye
    b.fairing([oval(5.8, 0.3, 1.2, 0.7, 0.95), oval(8.0, 0.3, 1.22, 0.7, 0.95), oval(12.6, 0.14, 1.1, 0.6, 0.85)], grey);
    b.strut(V(0, 1.14, 5.2), V(0, 1.36, 5.5), 0.02, shade);
    nozzle(b, 0, 0, POST - 0.04, 1.3, 0.68, 0.56, 4.4);
    for (const s of [-1, 1] as const) {
      const x = s * IN;
      b.fairing([oval(6.87, 0.29, 0.45, -0.45, 0, 3), oval(6.92, 0.29, 0.45, -0.45, 0, 3)], 'inside', x);
      b.box(0.05, 1.0, 1.0, shade, s * 0.72, 0, 6.7); // splitter plate
      b.box(0.5, 0.1, 0.8, shade, s * 0.36, 0.98, 16.6);
      b.on(s);
      b.box(0.04, 0.05, 1.8, grey, s * 4.6, Y + 0.02, 15.8);
      const p = b.at(0, s, 2.5, 0.42, false), T = (dz: number, r: number) => oval(p.z + dz, r, p.y - 0.62 + r, p.y - 0.62 - r); // supersonic tank
      b.box(0.1, 0.4, 2.2, grey, p.x, p.y - 0.18, p.z + 0.3);
      b.fairing([T(-3.0, 0.02), T(-1.6, 0.26), T(0.6, 0.33), T(2.6, 0.22), T(3.8, 0.04)], white, p.x);
      const q = b.at(0, s, 5.7, 0.4, true); b.blob(0.08, 0.05, 0.16, s < 0 ? 0xb0202a : 0x2f8f56, q.x, q.y, q.z);
      b.on(0);
    }
  },
};
