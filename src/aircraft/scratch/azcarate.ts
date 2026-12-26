import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, straight } from './parts';

/**
 * Azcárate O-E-1 (1928): 10.5 m span, 6.8 m long. General Azcárate's sesquiplane, with a
 * lower wing half the size of the upper, V-shaped struts and a bare Whirlwind. In 58 hops
 * it went round the whole of Mexico.
 */
const POST = 6.05, HIGH = 1.12, LOW = -0.5;
const GREEN = '#3f5b43', SILVER = '#cfd3d2', CREAM = '#ece5d2', RED = '#b22a26';
const green = 0x4a6a4e, deep = 0x3b563f, silver = 0xcfd3d2, dull = 0xbdc3c3, cream = 0xece5d2;
const body = sections([
  oval(0.5, 0.4, 0.4, -0.42, 0), oval(1.0, 0.43, 0.46, -0.52, -0.01, 2.2, 2.6), oval(2.0, 0.42, 0.52, -0.56, 0, 2, 3), oval(3.4, 0.4, 0.56, -0.5, 0.02, 2, 3), oval(4.7, 0.25, 0.42, -0.27, 0.07, 2, 2.8), oval(POST, 0.035, 0.28, 0.02, 0.15, 2, 2.4),
]);
const rig = { thick: 0.1, camber: 0.028, spars: [0.14, 0.66] };

