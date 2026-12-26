import { belly, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import type { Region } from './paint';
import { cranked, nozzle, oval, sharp } from './parts';

/**
 * Sukhoi Su-57 (2020): 14.1 m span, 20.1 m long. Russia's stealth fighter: wide
 * and very flat, engines set far apart with a tunnel between them, fins that
 * turn whole, and hinged edges ahead of the wing to lift the nose.
 */
const POST = 17.4, ENG = 1.42, FIN = 2.25;
const BLUE = '#5f7483', ICE = '#a3b3bb', SLATE = '#41525f', PALE = '#b6c1c6', WHITE = '#e7e8e4', RED = '#b8291f';
const blue = 0x657b8a, ice = 0xa7b7bf, slate = 0x475966, pale = 0xbac5ca;
const body = sections([
  oval(0, 0.03, 0.0, -0.06), oval(1.0, 0.4, 0.24, -0.34, -0.04, 1.6), oval(2.7, 0.68, 0.48, -0.56, 0, 1.6), oval(4.8, 0.86, 0.8, -0.64, 0.02, 1.6, 1.9), oval(7.2, 1.05, 0.84, -0.6, 0.06, 1.7, 2.4),
  oval(10.4, 1.25, 0.7, -0.44, 0.08, 1.9, 3), oval(14, 1.1, 0.5, -0.3, 0.08, 2.2, 3), oval(POST, 0.72, 0.32, -0.18, 0.07, 2.6),
]);
const duct = sections([oval(6.2, 0.5, 0.12, -0.78, -0.3, 5), oval(7.4, 0.58, 0.12, -0.86, -0.3, 5), oval(11, 0.62, 0.12, -0.76, -0.24, 3.6), oval(12.6, 0.62, 0.16, -0.7, -0.18, 3), oval(14.8, 0.6, 0.46, -0.58, -0.06, 2.4), oval(17.6, 0.52, 0.42, -0.52, -0.05)]);
const W = cranked([[0.8, 5.0], [1.6, 7.0], [2.2, 8.5], [6.35, 13.0], [7.05, 14.4]], [[0.8, 16.0], [5.9, 15.7], [7.05, 15.3]], 0.45);

export const SU57: Airframe = {
  key: 'su57', insignia: 'soviet', scale: 0.68, offset: V(0, 1.15, -7.2), body, post: POST, metal: [0, 1.6], girth: 1.8, flex: true, modern: true,
  wings: [{
    ...W, chord: 6, y: 0.08, rise: -0.02, thick: 0.04, camber: 0.003, spars: [0.2, 0.76], taut: true,
    aileron: { x0: 3.2, x1: 5.8, chord: 0.8 }, top: { x: 4.7, f: 0.5, r: 0.52 }, under: { x: 4.7, f: 0.5, r: 0.52 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 6.2, z1: 17.6, x: ENG, girth: 1.3 },
  cockpit: { z: 4.0, half: 0.62, width: 0.38, depth: 0.8 },
  canopy: {
    frame: slate, blown: true, frames: [3.1, 3.3],
    keys: [
      oval(2.3, 0.15, 0.5, 0.34, 0.4, 2.2, 2), oval(3.1, 0.42, 1.04, 0.42, 0.5, 2.1, 2), oval(4.0, 0.5, 1.36, 0.5, 0.6, 2, 2),
      oval(5.0, 0.46, 1.32, 0.6, 0.72, 2, 2), oval(6.8, 0.2, 0.98, 0.76, 0.84, 2, 2),
    ],
  },
  tail: {
    hingeZ: 17.8, y: 0.02, rudderY: 0.4, post: 16.4, twin: FIN, cant: 0.45, rake: 0.3, thick: 0.1,
    elev: sharp([1.95, 15.9], [2.2, 15.9], [5.25, 18.5], [5.35, 19.0], [4.9, 19.5], [2.6, 19.2], [1.95, 18.7]),
    fin: sharp([14.3, 0.2], [14.6, 0.35], [14.65, 0.4], [16.38, 0.4], [16.38, 0.2]),
    rudder: sharp([14.65, 0.42], [16.55, 2.5], [18.0, 2.5], [18.1, 2.2], [17.5, 0.42]), // the whole fin turns
  },
  retract: { x: 2.0, y: -2.0, z: 11.0, r: 0.5, top: -0.3, door: pale, leg: 0.09, third: { y: -2.05, z: 4.4, r: 0.32, top: -0.5 } },
  muzzles: [V(0.62, 0.35, 4.4)],
  paint: {
    seed: 57, tape: [BLUE, PALE],
    top: (r) => shards(r, 3), under: (r) => r.base({ c: PALE, r: 0.5 }),
    flank: (r) => { shards(r, 5); belly(r, body, PALE, 0.4); panels(r, [2.6, 3.6, 6.2, 8.4, 11, 13.4, 15.6], [0.3]); r.text('057', 3.2, 0.04, 0.4, WHITE); },
    metal: (r) => { r.base({ c: ICE, r: 0.5 }); panels(r, [1.55], []); },
    pod: (r) => { shards(r, 7); belly(r, duct, PALE, 0.4); r.rect(15.7, -2, 19, 2, { c: '#6f6c66', r: 0.4, m: 0.6 }); panels(r, [7.4, 9.6, 12, 14], [-0.2]); },
    vert: (r) => { r.base({ c: SLATE, r: 0.5 }); r.fill((c) => { c.moveTo(16, 2.6); c.lineTo(18.4, 2.6); c.lineTo(18.4, 2.1); c.lineTo(15.8, 2.1); }, { c: WHITE, r: 0.5 }); r.fill((c) => { for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? 0.13 : 0.34; c.lineTo(16.75 + q * Math.cos(a), 1.35 + q * Math.sin(a)); } }, { c: RED }); },
    horiz: (r) => shards(r, 9),
  },
  low: {
    hull: [[0, ice], [1.0, blue], [2.7, ice], [4.8, slate], [7.2, blue], [10.4, slate], [14, blue]], belly: pale, pod: [[6.2, blue], [7.4, pale], [11, blue], [14.6, 0x6f6c66]],
    wing: [blue, slate, ice, blue], under: pale, tailplane: blue, fin: slate, rudder: [slate],
  },
  fit: (b) => {
    b.rod(0.018, 0.7, 'steel', 'z', 0, -0.03, -0.3);
    b.fairing([oval(15.6, 0.3, 0.44, -0.2, 0.1), oval(18, 0.34, 0.34, -0.16, 0.1), oval(19.9, 0.08, 0.18, 0.02, 0.1)], blue); // sting between the engines
    b.blob(0.13, 0.13, 0.16, 'glass', 0.2, 0.62, 2.15); // infra-red eye
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.box(0.92, 0.84, 0.03, 'inside', x, -0.33, 6.19);
      nozzle(b, x, -0.05, 17.58, 1.1, 0.51, 0.38, 3.2);
      b.on(s);
      const p = b.at(0, s, 1.05, 0.02, true), q = b.at(0, s, 2.0, 0.17, true); // where the front edge hinges
      b.strut(p, q, 0.02, 'inside', 2);
      b.on(0);
    }
  },
};

/** Hard-edged patches of three blues, darkest in the middle of the aircraft. */
function shards(r: Region, seed: number): void {
  const { u0, u1, v0, v1 } = r.m, a = Math.min(u0, u1), z = Math.max(u0, u1), lo = Math.min(v0, v1), hi = Math.max(v0, v1), S = 1.5;
  const noise = (i: number, j: number) => { const q = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453; return q - Math.floor(q); };
  r.base({ c: BLUE, r: 0.5 });
  for (let i = -1; i * S < z - a + S; i++) for (let j = -1; j * S < hi - lo + S; j++) {
    const n = noise(i, j);
    if (n < 0.4) continue;
    const u = a + (i + noise(j, i)) * S, v = lo + (j + noise(i + 7, j)) * S, k = 0.6 + noise(i, j + 5) * 0.8;
    r.fill((c) => { c.moveTo(u, v); c.lineTo(u + 1.5 * k, v + 0.35 * k); c.lineTo(u + 1.9 * k, v + 1.1 * k); c.lineTo(u + 0.8 * k, v + 0.8 * k); c.lineTo(u + 0.2 * k, v + 1.3 * k); }, { c: n > 0.7 ? SLATE : ICE, r: 0.5 });
  }
}
