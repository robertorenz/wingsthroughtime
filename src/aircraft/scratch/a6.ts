import { belly, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, nozzle, oval, ring, sharp } from './parts';

/**
 * Grumman A-6E Intruder (1972): 16.2 m span, 16.7 m long. A tadpole: a fat round
 * nose full of radar, two seats side by side behind it, a crooked refuelling
 * probe on the brow, and bombs in clusters under a wing made for long nights.
 */
const POST = 15.9, IN = 0.86;
const GREY = '#a9b1b3', WHITE = '#e7e6e0', INK = '#1d2022', GREEN = '#24604a', GOLD = '#d9a930';
const grey = 0xaeb6b8, deep = 0x9ba4a7, white = 0xe7e6e0, green = 0x24604a, bomb = 0x5a6449;
const body = sections([
  oval(0, 0.05, -0.02, -0.12), oval(0.35, 0.42, 0.3, -0.5, -0.08), oval(1.1, 0.7, 0.56, -0.8, -0.08), oval(2.4, 0.84, 0.86, -0.95, 0), oval(3.8, 0.86, 1.02, -0.95, 0, 2, 2.4), oval(5.6, 0.82, 1.1, -0.9, 0.05, 2, 2.4),
  oval(8.2, 0.68, 1.0, -0.66, 0.1, 2, 2.2), oval(11, 0.46, 0.84, -0.22, 0.25), oval(14, 0.28, 0.68, 0.1, 0.38), oval(POST, 0.14, 0.56, 0.24, 0.4),
]);
const duct = sections([oval(3.3, 0.32, 0.1, -0.82, -0.38, 2.4), oval(3.9, 0.4, 0.16, -0.92, -0.4, 2.4), oval(6.6, 0.44, 0.1, -0.96, -0.44, 2.4), oval(8.7, 0.32, -0.14, -0.78, -0.46)]);
const W = cranked([[0.7, 4.9], [1.4, 6.0], [7.88, 9.05], [8.08, 9.5]], [[0.7, 9.6], [2.8, 9.65], [8.08, 10.9]], 0.6);

