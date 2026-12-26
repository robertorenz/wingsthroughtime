import { belly, camo, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, oval, sharp } from './parts';

/**
 * Northrop F-5E Tiger II (1973): 8.1 m span, 14.5 m long. A needle nose, two
 * tiny engines side by side, wings like razor blades with a missile at each
 * tip, and the blues of the squadrons that played the enemy in training.
 */
const POST = 13.3, IN = 0.66, ENG = 0.33;
const NAVY = '#3c5a78', MID = '#7197b0', ICE = '#a9c2cd', PALE = '#b9c8cd', RED = '#c23a2c', WHITE = '#ece9e0';
const navy = 0x3f5e7d, mid = 0x7198b2, ice = 0xacc4cf, pale = 0xbccad0;
const body = sections([
  oval(0, 0.03, 0.0, -0.08), oval(1.2, 0.27, 0.2, -0.32, -0.04), oval(2.8, 0.42, 0.42, -0.52, 0), oval(4.4, 0.48, 0.64, -0.6, 0), oval(6.2, 0.5, 0.86, -0.62, 0, 1.9, 2.4),
  oval(8.4, 0.52, 0.84, -0.6, 0, 1.9, 2.8), oval(11, 0.62, 0.66, -0.5, 0.02, 2.2, 3), oval(POST, 0.6, 0.36, -0.34, 0, 2.8, 2.8),
]);
const duct = sections([oval(5.7, 0.2, 0.28, -0.42, -0.06, 3), oval(6.3, 0.25, 0.32, -0.48, -0.06, 2.8), oval(8.6, 0.2, 0.34, -0.48, -0.06, 2.6), oval(11, 0.04, 0.2, -0.3)]);
const W = cranked([[0.5, 5.7], [0.78, 6.9], [1.15, 7.65], [3.98, 9.4], [4.06, 9.5]], [[0.5, 10.5], [4.06, 10.55]], 0.4);

export const F5: Airframe = {
  key: 'f5', insignia: 'starGrey', scale: 0.92, offset: V(0, 1.32, -7.6), body, post: POST, metal: [0, 1.7], girth: 1.5, flex: true, modern: true,
  wings: [{
    ...W, y: -0.34, thick: 0.045, camber: 0.004, spars: [0.2, 0.72], taut: true, split: true,
    aileron: { x0: 2.1, x1: 3.5, chord: 0.4 }, top: { x: 2.7, f: 0.5, r: 0.34 }, under: { x: 2.7, f: 0.5, r: 0.34 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 5.7, z1: 11, x: IN, girth: 0.95 },
  cockpit: { z: 3.95, half: 0.55, width: 0.32, depth: 0.78 },
  canopy: {
    frame: navy, frames: [3.25, 4.75],
    keys: [
      oval(2.55, 0.13, 0.5, 0.36, 0.42, 2.4, 2), oval(3.25, 0.35, 0.98, 0.4, 0.48, 2.3, 2), oval(4.0, 0.41, 1.22, 0.46, 0.54, 2.1, 2),
      oval(4.8, 0.37, 1.18, 0.56, 0.64, 2, 2), oval(6.1, 0.14, 0.96, 0.76, 0.82, 2, 2),
    ],
  },
  tail: {
    hingeZ: 12.9, y: -0.2, rudderY: 0.85, post: 12.92, rake: 0.09, thick: 0.08,
    elev: sharp([0.66, 11.6], [2.0, 12.85], [2.14, 13.2], [2.14, 13.6], [0.66, 13.4]),
    fin: sharp([9.4, 0.65], [11.0, 1.0], [12.15, 2.98], [13.4, 2.98], [13.38, 2.5], [13.05, 2.5], [12.9, 0.82], [12.9, 0.35], [9.4, 0.35]),
    rudder: sharp([12.94, 0.85], [13.08, 2.48], [13.5, 2.48], [13.4, 0.85]),
  },
  retract: { x: 1.65, y: -1.62, z: 8.9, r: 0.32, top: -0.35, door: pale, leg: 0.05, third: { y: -1.66, z: 4.0, r: 0.24, top: -0.5 } },
  muzzles: [V(-0.12, 0.3, 1.5), V(0.12, 0.3, 1.5)],
  paint: {
    seed: 28, tape: [NAVY, PALE],
    top: (r) => camo(r, [MID, NAVY, ICE], 1.7, 0.8, 2), under: (r) => r.base({ c: PALE, r: 0.55 }),
    flank: (r) => {
      camo(r, [MID, NAVY, ICE], 1.7, 0.8, 2);
      belly(r, body, PALE, 0.18);
      panels(r, [2.6, 5.0, 6.8, 8.6, 10.4, 12.0], [-0.3, 0.45]);
      r.stain(11.8, 0, 1.4, 0, 0.7, '34,30,26', 0.4);
    },
    metal: (r) => { camo(r, [MID, NAVY, ICE], 1.7, 0.8, 2); r.rect(-1, -2, 0.7, 2, { c: '#26282c', r: 0.5 }); r.text('28', 1.38, -0.08, 0.26, WHITE); },
    pod: (r) => { camo(r, [MID, NAVY, ICE], 1.7, 0.8, 2); r.rect(5.6, -2, 5.76, 2, { c: '#2c2f33', r: 0.5 }); panels(r, [6.6, 8.6], []); r.text('28', 6.7, -0.08, 0.44, WHITE); },
    vert: (r) => { camo(r, [NAVY, MID, ICE], 1.6, 0.7, 1); r.fill((c) => { for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 0.14 : 0.36; c.lineTo(12.2 + q * Math.cos(a), 1.95 + q * Math.sin(a)); } }, { c: RED }); r.text('NAVY', 12.2, 1.2, 0.26, WHITE); },
    horiz: (r) => camo(r, [MID, NAVY, ICE], 1.6, 0.7, 1),
  },
  low: {
    hull: [[0, 0x2a2c30], [0.7, mid], [2.8, navy], [4.4, ice], [6.2, mid], [8.4, navy], [11, mid]], belly: pale, pod: [[5.7, 0x2c2f33], [5.9, navy], [8.6, mid]],
    wing: [mid, navy], under: pale, tailplane: mid, fin: navy, rudder: [mid],
  },
  fit: (b) => {
    b.rod(0.014, 0.6, 'steel', 'z', 0, -0.04, -0.28);
    b.fairing([oval(5.2, 0.16, 1.02, 0.7, 0.86), oval(6.6, 0.2, 1.06, 0.7, 0.86), oval(11.6, 0.08, 0.82, 0.55, 0.7)], navy); // spine
    b.fairing([oval(5.6, 0.02, -0.92, -0.96), oval(6.6, 0.24, -0.7, -1.18), oval(8.8, 0.26, -0.68, -1.2), oval(10.6, 0.03, -0.9, -0.96)], pale); // belly tank
    b.box(0.1, 0.3, 1.6, pale, 0, -0.62, 7.8);
    for (const s of [-1, 1] as const) {
      b.box(0.3, 0.66, 0.02, 'inside', s * (IN + 0.02), -0.07, 5.7);
      nozzle(b, s * ENG, 0.0, POST - 0.02, 0.55, 0.29, 0.22, 1.8);
      b.rod(0.03, 0.7, 'gun', 'z', s * 0.12, 0.27, 1.8);
      b.on(s);
      const t = b.at(0, s, 4.0, 0.5, true);
      b.box(0.07, 0.08, 1.7, 0x8b9297, s * 4.1, t.y - 0.02, 9.9);
      missile(b, s * 4.2, t.y - 0.02, 8.2, 2.85, 0.065);
      b.on(0);
    }
  },
};
