import { belly, camo, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, ring, seams, sharp, spinner } from './parts';

/**
 * FMA IA 58 Pucará (1975; the first flew in 1969): 14.5 m span, 14.25 m long. Argentina's
 * bush fighter: slim body, drooping nose so that both crew can see the ground, a high
 * T-tail, and long legs for grass strips.
 */
const POST = 12.6, ENG = 2.3, Y = -0.42, TIP = 7.25;
const EARTH = '#8a7350', GREEN = '#4c5d3e', SKY = '#9fb7c2', INK = '#1f2220', WHITE = '#efece0', BLUE = '#74acd6';
const earth = 0x8f7853, green = 0x566947, sky = 0x9fb7c2, black = 0x26282a, GLASS = 0x9fbcc8;
const body = sections([
  oval(0, 0.06, -0.36, -0.52), oval(0.5, 0.26, -0.08, -0.66, -0.38), oval(1.5, 0.42, 0.24, -0.78, -0.22), oval(2.8, 0.5, 0.5, -0.84, -0.12, 2.2, 2.6), oval(4.8, 0.52, 0.66, -0.82, -0.04, 2.2, 2.8), oval(7.4, 0.5, 0.72, -0.72, 0.02, 2.1, 2.8), oval(9.8, 0.32, 0.6, -0.34, 0.14), oval(POST, 0.12, 0.5, 0.12, 0.31),
]);
const W = cranked([[0, 5.05], [2.7, 5.05], [7.0, 5.42], [TIP, 5.7]], [[0, 7.5], [2.7, 7.5], [7.0, 6.85], [TIP, 6.75]], 0.55);
const bend = (x: number): number => 0.11 * Math.max(0, x - 2.7);
const pod = sections([ring(3.0, 0.27, Y + 0.12), ring(3.4, 0.36, Y + 0.1), ring(5.2, 0.37, Y + 0.08), ring(7.0, 0.3, Y + 0.1), ring(8.4, 0.1, Y + 0.2)]);