export const A6: Airframe = {
  key: 'a6', insignia: 'star47', scale: 0.64, offset: V(0, 1.05, -7.4), body, post: POST, metal: [0, 1.1], girth: 1.85, flex: true, modern: true,
  wings: [{
    ...W, y: 0.02, rise: -0.015, thick: 0.08, camber: 0.008, spars: [0.2, 0.7], taut: true, split: true,
    aileron: { x0: 3.0, x1: 7.4, chord: 0.5 }, top: { x: 5.7, f: 0.5, r: 0.62 }, under: { x: 5.7, f: 0.5, r: 0.62 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 3.3, z1: 8.7, x: IN, girth: 1.3 },
  cockpit: { z: 3.1, half: 0.6, width: 0.56, depth: 0.85, abreast: 0.3 },
  canopy: {
    frame: grey, frames: [2.4, 3.8],
    keys: [
      oval(1.65, 0.36, 0.72, 0.5, 0.58, 2.8, 2), oval(2.4, 0.6, 1.36, 0.56, 0.68, 2.6, 2), oval(3.1, 0.66, 1.56, 0.6, 0.74, 2.4, 2),
      oval(3.9, 0.6, 1.54, 0.7, 0.84, 2.3, 2), oval(5.2, 0.28, 1.26, 0.9, 1.0, 2, 2),
    ],
  },
  tail: {
    hingeZ: 15.1, y: 0.44, rudderY: 0.95, post: 15.12, rake: 0.02, thick: 0.12,
    elev: sharp([0.24, 13.5], [2.9, 15.0], [3.12, 15.4], [3.1, 15.85], [0.24, 15.5]),
    fin: sharp([11.2, 0.75], [12.3, 1.05], [13.85, 3.66], [15.95, 3.66], [15.9, 3.2], [15.15, 3.2], [15.1, 0.92], [15.1, 0.4], [11.2, 0.4]),
    rudder: sharp([15.14, 0.95], [15.18, 3.18], [15.85, 3.18], [16.05, 0.95]),
  },
  side: { z: 9.7, y: 0.16, r: 0.36 },
  retract: { x: 1.7, y: -1.75, z: 8.1, r: 0.4, top: -0.3, door: white, leg: 0.08, third: { y: -1.82, z: 2.6, r: 0.27, top: -0.7 } },
  muzzles: [V(-1.4, -0.3, 5.0), V(1.4, -0.3, 5.0)],
  paint: {
    seed: 66, tape: [GREY, WHITE],
    top: (r, w, side) => {
      r.base({ c: GREY, r: 0.52 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.line((c) => { c.moveTo(4.1, at(4.1, 0)); c.lineTo(4.1, at(4.1, 1)); }, 0.05, { c: 'rgba(20,24,28,0.5)' }); // where it folds
      if (side > 0) r.text('NAVY', 5.9, -4.6, 0.8, INK);
    },
    under: (r) => r.base({ c: WHITE, r: 0.52 }),
    flank: (r) => {
      r.base({ c: GREY, r: 0.52 });
      belly(r, body, WHITE, 0.5);
      panels(r, [4.6, 6.2, 8.2, 10.6, 12.4, 14.4], [0.62]);
      r.text('NAVY', 11.6, -0.02, 0.44, INK); r.text('VA-165', 7.4, 0.3, 0.28, INK);
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.5 }); r.text('501', 0.62, -0.08, 0.3, INK); },
    pod: (r) => { r.base({ c: WHITE, r: 0.5 }); r.rect(3, -2, 3.46, 2, { c: '#b62c22', r: 0.5 }); panels(r, [4.8, 6.6], []); r.rect(7.9, -2, 10, 2, { c: '#857f76', r: 0.4, m: 0.5 }); },
    vert: (r) => { r.base({ c: GREY, r: 0.52 }); r.rect(10, 2.5, 17, 3.5, { c: GREEN, r: 0.5 }); r.rect(10, 2.36, 17, 2.48, { c: GOLD }); r.text('NE', 14.3, 1.5, 0.66, INK); },
    horiz: (r) => r.base({ c: GREY, r: 0.52 }),
  },
  low: {
    hull: [[0, white], [1.1, grey], [2.4, deep], [3.8, grey], [5.6, deep], [8.2, grey], [11, deep], [14, grey]], belly: white, pod: [[3.3, 0xb62c22], [3.5, white], [7.4, 0x857f76]],
    wing: [grey, deep], under: white, tailplane: grey, fin: green, rudder: [grey],
  },
  fit: (b) => {
    b.strut(V(0, 0.66, 1.7), V(0, 1.12, 1.45), 0.05, white); b.strut(V(0, 1.1, 1.46), V(0, 1.2, 0.5), 0.045, white); // refuelling probe
    b.rod(0.06, 0.16, 'steel', 'z', 0, 1.21, 0.42);
    b.fairing([oval(4.8, 0.3, 1.22, 0.9, 1.06), oval(6.6, 0.34, 1.24, 0.8, 1.0), oval(11.8, 0.12, 0.94, 0.7, 0.8)], grey); // spine
    b.blob(0.22, 0.2, 0.24, 'gun', 0, -0.98, 1.6); // night-vision turret under the chin
    for (const s of [-1, 1] as const) {
      b.blob(0.29, 0.43, 0.02, 'inside', s * (IN + 0.02), -0.37, 3.29);
      nozzle(b, s * (IN + 0.02), -0.46, 8.66, 0.3, 0.3, 0.26, 1.5);
      b.on(s);
      for (const [x, n] of [[2.5, 1], [4.0, 1], [5.5, 0]] as const) {
        const p = b.at(0, s, x, 0.36, false);
        b.box(0.1, 0.4, 1.8, white, p.x, p.y - 0.16, p.z + 0.2);
        if (n) for (const dz of [-1.35, 0.55]) for (const [dx, dy] of [[0, -0.72], [-0.26, -0.44], [0.26, -0.44]]) { // bombs, six to a rack
          const z = p.z + dz, y = p.y + dy;
          b.fairing([ring(z, 0.02, y), ring(z + 0.3, 0.13, y), ring(z + 1.0, 0.14, y), ring(z + 1.55, 0.04, y)], bomb, p.x + dx);
          b.box(0.28, 0.015, 0.22, bomb, p.x + dx, y, z + 1.5); b.box(0.015, 0.28, 0.22, bomb, p.x + dx, y, z + 1.5);
        }
        else b.fairing([ring(p.z - 2.0, 0.03, p.y - 0.62), ring(p.z - 1.0, 0.3, p.y - 0.62), ring(p.z + 1.0, 0.33, p.y - 0.62), ring(p.z + 2.8, 0.04, p.y - 0.62)], white, p.x);
      }
      const t = b.at(0, s, 7.95, 0.8, true);
      b.box(0.05, 0.16, 1.1, grey, t.x, t.y, t.z + 0.2);
      b.on(0);
    }
  },
};
