import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { bays, centreFin, gunRing, lozenge, oval, pane, tapered } from './parts';

/**
 * Zeppelin-Staaken R.VI (1917): 42.2 m span, 22.1 m long. A giant: four engines
 * back to back in two long nacelles, a mechanic riding in each, a glazed cabin
 * for the crew, and eighteen wheels to hold it all up.
 */
const POST = 20.4, ENG = 4.4, HUB = 0.75, HIGH = 3.35, LOW = -1.05, LE = 4.6, NOSE = LE - 0.9, TAILEND = LE + 6.4;
const INK = '#1b1a1c', NIGHT = '#4a5548';
const green = 0x556148, blue = 0x4a5f6e, brown = 0x6d6242, night = 0x4a5548, steel = 0x5f6764;
const body = sections([
  oval(0, 0.45, 0.35, -0.55, -0.1, 2.8), oval(0.6, 0.78, 0.72, -0.95, -0.1, 3.4, 5), oval(1.7, 0.9, 0.95, -1.15, -0.1, 4, 7), oval(2.1, 0.95, 1.5, -1.2, 0, 4, 8), oval(5.2, 0.95, 1.55, -1.2, 0, 4, 8), oval(6.2, 0.92, 1.25, -1.2, 0, 4, 8), oval(12, 0.7, 1.05, -0.75, 0.1, 5, 8), oval(18, 0.32, 0.85, -0.1, 0.35, 5, 8), oval(POST, 0.1, 0.75, 0.2, 0.45, 5, 7),
]);
const nacelle = [oval(NOSE, 0.42, HUB + 0.42, HUB - 0.5, HUB, 3), oval(NOSE + 0.8, 0.66, HUB + 0.6, HUB - 0.68, HUB, 3.4), oval(LE + 4.9, 0.66, HUB + 0.6, HUB - 0.68, HUB, 3.4), oval(TAILEND, 0.36, HUB + 0.36, HUB - 0.42, HUB, 3)];
const wing = (tip: number) => ({ ...tapered({ root: 4.6, tipChord: 3.6, tip, last: tip - 0.7, sweep: 0.025, round: 0.14 }), ribs: ribsAt(0, tip - 0.7, 0.85), le: LE, thick: 0.05, camber: 0.036, spars: [0.12, 0.62], sheet: 2048 });

