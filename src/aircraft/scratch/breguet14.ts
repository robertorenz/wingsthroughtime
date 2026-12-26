import { belly, camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { bays, gunRing, oval, pane, straight } from './parts';

/**
 * Breguet 14 (1917): 14.4 m span, 8.9 m long. Square and plain, with a frame of
 * duralumin tube, a car's radiator for a face and its lower wing set forward of
 * the upper one.
 */
const POST = 7.95, HIGH = 1.28, LOW = -0.72;
const COLOURS = ['#6f6a45', '#46543c', '#8f7850', '#6f6a45', '#3d3a33'], CREAM = '#d9cfae', WHITE = '#e9e4d6', RED = '#a8301f', BLUE = '#2f4f86';
const olive = 0x6f6a45, green = 0x46543c, tan = 0x8f7850, cream = 0xd9cfae, black = 0x3d3a33;
const body = sections([
  oval(0, 0.42, 0.5, -0.5, 0, 6), oval(0.4, 0.45, 0.54, -0.56, 0, 5, 7), oval(1.8, 0.46, 0.58, -0.6, 0, 4, 10), oval(3.4, 0.45, 0.6, -0.6, 0, 3.4, 11), oval(5.0, 0.38, 0.52, -0.46, 0.02, 3.4, 11), oval(6.6, 0.2, 0.38, -0.2, 0.06, 4, 10), oval(POST, 0.03, 0.28, 0, 0.12, 6, 9),
]);
const wing = (last: number, tip: number) => ({ ...straight(1.98, last, tip, 0.22, 0.2), ribs: ribsAt(0, last, 0.42), thick: 0.055, camber: 0.045, spars: [0.12, 0.64], sheet: 2048 });

export const BREGUET14: Airframe = {
  key: 'breguet14', insignia: 'french', scale: 0.82, offset: V(0, 1.45, -3.2), body, post: POST, metal: [0, 1.75], girth: 1.2,
  wings: [
    { ...wing(6.75, 7.18), y: HIGH, le: 1.55, rise: 0.01, aileron: { x0: 4.4, x1: 6.7, chord: 0.46 }, top: { x: 5.7, f: 0.5, r: 0.78 } },
    { ...wing(6.4, 6.83), y: LOW, le: 1.25, rise: 0.03, under: { x: 5.5, f: 0.5, r: 0.78 } },
  ],
  cockpit: { z: 3.25, half: 0.38, width: 0.3 },
  crew: [{ z: 4.4, half: 0.4, width: 0.3 }],
  tail: {
    hingeZ: 7.35, y: 0.36, rudderY: 0.2,
    stab: [[0.03, 6.3, 1], [1.6, 6.35], [2.0, 6.6], [2.1, 7.33, 1], [0.03, 7.33, 1]],
    elev: [[0.05, 7.37, 1], [2.1, 7.37, 1], [2.2, 7.25], [2.4, 7.35], [2.42, 7.8], [2.2, 7.98], [0.5, 7.98], [0.12, 7.85, 1]],
    fin: [[6.7, 0.38, 1], [7.4, 1.0], [POST - 0.016, 1.12, 1], [POST - 0.016, 0.1, 1]],
    rudder: [[POST + 0.014, -0.18, 1], [POST + 0.014, 1.14, 1], [POST - 0.12, 1.22], [POST, 1.42], [POST + 0.6, 1.42], [POST + 0.86, 1.2], [POST + 0.92, 0.3], [POST + 0.75, -0.1], [POST + 0.35, -0.22]],
  },
  gear: { y: -1.72, z: 1.35, track: 0.95, r: 0.4, legs: [V(0.4, -0.56, 1.1), V(0.42, -0.6, 2.4)], leg: 'alu', cover: tan },
  muzzles: [V(-0.5, 0.3, 0.6)],
  prop: { radius: 1.47, z: -0.2 },
  paint: {
    seed: 14, tape: ['#7d7a58', '#e6dcbd'],
    top: (r) => camo(r, COLOURS, 1.2, 0.5, 0.4), under: (r) => r.base({ c: CREAM, r: 0.74 }),
    flank: (r) => {
      camo(r, COLOURS, 1.2, 0.5, 0.4); belly(r, body, CREAM);
      for (const z of [1.8, 2.8, 5.0, 5.8, 6.6, 7.3]) r.rect(z - 0.013, -1, z + 0.013, 1, { c: '#a9a37c', a: 0.3, h: 0.58 });
      r.text('4', 5.45, 0.06, 0.58, WHITE); r.text('Br 14 B2', 6.75, 0.08, 0.15, WHITE);
    },
    metal: (r) => {
      camo(r, COLOURS, 1.2, 0.5, 0.4);
      for (const u of [0.05, 1.72]) { r.seam((c) => { c.moveTo(u, -1.2); c.lineTo(u, 1.2); }); r.screws(u + 0.03, -1, u + 0.03, 1); }
      for (const v of [-0.36, -0.08]) for (let i = 0; i < 13; i++) r.rect(0.2 + i * 0.11, v, 0.25 + i * 0.11, v + 0.22, { c: '#26282a', h: 0.3 }); // louvres, rows of them
    },
    vert: (r) => { camo(r, COLOURS, 1.2, 0.5, 0.4); [BLUE, WHITE, RED].forEach((c, i) => r.rect(i ? POST + 0.31 * i : POST + 0.012, -0.5, POST + 0.31 * (i + 1) + 0.05, 1.7, { c })); },
    horiz: (r) => camo(r, COLOURS, 1.2, 0.5, 0.4),
  },
  low: {
    hull: [[0, black], [0.4, olive], [1.2, green], [2.2, tan], [3.2, olive], [4.3, green], [5.4, tan], [6.6, olive]], belly: cream,
    wing: [olive, green, tan], under: cream, tailplane: green, fin: olive, rudder: [0x2f4f86, 0xe9e4d6, 0xa8301f],
  },
  fit: (b) => {
    b.box(0.78, 0.9, 0.05, 'steel', 0, 0, -0.01); b.box(0.66, 0.76, 0.03, 'inside', 0, 0, -0.035);
    for (let i = 0; i < 8; i++) b.box(0.66, 0.025, 0.02, 'alu', 0, -0.32 + i * 0.09, -0.055);
    b.rod(0.08, 0.26, 'steel', 'z', 0, 0, -0.1);
    b.strut(V(0, 0.5, 0.75), V(0, 1.62, 1.05), 0.075, 0x5b4636); b.flame(0, 1.66, 1.12, 0.5, 0.06); // one tall chimney in the middle
    for (let i = 0; i < 2; i++) b.box(0.18, 0.12, 0.34, 'steel', 0, 0.6, 0.9 + i * 0.45);
    b.rod(0.045, 0.9, 'gun', 'z', -0.52, 0.3, 1.5); b.rod(0.022, 0.4, 'gun', 'z', -0.52, 0.3, 0.9);
    gunRing(b, 0.63, 4.4, 0.4, 1, 2);
    b.facets(pane(body, 4.05, 4.7, 1.25, 1.62), 0x9fb8c2); // window for the observer
    for (const s of [-1, 1] as const) {
      bays(b, s, [2.7, 5.4], 0.027, 'alu', [0.12, 0.64], 0.55);
      for (const f of [0.12, 0.64]) b.strut(V(s * 0.42, 0.5, 1.6 + f * 1.9), b.at(0, s, 0.55, f, false), 0.025, 'alu', 2.2);
      for (let i = 0; i < 4; i++) b.blob(0.075, 0.075, 0.26, 0x3a4046, s * (0.95 + i * 0.26), -0.88, 2.2); // small bombs in rows under the wing
      b.wire(V(s * 1.5, 0.4, 6.9), V(0, 1.0, POST - 0.1)); b.strut(V(s * 1.3, 0.34, 7.0), V(s * 0.12, -0.12, 7.0), 0.018, 'steel', 1.8);
    }
    b.box(1.7, 0.06, 0.16, 'alu', 0, -1.72, 1.35);
    b.strut(V(0, -0.1, 7.1), V(0, -0.66, 7.7), 0.028, 'ash', 1.4);
  },
};
