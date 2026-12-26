import { belly, camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, seams, shark, sharkArt, spinner, tapered } from './parts';

/**
 * Messerschmitt Bf 110C (1940): 16.3 m span, 12.1 m long. The "destroyer": a
 * heavy fighter with a glasshouse as long as a bus shelter, two square fins,
 * and the shark mouth of the squadron that made it famous.
 */
const POST = 11.5, ENG = 2.3, Y = -0.3, RISE = 0.085, LE = 2.75, NOSE = 0.95, FIN = 2.1;
const DARK = '#4a5648', GREY = '#69736b', SKY = '#a2b7bd', WHITE = '#e8e6dc', YELLOW = '#d9b13a', INK = '#1c1e1c';
const dark = 0x505d4e, grey = 0x6f7a71, sky = 0xa8bdc3, white = 0xe8e6dc, yellow = 0xd9b13a;
const body = sections([
  oval(0, 0.14, 0.06, -0.24, -0.09), oval(0.3, 0.33, 0.22, -0.42, -0.09), oval(1.1, 0.47, 0.42, -0.56, -0.04), oval(2.2, 0.53, 0.56, -0.62, 0), oval(4.2, 0.54, 0.64, -0.62, 0, 2, 2.2),
  oval(6.4, 0.46, 0.6, -0.52, 0.02), oval(9.2, 0.3, 0.46, -0.28, 0.08), oval(POST, 0.1, 0.32, 0.0, 0.16),
]);
const W = tapered({ root: 3.05, tipChord: 1.35, tip: 8.12, last: 7.3, sweep: 0.1, round: 0.34 });
const wingY = (x: number): number => Y + x * RISE;

