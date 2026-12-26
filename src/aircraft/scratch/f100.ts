import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, nozzle, oval, ring, sharp } from './parts';

/**
 * North American F-100D Super Sabre (1956): 11.8 m span, 15 m long. The "Hun":
 * a flat oval mouth for a nose, wings swept at 45 degrees, a tailplane set as
 * low as it would go, and bare metal with bright bands of squadron colour.
 */
const POST = 14.0;
const METAL = { c: '#bcc3c6', r: 0.32, m: 0.6 }, INK = '#1d2024', YELLOW = '#e0ad2c', RED = '#b8291f', BLUE = '#23477f', SCORCH = '#7d746a';
const metal = 0xc2c8cb, shade = 0xaab2b7, yellow = 0xe0ad2c, red = 0xb8291f, blue = 0x23477f;
const body = sections([
  oval(0, 0.5, 0.08, -0.46, -0.19, 2.2), oval(0.25, 0.57, 0.16, -0.56, -0.18, 2.2), oval(1.6, 0.66, 0.42, -0.74, -0.12, 2.1), oval(3.2, 0.7, 0.66, -0.82, -0.05), oval(5.2, 0.76, 0.94, -0.86, 0, 1.9, 2.3),
  oval(8, 0.8, 0.96, -0.86, 0, 1.9, 2.3), oval(11, 0.78, 0.88, -0.78, 0.02), oval(12.8, 0.68, 0.76, -0.64, 0.04), oval(POST, 0.55, 0.58, -0.5, 0.04),
]);
const W = cranked([[0.6, 5.4], [5.72, 10.35], [5.91, 10.8]], [[0.6, 9.75], [2.5, 9.95], [5.91, 11.85]], 0.42);

