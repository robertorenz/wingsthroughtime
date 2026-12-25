import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, ring, sharp } from './parts';

/**
 * Hawker Hunter F.6 (1954; this mark 1956): 10.26 m span, 13.98 m long. One long
 * clean curve from nose to jet pipe, three-cornered intakes in the wing roots,
 * four cannon under the nose, and the gloss black of the Black Arrows.
 */
const POST = 12.9;
const COAL = { c: '#1b1d22', r: 0.2 }, WHITE = '#efede5';
const coal = 0x24272d, shade = 0x1d2025, steel = 0x6d6a66;
const body = sections([
  oval(0, 0.03, 0, -0.07), oval(0.9, 0.29, 0.25, -0.34, -0.03), oval(2.2, 0.48, 0.48, -0.58, -0.02), oval(3.9, 0.6, 0.74, -0.68, 0), oval(5.8, 0.68, 0.82, -0.7, 0), oval(8, 0.66, 0.76, -0.66, 0),
  oval(10, 0.56, 0.66, -0.52, 0.03), oval(11.8, 0.44, 0.55, -0.36, 0.08), oval(POST, 0.35, 0.46, -0.26, 0.1),
]);
const W = cranked(
  [[0.5, 4.4], [1.25, 5.05], [3.2, 6.75], [3.26, 6.5], [4.85, 7.95], [5.13, 8.45]],
  [[0.5, 8.75], [1.2, 8.75], [4.85, 9.75], [5.13, 9.75]], 0.42);

