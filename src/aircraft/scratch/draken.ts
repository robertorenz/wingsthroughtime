import { belly, camo, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, oval, sharp } from './parts';

/**
 * Saab J 35F Draken (1960): 9.4 m span, 15.4 m long. The kite, or the dragon:
 * one very sharp delta with a blunter one outside it, small enough to live in
 * the forest and quick enough to meet bombers at twice the speed of sound.
 */
const POST = 14.3, IN = 0.92, Y = 0.0;
const GREEN = '#46543f', BLUE = '#3f5164', PALE = '#8e9da5', INK = '#1e2225', YELLOW = '#e2b93b', ORANGE = '#d9691f';
const green = 0x4b5944, blue = 0x445669, pale = 0x93a2aa;
const body = sections([
  oval(0, 0.03, 0.02, -0.04), oval(0.9, 0.28, 0.24, -0.32), oval(2.4, 0.46, 0.46, -0.52), oval(4.0, 0.56, 0.68, -0.6), oval(6.0, 0.62, 0.78, -0.62, 0, 1.9, 2.2), oval(9.0, 0.66, 0.74, -0.64), oval(12.0, 0.6, 0.64, -0.58), oval(POST, 0.48, 0.5, -0.46),
]);
const duct = sections([oval(4.5, 0.24, 0.3, -0.3, 0, 2.4), oval(5.0, 0.33, 0.38, -0.4, 0, 2.3), oval(7.4, 0.42, 0.42, -0.46, 0, 2.2), oval(10.5, 0.3, 0.34, -0.36), oval(12.8, 0.04, 0.12, -0.12)]);
const W = cranked([[0.7, 4.7], [1.18, 5.0], [2.36, 9.4], [4.55, 13.0], [4.71, 13.35]], [[0.7, 13.7], [2.36, 13.6], [4.55, 14.2], [4.71, 14.1]], 0.36);

