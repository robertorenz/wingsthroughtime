import { belly, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, nozzle, oval, sharp } from './parts';

/**
 * Chengdu J-20 (2017): 13 m span, 21.2 m long. China's stealth fighter: a long
 * body full of fuel and missiles, small wings in front of the big one, and two
 * fins that turn whole.
 */
const POST = 18.4, ENG = 0.78, FIN = 1.75, IN = 1.12;
const SKIN = '#59636b', PALE = '#7b868d', EDGE = '#707b83', INK = '#2a3036', GOLD = '#c9a24a';
const skin = 0x5f6971, dark = 0x4a545c, pale = 0x818c93, edge = 0x76818a;
const body = sections([
  oval(0, 0.03, -0.05, -0.11), oval(1.2, 0.44, 0.2, -0.42, -0.1, 1.6), oval(3.0, 0.74, 0.46, -0.66, -0.06, 1.6), oval(5.2, 0.9, 0.84, -0.74, -0.02, 1.6, 2), oval(7.6, 1.02, 0.92, -0.78, 0.02, 1.7, 2.6), oval(11.5, 1.2, 0.86, -0.72, 0.04, 1.8, 3), oval(15, 1.2, 0.7, -0.6, 0.04, 2, 2.8), oval(POST, 1.1, 0.52, -0.46, 0.03, 2.4),
]);
const duct = sections([oval(5.5, 0.42, 0.3, -0.62, -0.12, 4), oval(6.4, 0.56, 0.4, -0.74, -0.12, 4), oval(9.0, 0.68, 0.42, -0.76, -0.12, 3.4), oval(13, 0.62, 0.36, -0.68, -0.1, 3), oval(17.6, 0.4, 0.3, -0.5, -0.08, 2.6)]);
const W = cranked([[1.4, 8.6], [2.0, 9.8], [6.2, 14.3], [6.5, 15.2]], [[1.4, 17.2], [6.2, 16.6], [6.5, 16.3]], 0.45);

