import { belly, camo, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, oval, ring, sharp } from './parts';

/**
 * Dassault Mirage 2000C (1984): 9.1 m span, 14.4 m long. The delta again, this
 * time balanced by computers: the half-cone intakes and tall fin of the old
 * Mirage with twice the agility, in the two blues of French air defence.
 */
const POST = 12.9, IN = 0.72;
const BLUE = '#4f6f8c', PALE = '#8fa9b8', SKY = '#b4c3c9', INK = '#1d2226', RED = '#a8301f', WHITE = '#e9e4d6';
const blue = 0x557692, pale = 0x94aebd, sky = 0xb9c8ce;
const body = sections([
  oval(0, 0.03, 0.02, -0.05), oval(0.9, 0.28, 0.26, -0.3), oval(2.3, 0.48, 0.48, -0.52), oval(3.9, 0.56, 0.78, -0.64, 0), oval(5.8, 0.68, 0.96, -0.7, 0, 1.9, 2.3),
  oval(8.2, 0.68, 0.9, -0.7, 0, 1.9, 2.3), oval(11, 0.62, 0.74, -0.62, 0.02), oval(POST, 0.52, 0.54, -0.5, 0.02),
]);
const duct = sections([oval(3.95, 0.3, 0.46, -0.48, -0.01), oval(4.5, 0.36, 0.52, -0.54, -0.01), oval(6.6, 0.32, 0.48, -0.56, -0.03), oval(9.0, 0.05, 0.2, -0.3)]);
const W = cranked([[0.5, 5.2], [4.4, 11.75], [4.56, 12.1]], [[0.5, 12.5], [4.56, 12.65]], 0.42);