export const DRAKEN: Airframe = {
  key: 'draken', insignia: 'sweden', scale: 0.9, offset: V(0, 1.25, -8.2), body, post: POST, metal: [0, 1.7], girth: 1.4, flex: true, modern: true,
  wings: [{
    ...W, chord: 7, y: Y, thick: 0.05, camber: 0.003, spars: [0.3, 0.78], taut: true,
    aileron: { x0: 2.5, x1: 4.4, chord: 0.6 }, top: { x: 2.7, f: 0.5, r: 0.46 }, under: { x: 2.7, f: 0.5, r: 0.46 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 4.5, z1: 12.8, x: IN, girth: 0.95 },
  cockpit: { z: 3.2, half: 0.52, width: 0.32, depth: 0.8 },
  canopy: {
    frame: green, frames: [2.6, 2.8, 3.7],
    keys: [oval(2.0, 0.14, 0.48, 0.32, 0.38, 2.4, 2), oval(2.62, 0.34, 0.94, 0.38, 0.46, 2.3, 2), oval(3.2, 0.38, 1.12, 0.44, 0.54, 2.1, 2), oval(3.9, 0.34, 1.08, 0.54, 0.64, 2, 2), oval(4.9, 0.16, 0.86, 0.66, 0.74, 2, 2)],
  },
  tail: {
    hingeZ: 13.6, y: 0, rudderY: 0.9, post: 13.75, rake: 0.42, thick: 0.1,
    fin: sharp([8.2, 0.65], [10.2, 0.95], [12.7, 2.95], [15.22, 2.95], [15.12, 2.64], [14.47, 2.64], [13.73, 0.85], [13.73, 0.4], [8.2, 0.4]),
    rudder: sharp([13.78, 0.9], [14.5, 2.6], [15.1, 2.6], [14.6, 0.9]),
  },
  side: { z: 2.05, y: 0, r: 0.0001 },
  retract: { x: 1.35, y: -1.7, z: 9.6, r: 0.33, top: -0.3, door: pale, leg: 0.06, third: { y: -1.75, z: 3.7, r: 0.25, top: -0.5 }, more: [{ x: 0.16, y: -1.25, z: 13.7, r: 0.14, top: -0.4 }] },
  muzzles: [V(1.45, 0.05, 6.3)],
  paint: {
    seed: 35, tape: [GREEN, PALE],
    top: (r) => camo(r, [GREEN, BLUE], 1.7, 0.7, 2, 0.55), under: (r) => r.base({ c: PALE, r: 0.5 }),
    flank: (r) => { camo(r, [GREEN, BLUE], 1.7, 0.7, 2, 0.55); belly(r, body, PALE, 0.34); r.text('10', 2.15, -0.06, 0.34, YELLOW); panels(r, [4.4, 9.6, 11.4, 12.8], [0.3]); r.rect(13.4, -3, 15, 3, { c: '#77736c', r: 0.4, m: 0.6 }); },
    metal: (r) => { camo(r, [GREEN, BLUE], 1.7, 0.7, 2, 0.55); belly(r, body, PALE, 0.2); r.rect(-1, -2, 0.7, 2, { c: INK, r: 0.5 }); panels(r, [1.64], []); },
    pod: (r) => { camo(r, [GREEN, BLUE], 1.7, 0.7, 2, 0.55); r.rect(4, -2, 13, -0.16, { c: PALE, r: 0.5 }); r.rect(4, -2, 4.62, 2, { c: INK, r: 0.5 }); },
    vert: (r) => { camo(r, [GREEN, BLUE], 1.7, 0.7, 2, 0.55); r.text('56', 11.7, 1.25, 0.85, ORANGE); },
    horiz: (r) => r.base({ c: GREEN, r: 0.5 }),
  },
  low: {
    hull: [[0, 0x2a2e31], [0.9, green], [2.4, blue], [4.0, green], [6.0, blue], [9.0, green], [12.0, blue]], belly: pale, pod: [[4.5, green], [5.0, blue], [7.4, green], [10.5, blue]],
    wing: [green, blue], under: pale, tailplane: green, fin: green, rudder: [blue],
  },
  fit: (b) => {
    b.rod(0.014, 0.8, 'steel', 'z', 0, -0.01, -0.36);
    nozzle(b, 0, 0.02, POST - 0.02, 0.75, 0.46, 0.38, 3.0);
    b.fairing([oval(4.6, 0.16, 0.9, 0.6, 0.72), oval(6.0, 0.2, 0.96, 0.6, 0.76), oval(9.2, 0.06, 0.82, 0.6, 0.7)], green); // spine
    b.fairing([oval(2.3, 0.02, -0.52, -0.56), oval(2.7, 0.11, -0.44, -0.66), oval(3.2, 0.02, -0.56, -0.6)], 'glass'); // infra-red eye
    for (const s of [-1, 1] as const) {
      b.blob(0.2, 0.26, 0.02, 'inside', s * (IN + 0.02), 0, 4.49);
      b.on(s);
      for (const [x, z, len] of [[1.3, 7.6, 2.2], [2.75, 9.4, 2.2]] as const) { b.box(0.07, 0.22, 1.1, pale, s * x, -0.26, z + 1.2); missile(b, s * x, -0.48, z, len, 0.085, 0xe6e4da); }
      const t = b.at(0, s, 4.6, 0.2, true); b.blob(0.05, 0.03, 0.12, s < 0 ? 0xb0202a : 0x2f8f56, t.x, t.y, t.z);
      b.on(0);
    }
    for (const x of [-0.3, 0.3]) { b.box(0.08, 0.2, 1.1, pale, x, -0.7, 8.4); b.fairing([oval(6.6, 0.02, -1.02, -1.06), oval(7.5, 0.22, -0.82, -1.26), oval(9.4, 0.22, -0.82, -1.26), oval(10.8, 0.02, -1.02, -1.06)], pale, x * 1.1); } // two tanks side by side
  },
};
