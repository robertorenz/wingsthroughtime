import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { bays, centreFin, gunRing, oval, straight } from './parts';

/**
 * Handley Page O/400 (1918): 30.5 m span, 19.2 m long. Britain's big night
 * bomber, dark green all over: a gunner in the nose, two men behind him in the
 * open, and a tail like a box kite.
 */
const POST = 17.6, ENG = 2.85, HUB = 0.55, HIGH = 2.55, LOW = -0.95, LE = 4.6, TWIN = 1.55;
const NIGHT = '#474a33', DARK = '#3f422d', PALE = '#8d9074';
const night = 0x50533a, deep = 0x454832, grey = 0x5b5f55;
const body = sections([
  oval(0, 0.36, 0.3, -0.5, -0.1, 2.6), oval(0.5, 0.62, 0.6, -0.78, -0.1, 3, 4), oval(1.8, 0.7, 0.72, -0.92, -0.08, 4, 8), oval(7.5, 0.7, 0.76, -0.92, -0.05, 5, 9), oval(12, 0.48, 0.72, -0.46, 0.1, 5, 9), oval(16, 0.22, 0.66, 0.0, 0.32, 5, 8), oval(POST, 0.08, 0.62, 0.2, 0.4, 5, 7),
]);
const wing = (last: number, tip: number) => ({ ...straight(3.05, last, tip, 0.2, 0.15), ribs: ribsAt(0, last, 0.62), le: LE, thick: 0.05, camber: 0.038, spars: [0.12, 0.64], sheet: 2048 });

