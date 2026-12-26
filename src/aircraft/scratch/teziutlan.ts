import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, tapered, tipLight } from './parts';

/**
 * Sea Teziutlán (1942): 11.66 m span, 7.28 m long. A trainer from a workshop in the
 * mountains of Puebla: wooden wing, fixed legs, two open cockpits in a row and a flat-four
 * Lycoming, the only part that was not Mexican. Its low wing and its colours are a guess.
 */
const POST = 6.65, COWL = 1.2;
const BLUE = '#2d5a86', YELLOW = '#e2ab2c', INK = '#1d1f22', CREAM = '#efe9d8';
const blue = 0x2d5a86, deep = 0x264c72, yellow = 0xe2ab2c, amber = 0xcf9a24;
const body = sections([
  oval(0, 0.26, 0.18, -0.28), oval(0.12, 0.38, 0.28, -0.42), oval(COWL, 0.44, 0.4, -0.54, 0, 2.5, 2.8), oval(2.2, 0.43, 0.48, -0.56, 0.02, 2.3, 3), oval(3.9, 0.4, 0.5, -0.5, 0.04, 2.3, 3), oval(5.2, 0.22, 0.38, -0.2, 0.12), oval(POST, 0.04, 0.3, 0.02, 0.17),
]);
const W = tapered({ root: 1.72, tipChord: 1.05, tip: 5.83, last: 5.1, sweep: 0.05, round: 0.45 });

export const TEZIUTLAN: Airframe = {
  key: 'teziutlan', insignia: 'mexico', scale: 0.97, offset: V(0, 1.2, -2.7), body, post: POST, metal: [0, COWL], girth: 1.05, flex: true,
  wings: [{ ...W, y: -0.4, le: 1.75, rise: 0.09, ribs: ribsAt(0, 5.1, 0.38), thick: 0.13, camber: 0.016, spars: [0.26, 0.68], taut: true, aileron: { x0: 3.0, x1: 5.0, chord: 0.32 }, top: { x: 4.3, f: 0.48, r: 0.36 }, under: { x: 4.3, f: 0.48, r: 0.36 }, sheet: 2048 }],
  cockpit: { z: 2.45, half: 0.37, width: 0.28 },
  crew: [{ z: 3.6, half: 0.37, width: 0.28 }],
  tail: {
    hingeZ: 6.2, y: 0.26, rudderY: 0.18, thick: 0.07,
    stab: [[0.03, 5.45, 1], [0.95, 5.55], [1.5, 5.85], [1.62, 6.188, 1], [0.03, 6.188, 1]],
    elev: [[0.05, 6.212, 1], [1.62, 6.212, 1], [1.5, 6.55], [1.05, 6.72], [0.4, 6.72], [0.12, 6.55, 1]],
    fin: [[5.5, 0.4, 1], [6.0, 0.75], [6.35, 1.15], [POST - 0.012, 1.26, 1], [POST - 0.012, 0.06, 1]],
    rudder: [[POST + 0.012, -0.06, 1], [POST + 0.012, 1.26, 1], [POST + 0.28, 1.18], [POST + 0.54, 0.84], [POST + 0.62, 0.4], [POST + 0.48, 0.02]],
  },
  muzzles: [V(-1.3, -0.3, 1.8), V(1.3, -0.3, 1.8)],
  prop: { radius: 1.0, z: -0.1 },
  side: { z: 4.75, y: 0.06, r: 0.22 },
  paint: {
    seed: 1942, tape: [YELLOW, YELLOW],
    top: (r) => r.base({ c: YELLOW, r: 0.42 }), under: (r) => r.base({ c: YELLOW, r: 0.45 }),
    flank: (r) => { r.base({ c: BLUE, r: 0.38 }); r.text('FAM', 3.0, -0.08, 0.26, CREAM); r.rect(4.25, -1, 4.35, 1, { c: YELLOW }); },
    metal: (r) => { r.base({ c: BLUE, r: 0.32 }); r.rect(-1, -2, 0.2, 2, { c: YELLOW, r: 0.35 }); r.screws(COWL - 0.05, -1, COWL - 0.05, 1, 0.08); for (let i = 0; i < 4; i++) r.rect(0.75 + i * 0.09, -0.32, 0.79 + i * 0.09, -0.12, { c: INK }); },
    vert: (r) => { r.base({ c: YELLOW, r: 0.42 }); ['#1f6b44', '#efeadb', '#b22a26'].forEach((c, i) => r.rect(POST + 0.21 * i, -0.5, POST + 0.21 * (i + 1) + 0.04, 1.5, { c })); r.text('4', 6.3, 0.72, 0.3, INK); },
    horiz: (r) => r.base({ c: YELLOW, r: 0.42 }),
  },
  low: { hull: [[0, yellow], [0.12, blue], [COWL, deep], [2.2, blue], [3.9, deep], [5.2, blue]], wing: [yellow, amber], under: amber, tailplane: yellow, fin: yellow, rudder: [0x1f6b44, 0xefeadb, 0xb22a26] },
  fit: (b) => {
    b.turned([[0.02, -0.14], [0.08, -0.11], [0.12, -0.03], [0.12, 0.1]], 'alu', 0, b.props[0]);
    for (const z of [1.98, 3.12]) b.fairing([oval(z - 0.14, 0.1, 0.62, 0.46), oval(z, 0.22, 0.8, 0.46, 0.58, 2.4, 2), oval(z + 0.06, 0.22, 0.8, 0.46, 0.58, 2.4, 2)], 'glass');
    b.fairing([oval(3.98, 0.16, 0.68, 0.38, 0.52), oval(4.5, 0.1, 0.54, 0.32, 0.44), oval(5.2, 0.02, 0.38, 0.28)], blue);
    b.strut(V(0, 0.02, 6.0), V(0, -0.36, 6.4), 0.025, 'steel', 1.5); b.wheel(0, -0.4, 6.44, 0.1, yellow);
    for (const s of [-1, 1] as const) {
      b.blob(0.1, 0.09, 0.05, 'inside', s * 0.21, 0.04, 0.04);
      for (const z of [0.42, 0.74]) b.rod(0.1, 0.14, 'cylinder', 'x', s * 0.42, -0.02, z);
      b.rod(0.035, 0.3, 0x4a3c32, 'z', s * 0.22, -0.54, 1.1); b.flame(s * 0.22, -0.54, 1.27, 0.3, 0.04);
      const top = b.at(0, s, 1.35, 0.25, false);
      b.fairing([oval(top.z - 0.14, 0.02, top.y + 0.06, -1.0), oval(top.z + 0.02, 0.075, top.y + 0.1, -1.15, -0.7, 3), oval(top.z + 0.3, 0.02, top.y + 0.06, -1.0)], blue, top.x);
      b.wheel(top.x, -1.2, top.z + 0.05, 0.27, yellow);
      tipLight(b, s, 5.6, 0.35);
    }
  },
};