export const HUNTER: Airframe = {
  key: 'hunter', insignia: 'rafA', scale: 0.95, offset: V(0, 1.12, -6.5), body, post: POST, metal: [0, 1.3], girth: 1.45, flex: true, modern: true,
  wings: [{
    ...W, chord: 4.2, y: -0.04, rise: -0.018, thick: 0.075, camber: 0.004, spars: [0.2, 0.72], taut: true,
    aileron: { x0: 3.0, x1: 4.7, chord: 0.48 }, top: { x: 3.7, f: 0.52, r: 0.5 }, under: { x: 3.7, f: 0.52, r: 0.46 }, sheet: 2048,
  }],
  cockpit: { z: 2.85, half: 0.52, width: 0.33, depth: 0.85 },
  canopy: {
    frame: 0x3a3e45, blown: true, frames: [2.28, 2.46],
    keys: [
      { z: 1.75, w: 0.17, top: 0.5, mid: 0.38, bot: 0.32, kt: 2.6, kb: 2 }, { z: 2.28, w: 0.35, top: 0.96, mid: 0.42, bot: 0.35, kt: 2.4, kb: 2 },
      { z: 2.85, w: 0.4, top: 1.14, mid: 0.46, bot: 0.38, kt: 2.1, kb: 2 }, { z: 3.5, w: 0.37, top: 1.1, mid: 0.52, bot: 0.44, kt: 2, kb: 2 }, { z: 4.5, w: 0.2, top: 0.88, mid: 0.64, bot: 0.56, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 12.3, y: 1.0, rudderY: 0.7, post: 12.25, rake: 0.165, thick: 0.1,
    stab: sharp([0.05, 10.7], [1.72, 12.0], [1.8, 12.288], [0.05, 12.288]),
    elev: sharp([0.08, 12.312], [1.8, 12.312], [1.78, 12.75], [0.08, 12.8]),
    fin: sharp([7.9, 0.66], [9.4, 0.92], [11.1, 2.5], [12.54, 2.5], [12.23, 0.66], [12.2, 0.35], [7.9, 0.35]),
    rudder: sharp([12.27, 0.72], [12.53, 2.32], [13.15, 2.32], [13.15, 0.72]),
  },
  side: { z: 9.1, y: 0.08, r: 0.36 },
  retract: { x: 2.1, y: -1.25, z: 7.2, r: 0.36, top: 0, door: coal, leg: 0.06, third: { y: -1.34, z: 1.9, r: 0.27, top: -0.4 } },
  muzzles: [V(-0.3, -0.5, 1.7), V(0.3, -0.5, 1.7)],
  paint: {
    seed: 1954, tape: ['#1b1d22', '#1b1d22'],
    top: (r) => r.base(COAL), under: (r) => r.base(COAL),
    flank: (r) => {
      r.base(COAL);
      panels(r, [2.0, 3.6, 5.4, 7.2, 8.6, 10.2, 11.6], [-0.3, 0.4]);
      r.rect(12.2, -2, 13, 2, { c: '#6d6a66', r: 0.4, m: 0.6 });
      r.text('ROYAL AIR FORCE', 5.15, 0.36, 0.26, WHITE);
      r.text('XG194', 10.3, 0.02, 0.24, WHITE);
      r.fill((c) => { for (const [z, v] of [[1.7, -0.02], [3.2, 0.14], [3.1, 0.02], [4.3, 0.1], [2.75, -0.12], [2.85, 0], [1.7, -0.08]]) c.lineTo(z, v); }, { c: '#d9b13a', r: 0.35 }); // a small gold flash
    },
    metal: (r) => { r.base(COAL); panels(r, [1.26], []); },
    vert: (r) => {
      r.base(COAL);
      ['#b3282a', WHITE, '#24407c'].forEach((c, i) => r.rect(11.05 + i * 0.22, 1.45, 11.27 + i * 0.22, 1.95, { c, r: 0.35 }));
    },
    horiz: (r) => r.base(COAL),
  },
  low: {
    hull: [[0, coal], [0.9, shade], [2.2, coal], [3.9, shade], [5.8, coal], [8, shade], [10, coal], [12.2, steel]],
    wing: [coal, shade], under: shade, tailplane: coal, fin: coal, rudder: [shade],
  },
  fit: (b) => {
    b.fairing([oval(4.0, 0.22, 0.96, 0.5, 0.7), oval(6, 0.24, 0.96, 0.5, 0.7), oval(9.6, 0.1, 0.82, 0.4, 0.6)], coal); // spine
    b.rod(0.33, 0.45, steel, 'z', 0, 0.1, POST + 0.18, 0.35);
    b.rod(0.29, 0.02, 'inside', 'z', 0, 0.1, POST + 0.41);
    b.glow(0, 0.1, POST + 0.43, 0.22);
    b.flame(0, 0.1, POST + 0.44, 1.2, 0.2);
    b.blob(0.1, 0.1, 0.75, coal, 0, 1.0, 12.5); // bullet behind the tailplane
    b.box(0.6, 0.06, 1.0, shade, 0, -0.68, 8.7, 0.05); // air brake
    for (const s of [-1, 1] as const) {
      for (const [x, y] of [[0.3, -0.42], [0.2, -0.54]]) { // Aden cannon, two a side
        b.box(0.07, 0.07, 0.7, 'inside', s * (x + 0.09), y + 0.02, 2.05);
        b.rod(0.028, 0.5, 'gun', 'z', s * (x + 0.09), y, 1.8);
      }
      b.fairing([oval(3.4, 0.03, -0.56, -0.68, -0.62), oval(4.0, 0.17, -0.5, -0.84, -0.66), oval(4.8, 0.15, -0.5, -0.82, -0.66), oval(5.7, 0.03, -0.58, -0.7, -0.64)], shade, s * 0.27); // pods that catch the spent cartridge links
      b.fairing([oval(4.7, 0.3, 0.2, -0.24, -0.02, 2.4), oval(5.6, 0.42, 0.26, -0.3, -0.03, 2.4), oval(8.4, 0.1, 0.1, -0.12, 0)], coal, s * 0.82);
      b.facets([[V(0.6, 0.18, 4.52), V(1.2, 0.05, 5.0), V(1.2, -0.11, 5.0), V(0.6, -0.24, 4.52)]], 'inside', s * 0.0001);
      b.facets([[V(0.56, 0.2, 4.5), V(1.24, 0.07, 5.0), V(1.24, 0.03, 5.02), V(0.56, 0.15, 4.53)], [V(0.56, -0.21, 4.5), V(1.24, -0.09, 5.0), V(1.24, -0.13, 5.02), V(0.56, -0.26, 4.53)]], 'alu');
      b.on(s);
      const p = b.at(0, s, 2.35, 0.3, false), y = p.y - 0.44; // drop tank
      b.box(0.08, 0.3, 1.1, coal, p.x, p.y - 0.12, p.z + 0.1);
      b.fairing([ring(p.z - 1.6, 0.02, y), ring(p.z - 0.8, 0.21, y), ring(p.z + 0.6, 0.23, y), ring(p.z + 1.9, 0.03, y)], coal, p.x);
      const q = b.at(0, s, 5.05, 0.1, true);
      b.blob(0.04, 0.04, 0.12, s < 0 ? 0xb0202a : 0x2f8f56, q.x, q.y, q.z);
      b.on(0);
    }
  },
};
