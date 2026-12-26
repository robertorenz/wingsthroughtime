import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, oval, ring, seams, sharp, tipLight } from './parts';

/**
 * FMA IA 63 Pampa (1984): 9.69 m span, 10.93 m long. Where Argentine jet pilots learn:
 * a small straight wing on top, an air intake at each shoulder, one long clear canopy
 * over two seats, and a tailplane that angles down.
 */
const POST = 9.7, TIP = 4.845, Y = 0.62;
const GREY = '#a3adb1', PALE = '#b9c2c5', INK = '#3a4248', BLUE = '#74acd6', WHITE = '#eef0ea';
const grey = 0xa3adb1, dull = 0x929da2, pale = 0xb9c2c5;
const body = sections([
  oval(0.2, 0.04, -0.1, -0.18), oval(0.7, 0.22, 0.08, -0.36), oval(1.6, 0.38, 0.28, -0.52, -0.12), oval(2.8, 0.46, 0.46, -0.6, -0.06, 2.1, 2.5), oval(4.4, 0.5, 0.62, -0.64, 0, 2.2, 2.8), oval(6.4, 0.5, 0.68, -0.56, 0.04, 2.2, 2.6), oval(8.2, 0.36, 0.58, -0.26, 0.14), oval(POST, 0.24, 0.42, -0.02, 0.2),
]);
const W = cranked([[0, 4.45], [0.7, 4.45], [4.7, 4.95], [TIP, 5.1]], [[0, 6.6], [0.7, 6.55], [4.7, 6.05], [TIP, 5.95]], 0.5);

