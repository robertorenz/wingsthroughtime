import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, nozzle, pane, seams, sharp } from './parts';

/**
 * Rockwell B-1B Lancer (1986): 41.8 m span with the wings forward, 44.5 m long.
 * The hull flows into a broad fixed root, the outer wings swing, four engines
 * sit in pairs underneath, and two small vanes by the nose smooth the ride.
 */
const POST = 43.2, POD = 2.95, HINGE = 5.5, TIP = 20.4;
const SKIN = '#626b73', DEEP = '#565f67', DARK = '#3a4148', PALE = '#8b949b';
const skin = 0x68717a, deep = 0x5b646c, dark = 0x3d444b;
const WINDOW = 0x12171c;
const body = sections([
  { z: 0, w: 0.06, top: -0.5, mid: -0.56, bot: -0.64, kt: 2, kb: 2 },
  { z: 1.3, w: 0.56, top: 0.0, mid: -0.48, bot: -0.98, kt: 2, kb: 2 },
  { z: 3.4, w: 1.0, top: 0.66, mid: -0.3, bot: -1.24, kt: 2, kb: 2 },
  { z: 5.8, w: 1.26, top: 1.5, mid: -0.08, bot: -1.36, kt: 2, kb: 2.2 },
  { z: 8.4, w: 1.42, top: 1.76, mid: 0, bot: -1.4, kt: 1.9, kb: 2.3 },
  { z: 14.0, w: 1.75, top: 1.66, mid: 0.04, bot: -1.36, kt: 1.8, kb: 2.5 },
  { z: 22.0, w: 2.0, top: 1.5, mid: 0.06, bot: -1.2, kt: 1.8, kb: 2.6 },
  { z: 30.0, w: 1.5, top: 1.34, mid: 0.1, bot: -0.92, kt: 1.9, kb: 2.4 },
  { z: 37.0, w: 0.9, top: 1.16, mid: 0.24, bot: -0.42, kt: 2, kb: 2 },
  { z: 41.6, w: 0.42, top: 0.96, mid: 0.44, bot: 0, kt: 2, kb: 2 },
  { z: POST, w: 0.08, top: 0.62, mid: 0.5, bot: 0.38, kt: 2, kb: 2 },
]);
const nacelle = sections([
  { z: 20.6, w: 1.24, top: -0.3, mid: -1.0, bot: -1.78, kt: 7, kb: 6 },
  { z: 22.4, w: 1.36, top: -0.1, mid: -0.95, bot: -1.92, kt: 6, kb: 5 },
  { z: 27.0, w: 1.42, top: 0.06, mid: -0.86, bot: -1.86, kt: 5, kb: 4 },
  { z: 31.6, w: 1.34, top: -0.08, mid: -0.86, bot: -1.62, kt: 4, kb: 4 },
]);
const W = cranked(
  [[1.2, 9.6], [1.9, 13.4], [3.2, 17.2], [HINGE, 20.4], [TIP, 20.4 + (TIP - HINGE) * 0.44]],
  [[1.2, 31.4], [4.4, 30.4], [HINGE, 27.2], [TIP, 29.0]], 1.0);

