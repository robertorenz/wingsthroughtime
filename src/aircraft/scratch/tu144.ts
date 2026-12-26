import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, sharp } from './parts';

/**
 * Tupolev Tu-144 (1968): 28.8 m span, 65.7 m long. The first airliner to fly
 * faster than sound, two months ahead of Concorde, with little wings that
 * folded out behind the cockpit to help it land.
 */
const POST = 62.6, METAL = 8, ENG = 3.3, LOW = -1.0;
const DROP = LOW - 1.0;
const WHITE = '#f3f4f1', BLUE = '#24508e', RED = '#b8291f', INK = '#22303f';
const white = 0xf3f4f1, shade = 0xdfe3e3, blue = 0x24508e, WINDOW = 0x1f2930;
const body = sections([
  oval(0, 0.05, -0.78, -0.9), oval(2.6, 0.52, -0.24, -1.14, -0.7), oval(5.6, 1.04, 0.52, -1.42, -0.42), oval(8.2, 1.4, 1.36, -1.62, -0.12), oval(11.4, 1.6, 1.78, -1.74, 0), oval(16, 1.66, 1.86, -1.78, 0), oval(42, 1.66, 1.86, -1.74, 0), oval(50, 1.4, 1.74, -1.2, 0.2), oval(57.5, 0.78, 1.3, -0.4, 0.42), oval(POST, 0.1, 0.8, 0.44, 0.62),
]);
const box = sections([oval(37.0, 1.62, DROP + 0.9, DROP - 1.1, DROP, 14), oval(39, 1.7, DROP + 0.9, DROP - 1.2, DROP, 14), oval(49, 1.7, DROP + 0.9, DROP - 1.14, DROP, 14), oval(55, 1.6, DROP + 0.9, DROP - 0.9, DROP + 0.05, 10)]);
const W = cranked([[1.0, 16.5], [2.4, 24.5], [3.9, 32.2], [5.0, 36.4], [6.4, 39.4], [13.6, 49.6], [14.4, 51.4]], [[1.0, 56.0], [13.6, 54.8], [14.4, 54.4]], 0.95);