export const PAMPA: Airframe = {
  key: 'pampa', insignia: 'argentina', scale: 1.0, offset: V(0, 1.25, -4.7), body, post: POST, metal: [0.2, 0.7], girth: 1.15, flex: true, modern: true,
  wings: [{ ...W, y: Y, rise: -0.045, thick: 0.13, camber: 0.012, spars: [0.24, 0.7], taut: true, aileron: { x0: 2.9, x1: 4.6, chord: 0.34 }, top: { x: 3.6, f: 0.48, r: 0.38 }, under: { x: 3.6, f: 0.48, r: 0.38 }, sheet: 2048 }],
  cockpit: { z: 2.35, half: 0.44, width: 0.3, depth: 0.8 },
  crew: [{ z: 3.6, half: 0.44, width: 0.31, depth: 0.8 }],
  canopy: {
    frame: grey, blown: true, frames: [1.85, 2.0, 3.0],
    keys: [oval(1.35, 0.18, 0.3, 0.14, 0.2, 2.7, 2), oval(1.85, 0.36, 0.78, 0.2, 0.32, 2.4, 2), oval(2.5, 0.41, 1.04, 0.3, 0.44, 2.1, 2), oval(3.7, 0.42, 1.26, 0.42, 0.56, 2.1, 2), oval(4.4, 0.34, 1.12, 0.52, 0.62, 2, 2), oval(5.1, 0.12, 0.8, 0.6, 0.66, 2, 2)],
  },
  tail: {
    hingeZ: 9.75, y: 0.1, rudderY: 0.5, post: 9.4, rake: 0.42, thick: 0.09, droop: -0.09,
    elev: sharp([0.22, 9.0], [2.2, 9.6], [2.28, 9.75], [2.28, 10.35], [0.22, 10.3]),
    fin: sharp([7.2, 0.6], [8.0, 0.78], [9.35, 2.45], [10.25, 2.45], [9.38, 0.42]),
    rudder: sharp([9.42, 0.46], [10.25, 2.3], [10.62, 2.3], [10.05, 0.5]),
  },
  side: { z: 7.35, y: 0.06, r: 0.24 },
  retract: { x: 1.05, y: -1.45, z: 5.7, r: 0.3, top: -0.35, door: pale, leg: 0.06, third: { y: -1.5, z: 1.75, r: 0.24, top: -0.35 } },
  muzzles: [V(0, -1.0, 3.4)],
  paint: {
    seed: 1984, tape: [GREY, PALE],
    top: (r) => { r.base({ c: GREY, r: 0.55 }); seams(r, [1.0, 2.6], []); }, under: (r) => r.base({ c: PALE, r: 0.55 }),
    flank: (r) => { r.base({ c: GREY, r: 0.55 }); r.rect(0, -3, 12, -0.4, { c: PALE, r: 0.55 }); seams(r, [1.5, 5.9, 8.0], []); r.text('FUERZA AEREA ARGENTINA', 6.75, 0.42, 0.13, INK); r.text('E-816', 8.55, 0.1, 0.2, INK); },
    metal: (r) => { r.base({ c: GREY, r: 0.55 }); r.rect(0, -1, 0.5, 1, { c: '#2b3034', r: 0.5 }); },
    vert: (r) => { r.base({ c: GREY, r: 0.55 }); [BLUE, WHITE, BLUE].forEach((c, i) => r.rect(9.2, 1.75 - i * 0.12, 9.85, 1.87 - i * 0.12, { c })); r.text('E-816', 9.0, 1.02, 0.2, INK); },
    horiz: (r) => r.base({ c: GREY, r: 0.55 }),
  },
  low: { hull: [[0.2, 0x2b3034], [0.7, grey], [1.6, dull], [2.8, grey], [4.4, dull], [6.4, grey], [8.2, dull]], belly: pale, wing: [grey, dull], under: pale, tailplane: grey, fin: grey, rudder: [dull] },
  fit: (b) => {
    b.rod(0.03, 0.5, 'steel', 'z', 0, -0.14, 0.05);
    b.rod(0.24, 0.5, 0x5d5a57, 'z', 0, 0.2, 9.85, 0.27); b.rod(0.2, 0.03, 'inside', 'z', 0, 0.2, 10.11); b.glow(0, 0.2, 10.13, 0.16); b.flame(0, 0.2, 10.15, 1.2, 0.13);
    b.fairing([ring(3.2, 0.05, -0.82), ring(3.8, 0.2, -0.82), ring(5.0, 0.2, -0.82), ring(5.8, 0.05, -0.8)], pale); b.rod(0.035, 0.5, 'gun', 'z', 0, -0.9, 3.3); // gun pod under the belly
    b.strut(V(0, 0.66, 6.2), V(0, 1.0, 6.4), 0.02, grey, 2.6);
    for (const s of [-1, 1] as const) {
      b.fairing([oval(3.85, 0.27, 0.42, -0.4, 0, 2.6), oval(4.1, 0.31, 0.5, -0.48, 0, 2.6), oval(5.6, 0.32, 0.58, -0.5, 0.02, 2.4), oval(7.2, 0.2, 0.46, -0.36, 0.04), oval(8.4, 0.02, 0.24, -0.04)], grey, s * 0.6); // intake and engine bay
      b.fairing([oval(3.8, 0.02, 0.02, -0.02), oval(3.82, 0.22, 0.36, -0.34, 0, 2.6), oval(3.9, 0.22, 0.36, -0.34, 0, 2.6)], 'inside', s * 0.62);
      b.on(s);
      for (const x of [1.75, 2.75]) { const p = b.at(0, s, x, 0.3, false); b.box(0.06, 0.18, 0.7, grey, p.x, p.y - 0.07, p.z); if (x < 2) { b.blob(0.15, 0.15, 0.85, 0x5d6660, p.x, p.y - 0.3, p.z); b.box(0.36, 0.02, 0.2, 0x5d6660, p.x, p.y - 0.3, p.z + 0.72); b.box(0.02, 0.36, 0.2, 0x5d6660, p.x, p.y - 0.3, p.z + 0.72); } else missile(b, p.x, p.y - 0.22, p.z - 1.0, 1.9, 0.055); }
      b.on(0); tipLight(b, s, 4.72);
    }
  },
};