export const MIRAGE2000: Airframe = {
  key: 'mirage2000', insignia: 'french', scale: 0.92, offset: V(0, 1.2, -7.0), body, post: POST, metal: [0, 1.7], girth: 1.6, flex: true, modern: true,
  wings: [{
    ...W, chord: 5, y: -0.38, rise: -0.017, thick: 0.045, camber: 0.004, spars: [0.3, 0.6], taut: true,
    aileron: { x0: 1.2, x1: 4.1, chord: 0.66 }, top: { x: 2.7, f: 0.6, r: 0.48 }, under: { x: 2.7, f: 0.6, r: 0.48 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 3.95, z1: 9.0, x: IN, girth: 1.0 },
  cockpit: { z: 3.15, half: 0.55, width: 0.34, depth: 0.8 },
  canopy: {
    frame: blue, blown: true, frames: [2.55, 2.75],
    keys: [
      oval(1.9, 0.15, 0.5, 0.34, 0.4, 2.5, 2), oval(2.55, 0.37, 1.0, 0.4, 0.48, 2.3, 2), oval(3.2, 0.43, 1.24, 0.46, 0.55, 2.1, 2),
      oval(3.95, 0.41, 1.24, 0.56, 0.68, 2, 2), oval(5.1, 0.22, 1.06, 0.82, 0.9, 2, 2),
    ],
  },
  tail: {
    hingeZ: 12.4, y: 0, rudderY: 1.05, post: 12.5, rake: 0.25, thick: 0.1,
    fin: sharp([7.6, 0.75], [8.9, 1.25], [12.0, 3.75], [13.4, 3.75], [13.35, 3.3], [13.1, 3.3], [12.48, 1.0], [12.48, 0.45], [7.6, 0.45]),
    rudder: sharp([12.53, 1.05], [13.13, 3.28], [13.68, 3.28], [13.35, 1.05]),
  },
  retract: { x: 1.7, y: -1.75, z: 8.8, r: 0.36, top: -0.4, door: sky, leg: 0.06, third: { y: -1.8, z: 3.9, r: 0.24, top: -0.5 } },
  muzzles: [V(-0.42, -0.72, 4.6), V(0.42, -0.72, 4.6)],
  paint: {
    seed: 2000, tape: [BLUE, SKY],
    top: (r) => camo(r, [PALE, BLUE], 1.9, 0.7, 0.9), under: (r) => r.base({ c: SKY, r: 0.5 }),
    flank: (r) => {
      camo(r, [PALE, BLUE], 2.1, 0.7, 0.9);
      belly(r, body, SKY, 0.24);
      panels(r, [2.2, 3.7, 9.2, 10.6, 11.8], [-0.35, 0.45]);
      r.text('12-YA', 10.2, -0.12, 0.42, WHITE);
      r.stain(11.8, 0, 1.2, 0, 0.6, '34,30,26', 0.4);
    },
    metal: (r) => { r.base({ c: '#2b3136', r: 0.5 }); r.rect(1.25, -3, 3, 3, { c: BLUE, r: 0.5 }); },
    pod: (r) => {
      camo(r, [PALE, BLUE], 2.1, 0.7, 0.9);
      for (const [q, c] of [[0.29, '#d0a63a'], [0.26, RED], [0.18, WHITE], [0.09, '#2f4f86']] as const) r.fill((k) => k.arc(5.6, 0.0, q, 0, 7), { c, r: 0.6 });
      panels(r, [4.8, 6.8], []);
    },
    vert: (r) => {
      camo(r, [BLUE, PALE], 1.9, 0.5, 2);
      ['#2f4f86', WHITE, RED].forEach((c, i) => r.fill((k) => { const x = 12.42 + i * 0.22; k.moveTo(x, 0.6); k.lineTo(x + 0.7, 3.4); k.lineTo(x + 1.4, 3.4); k.lineTo(x + 0.7, 0.6); }, { c, r: 0.6 }));
      r.rect(8, 3.5, 16, 4.2, { c: INK, r: 0.5 });
      r.fill((k) => k.arc(11.7, 2.15, 0.34, 0, 7), { c: WHITE }); r.text('2', 11.7, 1.98, 0.46, RED);
    },
    horiz: (r) => r.base({ c: BLUE }),
  },
  low: {
    hull: [[0, 0x2b3136], [0.9, blue], [2.3, pale], [3.9, blue], [5.8, pale], [8.2, blue], [11, pale]], belly: sky, pod: [[3.95, blue], [4.5, pale], [6.6, blue]],
    wing: [pale, blue], under: sky, tailplane: blue, fin: blue, rudder: [0x2f4f86, 0xe9e4d6, 0xa8301f],
  },
  fit: (b) => {
    b.rod(0.018, 1.1, 'steel', 'z', 0, 0, -0.5);
    b.strut(V(0.16, 0.5, 1.7), V(0.2, 0.74, 1.2), 0.035, blue); b.strut(V(0.2, 0.73, 1.22), V(0.2, 0.78, 0.2), 0.03, blue); // refuelling probe
    nozzle(b, 0, 0.02, POST - 0.02, 0.75, 0.49, 0.4, 3.0);
    b.fairing([oval(5.2, 0.2, 1.1, 0.8, 0.94), oval(7, 0.22, 1.1, 0.75, 0.9), oval(12, 0.12, 0.8, 0.5, 0.64)], blue);
    b.fairing([ring(4.8, 0.02, -1.14), ring(6.0, 0.28, -1.14), ring(8.6, 0.28, -1.14), ring(10.4, 0.03, -1.14)], sky); b.box(0.1, 0.3, 1.6, sky, 0, -0.8, 7.2);
    for (const s of [-1, 1] as const) {
      const x = s * IN;
      b.blob(0.29, 0.46, 0.02, 'inside', x + s * 0.02, -0.01, 3.94);
      b.blob(0.17, 0.3, 0.62, 'alu', x - s * 0.08, -0.01, 4.05); // the "mouse"
      b.strut(V(s * 0.98, 0.42, 4.7), V(s * 1.42, 0.62, 5.5), 0.035, blue, 7); // strakes on the intakes
      b.on(s);
      for (const [q, len, r] of [[1.75, 3.55, 0.1], [3.4, 2.75, 0.075]] as const) {
        const p = b.at(0, s, q, 0.32, false);
        b.box(0.08, 0.26, 1.2, sky, p.x, p.y - 0.1, p.z + 0.4); missile(b, p.x, p.y - 0.3, p.z - 1.1, len, r);
      }
      b.on(0);
    }
  },
};