export const STAAKEN: Airframe = {
  key: 'staaken', insignia: 'balken', scale: 0.38, offset: V(0, 1.45, -4.2), body, post: POST, metal: [0, 0.6], girth: 2.5, sealed: true,
  wings: [
    { ...wing(21.1), y: HIGH, rise: 0.01, aileron: { x0: 13.6, x1: 20.2, chord: 1.0 }, top: { x: 17.0, f: 0.46, r: 1.35 } },
    { ...wing(20.2), y: LOW, rise: 0.022, under: { x: 16.6, f: 0.46, r: 1.35 } },
  ],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 20.6, y: 2.75, rudderY: 1.7, post: 20.4, twin: 2.6, thick: 0.12,
    stab: [[0.05, 18.2, 1], [4.2, 18.4], [4.5, 18.8], [4.5, 20.55, 1], [0.05, 20.55, 1]],
    elev: [[0.08, 20.65, 1], [4.5, 20.65, 1], [4.4, 21.6], [4.0, 21.9], [0.08, 21.9, 1]],
    fin: [[18.6, 0.75, 1], [18.7, 2.7, 1], [20.36, 2.7, 1], [20.36, 0.75, 1]],
    rudder: [[20.44, 0.75, 1], [20.44, 2.65, 1], [21.4, 2.6], [21.75, 2.0], [21.75, 1.3], [21.4, 0.78]],
  },
  side: { z: 13.8, y: 0.15, r: 0.72 },
  muzzles: [V(0, 1.2, -0.3)],
  prop: { radius: 2.13, z: NOSE - 0.35, x: ENG, y: HUB, outer: { x: ENG, y: HUB, z: TAILEND + 0.4 } },
  paint: {
    seed: 25, tape: ['#6a7462', '#a8ae98'],
    top: (r) => lozenge(r, false, 2.6), under: (r) => lozenge(r, false, 2.6),
    flank: (r) => {
      lozenge(r, false, 2.6); r.rect(0, -4, 6.3, 4, { c: NIGHT, r: 0.55 });
      for (const z of [0.65, 1.9, 4.0, 6.2]) r.screws(z, -2.2, z, 2.2, 0.17, 'rgba(15,15,12,0.6)');
      r.text('R.25', 9.6, 0.15, 0.95, '#d8d5c4'); r.text('25', 16.4, 0.3, 0.5, INK);
    },
    metal: (r) => r.base({ c: NIGHT, r: 0.5 }),
    vert: (r) => r.base({ c: '#d8d5c4', r: 0.7 }), horiz: (r) => lozenge(r, false, 2.6),
  },
  low: {
    hull: [[0, steel], [0.6, night], [2.1, 0x424c40], [4, night], [6.3, blue], [8.4, green], [10.6, brown], [12.8, green], [15.4, blue], [18, brown]], belly: night,
    wing: [green, blue, brown], under: blue, tailplane: green, fin: 0xd8d5c4, rudder: [0xd8d5c4],
  },
  fit: (b) => {
    const glass = 0x9fb8c2, linen = 0xd8d5c4;
    b.facets([ // the cabin windows, all the way round
      [V(0.04, 1.42, 2.02), V(0.6, 1.38, 2.02), V(0.72, 0.98, 1.86), V(0.04, 1.0, 1.82)],
      ...[2.35, 3.15, 3.95].flatMap((z) => pane(body, z, z + 0.6, 0.85, 1.22)),
    ], glass);
    gunRing(b, 0.8, 0.95, 0.42, -1); gunRing(b, 1.25, 8.0, 0.5, 1, 2);
    // ---- lower tailplane, a middle fin and the outer posts
    for (const y of [0.74, 0.68]) b.facets([[V(0, y, 18.3), V(4.2, y, 18.5), V(4.5, y, 18.9), V(4.5, y, 21.5), V(0, y, 21.5)]], green);
    b.strut(V(-4.4, 0.71, 18.6), V(4.4, 0.71, 18.6), 0.06, green); b.strut(V(-4.5, 0.71, 21.5), V(4.5, 0.71, 21.5), 0.045, green);
    centreFin(b, [[18.6, 0.7], [18.6, 2.75], [20.4, 2.75], [20.4, 0.7]], 0.05, linen);
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.fairing(nacelle, 0x7b8480, x);
      b.box(0.9, 0.12, 1.1, 'inside', x, HUB + 0.62, LE + 1.9); b.blob(0.16, 0.2, 0.17, 'leather', x, HUB + 0.82, LE + 1.9); // the mechanic between his two engines
      for (const [z, d] of [[LE - 0.1, 1], [LE + 5.1, -1]]) {
        for (let i = 0; i < 6; i++) b.rod(0.1, 0.4, 'cylinder', 'y', x, HUB + 0.72, z + d * i * 0.24);
        b.strut(V(x + s * 0.25, HUB + 0.7, z), V(x + s * 0.4, HUB + 1.5, z + d * 0.7), 0.075, 0x5b4636);
        b.box(0.8, 0.95, 0.16, 'brass', x, HUB + 1.75, z + d * 0.45); b.strut(V(x, HUB + 0.8, z + d * 0.45), V(x, HUB + 1.3, z + d * 0.45), 0.05, 'steel');
      }
      b.flame(x + s * 0.42, HUB + 1.55, LE + 0.7, 0.7, 0.08);
      b.rod(0.1, 0.5, 'steel', 'z', x, HUB, NOSE - 0.2); b.rod(0.1, 0.5, 'steel', 'z', x, HUB, TAILEND + 0.2);
      bays(b, s, [ENG + 1.5, 9.8, 13.8, 17.8], 0.06, 'steel', [0.12, 0.62], 1.2);
      for (const f of [0.12, 0.62]) {
        const z = LE + 0.1 + 4.5 * f;
        b.strut(V(s * 0.85, 1.4, z), b.at(0, s, 1.2, f, false), 0.055, 'steel', 2.2);
        for (const d of [-0.55, 0.55]) { b.strut(V(x + d, HUB - 0.55, z), b.at(1, s, ENG + s * d * 1.5, f, true), 0.055, 'steel', 2.2); b.strut(V(x + d, HUB + 0.5, z), b.at(0, s, ENG + s * d * 1.4, f, false), 0.055, 'steel', 2.2); }
      }
      // ---- eight wheels under each nacelle, and one of the pair at the nose
      for (const z of [LE + 1.1, LE + 2.5]) {
        for (const d of [-0.95, -0.6, 0.6, 0.95]) b.wheel(x + d, -2.75, z, 0.6, steel);
        b.rod(0.075, 2.1, 'steel', 'x', x, -2.75, z);
        for (const d of [-0.3, 0.3]) for (const q of [-0.7, 0.7]) b.strut(V(x + d, -2.75, z), V(x + d * 2, LOW, z + q), 0.06, 'steel', 2);
      }
      b.wheel(s * 0.42, -2.25, 1.6, 0.52, steel); b.strut(V(s * 0.3, -2.25, 1.6), V(s * 0.55, -1.0, 1.2), 0.05, 'steel', 2); b.strut(V(s * 0.3, -2.25, 1.6), V(s * 0.55, -1.1, 2.6), 0.05, 'steel', 2);
      for (const z of [18.7, 21.4]) b.strut(V(s * 4.4, 0.7, z), V(s * 4.4, 2.75, z), 0.05, 'steel', 2.2);
    }
    b.rod(0.06, 0.95, 'steel', 'x', 0, -2.25, 1.6);
    b.strut(V(0, 0.1, 18), V(0, -1.0, 19), 0.09, 'ash', 1.5);
    for (let i = 0; i < 6; i++) b.blob(0.17, 0.17, 0.85, 0x3a4046, (i % 3 - 1) * 0.5, -1.42, 6.2 + Math.floor(i / 3) * 1.9);
  },
};