export const J20: Airframe = {
  key: 'j20', insignia: 'prc', scale: 0.66, offset: V(0, 1.15, -8.6), body, post: POST, metal: [0, 1.9], girth: 1.8, flex: true, modern: true,
  wings: [{
    ...W, y: 0.14, rise: -0.03, thick: 0.04, camber: 0.003, spars: [0.2, 0.76], taut: true,
    aileron: { x0: 2.6, x1: 5.9, chord: 0.8 }, top: { x: 4.1, f: 0.52, r: 0.5 }, under: { x: 4.1, f: 0.52, r: 0.5 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 5.5, z1: 17.6, x: IN, girth: 1.4 },
  cockpit: { z: 4.2, half: 0.6, width: 0.36, depth: 0.8 },
  canopy: {
    frame: dark, blown: true, frames: [3.4],
    keys: [oval(2.4, 0.14, 0.42, 0.28, 0.34, 2.2, 2), oval(3.2, 0.4, 0.98, 0.38, 0.5, 2.1, 2), oval(4.2, 0.5, 1.34, 0.5, 0.62, 2, 2), oval(5.3, 0.45, 1.3, 0.64, 0.76, 2, 2), oval(7.0, 0.2, 1.02, 0.82, 0.88, 2, 2)],
  },
  tail: {
    hingeZ: 17.6, y: 0.1, rudderY: 0.45, post: 17.6, twin: FIN, cant: 0.38, rake: 0.3, thick: 0.1,
    fin: sharp([15.3, 0.2], [15.6, 0.4], [17.58, 0.4], [17.58, 0.2]),
    keel: sharp([15.9, -0.35], [17.9, -0.35], [18.3, -1.15], [17.4, -1.15]),
    rudder: sharp([15.6, 0.46], [17.6, 2.3], [18.9, 2.3], [19.1, 2.0], [18.5, 0.46]),
  },
  retract: { x: 1.7, y: -2.1, z: 11.4, r: 0.48, top: -0.5, door: pale, leg: 0.09, third: { y: -2.1, z: 4.9, r: 0.32, top: -0.7 } },
  muzzles: [V(-0.9, 0.1, 5), V(0.9, 0.1, 5)],
  side: { z: 8.0, y: 0.1, r: 0.0001 },
  paint: {
    seed: 20, tape: [SKIN, PALE],
    top: (r, w) => {
      r.base({ c: SKIN, r: 0.46, m: 0.15 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const f of [0.02, 0.985]) r.line((c) => { for (const x of [1.5, 2.0, 6.1]) c.lineTo(x, at(x, f)); }, 0.2, { c: EDGE, r: 0.5 });
      r.line((c) => { for (const x of [2.5, 6]) c.lineTo(x, at(x, 0.8)); }, 0.04, { c: INK, a: 0.7 });
    },
    under: (r) => r.base({ c: PALE, r: 0.5 }),
    flank: (r) => {
      r.base({ c: SKIN, r: 0.46, m: 0.15 }); belly(r, body, PALE, 0.3); panels(r, [2.8, 3.9, 6.6, 9, 11.4, 14, 16.4], [0.4]);
      r.text('78231', 2.75, 0.0, 0.24, GOLD);
      r.fill((c) => { c.moveTo(5.0, -0.1); c.lineTo(5.3, -0.28); c.lineTo(5.3, 0.08); }, { c: '#a8382e', r: 0.5 });
    },
    metal: (r) => { r.base({ c: EDGE, r: 0.46 }); belly(r, body, PALE, 0.3); panels(r, [1.86], []); },
    pod: (r) => {
      r.base({ c: SKIN, r: 0.46, m: 0.15 }); r.rect(5, -2, 18, -0.42, { c: PALE, r: 0.5 });
      r.line((c) => { c.moveTo(7.3, -0.34); c.lineTo(7.5, 0.06); c.lineTo(10.3, 0.06); c.lineTo(10.5, -0.34); c.closePath(); }, 0.03, { c: INK, a: 0.8 }); // side weapon bay
      panels(r, [6.6, 11.4, 13.4, 15.4], []);
    },
    vert: (r) => { r.base({ c: SKIN, r: 0.46, m: 0.15 }); r.fill((c) => { c.moveTo(15.4, 0.4); c.lineTo(17.7, 2.4); c.lineTo(17.95, 2.4); c.lineTo(15.75, 0.4); }, { c: EDGE, r: 0.5 }); r.text('05', 17.5, 1.45, 0.4, GOLD); },
    horiz: (r) => r.base({ c: SKIN, r: 0.46 }),
  },
  low: {
    hull: [[0, edge], [1.2, skin], [3.0, dark], [5.2, skin], [7.6, dark], [11.5, skin], [15, dark]], belly: pale, pod: [[5.5, dark], [6.4, skin], [9.0, dark], [13, skin]],
    wing: [skin, dark], under: pale, tailplane: skin, fin: dark, rudder: [skin],
  },
  fit: (b) => {
    b.fairing([oval(2.5, 0.05, -0.58, -0.64), oval(2.8, 0.16, -0.56, -0.82), oval(3.4, 0.05, -0.62, -0.7)], 'glass'); // looks for heat and for targets
    for (const s of [-1, 1] as const) {
      b.box(0.66, 0.74, 0.03, 'inside', s * (IN + 0.02), -0.16, 5.49);
      b.fairing([oval(5.3, 0.05, 0.12, -0.2), oval(5.7, 0.14, 0.2, -0.36), oval(6.6, 0.02, 0.1, -0.2)], dark, s * 0.86); // bump that smooths the air going in
      nozzle(b, s * ENG, 0.0, POST - 0.05, 1.25, 0.52, 0.4, 3.4);
      b.on(s);
      // ---- canard, slanting upwards
      const A = V(s * 1.45, 0.34, 7.0), B = V(s * 3.85, 0.7, 9.3), C = V(s * 3.8, 0.7, 9.95), D = V(s * 1.45, 0.34, 9.4), u = V(0, 0.05, 0);
      const M = A.clone().lerp(D, 0.4).add(u), N = B.clone().lerp(C, 0.4).add(V(0, 0.02, 0)), P = A.clone().lerp(D, 0.4).sub(u), Q = B.clone().lerp(C, 0.4).sub(V(0, 0.02, 0));
      const flip = (q: ReturnType<typeof V>[]) => (s > 0 ? q : q.reverse());
      b.facets([flip([A, B, N, M]), flip([M, N, C, D]), flip([A, P, Q, B]), flip([P, D, C, Q])], skin);
      const t = b.at(0, s, 6.3, 0.2, true); b.blob(0.05, 0.03, 0.14, s < 0 ? 0xb0202a : 0x2f8f56, t.x, t.y, t.z);
      b.on(0);
    }
    b.fairing([oval(17.6, 0.3, 0.34, -0.3), oval(19.4, 0.12, 0.14, -0.12), oval(20.2, 0.03, 0.03, -0.03)], dark);
  },
};