export const HP400: Airframe = {
  key: 'hp400', insignia: 'rafB', scale: 0.5, offset: V(0, 1.35, -4.0), body, post: POST, metal: [0, 0.5], girth: 1.65,
  wings: [
    { ...wing(14.7, 15.24), y: HIGH, rise: 0.035, aileron: { x0: 10.4, x1: 14.6, chord: 0.8 }, top: { x: 12.4, f: 0.48, r: 1.1 } },
    { ...wing(10.2, 10.65), y: LOW, rise: 0.035, under: { x: 9.0, f: 0.48, r: 0.9 } },
  ],
  cockpit: { z: 2.75, half: 0.46, width: 0.54, abreast: 0.28 },
  crew: [{ z: 0.98, half: 0.4, width: 0.36 }, { z: 8.6, half: 0.42, width: 0.36 }],
  tail: {
    hingeZ: 17.35, y: 1.95, rudderY: 1.2, post: 17.0, twin: TWIN, thick: 0.1,
    stab: [[0.05, 15.6, 1], [2.4, 15.65], [2.6, 15.9], [2.6, 17.32, 1], [0.05, 17.32, 1]],
    elev: [[0.08, 17.38, 1], [2.6, 17.38, 1], [2.55, 18.2], [2.3, 18.45], [0.08, 18.45, 1]],
    rudder: [[16.25, 0.62, 1], [16.25, 1.85, 1], [17.9, 1.85, 1], [18.0, 1.3], [17.9, 0.62, 1]],
  },
  side: { z: 11.6, y: 0.15, r: 0.46 },
  muzzles: [V(-0.1, 1.05, -0.2), V(0.1, 1.05, -0.2)],
  prop: { radius: 1.7, z: LE - 0.75, x: ENG, y: HUB, blades: 4, wood: true },
  paint: {
    seed: 400, tape: ['#5a5d42', '#55583d'],
    top: (r) => r.base({ c: NIGHT, r: 0.7 }), under: (r) => r.base({ c: DARK, r: 0.72 }),
    flank: (r) => {
      r.base({ c: NIGHT, r: 0.68 }); r.rect(0, -3, 3.8, 3, { c: DARK, r: 0.6 });
      for (const z of [1.6, 3.75]) r.screws(z, -1.5, z, 1.5, 0.15, 'rgba(15,15,12,0.6)');
      for (let z = 5; z < 17.5; z += 1.1) r.rect(z - 0.02, -1.6, z + 0.02, 1.6, { c: '#6a6d50', a: 0.4, h: 0.58 });
      r.text('C 9681', 14.3, 0.2, 0.4, PALE);
    },
    metal: (r) => r.base({ c: DARK, r: 0.6 }),
    vert: (r) => { r.base({ c: NIGHT, r: 0.7 }); ['#24365f', '#9c3226'].forEach((c, i) => r.rect(17.0 + i * 0.5, -1, 17.5 + i * 0.6, 3, { c })); r.text('9681', 16.62, 1.2, 0.24, PALE); },
    horiz: (r) => r.base({ c: NIGHT, r: 0.7 }),
  },
  low: {
    hull: [[0, deep], [0.5, night], [1.8, deep], [3.8, night], [6.2, deep], [8.6, night], [12, deep], [14.4, night]], belly: deep,
    wing: [night, deep], under: deep, tailplane: night, fin: night, rudder: [night, 0x24365f, 0x9c3226],
  },
  fit: (b) => {
    gunRing(b, 0.76, 0.98, 0.42, -1, 2); gunRing(b, 0.82, 8.6, 0.42, 1, 2);
    b.box(1.1, 0.28, 0.03, 'glass', 0, 0.86, 2.2, 0.5);
    // ---- the lower plane of the box tail, a fin in the middle and a post at each corner
    for (const y of [0.6, 0.56]) b.facets([[V(0, y, 15.7), V(2.4, y, 15.75), V(2.6, y, 16.0), V(2.6, y, 18.0), V(0, y, 18.0)]], night);
    b.strut(V(-2.5, 0.58, 15.8), V(2.5, 0.58, 15.8), 0.045, night); b.strut(V(-2.6, 0.58, 18.0), V(2.6, 0.58, 18.0), 0.035, night);
    centreFin(b, [[16.0, 0.6], [16.0, 1.9], [17.3, 1.9], [17.3, 0.6]], 0.04, night);
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.fairing([oval(LE - 0.42, 0.42, HUB + 0.55, HUB - 0.55, HUB, 5), oval(LE + 0.3, 0.5, HUB + 0.6, HUB - 0.6, HUB, 4), oval(LE + 2.3, 0.48, HUB + 0.55, HUB - 0.6, HUB, 3.4), oval(LE + 4.6, 0.06, HUB + 0.1, HUB - 0.15, HUB, 2)], grey, x);
      b.box(0.88, 1.12, 0.06, 'brass', x, HUB, LE - 0.46); for (let i = 0; i < 9; i++) b.box(0.8, 0.025, 0.02, 'inside', x, HUB - 0.44 + i * 0.11, LE - 0.5);
      b.rod(0.08, 0.4, 'steel', 'z', x, HUB, LE - 0.62);
      for (const q of [-1, 1]) { for (let i = 0; i < 6; i++) b.strut(V(x + q * 0.42, HUB + 0.36, LE + 0.3 + i * 0.24), V(x + q * 0.6, HUB + 0.42, LE + 0.36 + i * 0.24), 0.04, 0x5b4636); b.strut(V(x + q * 0.62, HUB + 0.42, LE + 0.3), V(x + q * 0.62, HUB + 0.42, LE + 2.6), 0.055, 0x5b4636); }
      b.flame(x + s * 0.62, HUB + 0.42, LE + 2.65, 0.6, 0.065);
      bays(b, s, [[ENG + 1.2, ENG + 0.8], 6.8, 9.8], 0.05, 'spruce', [0.12, 0.64], 0.9);
      for (const f of [0.12, 0.64]) {
        const z = LE + 3.05 * f;
        b.strut(V(s * 0.62, 0.7, z), b.at(0, s, 0.9, f, false), 0.045, 'spruce', 2.2);
        for (const d of [-0.4, 0.4]) { b.strut(V(x + d, HUB - 0.5, z), b.at(1, s, ENG + s * d * 1.3, f, true), 0.045, 'spruce', 2.2); b.strut(V(x + d, HUB + 0.5, z), b.at(0, s, ENG + s * d, f, false), 0.045, 'spruce', 2.2); }
        const king = b.at(0, s, 9.8, f, true).add(V(0, 1.0, 0)); // king posts, and wires to the overhanging tips
        b.strut(b.at(0, s, 9.8, f, true), king, 0.035, 'spruce'); b.wire(king, b.at(0, s, 13.4, f, true)); b.wire(king, b.at(0, s, 6.8, f, true)); b.wire(b.at(1, s, 9.8, f, true), b.at(0, s, 13.4, f, false));
      }
      // ---- four wheels in a row under the middle
      for (const d of [-0.5, 0.5]) {
        const q = s * 1.7 + d; b.wheel(q, -2.35, LE + 1.35, 0.62, grey);
        for (const f of [0.12, 0.64]) b.strut(V(s * 1.7 + d * 0.5, -2.35, LE + 1.35), V(s * 1.7 + d * 1.2, LOW, LE + 3.05 * f), 0.055, 'spruce', 2);
      }
      b.rod(0.06, 1.1, 'steel', 'x', s * 1.7, -2.35, LE + 1.35);
      for (const z of [15.85, 17.9]) b.strut(V(s * 2.55, 0.58, z), V(s * 2.55, 1.95, z), 0.035, 'spruce', 2.2);
      b.wire(V(s * 2.55, 0.6, 15.85), V(s * 0.1, 1.95, 15.85)); b.wire(V(s * 2.55, 1.9, 15.85), V(s * 0.1, 0.6, 15.85));
    }
    b.strut(V(0, 0.1, 15.6), V(0, -0.85, 16.5), 0.07, 'ash', 1.5);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.blob(0.16, 0.16, 0.72, 0x3a4046, s * (0.18 + (i % 2) * 0.36), -1.12, 5.2 + Math.floor(i / 2) * 1.5); // 112-pounders in the belly
  },
};