export const PUCARA: Airframe = {
  key: 'pucara', insignia: 'argentina', scale: 0.86, offset: V(0, 1.35, -5.3), body, post: POST, metal: [0, 1.2], girth: 1.3, flex: true, modern: true,
  wings: [{
    ...W, y: Y, bend, thick: 0.13, camber: 0.012, spars: [0.26, 0.72], taut: true, cuts: [ENG, ...W.cuts],
    aileron: { x0: 4.6, x1: 6.85, chord: 0.36 }, top: { x: 5.7, f: 0.45, r: 0.46 }, under: { x: 5.7, f: 0.45, r: 0.46 }, sheet: 2048,
  }],
  pod: { at: pod, z0: 3.0, z1: 8.4, x: ENG, girth: 0.7 },
  cockpit: { z: 2.95, half: 0.46, width: 0.33, depth: 0.8 },
  crew: [{ z: 4.2, half: 0.44, width: 0.33, depth: 0.8 }],
  canopy: {
    frame: green, blown: true, frames: [2.35, 2.52, 3.6],
    keys: [oval(1.75, 0.2, 0.36, 0.2, 0.26, 2.7, 2), oval(2.35, 0.39, 0.92, 0.26, 0.4, 2.4, 2), oval(3.0, 0.43, 1.16, 0.38, 0.52, 2.1, 2), oval(4.3, 0.43, 1.34, 0.52, 0.66, 2.1, 2), oval(5.0, 0.36, 1.2, 0.58, 0.7, 2, 2), oval(6.1, 0.12, 0.8, 0.6, 0.7, 2, 2)],
  },
  tail: {
    hingeZ: 13.35, y: 2.72, rudderY: 0.55, post: 12.66, rake: 0.2, thick: 0.1,
    stab: sharp([0.05, 12.35], [2.2, 12.62], [2.32, 12.8], [2.32, 13.33], [0.05, 13.33]),
    elev: sharp([0.08, 13.37], [2.32, 13.37], [2.25, 13.75], [0.08, 13.85]),
    fin: sharp([9.4, 0.55], [10.8, 0.86], [12.25, 2.72], [13.1, 2.72], [12.66, 0.55], [12.62, 0.2], [9.4, 0.2]),
    rudder: sharp([12.7, 0.5], [13.08, 2.58], [13.85, 2.58], [13.7, 0.5]),
  },
  side: { z: 8.55, y: 0.06, r: 0.32 },
  retract: { x: ENG, y: -1.86, z: 6.1, r: 0.38, top: -0.5, door: sky, leg: 0.07, third: { y: -1.92, z: 1.7, r: 0.3, top: -0.5 }, more: [{ x: ENG + 0.28, y: -1.86, z: 6.1, r: 0.38, top: -0.5 }] },
  muzzles: [V(-0.32, -0.68, 0.9), V(0.32, -0.68, 0.9)],
  prop: { radius: 1.29, z: 2.86, x: ENG, y: Y + 0.12, blades: 3, tip: 0xd9ae35 },
  paint: {
    seed: 1969, tape: [EARTH, SKY],
    top: (r) => camo(r, [EARTH, GREEN], 2.1, 0.8, 3), under: (r) => r.base({ c: SKY, r: 0.6 }),
    flank: (r) => {
      camo(r, [EARTH, GREEN], 2.1, 0.8, 3); belly(r, body, SKY, 0.28); seams(r, [5.3, 7.2, 9.6], []);
      r.text('FUERZA AEREA ARGENTINA', 5.5, 0.4, 0.21, INK); r.text('A-522', 9.75, 0.12, 0.3, INK);
    },
    metal: (r) => { camo(r, [EARTH, GREEN], 2.1, 0.8, 3); belly(r, body, SKY, 0.28); r.rect(-1, -2, 0.3, 2, { c: INK, r: 0.6 }); },
    pod: (r) => { camo(r, [EARTH, GREEN], 2.1, 0.8, 3); belly(r, pod, SKY, 0.25); seams(r, [4.1, 5.4], []); },
    vert: (r) => { camo(r, [EARTH, GREEN], 1.7, 0.6, 3); [BLUE, WHITE, BLUE].forEach((c, i) => r.rect(11.75, 1.95 - i * 0.17, 12.55, 2.12 - i * 0.17, { c })); r.fill((c) => c.arc(12.15, 1.865, 0.06, 0, 7), { c: '#d9a52a' }); r.text('A-522', 12.0, 1.0, 0.24, INK); },
    horiz: (r) => camo(r, [EARTH, GREEN], 1.7, 0.6, 3),
  },
  low: {
    hull: [[0, black], [0.5, green], [1.5, earth], [2.8, green], [4.8, earth], [7.4, green], [9.8, earth]], belly: sky, pod: [[3.0, green], [3.4, earth], [5.2, green], [7.0, earth]],
    wing: [earth, green], under: sky, tailplane: green, fin: earth, rudder: [green],
  },
  fit: (b) => {
    for (const p of b.props) b.turned(spinner(0.27, 0.6, 0.16), black, 0, p);
    b.facets(pane(body, 5.35, 5.8, 0.75, 1.05), GLASS);
    b.strut(V(0, 0.72, 7.2), V(0, 1.15, 7.4), 0.025, green, 2.4);
    b.blob(0.09, 0.09, 0.6, green, 0, 2.76, 13.1);
    for (const s of [-1, 1] as const) {
      b.rod(0.035, 0.9, 'gun', 'z', s * 0.32, -0.7, 1.5); b.box(0.1, 0.08, 0.7, 'inside', s * 0.36, -0.68, 2.1); // 20 mm cannon under the cockpit
      for (const y of [-0.18, -0.34]) b.rod(0.022, 0.8, 'gun', 'z', s * 0.5, y, 2.5); // and four machine guns beside it
      b.box(0.2, 0.12, 0.03, 'inside', s * ENG, Y - 0.24, 3.2); // chin intake
      b.strut(V(s * (ENG + 0.3), Y + 0.12, 4.3), V(s * (ENG + 0.5), Y + 0.16, 4.75), 0.08, 0x4a3c32, 1.3); b.flame(s * (ENG + 0.52), Y + 0.16, 4.85, 0.5, 0.06);
      b.on(s);
      const p = b.at(0, s, 3.9, 0.35, false); // rocket pod on the outer pylon
      b.box(0.06, 0.24, 0.7, sky, p.x, p.y - 0.1, p.z); b.rod(0.17, 1.3, 0x5d6660, 'z', p.x, p.y - 0.36, p.z); b.blob(0.17, 0.17, 0.3, 0x5d6660, p.x, p.y - 0.36, p.z - 0.65);
      const q = b.at(0, s, 7.15, 0.2, true); b.blob(0.06, 0.05, 0.16, s < 0 ? 0xb0202a : 0x2f8f56, q.x, q.y, q.z);
      b.on(0);
    }
    b.box(0.08, 0.26, 0.9, sky, 0, -0.95, 6.2); b.fairing([ring(4.7, 0.04, -1.2), ring(5.4, 0.22, -1.2), ring(6.6, 0.24, -1.2), ring(8.0, 0.05, -1.2)], sky); // belly tank
  },
};