export const TU144: Airframe = {
  key: 'tu144', insignia: 'soviet', scale: 0.275, offset: V(0, 1.1, -9.6), body, post: POST, metal: [0, METAL], girth: 3, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, chord: 20, y: LOW, rise: -0.012, thick: 0.02, camber: 0.002, spars: [0.88], taut: true,
    aileron: { x0: 6.6, x1: 13.2, chord: 2.0 }, sheet: 2048,
  }],
  pod: { at: box, z0: 37, z1: 55, x: ENG, girth: 3.2 },
  cockpit: { z: 8, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 58, y: 0.5, rudderY: 1.5, post: 58.4, rake: 0.2, thick: 0.3,
    fin: sharp([43.0, 1.4], [48.0, 2.6], [55.0, 9.2], [62.1, 9.2], [62.1, 9.04], [59.88, 9.04], [58.36, 1.4], [58.36, 0.7], [43.0, 0.7]),
    rudder: sharp([58.42, 1.5], [59.9, 9.0], [62.1, 9.0], [61.4, 1.5]),
  },
  retract: { x: 3.3, y: -5.0, z: 40, r: 0.52, top: -2.0, door: white, leg: 0.2, third: { y: -5.1, z: 19.5, r: 0.5, top: -1.3 }, more: [{ x: 3.3, y: -5.0, z: 41.3, r: 0.52, top: -2.0 }, { x: 3.3, y: -5.0, z: 42.6, r: 0.52, top: -2.0 }] },
  muzzles: [V(-1.8, -0.9, 14), V(1.8, -0.9, 14)],
  paint: {
    seed: 144, tape: [WHITE, WHITE],
    top: (r) => r.base({ c: WHITE, r: 0.34 }), under: (r) => r.base({ c: '#e6e9e8', r: 0.4 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.34 }); seams(r, [14, 21, 28, 35, 42, 49], []);
      r.rect(8, -0.42, 58, 0.02, { c: BLUE, r: 0.4 }); r.rect(8, -0.62, 58, -0.52, { c: BLUE, r: 0.4 });
      r.text('ТУ-144', 15.2, 1.42, 1.1, INK); r.text('СССР-77102', 50.4, 0.85, 0.62, INK);
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.34 }); r.rect(7.2, -0.42, 9, 0.02, { c: BLUE, r: 0.4 }); r.rect(-1, -2, 1.6, 2, { c: '#c9ced0', r: 0.4 }); r.line((c) => { c.moveTo(5.6, -3); c.lineTo(5.6, 3); }, 0.07, { c: 'rgba(20,24,28,0.4)' }); },
    pod: (r) => { r.base({ c: '#dfe3e3', r: 0.4 }); r.rect(52.8, -5, 56, 3, { c: '#8d8a84', r: 0.4, m: 0.6 }); seams(r, [40.4, 45, 49.4], []); },
    vert: (r) => {
      r.base({ c: WHITE, r: 0.34 });
      r.fill((c) => { const x = 54.6, y = 5.6; c.moveTo(x, y); c.lineTo(x + 4.6, y + 0.35); c.lineTo(x + 4.6, y + 2.6); c.lineTo(x + 0.4, y + 2.3); }, { c: RED, r: 0.4 }); // the flag
      r.text('СССР', 55.6, 3.4, 1.0, INK);
      r.fill((c) => { for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? 0.13 : 0.34; c.lineTo(55.5 + q * Math.cos(a), 7.45 + q * Math.sin(a)); } }, { c: '#e2b93b', r: 0.4 });
    },
    horiz: (r) => r.base({ c: WHITE }),
  },
  low: {
    hull: [[0, 0xc9ced0], [2.6, white], [5.6, shade], [8.2, white], [11.4, shade], [16, white], [24, shade], [32, white], [42, shade], [50, white]],
    pod: [[37, shade], [39, 0xd3d8d8], [49, shade], [52.8, 0x8d8a84]],
    art: ([[11.4, 16], [16, 24], [24, 32], [32, 42], [42, 50]] as [number, number][]).map((z) => ({ z, pts: [[z[0], -0.5], [z[1], -0.5], [z[1], 0.02], [z[0], 0.02]] as [number, number][], color: blue })),
    wing: [white, shade], under: shade, tailplane: white, fin: white, rudder: [0xb8291f],
  },
  fit: (b) => {
    b.rod(0.03, 2.0, 'steel', 'z', 0, -0.84, -0.9);
    b.facets([
      ...pane(body, 6.1, 7.7, 0.05, 0.6), ...pane(body, 6.4, 7.9, 0.7, 1.1),
      ...Array.from({ length: 26 }, (_, i) => pane(body, 13.6 + i * 1.3, 14.1 + i * 1.3, 1.2, 1.38, 1)).flat(),
    ], WINDOW);
    b.blob(0.3, 0.3, 1.8, shade, 0, 0.6, POST - 0.2);
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.fairing([oval(40, 1.4, LOW - 0.05, LOW - 0.25, LOW - 0.15, 8), oval(54, 1.4, LOW - 0.05, LOW - 0.25, LOW - 0.15, 8)], shade, x);
      for (const q of [-0.82, 0.82]) {
        b.box(1.38, 1.7, 0.05, 'inside', x + q, DROP - 0.1, 36.98);
        b.rod(0.66, 1.4, 0x5d5a57, 'z', x + q, DROP, 55.5, 0.76); b.rod(0.58, 0.05, 'inside', 'z', x + q, DROP, 56.2); b.glow(x + q, DROP, 56.25, 0.48); b.flame(x + q, DROP, 56.3, 6.5, 0.42);
      }
      b.box(0.12, 1.8, 0.8, shade, x, DROP - 0.1, 36.8);
      // ---- the moustache: a small wing behind the cockpit
      const A = V(s * 1.0, 1.62, 11.0), B = V(s * 3.9, 1.5, 11.9), C = V(s * 3.9, 1.5, 12.9), D = V(s * 1.0, 1.62, 12.9), u = V(0, 0.1, 0);
      const flip = (q: ReturnType<typeof V>[]) => (s > 0 ? q : q.reverse());
      b.facets([flip([A.clone().add(u), B, C, D.clone().add(u)]), flip([D, C, B, A])], white);
    }
  },
};
