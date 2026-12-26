import { belly, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, sharp } from './parts';

/**
 * Northrop YF-23 (1990): 13.29 m span, 20.6 m long. The one that lost to the Raptor:
 * diamond wings, two great slabs for a tail, engines sunk under humps, and hot gas led
 * away along tiled troughs. This is the dark first one, the Gray Ghost.
 */
const POST = 18.2, ENG = 1.32;
const MID = '#4d565d', DARK = '#3d454b', PALE = '#59636a', WHITE = '#d9dcdc';
const mid = 0x525c64, dark = 0x40494f, pale = 0x5f6a72, tile = 0x6d675e;
const s = (z: number, w: number, top: number, bot: number, m = 0, kt = 1.5, kb = 1.6) => ({ z, w, top, mid: m, bot, kt, kb });
const body = sections([
  s(0, 0.03, 0.02, -0.03), s(1.0, 0.42, 0.24, -0.26), s(2.8, 0.8, 0.5, -0.46, 0.02), s(4.8, 1.02, 0.76, -0.56, 0.04), s(7.2, 1.3, 0.86, -0.58, 0.06, 1.6, 2.2), s(10.0, 1.9, 0.7, -0.6, 0.05, 1.7, 3), s(14.0, 2.0, 0.42, -0.5, 0.02, 2, 3.2), s(POST, 1.5, 0.12, -0.22, 0, 3, 3),
]);
const duct = sections([s(7.0, 0.62, 0.2, -0.74, -0.24, 4, 4), s(8.4, 0.74, 0.52, -0.8, -0.2, 2.6, 3.4), s(10.6, 0.8, 0.96, -0.74, 0.04, 2.1, 3), s(13.4, 0.78, 0.98, -0.6, 0.1, 2, 3), s(15.4, 0.66, 0.62, -0.42, 0.06, 2.2, 3), s(16.4, 0.56, 0.36, -0.3, 0.02, 3, 3)]);
const W = cranked([[1.3, 7.9], [6.2, 12.0], [6.645, 12.7]], [[1.3, 17.6], [6.2, 13.5], [6.645, 12.98]], 0.5);

