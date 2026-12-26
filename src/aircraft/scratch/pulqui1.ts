import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, seams, sharp, tipLight } from './parts';

/**
 * FMA I.Ae. 27 Pulqui I (1947): 10.5 m span, 9.69 m long. The first jet built in Latin
 * America, and red from end to end: air straight in at the nose and round both sides of
 * the pilot, plain straight wings, a Derwent behind.
 */
const POST = 9.05, TIP = 5.25, Y = -0.42;
const RED = '#a51d20', WHITE = '#f0ede2', BLUE = '#74acd6', red = 0xa51d20, deep = 0x8e181b;
const body = sections([
  oval(0, 0.5, 0.42, -0.56, -0.07), oval(0.18, 0.56, 0.5, -0.62, -0.06), oval(0.9, 0.62, 0.62, -0.72, -0.03), oval(2.2, 0.67, 0.78, -0.78, 0), oval(4.0, 0.67, 0.86, -0.76, 0.04), oval(6.0, 0.56, 0.82, -0.56, 0.12), oval(7.8, 0.36, 0.68, -0.22, 0.22), oval(POST, 0.24, 0.52, 0.02, 0.27),
]);
const W = cranked([[0, 3.15], [5.0, 3.85], [TIP, 4.05]], [[0, 5.8], [5.0, 5.05], [TIP, 4.95]], 0.5);

export const PULQUI1: Airframe = {
  key: 'pulqui1', insignia: 'argentina', scale: 0.98, offset: V(0, 1.3, -4.1), body, post: POST, metal: [0, 0.9], girth: 1.4, flex: true, modern: true,
  wings: [{ ...W, y: Y, rise: 0.07, thick: 0.12, camber: 0.01, spars: [0.25, 0.7], taut: true, aileron: { x0: 3.0, x1: 4.9, chord: 0.36 }, top: { x: 3.9, f: 0.46, r: 0.42 }, under: { x: 3.9, f: 0.46, r: 0.42 }, sheet: 2048 }],
  cockpit: { z: 2.35, half: 0.44, width: 0.32, depth: 0.8 },
  canopy: {
    frame: red, blown: true, frames: [1.72, 1.92, 2.75],
    keys: [oval(1.2, 0.2, 0.7, 0.54, 0.6, 2.8, 2), oval(1.75, 0.38, 1.14, 0.58, 0.68, 2.5, 2), oval(2.3, 0.42, 1.3, 0.62, 0.74, 2.2, 2), oval(3.0, 0.38, 1.24, 0.68, 0.78, 2, 2), oval(3.9, 0.12, 0.94, 0.76, 0.82, 2, 2)],
  },
  tail: {
    hingeZ: 8.55, y: 0.62, rudderY: 0.5, post: 8.95, thick: 0.09,
    stab: sharp([0.05, 7.3], [1.85, 7.85], [1.95, 8.0], [1.95, 8.53], [0.05, 8.53]),
    elev: sharp([0.12, 8.57], [1.95, 8.57], [1.9, 8.85], [0.12, 9.05]),
    fin: [[6.4, 0.78, 1], [7.4, 1.0], [8.2, 1.85], [8.55, 2.05], [8.93, 2.08, 1], [8.93, 0.45, 1]],
    rudder: [[8.97, 0.5, 1], [8.97, 2.08, 1], [9.3, 1.98], [9.55, 1.5], [9.66, 0.9], [9.6, 0.52, 1]],
  },
  side: { z: 6.4, y: 0.06, r: 0.32 },
  retract: { x: 1.55, y: -1.6, z: 4.6, r: 0.34, top: -0.5, door: red, leg: 0.07, third: { y: -1.62, z: 1.15, r: 0.27, top: -0.5 } },
  muzzles: [V(-0.42, -0.5, 0.1), V(0.42, -0.5, 0.1)],
  paint: {
    seed: 1947, tape: [RED, RED],
    top: (r) => { r.base({ c: RED, r: 0.24 }); seams(r, [1.6, 3.0], []); }, under: (r) => r.base({ c: RED, r: 0.28 }),
    flank: (r) => { r.base({ c: RED, r: 0.24 }); panels(r, [1.9, 3.6, 5.2, 7.2, 8.3], [-0.34, 0.42]); },
    metal: (r) => { r.base({ c: RED, r: 0.24 }); r.screws(0.86, -1.2, 0.86, 1.2, 0.09); },
    vert: (r) => { r.base({ c: RED, r: 0.24 }); [BLUE, WHITE, BLUE].forEach((c, i) => r.rect(8.3, 1.62 - i * 0.1, 8.78, 1.72 - i * 0.1, { c })); },
    horiz: (r) => r.base({ c: RED, r: 0.24 }),
  },
  low: { hull: [[0, red], [0.9, deep], [2.2, red], [4.0, deep], [6.0, red], [7.8, deep]], wing: [red, deep], under: deep, tailplane: red, fin: red, rudder: [deep] },
  fit: (b) => {
    b.turned([[0.4, 0.3], [0.44, 0.05], [0.5, -0.02], [0.53, 0.06]].map(([r, z]) => [r * 0.96, z] as [number, number]), deep);
    b.rod(0.47, 0.03, 'inside', 'z', 0, -0.07, 0.3); b.blob(0.3, 0.36, 0.6, red, 0, -0.03, 0.62); // the pilot sits behind this, and the air goes round it
    for (const [x, y] of [[-0.36, -0.3], [0.36, -0.3], [0, 0.36]]) b.box(0.05, 0.1, 0.3, deep, x, y - 0.03, 0.3);
    b.rod(0.22, 0.5, 0x5d5a57, 'z', 0, 0.27, 9.15, 0.24); b.rod(0.19, 0.03, 'inside', 'z', 0, 0.27, 9.41); b.glow(0, 0.27, 9.43, 0.15); b.flame(0, 0.27, 9.45, 1.3, 0.13);
    b.strut(V(0, 0.8, 5.0), V(0, 1.2, 5.15), 0.02, red, 2.4);
    for (const s of [-1, 1] as const) {
      for (const y of [-0.42, -0.6]) b.rod(0.03, 0.5, 'gun', 'z', s * (y < -0.5 ? 0.34 : 0.5), y, 0.5); // where four cannon were to go
      b.fairing([oval(2.9, 0.02, -0.3, -0.5), oval(3.6, 0.16, -0.22, -0.56), oval(5.4, 0.18, -0.2, -0.5), oval(6.4, 0.02, -0.1, -0.24)], red, s * 0.6); // wing root
      tipLight(b, s, 5.05);
    }
  },
};