export const BF110: Airframe = {
  key: 'bf110', insignia: 'balken', scale: 0.86, offset: V(0, 1.25, -3.5), body, post: POST, metal: [0, 0.9], girth: 1.3, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.15, camber: 0.012, spars: [0.3, 0.68], ribs: ribsAt(0, 7.3, 0.5), taut: true,
    aileron: { x0: 4.6, x1: 7.2, chord: 0.42 }, top: { x: 6.1, f: 0.46, r: 0.62 }, under: { x: 6.1, f: 0.46, r: 0.66 }, sheet: 2048,
  }],
  cockpit: { z: 2.9, half: 0.45, width: 0.32, depth: 0.8 },
  crew: [{ z: 4.0, half: 0.4, width: 0.32, depth: 0.8 }, { z: 5.0, half: 0.4, width: 0.3, depth: 0.75 }],
  canopy: {
    frame: dark, frames: [2.3, 2.75, 3.3, 3.8, 4.3, 4.8, 5.3],
    keys: [
      oval(1.75, 0.2, 0.52, 0.36, 0.42, 2.8, 2), oval(2.3, 0.38, 1.04, 0.38, 0.46, 2.8, 2), oval(2.9, 0.42, 1.18, 0.42, 0.5, 2.6, 2),
      oval(4.6, 0.41, 1.16, 0.44, 0.52, 2.6, 2), oval(5.4, 0.34, 1.02, 0.46, 0.54, 2.3, 2), oval(6.0, 0.18, 0.7, 0.48, 0.54, 2, 2),
    ],
  },
  tail: {
    hingeZ: 11.05, y: 0.32, rudderY: 0.5, post: 11.3, twin: FIN, thick: 0.1,
    stab: [[0.05, 9.95, 1], [1.95, 10.1, 1], [2.05, 10.3], [2.05, 11.03, 1], [0.05, 11.03, 1]],
    elev: [[0.2, 11.07, 1], [1.98, 11.07, 1], [1.95, 11.4], [1.7, 11.56], [0.4, 11.62, 1]],
    fin: [[9.95, 0.32, 1], [10.15, 0.9], [10.55, 1.3], [11.27, 1.42, 1], [11.27, 0.32, 1]],
    keel: [[9.95, 0.32, 1], [11.27, 0.32, 1], [11.27, -0.42, 1], [10.6, -0.34], [10.1, 0.0]],
    rudder: [[11.33, -0.42, 1], [11.33, 1.42, 1], [11.7, 1.34], [12.0, 0.95], [12.05, 0.4], [11.95, -0.1], [11.65, -0.4]],
  },
  side: { z: 7.7, y: 0.1, r: 0.36 },
  retract: { x: ENG, y: -1.85, z: 3.4, r: 0.45, top: -0.5, door: sky, leg: 0.07, third: { y: -0.5, z: 10.6, r: 0.18, top: 0.1 } },
  muzzles: [V(-0.2, 0.18, -0.4), V(0.2, 0.18, -0.4), V(-0.2, -0.36, 0), V(0.2, -0.36, 0)],
  prop: { radius: 1.7, z: NOSE - 0.16, x: ENG, y: wingY(ENG) + 0.06, blades: 3, tip: 0xd9b13a },
  paint: {
    seed: 110, tape: [DARK, SKY],
    top: (r) => camo(r, [DARK, GREY], 1.9, 0.8, 1), under: (r) => r.base({ c: SKY, r: 0.6 }),
    flank: (r) => {
      camo(r, [DARK, GREY], 1.8, 0.8, 1);
      belly(r, body, SKY, 0.12);
      shark(r, 1.35, 0.02, 0.06);
      seams(r, [2.1, 5.8, 7.0, 8.9, 10.2], [0.3]);
      r.text('M8', 6.75, -0.08, 0.5, '#cfd2c8'); r.text('G', 8.5, -0.04, 0.46, WHITE); r.text('P', 9.0, -0.02, 0.44, '#cfd2c8');
      r.rect(9.5, -2, 9.85, 2, { c: WHITE });
    },
    metal: (r) => { camo(r, [DARK, GREY], 1.8, 0.8, 1); belly(r, body, SKY, 0.12); shark(r, 1.35, 0.02, 0.06); },
    vert: (r) => {
      r.base({ c: SKY, r: 0.6 });
      const box = (h: number, c: string): void => { r.rect(10.64 - h, 0.56 - h * 0.3, 10.64 + h, 0.56 + h * 0.3, { c }); r.rect(10.64 - h * 0.3, 0.56 - h, 10.64 + h * 0.3, 0.56 + h, { c }); };
      box(0.3, WHITE); box(0.25, INK); // the plain cross again, small
      r.rect(9.6, 1.12, 12.4, 1.3, { c: YELLOW });
    },
    horiz: (r) => camo(r, [DARK, GREY], 1.4, 0.6, 1),
  },
  low: {
    hull: [[0, grey], [0.3, grey], [1.1, dark], [2.2, grey], [4.2, dark], [6.4, grey], [9.2, dark]], belly: sky, art: sharkArt([0.3, 2.2], 1.25, 0.2, 0.0),
    wing: [dark, grey], under: sky, tailplane: grey, fin: sky, rudder: [yellow],
  },
  fit: (b) => {
    for (const [x, y] of [[-0.13, 0.16], [0.13, 0.16], [-0.2, 0.05], [0.2, 0.05]]) b.rod(0.028, 0.6, 'gun', 'z', x, y, 0.12);
    for (const s of [-1, 1]) b.rod(0.035, 0.6, 'gun', 'z', s * 0.16, -0.42, 0.3);
    b.strut(V(0, 0.98, 5.35), V(0, 1.1, 6.3), 0.028, 'gun'); // the rear gun
    b.strut(V(0, 0.98, 3.9), V(0, 1.6, 4.0), 0.022, dark, 2);
    for (const s of [-1, 1]) b.wire(V(0, 1.58, 4.0), V(s * FIN, 1.4, 11.2));
    for (const p of b.props) b.turned(spinner(0.34, 0.66, 0.2), white, 0, p);
    for (const s of [-1, 1] as const) {
      const x = s * ENG, y = wingY(ENG) + 0.06;
      b.on(s);
      const n = (z: number, w: number, up = w, down = w) => oval(z, w, y + up, y - down, y, 2.1, 2.3);
      b.fairing([n(NOSE, 0.34), n(NOSE + 0.3, 0.4, 0.4, 0.5), n(2.2, 0.45, 0.46, 0.6), n(3.4, 0.43, 0.4, 0.6), n(4.8, 0.32, 0.22, 0.5), n(6.1, 0.06, 0.02, 0.2)], grey, x);
      b.box(0.34, 0.18, 0.03, 'inside', x, y - 0.44, NOSE + 0.2); // oil cooler
      for (const q of [-1, 1]) {
        for (let i = 0; i < 6; i++) b.strut(V(x + q * 0.4, y - 0.1, 1.45 + i * 0.17), V(x + q * 0.51, y - 0.13, 1.57 + i * 0.17), 0.034, 0x4a3c32, 1.4);
        b.flame(x + q * 0.54, y - 0.12, 2.6, 0.42, 0.05);
      }
      b.rod(0.09, 0.5, grey, 'z', x - s * 0.44, y + 0.2, 1.75); // supercharger's breather
      const p = b.at(0, s, 3.35, 0.5, false); // radiator under the wing
      b.box(0.8, 0.2, 0.9, sky, p.x, p.y - 0.06, p.z); b.box(0.74, 0.15, 0.02, 'inside', p.x, p.y - 0.06, p.z - 0.46);
      const l = b.at(0, s, 7.6, 0.2, true);
      b.blob(0.06, 0.05, 0.1, s < 0 ? 0xb0202a : 0x2f8f56, l.x, l.y, l.z);
      b.on(0);
    }
  },
};