export const YF23: Airframe = {
  key: 'yf23', insignia: 'starGrey', scale: 0.7, offset: V(0, 1.15, -8.6), body, post: POST, metal: [0, 1.9], girth: 2.2, flex: true, modern: true,
  wings: [{
    ...W, y: 0.06, rise: -0.012, thick: 0.04, camber: 0.002, spars: [0.14, 0.75], taut: true, split: true, cuts: [2.2, 4.2],
    aileron: { x0: 3.6, x1: 5.8, chord: 0.8 }, top: { x: 4.0, f: 0.5, r: 0.5 }, under: { x: 4.0, f: 0.5, r: 0.5 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 7.0, z1: 16.4, x: ENG, girth: 1.4 },
  cockpit: { z: 4.1, half: 0.66, width: 0.38, depth: 0.8 },
  canopy: {
    frame: dark, blown: true, clear: true, frames: [3.35],
    keys: [s(2.5, 0.14, 0.52, 0.32, 0.38, 2, 2), s(3.3, 0.4, 1.02, 0.36, 0.44, 2, 2), s(4.2, 0.48, 1.32, 0.44, 0.54, 2, 2), s(5.2, 0.43, 1.24, 0.54, 0.66, 2, 2), s(7.0, 0.15, 0.94, 0.68, 0.78, 2, 2)],
  },
  tail: {
    hingeZ: 17.0, y: 0.1, rudderY: 0.32, post: 17.6, twin: 1.95, cant: 0.86, rake: 0.0, thick: 0.1,
    fin: sharp([14.6, 0.05], [14.9, 0.3], [18.9, 0.3], [18.9, 0.05]),
    rudder: sharp([14.95, 0.32], [17.7, 3.55], [18.75, 3.55], [20.1, 1.3], [18.9, 0.32]),
  },
  retract: { x: 1.65, y: -1.95, z: 10.8, r: 0.44, top: -0.4, door: mid, third: { y: -2.0, z: 4.6, r: 0.32, top: -0.4 } },
  muzzles: [V(0.95, 0.42, 6.6)],
  paint: {
    seed: 1990, tape: [MID, DARK],
    top: (r, w) => { r.base({ c: MID, r: 0.6 }); r.line((c) => { for (let x = 1.35; x < 6.5; x += 0.1) c.lineTo(x, -(w.lead(x) + 0.09)); }, 0.2, { c: PALE, r: 0.6 }); }, under: (r) => r.base({ c: DARK, r: 0.6 }),
    flank: (r) => { r.base({ c: MID, r: 0.6 }); belly(r, body, DARK, 0.36); panels(r, [2.6, 4.9, 6.8, 9, 12, 15], [0.3]); r.text('YF-23', 5.35, 0.42, 0.24, WHITE); },
    metal: (r) => { r.base({ c: PALE, r: 0.6 }); panels(r, [1.85], []); },
    pod: (r) => { r.base({ c: MID, r: 0.6 }); belly(r, duct, DARK, 0.3); panels(r, [8.6, 10.6, 12.8], [0.1]); r.rect(14.6, -3, 17, 3, { c: '#6d675e', r: 0.55 }); },
    vert: (r) => { r.base({ c: MID, r: 0.6 }); r.line((c) => { c.moveTo(15.0, 0.32); c.lineTo(17.75, 3.55); }, 0.22, { c: PALE, r: 0.6 }); r.text('AF 87 800', 17.0, 1.7, 0.26, WHITE); r.text('YF-23', 17.4, 2.35, 0.36, WHITE); },
    horiz: (r) => r.base({ c: MID }),
  },
  low: {
    hull: [[0, pale], [1.9, mid], [4.8, dark], [7.2, mid], [10, dark], [14, mid]], belly: dark, pod: [[7.0, mid], [8.4, dark], [10.6, mid], [14.6, tile]],
    wing: [mid, 0x4a545b], under: dark, tailplane: mid, fin: mid, rudder: [0x4a545b],
  },
  fit: (b) => {
    b.rod(0.018, 1.3, 'steel', 'z', 0, 0, -0.55);
    b.facets([[V(0, -0.61, 8.2), V(0.26, -0.61, 7.6), V(0.09, -0.62, 8.2)], [V(0, -0.61, 8.2), V(0.09, -0.62, 8.2), V(0.26, -0.61, 8.8)]], 0xb22a22); // the red hourglass of a black widow
    for (const q of [-1, 1] as const) {
      const x = q * ENG;
      b.box(1.06, 0.84, 0.03, 'inside', x, -0.27, 6.99);
      b.box(1.02, 0.05, 2.9, tile, x, 0.09, 17.2); // tiled trough, open to the sky
      for (const e of [-1, 1]) b.box(0.06, 0.24, 2.7, dark, x + e * 0.54, 0.16, 17.1);
      b.box(0.94, 0.3, 0.02, 'inside', x, 0.24, 16.42); b.glow(x, 0.25, 16.46, 0.16); b.flame(x, 0.24, 17.4, 2.4, 0.2);
      b.facets([[V(0.7, 0.04, 18.1), V(1.95, 0.04, 18.1), V(1.35, 0.02, 19.5)]], mid, q * 0.0001); // the tail end is cut like a saw
      b.on(q); const p = b.at(0, q, 6.4, 0.3, true); b.blob(0.05, 0.03, 0.12, q < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z); b.on(0);
    }
    b.facets([[V(0, 0.05, 18.0), V(0.72, 0.05, 18.0), V(0, 0.03, 18.9)]], mid);
    b.facets([[V(0, -0.1, 18.0), V(1.95, -0.1, 18.0), V(1.35, 0.0, 19.5), V(0.7, -0.05, 18.4), V(0, 0.0, 18.9)]], dark);
  },
};
