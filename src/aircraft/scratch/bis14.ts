import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, straight } from './parts';
import { airman, curtain, plane, veeEight } from './frames';

/**
 * Santos-Dumont 14-bis (1906): 11.5 m span, 9.7 m long. Box kites of Japanese
 * silk: a big one for wings at the back, a small one out in front to steer
 * with, and the pilot standing between them in a wicker basket.
 */
const LE = 6.2, CHORD = 2.5, HIGH = 0.78, LOW = -0.8, POST = 8.45, WALLS = [1.35, 2.8, 4.25, 5.68];
const SILK = '#e6dabb', silk = 0xe6dabb, shade = 0xd6c8a3, bamboo = 0xb08a4a;
const body = sections([oval(1.5, 0.1, 0.15, -0.15, 0, 9), oval(3.2, 0.24, 0.3, -0.3, 0, 9), oval(5.6, 0.33, 0.42, -0.42, 0, 9), oval(8, 0.33, 0.42, -0.42, 0, 9), oval(POST, 0.28, 0.36, -0.36, 0, 9)]);
const wing = { ...straight(CHORD, 5.7, 5.75, 0.02, 0.02), le: LE, ribs: ribsAt(0, 5.7, 0.48), rise: 0.17, thick: 0.014, camber: 0.03, spars: [0.03, 0.96], sheet: 2048 };

export const BIS14: Airframe = {
  key: 'bis14', insignia: 'french', scale: 0.86, offset: V(0, 1.2, -5.0), body, post: POST, metal: [1.5, 1.9], sealed: true,
  wings: [{ ...wing, y: HIGH }, { ...wing, y: LOW }],
  cockpit: { z: 5.7, half: 0.3, width: 0.3 },
  muzzles: [V(-0.9, 0, 1.6), V(0.9, 0, 1.6)],
  prop: { radius: 1.25, z: 9.05 },
  paint: {
    seed: 1906, tape: ['#f2e9cf', '#eee3c6'],
    top: (r) => r.base({ c: SILK, r: 0.65 }), under: (r) => r.base({ c: '#d9ccaa', r: 0.68 }),
    flank: (r) => { r.base({ c: SILK, r: 0.65 }); for (let z = 2.2; z < 8.4; z += 0.78) r.rect(z - 0.02, -1, z + 0.02, 1, { c: '#a5804a', a: 0.55 }); },
    metal: (r) => r.base({ c: SILK, r: 0.65 }), vert: (r) => r.base({ c: SILK }), horiz: (r) => r.base({ c: SILK }),
  },
  low: { hull: [[1.5, silk], [3.2, shade], [5.6, silk], [8, shade]], wing: [silk, shade], under: shade, tailplane: silk, fin: silk, rudder: [silk] },
  fit: (b) => {
    // ---- the steering kite in front
    for (const y of [-0.75, 0.75]) { plane(b, -1.35, 1.35, y, 0.95, 1.8, silk, bamboo); b.strut(V(-1.35, y, 1.84), V(1.35, y, 1.84), 0.02, bamboo); }
    for (const x of [-1.35, 0, 1.35]) {
      curtain(b, V(x, -0.75, 0.95), V(x, 0.75, 0.95), 1.78, shade);
      for (const z of [0.05, 1.85]) b.strut(V(x, -0.75, z), V(x, 0.75, z), 0.02, bamboo);
    }
    for (const s of [-1, 1] as const) {
      const lo = (x: number, f: number) => b.at(1, s, x, f, true), hi = (x: number, f: number) => b.at(0, s, x, f, false);
      WALLS.forEach((x, i) => {
        curtain(b, lo(x, 0.5), hi(x, 0.5), CHORD * 0.96, i % 2 ? silk : shade);
        for (const f of [0.02, 0.97]) {
          b.strut(lo(x, f), hi(x, f), 0.024, bamboo);
          const last = WALLS[i - 1] ?? 0.36;
          b.wire(lo(last, f), hi(x, f)); b.wire(hi(last, f), lo(x, f));
        }
      });
      // ---- eight-sided ailerons between the outer struts
      const c = lo(4.95, 0.1).lerp(hi(4.95, 0.1), 0.5), eight = Array.from({ length: 8 }, (_, i) => V(Math.abs(c.x) + 0.62 * Math.cos((i + 0.5) * Math.PI / 4), c.y + 0.012, c.z + 0.62 * Math.sin((i + 0.5) * Math.PI / 4)));
      if (s > 0) b.facets([eight], silk);
      b.rod(0.57, 0.016, shade, 'y', c.x, c.y, c.z);
      b.strut(lo(4.95, 0.1), hi(4.95, 0.1), 0.018, bamboo);
      // ---- wheels
      b.wheel(s * 0.42, -1.45, 6.9, 0.34, 0xcfc2a0);
      b.strut(V(s * 0.3, -0.4, 6.4), V(s * 0.36, -1.45, 6.9), 0.024, bamboo); b.strut(V(s * 0.3, -0.4, 7.4), V(s * 0.36, -1.45, 6.9), 0.024, bamboo);
      for (const y of [-0.7, 0.7]) b.wire(V(s * 1.3, y, 1.7), V(s * 0.3, y * 0.5, 5.4));
      b.wire(V(s * 1.3, 0.7, 1.7), hi(2.8, 0.02));
    }
    b.strut(V(-0.46, -1.45, 6.9), V(0.46, -1.45, 6.9), 0.022, 'steel');
    b.strut(V(0, -0.2, 2.6), V(0, -1.35, 3.3), 0.024, bamboo); b.strut(V(0, -0.3, 4.1), V(0, -1.35, 3.3), 0.024, bamboo); // nose skid
    // ---- the pilot, standing up in his basket
    b.box(0.6, 0.5, 0.58, 0xa97b45, 0, 0.58, 5.72); b.box(0.5, 0.02, 0.48, 'inside', 0, 0.84, 5.72);
    for (const y of [0.42, 0.6, 0.83]) { for (const z of [5.43, 6.01]) b.strut(V(-0.3, y, z), V(0.3, y, z), 0.025, 0x8a6234); for (const x of [-0.3, 0.3]) b.strut(V(x, y, 5.43), V(x, y, 6.01), 0.025, 0x8a6234); }
    airman(b, 0, 0.72, 5.74, 0x2f3238, 0xd9cba0, true);
    // ---- the V8, and its shaft out to the propeller
    veeEight(b, 0, 0.36, 7.95, 0.95);
    b.rod(0.05, 0.6, 'steel', 'z', 0, 0, 8.75);
  },
};
