import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, ring, sharp } from './parts';

/**
 * Lockheed P-80 Shooting Star (1945): 11.81 m span, 10.49 m long. Designed and built in 143
 * days under a rented circus tent: straight wings, a mouth beside each cockpit wall, drops
 * of fuel on the wingtips and polished metal everywhere.
 */
const POST = 9.45, Y = -0.3, RISE = 0.066, TIP = 5.9;
const BARE = { c: '#c6ccce', r: 0.24, m: 0.65 }, RED = '#b8291f', WHITE = '#efece2', INK = '#1d2124', OLIVE = '#474e3e', GOLD = '#dcab2c';
const bare = 0xc6ccce, dull = 0xafb7ba, red = 0xb8291f;
const body = sections([
  oval(0, 0.05, -0.06, -0.16), oval(0.5, 0.26, 0.16, -0.38, -0.1), oval(1.5, 0.46, 0.42, -0.58, -0.06), oval(3.0, 0.54, 0.62, -0.66, -0.02), oval(5.0, 0.6, 0.74, -0.68, 0.02), oval(7.0, 0.56, 0.7, -0.6, 0.04), oval(8.5, 0.42, 0.58, -0.42, 0.08), oval(POST, 0.32, 0.46, -0.24, 0.11),
]);
const W = cranked([[0.4, 3.75], [5.7, 4.6], [TIP, 4.75]], [[0.4, 6.55], [5.7, 5.8], [TIP, 5.8]], 0.4);
const tipY = Y + TIP * RISE;
const flash = (r: Parameters<typeof panels>[0]): void => r.fill((c) => { for (const [z, v] of [[-0.1, 0.1], [2.0, 0.1], [1.8, 0.0], [3.6, 0.04], [1.6, -0.18], [1.8, -0.08], [-0.1, -0.12]]) c.lineTo(z, v); }, { c: RED, r: 0.32 });

