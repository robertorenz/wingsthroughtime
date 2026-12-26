import { belly, camo, panels, speckle, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, ring, tapered } from './parts';

/**
 * Arado Ar 234 B-2 Blitz (1944): 14.41 m span, 12.64 m long. The first jet bomber:
 * one man in a glass egg at the very front, a slim body so full of fuel that the
 * bombs hang outside, and a periscope to see what is behind.
 */
const POST = 11.55, JET = 2.45, LE = 3.95, Y = 0.36;
const DARK = '#4b5641', LIGHT = '#66734f', SKY = '#9fb4bb', WHITE = '#dcdcd2';
const dark = 0x545f49, light = 0x6f7c57, sky = 0x9fb4bb;
const body = sections([
  oval(0, 0.12, -0.06, -0.3), oval(0.25, 0.36, 0.2, -0.54, -0.16), oval(0.9, 0.52, 0.5, -0.72, -0.1), oval(1.9, 0.55, 0.66, -0.76, -0.04), oval(3.4, 0.56, 0.66, -0.76, 0, 2.2, 2.6), oval(6.0, 0.54, 0.66, -0.74, 0, 2.2, 2.8), oval(8.6, 0.4, 0.6, -0.46, 0.08, 2.1, 2.4), oval(POST, 0.12, 0.46, 0.06, 0.26),
]);
const W = tapered({ root: 2.6, tipChord: 1.15, tip: 7.2, last: 6.6, sweep: 0.14, round: 0.36 });
const jet = sections([ring(2.55, 0.33, -0.28), ring(3.2, 0.44, -0.28), ring(4.8, 0.45, -0.26), ring(6.0, 0.36, -0.24), ring(6.6, 0.26, -0.24)]);

