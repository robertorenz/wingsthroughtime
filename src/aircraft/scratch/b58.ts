import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, ring, seams, sharp } from './parts';

/**
 * Convair B-58A Hustler (1960): 17.3 m span, 29.5 m long. The first bomber to
 * reach twice the speed of sound: a delta wing, a wasp waist, four engines in
 * separate pods, and a fifth, bigger pod below for the fuel and the bomb.
 */
const POST = 28.4, Y = -0.1, IN = 3.95, OUT = 7.0;
const METAL = { c: '#bfc6ca', r: 0.28, m: 0.6 }, INK = '#1c1f22', BLUE = '#23477f', RED = '#b8291f';
const metal = 0xc5ccd0, shade = 0xaab3b8, warm = 0xa9a59c, black = 0x24272b, WINDOW = 0x141a1f;
const body = sections([
  oval(0, 0.03, 0.03, -0.03), oval(1.6, 0.3, 0.26, -0.32), oval(3.6, 0.58, 0.6, -0.6), oval(6, 0.74, 0.86, -0.74, 0.02), oval(9.5, 0.78, 0.94, -0.78, 0.02),
  oval(14, 0.7, 0.82, -0.7, 0.02), oval(19, 0.7, 0.8, -0.7, 0.02), oval(23.5, 0.62, 0.74, -0.56, 0.05), oval(26.5, 0.4, 0.56, -0.28, 0.12), oval(POST, 0.22, 0.4, -0.08, 0.16),
]);
const W = cranked([[0.5, 8.4], [8.4, 21.6], [8.66, 22.2]], [[0.5, 25.0], [3.2, 24.6], [8.66, 23.2]], 0.7);
const lead = (x: number): number => 8.4 + (x - 0.5) * 1.67;

