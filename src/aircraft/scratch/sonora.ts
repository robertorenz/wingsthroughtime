import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, tapered } from './parts';

/**
 * TNCA Serie E "Sonora" (1922): 8.1 m span, 6.8 m long. A low wing with no struts, years
 * before that was usual, a rotary in a black cowl, and its name along the side in letters
 * half a metre tall. "Levántese aquí", says the tail: lift here.
 */
const POST = 6.0;
const CREAM = '#e4dcc3', INK = '#1c1b1d', cream = 0xe4dcc3, shade = 0xcdc4a8, black = 0x232225;
const body = sections([
  oval(0.45, 0.48, 0.48, -0.48), oval(0.95, 0.47, 0.5, -0.5, 0, 2.2, 3), oval(1.6, 0.43, 0.56, -0.5, 0.02, 2.6, 7), oval(2.9, 0.4, 0.6, -0.48, 0.04, 2.6, 8), oval(4.2, 0.27, 0.42, -0.3, 0.05, 3, 8), oval(5.3, 0.13, 0.28, -0.12, 0.08, 3, 8), oval(POST, 0.03, 0.22, 0.0, 0.11, 4, 6),
]);
const W = tapered({ root: 2.5, tipChord: 1.65, tip: 4.05, last: 3.7, sweep: 0.03, round: 0.22 });

export const SONORA: Airframe = {
  key: 'sonora', insignia: 'mexico', scale: 1.13, offset: V(0, 1.2, -2.5), body, post: POST, metal: [0.45, 0.98], girth: 1.1,
  wings: [{ ...W, y: -0.32, le: 1.15, ribs: ribsAt(0, 3.7, 0.34), rise: 0.05, thick: 0.12, camber: 0.024, spars: [0.2, 0.66], taut: true, sheet: 2048, aileron: { x0: 2.3, x1: 3.6, chord: 0.38 }, top: { x: 3.05, f: 0.46, r: 0.42 }, under: { x: 3.05, f: 0.46, r: 0.42 } }],
  cockpit: { z: 3.0, half: 0.38, width: 0.28 },
  tail: {
    hingeZ: 5.5, y: 0.16, rudderY: 0.14,
    stab: [[0.03, 4.75, 1], [0.8, 4.85], [1.25, 5.15], [1.35, 5.488, 1], [0.03, 5.488, 1]],
    elev: [[0.05, 5.512, 1], [1.35, 5.512, 1], [1.3, 5.85], [0.95, 6.05], [0.4, 6.05], [0.1, 5.86, 1]],
    fin: [[5.1, 0.28, 1], [5.6, 0.7], [POST - 0.012, 0.86, 1], [POST - 0.012, 0.04, 1]],
    rudder: [[POST + 0.012, -0.1, 1], [POST + 0.012, 0.88, 1], [POST + 0.3, 0.94], [POST + 0.62, 0.7], [POST + 0.72, 0.3], [POST + 0.55, -0.04], [POST + 0.25, -0.16]],
  },
  gear: { y: -1.2, z: 1.35, track: 0.86, r: 0.36, legs: [V(0.4, -0.46, 0.95), V(0.4, -0.48, 2.1)], leg: 0x8b8674, cover: cream },
  muzzles: [V(-0.18, 0.62, 1.0), V(0.18, 0.62, 1.0)],
  prop: { radius: 1.28, z: 0.12, rotary: 0.42 },
  paint: {
    seed: 98, tape: ['#ece5cf', '#e6dec5'],
    top: (r) => r.base({ c: CREAM, r: 0.55 }), under: (r) => r.base({ c: '#d4cbb0', r: 0.6 }),
    flank: (r) => {
      r.base({ c: CREAM, r: 0.55 }); r.text('SONORA', 1.83, 0.12, 0.32, INK); r.text('2', 2.78, 0.0, 0.44, INK);
      r.line((c) => c.arc(3.3, 0.0, 0.25, 0, 7), 0.02, { c: INK }); r.line((c) => c.arc(3.3, 0.0, 0.17, 0, 7), 0.02, { c: INK }); r.text('E', 3.3, 0.0, 0.26, INK);
      r.text('LEVÁNTESE AQUÍ', 5.05, -0.06, 0.09, INK); r.line((c) => { c.moveTo(2.6, -0.22); c.lineTo(5.6, -0.12); }, 0.01, { c: '#8a7446', a: 0.7 });
    },
    metal: (r) => r.base({ c: '#222124', r: 0.35 }),
    vert: (r) => { r.base({ c: CREAM, r: 0.55 }); ['#1f6b44', '#efeadb', '#b22a26'].forEach((c, i) => r.rect(POST + 0.25 * i, -0.5, POST + 0.25 * (i + 1) + 0.04, 1.3, { c })); },
    horiz: (r) => r.base({ c: CREAM, r: 0.55 }),
  },
  low: { hull: [[0.45, black], [0.98, cream], [1.6, shade], [2.9, cream], [4.2, shade]], art: [0, 1, 2].map((i) => ({ z: [1.6, 2.9] as [number, number], pts: [[1.66 + i * 0.4, -0.14], [1.92 + i * 0.4, -0.14], [1.92 + i * 0.4, 0.26], [1.66 + i * 0.4, 0.26]] as [number, number][], color: black })), wing: [cream, shade], under: shade, tailplane: cream, fin: cream, rudder: [0x1f6b44, 0xefeadb, 0xb22a26] },
  fit: (b) => {
    b.turned([[0.3, 0.2], [0.36, 0.1], [0.46, 0.08], [0.51, 0.18], [0.52, 0.5], [0.5, 0.75]], black, 0.6);
    b.fairing([oval(2.42, 0.1, 0.68, 0.54), oval(2.6, 0.22, 0.86, 0.54, 0.64, 2.4, 2), oval(2.66, 0.22, 0.86, 0.54, 0.64, 2.4, 2)], 'glass');
    b.fairing([oval(3.4, 0.17, 0.78, 0.44, 0.6), oval(3.9, 0.1, 0.62, 0.36, 0.5), oval(4.6, 0.02, 0.4, 0.3)], cream);
    for (const s of [-1, 1] as const) {
      b.rod(0.03, 0.7, 'gun', 'z', s * 0.18, 0.6, 1.25);
      b.strut(V(s * 0.6, 0.18, 5.4), V(s * 0.05, -0.06, 5.45), 0.014, 'steel', 1.6);
      b.on(s); const p = b.at(0, s, 0.8, 0.2, true); b.strut(V(s * 0.42, 0.02, 1.6), p, 0.02, cream, 2); b.on(0);
    }
    b.strut(V(0, -0.08, 5.3), V(0, -0.5, 5.75), 0.024, 'ash', 1.5);
  },
};