export const B1B: Airframe = {
  key: 'b1b', insignia: 'starGrey', scale: 0.31, offset: V(0, 0.82, -7.0), body, post: POST, metal: [0, 2.2], girth: 3.1, flex: true, modern: true, sealed: true,
  wings: [{
    ...W, y: 0.12, rise: -0.02, thick: 0.07, camber: 0.006, spars: [0.2, 0.72], taut: true, split: true,
    aileron: { x0: 13.6, x1: 19.4, chord: 0.6 }, top: { x: 11.0, f: 0.5, r: 1.0 }, sheet: 2048,
  }],
  pod: { at: nacelle, z0: 20.6, z1: 31.6, x: POD, girth: 2.7 },
  cockpit: { z: 6, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 40.0, y: 3.05, rudderY: 1.5, post: 40.1, rake: 0.36, thick: 0.34,
    elev: sharp([0.15, 36.8], [6.7, 41.6], [6.85, 43.0], [6.6, 43.2], [0.15, 41.2]),
    fin: sharp([29.4, 1.2], [32.8, 1.9], [39.9, 7.2], [42.2, 7.2], [40.05, 1.5], [40.05, 0.8], [30, 0.8]),
    rudder: sharp([40.15, 1.55], [42.28, 7.2], [43.4, 7.2], [42.1, 1.55]),
  },
  retract: {
    x: 1.75, y: -3.15, z: 24.0, r: 0.56, top: -1.0, door: deep, leg: 0.16, third: { y: -3.25, z: 7.2, r: 0.42, top: -1.0 },
    more: [{ x: 1.75, y: -3.15, z: 25.4, r: 0.56, top: -1.0 }],
  },
  muzzles: [V(-1.5, -0.6, 6), V(1.5, -0.6, 6)],
  paint: {
    seed: 1986, tape: [SKIN, DEEP],
    top: (r, w) => {
      r.base({ c: SKIN, r: 0.66 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.fill((c) => { c.moveTo(1, 1); c.lineTo(HINGE + 0.5, 1); c.lineTo(HINGE + 0.5, -16); c.lineTo(HINGE, -23); c.lineTo(1, -23); }, { c: DEEP, r: 0.66 }); // fixed root
      r.line((c) => { c.moveTo(HINGE + 0.5, 1); c.lineTo(HINGE + 0.5, -23); }, 0.07, { c: DARK });
      for (const f of [0.12, 0.74]) r.line((c) => { c.moveTo(HINGE + 0.6, at(HINGE + 0.6, f)); c.lineTo(TIP - 0.6, at(TIP - 0.6, f)); }, 0.06, { c: DARK, a: 0.8 });
      for (const x of [9.2, 13.4]) r.line((c) => { c.moveTo(x, at(x, 0.74)); c.lineTo(x, at(x, 1)); }, 0.06, { c: DARK, a: 0.8 });
    },
    under: (r) => r.base({ c: DEEP, r: 0.66 }),
    flank: (r) => {
      r.base({ c: SKIN, r: 0.66 });
      seams(r, [4.6, 7.6, 10.4, 13.4, 16.6, 20, 24, 28, 32, 36, 39.6], [-0.7, 0.9]);
      r.text('U.S. AIR FORCE', 8.6, 0.05, 0.62, DARK);
      for (const z of [11.6, 17.6]) r.line((c) => { c.moveTo(z, -1.3); c.lineTo(z + 4.8, -1.3); }, 0.07, { c: DARK, a: 0.8 }); // bomb doors
    },
    metal: (r) => {
      r.base({ c: DEEP, r: 0.6 }); panels(r, [2.05], []);
      for (const v of [0.5, 0.95]) r.line((c) => { c.moveTo(0.9, v * 0.3); c.lineTo(2.2, v); }, 0.05, { c: '#d9dcda' }); // guide lines for the tanker's boom
    },
    pod: (r) => { r.base({ c: DEEP, r: 0.6 }); panels(r, [21.8, 23.6, 25.6, 27.8, 29.8], [-0.5, 0.5]); r.rect(30.4, -4, 32, 4, { c: '#6b6762', r: 0.42, m: 0.6 }); r.stain(29.4, 0, 2.2, 0, 1.4, '24,22,20', 0.5); },
    vert: (r) => { r.base({ c: SKIN, r: 0.66 }); r.rect(30, 6.45, 45, 6.95, { c: '#2a4c78' }); r.text('DY', 38.6, 4.35, 0.95, DARK); r.text('AF 86', 38.3, 3.75, 0.4, DARK); r.rect(30, 0, 45, 1.3, { c: PALE, a: 0.3 }); },
    horiz: (r) => { r.base({ c: SKIN, r: 0.66 }); seams(r, [2.4, 4.6], []); },
  },
  low: {
    hull: [[0, dark], [1.3, deep], [3.4, skin], [5.8, deep], [8.4, skin], [14, deep], [18, skin], [22, deep], [26, skin], [30, deep], [34, skin], [37, deep], [41.6, dark]], belly: deep,
    pod: [[20.6, deep], [22.4, skin], [27.0, deep], [30, 0x6b6762]],
    wing: [skin, 0x5f6870], under: deep, tailplane: skin, fin: skin, rudder: [deep],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 4.35, 5.55, 0.05, 0.42), ...pane(body, 4.45, 5.65, 0.48, 0.82), ...pane(body, 4.8, 5.9, 0.88, 1.12), ...pane(body, 6.1, 6.7, 0.9, 1.1),
    ], WINDOW);
    b.blob(0.32, 0.3, 1.5, deep, 0, 3.05, 39.0); // where the tailplane crosses the fin
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 0.86, -0.5, 3.6), V(s * 1.75, -0.95, 4.3), 0.07, skin, 5); // ride-control vane
      const x = s * POD;
      b.box(2.24, 1.2, 0.04, 'inside', x, -1.06, 20.7);
      b.box(0.1, 1.4, 1.3, deep, x, -1.02, 20.35); // splitter between each pair of intakes
      for (const q of [-0.68, 0.68]) nozzle(b, x + q, -0.88, 31.5, 1.75, 0.62, 0.5, 3.4);
      b.on(s);
      const t = b.at(0, s, TIP - 0.2, 0.15, true);
      b.blob(0.12, 0.09, 0.26, s < 0 ? 0xb0202a : 0x2f8f56, t.x, t.y, t.z);
      b.on(0);
    }
  },
};