export const B58: Airframe = {
  key: 'b58', insignia: 'star47', scale: 0.46, offset: V(0, 1.1, -7.4), body, post: POST, metal: [0, 2.3], girth: 1.7, flex: true, modern: true,
  wings: [{
    ...W, y: Y, rise: -0.02, bend: (x) => -0.012 * Math.max(0, x - 4) ** 2, thick: 0.035, camber: 0.004, spars: [0.3, 0.7], taut: true, split: true,
    aileron: { x0: 1.6, x1: 6.2, chord: 1.1 }, top: { x: 5.2, f: 0.6, r: 0.85 }, under: { x: 5.2, f: 0.6, r: 0.85 }, sheet: 2048,
  }],
  cockpit: { z: 4.5, half: 0.5, width: 0.34, depth: 0.8 },
  canopy: {
    frame: shade, frames: [3.9, 4.3, 5.0],
    keys: [
      oval(3.2, 0.2, 0.62, 0.42, 0.5, 2.6, 2), oval(3.9, 0.42, 1.08, 0.46, 0.58, 2.6, 2), oval(4.6, 0.46, 1.26, 0.54, 0.66, 2.3, 2),
      oval(5.4, 0.42, 1.22, 0.64, 0.76, 2.1, 2), oval(6.6, 0.2, 1.0, 0.78, 0.86, 2, 2),
    ],
  },
  tail: {
    hingeZ: 26, y: 0, rudderY: 1.1, post: 26.5, rake: 0.3, thick: 0.22,
    fin: sharp([18.6, 0.7], [21.6, 1.3], [26.0, 4.9], [28.5, 4.9], [28.2, 4.3], [27.45, 4.3], [26.46, 1.05], [26.4, 0.4], [18.6, 0.4]),
    rudder: sharp([26.54, 1.1], [27.53, 4.28], [28.35, 4.28], [27.6, 1.1]),
  },
  side: { z: 15.6, y: 0.36, r: 0.36 },
  retract: { x: 2.3, y: -3.35, z: 18.4, r: 0.36, top: -0.2, door: metal, leg: 0.13, third: { y: -3.35, z: 7.2, r: 0.3, top: -0.5 }, more: [{ x: 2.3, y: -3.35, z: 19.2, r: 0.36, top: -0.2 }] },
  muzzles: [V(0, 0.2, 29.4)],
  paint: {
    seed: 58, tape: ['#bfc6ca', '#bfc6ca'],
    top: (r, _w, side) => {
      r.base(METAL);
      for (let i = 0; i < 5; i++) r.line((c) => { c.moveTo(0.6 + i * 1.6, -(2.4 + i * 2.7)); c.lineTo(0.6 + i * 1.6, -16.4); }, 0.035, { c: 'rgba(20,24,28,0.4)' });
      r.rect(0, -13.4, 9, -13.3, { c: 'rgba(20,24,28,0.45)' });
      if (side > 0) r.text('USAF', 3.3, -12.6, 1.05, BLUE);
    },
    under: (r, _w, side) => { r.base(METAL); if (side < 0) r.text('USAF', 3.3, -12.6, 1.05, BLUE); },
    flank: (r) => {
      r.base(METAL);
      seams(r, [6.8, 8.6, 10.6, 13, 18, 20.4, 22.6, 24.6, 26.6], [-0.3]);
      r.text('U.S. AIR FORCE', 11.6, 0.42, 0.44, BLUE);
      r.line((c) => { c.moveTo(2.6, 0.1); c.lineTo(9, 0.12); }, 0.08, { c: RED });
    },
    metal: (r) => { r.base({ c: INK, r: 0.4 }); },
    vert: (r) => { r.base(METAL); r.text('55-0665', 25.2, 1.9, 0.5, INK); r.fill((c) => { c.moveTo(18, 4.0); c.lineTo(30, 4.0); c.lineTo(30, 4.42); c.lineTo(18, 4.42); }, { c: RED, r: 0.4 }); },
    horiz: (r) => r.base(METAL),
  },
  low: {
    hull: [[0, black], [1.6, black], [3.6, metal], [6, shade], [9.5, metal], [14, shade], [19, metal], [23.5, shade], [26.5, metal]], belly: shade,
    wing: [metal, shade], under: shade, tailplane: metal, fin: metal, rudder: [shade],
  },
  fit: (b) => {
    b.rod(0.03, 1.6, 'steel', 'z', 0, 0, -0.75);
    b.facets([...pane(body, 6.6, 6.95, 0.9, 1.25, 1), ...pane(body, 8.4, 8.75, 0.9, 1.25, 1)], WINDOW); // one tiny window each for the two in the back
    for (const z of [7.0, 8.8]) b.box(0.62, 0.05, 1.05, shade, 0, 0.93, z); // their hatches
    const py = -1.72; // the mission pod
    b.fairing([ring(4.6, 0.03, py), ring(6.4, 0.38, py), ring(9.4, 0.7, py), ring(15, 0.76, py), ring(19, 0.6, py), ring(22.4, 0.05, py)], metal);
    b.box(0.2, 0.6, 7.5, shade, 0, -0.95, 12.6);
    for (const q of [-1, 1]) { b.box(1.3, 0.04, 1.2, shade, q * 0.75, py + 0.3, 19.8); }
    b.box(0.04, 0.9, 1.3, shade, 0, py - 0.7, 19.9);
    b.rod(0.05, 1.0, 'gun', 'z', 0, 0.16, 29.0); b.blob(0.2, 0.22, 0.6, black, 0, 0.16, 28.4); // a six-barrel cannon in the tail
    for (const s of [-1, 1] as const) {
      b.on(s);
      for (const [x, drop, off] of [[IN, 1.75, -2.6], [OUT, 0.92, 0.4]] as const) {
        const p = b.at(0, s, x, 0.4, false), y = p.y - drop, z = lead(x) + off, X = s * x;
        b.fairing([ring(z, 0.42, y), ring(z + 0.7, 0.56, y), ring(z + 2.8, 0.62, y), ring(z + 4.9, 0.58, y), ring(z + 6.5, 0.44, y)], metal, X);
        b.rod(0.4, 0.03, 'inside', 'z', X, y, z - 0.01);
        b.fairing([ring(z - 0.75, 0.02, y), ring(z - 0.2, 0.17, y), ring(z + 0.3, 0.27, y)], black, X); // shock cone
        b.rod(0.36, 0.7, 0x5d5a57, 'z', X, y, z + 6.8, 0.43); b.rod(0.32, 0.02, 'inside', 'z', X, y, z + 7.16);
        b.flame(X, y, z + 7.15, 3.0, 0.27);
        b.fairing([oval(z + 1.4, 0.06, y + 0.6, y + 0.4), oval(z + 3.6, 0.14, p.y + 0.02, y + 0.4, y + 0.5, 4), oval(z + 6.4, 0.05, p.y + 0.02, y + 0.4, y + 0.5, 4)], warm, X); // pylon
      }
      const t = b.at(0, s, 8.45, 0.3, true);
      b.blob(0.08, 0.06, 0.2, s < 0 ? 0xb0202a : 0x2f8f56, t.x, t.y, t.z);
      b.on(0);
    }
  },
};