export const AR234: Airframe = {
  key: 'ar234', insignia: 'balken', scale: 0.86, offset: V(0, 1.24, -4.4), body, post: POST, metal: [0, 1.62], girth: 1.5, flex: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, rise: 0.015, thick: 0.12, camber: 0.01, spars: [0.28, 0.68], ribs: ribsAt(0, 6.6, 0.5), taut: true, cuts: [JET],
    aileron: { x0: 4.2, x1: 6.5, chord: 0.38 }, top: { x: 5.2, f: 0.48, r: 0.46 }, under: { x: 5.2, f: 0.48, r: 0.52 }, sheet: 2048,
  }],
  pod: { at: jet, z0: 2.55, z1: 6.6, x: JET, girth: 0.85 },
  cockpit: { z: 1.2, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 11.0, y: 0.46, rudderY: 0.4, thick: 0.08,
    stab: [[0.05, 9.75, 1], [1.5, 10.0], [2.3, 10.25], [2.5, 10.5], [2.52, 10.985, 1], [0.05, 10.985, 1]],
    elev: [[0.1, 11.015, 1], [2.52, 11.015, 1], [2.45, 11.3], [2.0, 11.45], [0.7, 11.6], [0.2, 11.5, 1]],
    fin: [[9.4, 0.55, 1], [10.2, 1.1], [10.8, 1.8], [11.2, 2.1], [POST - 0.015, 2.16, 1], [POST - 0.015, 0.25, 1]],
    rudder: [[POST + 0.015, 0.14, 1], [POST + 0.015, 2.16, 1], [POST + 0.35, 2.08], [POST + 0.7, 1.55], [POST + 0.86, 0.95], [POST + 0.74, 0.4], [POST + 0.4, 0.14]],
  },
  retract: { x: 1.0, y: -1.72, z: 5.4, r: 0.42, top: -0.6, door: sky, leg: 0.06, third: { y: -1.75, z: 2.0, r: 0.3, top: -0.6 } },
  muzzles: [V(-0.3, -0.6, 0.4), V(0.3, -0.6, 0.4)],
  side: { z: 8.0, y: 0.06, r: 0.38 },
  paint: {
    seed: 234, tape: [DARK, SKY],
    top: (r) => camo(r, [DARK, LIGHT], 1.7, 0.8, 1), under: (r) => r.base({ c: SKY, r: 0.58 }),
    flank: (r) => {
      camo(r, [DARK, LIGHT], 1.7, 0.8, 1); belly(r, body, SKY, 0.36); speckle(r, [DARK, LIGHT], 120, 0.14, -0.3, 0.4);
      panels(r, [2.4, 3.6, 6.4, 7.2, 9.0], [0.2]);
      r.text('F1', 7.0, 0.06, 0.42, WHITE); r.text('MT', 8.95, 0.1, 0.42, WHITE);
    },
    metal: (r) => { // glass all round, in a cage of thin frames
      r.base({ c: '#86a8b6', r: 0.1, m: 0.2 });
      const bar = { c: DARK, r: 0.6 };
      for (const v of [-0.9, -0.55, -0.2, 0.15, 0.5, 0.85]) r.line((c) => { c.moveTo(0, v * 0.3); c.lineTo(0.3, v * 0.7); c.lineTo(1.7, v); }, 0.035, bar);
      for (const u of [0.26, 0.62, 1.0, 1.36]) r.line((c) => { c.moveTo(u, -3); c.lineTo(u, 3); }, 0.035, bar);
      r.rect(1.0, -3, 1.8, -0.35, { c: SKY, r: 0.6 }); r.rect(1.5, -3, 1.8, 3, bar);
    },
    pod: (r) => { camo(r, [DARK, LIGHT], 1.7, 0.8, 1); belly(r, jet, SKY, 0.24); panels(r, [2.9, 3.7, 4.9, 5.7], [0]); r.stain(5.4, 0, 1.2, 0, 0.5, '26,22,16', 0.5); },
    vert: (r) => { camo(r, [DARK, LIGHT], 1.4, 0.6, 1); speckle(r, [SKY], 40, 0.1, 0.4, 2.1); }, horiz: (r) => camo(r, [DARK, LIGHT], 1.4, 0.6, 1),
  },
  low: {
    hull: [[0, 0x93b3c0], [0.9, 0x86a8b6], [1.62, dark], [3.4, light], [6.0, dark], [8.6, light]], belly: sky,
    pod: [[2.55, dark], [3.2, light], [4.8, dark], [6.0, 0x77716a]],
    wing: [dark, light], under: sky, tailplane: dark, fin: light, rudder: [dark],
  },
  fit: (b) => {
    b.strut(V(0, 0.62, 1.7), V(0, 0.94, 1.75), 0.05, dark, 1.6); b.box(0.12, 0.09, 0.12, 'glass', 0, 0.96, 1.74); // periscope
    b.fairing([oval(3.2, 0.14, 0.72, 0.5), oval(4.2, 0.3, 0.78, 0.4), oval(6.4, 0.24, 0.76, 0.4), oval(8.4, 0.03, 0.62, 0.5)], dark);
    const B = (z: number, r: number) => oval(z, r, -0.98 + r, -0.98 - r); // a thousand-kilo bomb, half sunk in the belly
    b.fairing([B(3.5, 0.05), B(3.8, 0.24), B(4.4, 0.33), B(5.4, 0.32), B(6.4, 0.1)], 0x5a6660);
    for (const [w, h] of [[0.7, 0.03], [0.03, 0.7]]) b.box(w, h, 0.4, 0x5a6660, 0, -0.98, 6.3);
    for (const s of [-1, 1] as const) {
      const x = s * JET, y = -0.28;
      b.rod(0.33, 0.03, 'inside', 'z', x, y, 2.58); b.blob(0.13, 0.13, 0.3, 'alu', x, y, 2.54);
      b.rod(0.25, 0.02, 'inside', 'z', x, y + 0.04, 6.59); b.blob(0.13, 0.13, 0.42, 0x4a3c32, x, y + 0.04, 6.55);
      b.glow(x, y + 0.04, 6.62, 0.19); b.flame(x, y + 0.04, 6.65, 1.05, 0.16);
      b.rod(0.028, 0.6, 'gun', 'z', s * 0.3, -0.6, 2.0);
      b.on(s);
      const r = b.at(0, s, 4.0, 0.4, false), R = (dz: number, q: number) => oval(r.z + dz, q, r.y - 0.42 + q, r.y - 0.42 - q); // take-off rocket
      b.box(0.08, 0.2, 0.7, sky, r.x, r.y - 0.1, r.z);
      b.fairing([R(-0.9, 0.05), R(-0.65, 0.22), R(0.4, 0.22), R(0.8, 0.12)], 0xc9cdc8, r.x); b.rod(0.1, 0.2, 'steel', 'z', r.x, r.y - 0.42, r.z + 0.88, 0.14);
      const p = b.at(0, s, 6.85, 0.2, true); b.blob(0.06, 0.05, 0.12, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