export const F100: Airframe = {
  key: 'f100', insignia: 'star47', scale: 0.86, offset: V(0, 1.42, -7.8), body, post: POST, metal: [0, 1.5], girth: 1.65, flex: true, modern: true,
  wings: [{
    ...W, y: -0.46, thick: 0.06, camber: 0.004, spars: [0.2, 0.72], taut: true, split: true,
    aileron: { x0: 2.6, x1: 4.6, chord: 0.5 }, top: { x: 4.0, f: 0.5, r: 0.46 }, under: { x: 4.0, f: 0.5, r: 0.46 }, sheet: 2048,
  }],
  cockpit: { z: 3.55, half: 0.55, width: 0.34, depth: 0.82 },
  canopy: {
    frame: shade, frames: [2.9, 4.3],
    keys: [
      oval(2.05, 0.18, 0.56, 0.4, 0.46, 2.6, 2), oval(2.9, 0.4, 1.12, 0.44, 0.54, 2.4, 2), oval(3.6, 0.45, 1.32, 0.5, 0.6, 2.1, 2),
      oval(4.4, 0.4, 1.3, 0.62, 0.72, 2, 2), oval(5.6, 0.18, 1.08, 0.82, 0.9, 2, 2),
    ],
  },
  tail: {
    hingeZ: 13.1, y: -0.36, rudderY: 0.95, post: 13.12, rake: 0.27, thick: 0.1,
    elev: sharp([0.6, 11.4], [2.6, 13.4], [2.86, 14.2], [2.7, 14.4], [0.6, 13.5]),
    fin: sharp([9.4, 0.75], [10.8, 1.05], [12.95, 3.6], [14.35, 3.6], [14.25, 3.05], [13.68, 3.05], [13.1, 0.92], [13.1, 0.4], [9.4, 0.4]),
    rudder: sharp([13.14, 0.95], [13.72, 3.03], [14.28, 3.03], [13.95, 0.95]),
  },
  side: { z: 9.6, y: 0.04, r: 0.4 },
  retract: { x: 1.85, y: -1.86, z: 8.5, r: 0.38, top: -0.4, door: metal, leg: 0.07, third: { y: -1.92, z: 3.4, r: 0.26, top: -0.6 } },
  muzzles: [V(-0.42, -0.7, 2.2), V(0.42, -0.7, 2.2)],
  paint: {
    seed: 100, tape: ['#bcc3c6', '#bcc3c6'],
    top: (r, _w, side) => { r.base(METAL); if (side > 0) r.text('USAF', 3.4, -4.1, 0.7, BLUE); r.rect(5.2, -20, 7, 4, { c: RED, r: 0.4 }); },
    under: (r, _w, side) => { r.base(METAL); if (side < 0) r.text('USAF', 3.4, -4.1, 0.7, BLUE); },
    flank: (r) => {
      r.base(METAL);
      panels(r, [2.4, 5.6, 7.4, 8.8, 10.6, 12.2], [-0.35, 0.5]);
      r.text('U.S. AIR FORCE', 6.3, 0.16, 0.42, BLUE);
      r.text('FW-235', 11.5, -0.18, 0.42, INK);
      r.rect(12.7, -3, 15, 3, { c: SCORCH, r: 0.4, m: 0.6 });
      r.stain(12.4, 0, 1.4, 0, 0.7, '70,52,36', 0.4);
    },
    metal: (r) => { // the coloured lip, and an arrow back from it
      r.base(METAL);
      r.rect(-1, -3, 0.3, 3, { c: YELLOW, r: 0.4 }); r.rect(0.3, -3, 0.46, 3, { c: INK, r: 0.4 });
      r.rect(0.46, -3, 0.9, 3, { c: RED, r: 0.4 });
    },
    vert: (r) => {
      r.base(METAL);
      const bar = (v: number, c: string): void => r.rect(8, v, 16, v + 0.2, { c, r: 0.4 });
      bar(3.12, RED); bar(2.92, WHITE); bar(2.72, BLUE);
      r.text('55-3754', 12.6, 1.75, 0.34, INK);
    },
    horiz: (r) => r.base(METAL),
  },
  low: {
    hull: [[0, yellow], [0.25, red], [1.0, metal], [3.2, shade], [5.2, metal], [8, shade], [11, metal], [12.8, 0x7d746a]], belly: shade,
    wing: [metal, shade], under: shade, tailplane: metal, fin: metal, rudder: [blue],
  },
  fit: (b) => {
    b.blob(0.48, 0.24, 0.02, 'inside', 0, -0.19, 0.0);
    b.rod(0.025, 2.0, 'steel', 'z', 0, -0.62, -0.6); // the long probe under the lip
    nozzle(b, 0, 0.04, POST - 0.02, 0.6, 0.5, 0.42, 3.2);
    b.fairing([oval(4.6, 0.22, 1.16, 0.8, 1.0), oval(6.4, 0.26, 1.14, 0.8, 0.98), oval(10.6, 0.1, 1.0, 0.75, 0.9)], metal); // spine
    b.rod(0.14, 0.5, metal, 'z', 0, 1.16, 13.1); // fuel vent in the fin
    b.box(0.5, 0.14, 0.05, 'gun', 0, -0.76, 2.1);
    for (const s of [-1, 1] as const) {
      for (const y of [-0.62, -0.74]) b.rod(0.028, 0.5, 'gun', 'z', s * 0.4, y, 2.3);
      b.on(s);
      const p = b.at(0, s, 2.9, 0.35, false), y = p.y - 0.62; // drop tank
      b.box(0.09, 0.42, 1.6, metal, p.x, p.y - 0.2, p.z + 0.3);
      b.fairing([ring(p.z - 2.4, 0.02, y), ring(p.z - 1.4, 0.24, y), ring(p.z + 0.5, 0.31, y), ring(p.z + 2.0, 0.22, y), ring(p.z + 3.0, 0.03, y)], metal, p.x);
      b.strut(V(p.x, y, p.z + 2.6), V(p.x + s * 0.42, y + 0.08, p.z + 2.95), 0.02, metal, 6);
      const f = b.at(0, s, 4.7, 0.3, true); // wing fence
      b.box(0.03, 0.18, 1.1, metal, f.x, f.y + 0.04, f.z);
      b.on(0);
    }
  },
};
const WHITE = '#eceae2';