export const P80: Airframe = {
  key: 'p80', insignia: 'star47', scale: 1.02, offset: V(0, 1.18, -4.6), body, post: POST, metal: [0, 1.1], girth: 1.35, flex: true, modern: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.12, camber: 0.008, spars: [0.24, 0.72], taut: true, split: true,
    aileron: { x0: 3.4, x1: 5.5, chord: 0.36 }, top: { x: 4.1, f: 0.46, r: 0.42 }, under: { x: 4.1, f: 0.46, r: 0.42 }, sheet: 2048,
  }],
  cockpit: { z: 2.7, half: 0.5, width: 0.33, depth: 0.85 },
  canopy: {
    frame: bare, blown: true, frames: [2.1, 2.3],
    keys: [oval(1.65, 0.18, 0.54, 0.38, 0.44, 2.8, 2), oval(2.1, 0.36, 0.96, 0.42, 0.52, 2.5, 2), oval(2.75, 0.4, 1.14, 0.48, 0.6, 2.1, 2), oval(3.5, 0.37, 1.07, 0.54, 0.66, 2, 2), oval(4.6, 0.13, 0.82, 0.64, 0.72, 2, 2)],
  },
  tail: {
    hingeZ: 9.0, y: 0.52, rudderY: 0.55, post: 9.4, thick: 0.08,
    stab: sharp([0.05, 8.0], [2.2, 8.45], [2.3, 8.985], [0.05, 8.985]),
    elev: sharp([0.12, 9.015], [2.3, 9.015], [2.25, 9.35], [0.3, 9.6]),
    fin: [[6.4, 0.66, 1], [7.6, 0.9], [8.5, 2.0], [8.85, 2.24], [9.38, 2.28, 1], [9.38, 0.4, 1], [6.4, 0.4, 1]],
    rudder: [[9.42, 0.5, 1], [9.42, 2.28, 1], [9.8, 2.2], [10.05, 1.8], [10.3, 0.62], [10.1, 0.5]],
  },
  side: { z: 6.4, y: 0.06, r: 0.32 },
  retract: { x: 1.2, y: -1.4, z: 5.35, r: 0.35, top: -0.4, door: bare, leg: 0.05, third: { y: -1.44, z: 1.4, r: 0.24, top: -0.45 } },
  muzzles: [V(-0.24, -0.24, 0.3), V(0.24, -0.24, 0.3)],
  paint: {
    seed: 1944, tape: ['#c6ccce', '#bac1c4'],
    top: (r) => { r.base(BARE); r.rect(3.0, -9, 3.24, 1, { c: RED, r: 0.35 }); }, under: (r) => r.base({ c: '#bac1c4', r: 0.28, m: 0.6 }),
    flank: (r) => {
      r.base(BARE); panels(r, [1.9, 3.4, 4.8, 6.0, 7.4, 8.5], [-0.28, 0.4]); flash(r);
      r.text('FT-485', 7.95, 0.14, 0.28, INK); r.text('U.S. AIR FORCE', 3.75, 0.36, 0.18, INK);
      r.rect(9.0, -2, 10, 2, { c: '#7d7a75', r: 0.35, m: 0.6 });
    },
    metal: (r) => { r.base(BARE); flash(r); r.rect(-1, -2, 0.22, 2, { c: RED, r: 0.35 }); r.fill((c) => { c.moveTo(0.22, 0.1); c.lineTo(2, 0.26); c.lineTo(2, 2); c.lineTo(0.22, 2); }, { c: OLIVE, r: 0.8 }); panels(r, [1.06], []); },
    vert: (r) => {
      r.base(BARE);
      for (let i = 0; i < 7; i++) { const a = -0.5 + i * 0.36; r.fill((c) => { c.moveTo(9.5, 1.42); for (const q of [a, a + 0.18]) c.lineTo(9.5 - 2 * Math.cos(q), 1.42 + 2 * Math.sin(q)); }, { c: i % 2 ? GOLD : RED, r: 0.35 }); } // sunburst
      r.rect(6, -1, 11, 0.95, { c: '#c6ccce', r: 0.24, m: 0.65 }); r.text('58485', 8.3, 0.7, 0.18, INK); r.rect(9.42, 1.0, 11, 1.16, { c: WHITE });
    },
    horiz: (r) => r.base(BARE),
  },
  low: {
    hull: [[0, red], [0.22, bare], [1.5, dull], [3.0, bare], [5.0, dull], [7.0, bare], [9.0, 0x7d7a75]], art: [{ z: [0.5, 1.5], pts: [[0.52, 0.04], [1.48, 0.06], [1.48, -0.14], [0.52, -0.2]], color: red }, { z: [1.5, 3.0], pts: [[1.52, 0.06], [2.9, 0.02], [1.52, -0.14]], color: red }],
    wing: [bare, dull], under: dull, tailplane: bare, fin: red, rudder: [bare],
  },
  fit: (b) => {
    b.rod(0.3, 0.4, 0x5d5a57, 'z', 0, 0.11, POST + 0.12, 0.33); b.rod(0.26, 0.02, 'inside', 'z', 0, 0.11, POST + 0.33); b.glow(0, 0.11, POST + 0.35, 0.2); b.flame(0, 0.11, POST + 0.38, 1.2, 0.18);
    b.strut(V(0, 0.72, 4.7), V(0, 0.98, 4.85), 0.018, bare, 2);
    for (const s of [-1, 1] as const) {
      for (const [x, y] of [[0.2, -0.14], [0.25, -0.24], [0.24, -0.34]]) b.rod(0.024, 0.36, 'gun', 'z', s * x, y, 0.5); // six guns under the chin
      b.fairing([oval(3.05, 0.17, 0.2, -0.36, -0.08, 2.8), oval(3.5, 0.23, 0.24, -0.4, -0.08, 2.8), oval(5.0, 0.2, 0.2, -0.36, -0.08, 2.4), oval(6.6, 0.04, 0.06, -0.2)], bare, s * 0.62); b.box(0.24, 0.42, 0.03, 'inside', s * 0.66, -0.08, 3.04);
      b.on(s);
      const T = (z: number, r: number) => ring(z, r, tipY - 0.12);
      b.fairing([T(2.9, 0.03), T(3.5, 0.2), T(4.6, 0.29), T(5.8, 0.27), T(6.9, 0.13), T(7.4, 0.03)], bare, s * (TIP - 0.04)); b.box(0.5, 0.02, 0.36, red, s * (TIP - 0.04), tipY - 0.12, 7.0);
      b.fairing([T(2.88, 0.035), T(3.28, 0.15), T(3.3, 0.15)], red, s * (TIP - 0.04));
      b.blob(0.05, 0.05, 0.1, s < 0 ? red : 0x2f8f56, s * (TIP + 0.25), tipY - 0.12, 4.6);
      b.on(0);
    }
  },
};