export const AZCARATE: Airframe = {
  key: 'azcarate', insignia: 'mexico', scale: 1.0, offset: V(0, 1.25, -2.55), body, post: POST, metal: [0.5, 1.15], girth: 1.05,
  wings: [
    { ...straight(1.62, 4.7, 5.25, 0.5, 0.45), ...rig, ribs: ribsAt(0, 4.7, 0.36), y: HIGH, le: 0.95, rise: 0.012, aileron: { x0: 3.0, x1: 4.6, chord: 0.38 }, top: { x: 4.05, f: 0.5, r: 0.6 }, sheet: 2048 },
    { ...straight(0.98, 2.9, 3.25, 0.5, 0.45), ...rig, ribs: ribsAt(0, 2.9, 0.34), y: LOW, le: 1.5, rise: 0.045, under: { x: 2.35, f: 0.5, r: 0.38 }, sheet: 1024 },
  ],
  cockpit: { z: 2.75, half: 0.38, width: 0.29 },
  crew: [{ z: 3.8, half: 0.38, width: 0.28 }],
  tail: {
    hingeZ: 5.55, y: 0.26, rudderY: 0.18,
    stab: [[0.03, 4.7, 1], [0.8, 4.8], [1.4, 5.1], [1.6, 5.38], [1.62, 5.538, 1], [0.03, 5.538, 1]],
    elev: [[0.05, 5.562, 1], [1.62, 5.562, 1], [1.5, 5.9], [1.05, 6.08], [0.5, 6.08], [0.12, 5.9, 1]],
    fin: [[4.9, 0.4, 1], [5.3, 0.78], [5.7, 1.08], [POST - 0.012, 1.16, 1], [POST - 0.012, 0.14, 1]],
    rudder: [[POST + 0.012, -0.05, 1], [POST + 0.012, 1.16, 1], [POST + 0.26, 1.12], [POST + 0.56, 0.82], [POST + 0.66, 0.42], [POST + 0.54, 0.04], [POST + 0.25, -0.1]],
  },
  gear: { y: -1.42, z: 1.35, track: 0.95, r: 0.36, legs: [V(0.38, -0.46, 1.0), V(0.4, -0.5, 2.1)], leg: green, cover: silver },
  muzzles: [V(-0.2, 0.62, 0.7), V(0.2, 0.62, 0.7)],
  prop: { radius: 1.3, z: -0.05, blades: 2 },
  side: { z: 4.7, y: 0.09, r: 0.3 },
  paint: {
    seed: 1928, tape: ['#dde0df', '#d3d7d6'],
    top: (r) => r.base({ c: SILVER, r: 0.5, m: 0.15 }), under: (r) => r.base({ c: '#c6cbcb', r: 0.5, m: 0.15 }),
    flank: (r) => {
      r.base({ c: GREEN, r: 0.45 });
      r.fill((c) => { c.moveTo(0.9, 0.16); c.lineTo(5.9, 0.17); c.lineTo(5.9, 0.1); c.lineTo(0.9, 0.02); }, { c: CREAM, r: 0.45 });
      r.text('MÉXICO', 2.15, -0.26, 0.26, CREAM);
    },
    metal: (r) => { r.base({ c: GREEN, r: 0.36 }); r.screws(1.1, -0.9, 1.1, 0.9); r.rect(0, 0.02, 2, 0.16, { c: CREAM, r: 0.4 }); },
    vert: (r) => { r.base({ c: GREEN, r: 0.45 }); ['#1f6b44', '#efeadb', RED].forEach((c, i) => r.rect(POST + 0.22 * i, -0.5, POST + 0.22 * (i + 1) + 0.04, 1.4, { c })); },
    horiz: (r) => r.base({ c: SILVER, r: 0.5, m: 0.15 }),
  },
  low: {
    hull: [[0.5, deep], [1.15, green], [2.0, deep], [2.9, green], [3.9, deep], [4.8, green]], art: [{ z: [1.15, 2.0], pts: [[1.17, 0.15], [1.98, 0.15], [1.98, 0.03], [1.17, 0.03]], color: cream }, { z: [2.0, 2.9], pts: [[2.02, 0.15], [2.88, 0.15], [2.88, 0.05], [2.02, 0.03]], color: cream }],
    wing: [silver, dull], under: dull, tailplane: silver, fin: green, rudder: [0x1f6b44, 0xefeadb, 0xb22a26],
  },
  fit: (b) => {
    b.radial(0.55, 9, 0.34); // Wright J-5 Whirlwind, like Lindbergh's
    b.rod(0.26, 0.3, 'steel', 'z', 0, 0, 0.42, 0.36);
    b.turned([[0.02, -0.16], [0.09, -0.13], [0.12, -0.05], [0.13, 0.06]], 'steel', 0, b.props[0]);
    b.fairing([oval(2.25, 0.1, 0.62, 0.5), oval(2.42, 0.22, 0.8, 0.5, 0.6, 2.4, 2), oval(2.48, 0.22, 0.8, 0.5, 0.6, 2.4, 2)], 'glass');
    b.fairing([oval(4.2, 0.16, 0.74, 0.4, 0.55), oval(4.7, 0.1, 0.6, 0.34, 0.48), oval(5.4, 0.03, 0.4, 0.3)], green);
    for (const s of [-1, 1] as const) {
      const lo = (x: number, f: number) => b.at(1, s, x, f, true), hi = (x: number, f: number) => b.at(0, s, x, f, false);
      b.strut(lo(2.65, 0.4), hi(3.35, 0.14), 0.03, green, 2.4); b.strut(lo(2.65, 0.4), hi(3.35, 0.66), 0.03, green, 2.4); // the V
      for (const f of [0.14, 0.66]) { b.strut(V(s * 0.36, 0.42, 1.1 + f * 1.4), hi(0.62, f), 0.024, green, 2.2); b.wire(V(s * 0.4, -0.46, 1.4 + f), hi(3.35, f)); }
      b.strut(V(s * 0.36, 0.42, 2.02), hi(0.62, 0.14), 0.02, green, 2.2);
      b.wire(hi(0.62, 0.4), lo(2.65, 0.4));
      b.rod(0.028, 0.6, 'gun', 'z', s * 0.2, 0.56, 1.0);
      b.strut(V(s * 0.3, -0.42, 0.62), V(s * 0.4, -0.56, 1.3), 0.045, 0x4a3c32); b.flame(s * 0.4, -0.57, 1.34, 0.3, 0.04);
      b.wire(V(s * 1.1, 0.28, 5.4), V(0, 1.05, 5.9));
      b.on(s); const p = b.at(0, s, 5.0, 0.3, true); b.blob(0.05, 0.035, 0.08, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z); b.on(0);
    }
    b.strut(V(0, -0.1, 5.4), V(0, -0.42, 5.8), 0.03, 'steel', 1.4);
  },
};
