import { belly, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { tapered } from './parts';

/**
 * Grumman F6F-3 Hellcat (1943): 13.1 m span, 10.2 m long. Big, square and
 * simple: a pilot perched high on a deep body, broad blunt wings that are flat
 * in the middle and rise outboard, and three shades from sea blue to white.
 */
const POST = 9.3, FLAT = 1.6, Y = -0.5;
const SEA = '#3c5570', MIST = '#7f98ac', PALE = '#dfe3e0', WHITE = '#efeee6';
const sea = 0x3f5a77, mist = 0x7f98ac, pale = 0xdfe3e0;
const body = sections([
  { z: 1.1, w: 0.7, top: 0.7, mid: 0, bot: -0.86, kt: 2, kb: 2 },
  { z: 2.1, w: 0.7, top: 0.78, mid: 0, bot: -0.98, kt: 2, kb: 2.1 },
  { z: 3.3, w: 0.64, top: 0.94, mid: 0, bot: -1.0, kt: 1.8, kb: 2.2 },
  { z: 4.5, w: 0.57, top: 1.0, mid: 0, bot: -0.9, kt: 1.7, kb: 2.2 },
  { z: 5.7, w: 0.46, top: 0.9, mid: 0.02, bot: -0.7, kt: 1.8, kb: 2.1 },
  { z: 7.4, w: 0.28, top: 0.62, mid: 0.08, bot: -0.38, kt: 2, kb: 2 },
  { z: POST, w: 0.07, top: 0.42, mid: 0.2, bot: 0, kt: 2, kb: 2 },
]);
const W = tapered({ root: 3.05, tipChord: 1.75, tip: 6.53, last: 6.1, sweep: 0.05, round: 0.3 });
const bend = (x: number): number => 0.066 * (x - FLAT + Math.sqrt((x - FLAT) ** 2 + 0.04));
const wingY = (x: number): number => Y + bend(x);

export const HELLCAT: Airframe = {
  key: 'hellcat', insignia: 'star43', scale: 0.93, offset: V(0, 1.28, -3.85), body, post: POST, metal: [1.1, 1.6], girth: 1.7, flex: true,
  wings: [{
    ...W, y: Y, le: 2.35, bend, thick: 0.15, camber: 0.012, spars: [0.28, 0.68], ribs: ribsAt(0, 6.1, 0.4), taut: true, split: true, cuts: [1.2, FLAT, 2.0],
    aileron: { x0: 3.7, x1: 5.9, chord: 0.42 }, top: { x: 4.9, f: 0.47, r: 0.52 }, under: { x: 4.9, f: 0.47, r: 0.52 }, sheet: 2048,
  }],
  cockpit: { z: 4.05, half: 0.46, width: 0.3, depth: 0.85 },
  canopy: {
    frame: sea, frames: [3.5, 3.72, 4.15, 4.6],
    keys: [
      { z: 3.15, w: 0.2, top: 0.96, mid: 0.84, bot: 0.76, kt: 2.8, kb: 2 }, { z: 3.5, w: 0.3, top: 1.38, mid: 0.86, bot: 0.78, kt: 2.8, kb: 2 },
      { z: 4.05, w: 0.34, top: 1.5, mid: 0.88, bot: 0.8, kt: 2.5, kb: 2 }, { z: 4.65, w: 0.31, top: 1.44, mid: 0.88, bot: 0.8, kt: 2.3, kb: 2 },
      { z: 6.1, w: 0.08, top: 0.92, mid: 0.8, bot: 0.7, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 8.75, y: 0.36, rudderY: 0.24, post: 8.95,
    stab: [[0.03, 7.6, 1], [1.4, 7.75], [2.45, 8.0], [2.78, 8.2], [2.82, 8.738, 1], [0.03, 8.738, 1]],
    elev: [[0.05, 8.762, 1], [2.82, 8.762, 1], [2.66, 9.12], [1.8, 9.3], [0.7, 9.36], [0.16, 9.2, 1]],
    fin: [[6.6, 0.68, 1], [7.4, 1.0], [7.95, 1.7], [8.3, 2.1], [8.6, 2.24], [8.938, 2.26, 1], [8.938, 0.2, 1]],
    rudder: [[8.962, 0.06, 1], [8.962, 2.26, 1], [9.35, 2.14], [9.68, 1.7], [9.8, 1.0], [9.72, 0.4], [9.45, 0.08]],
  },
  retract: { x: FLAT + 0.05, y: -1.66, z: 2.75, r: 0.4, top: -0.55, door: pale, leg: 0.055, third: { y: -0.52, z: 8.1, r: 0.17, top: 0 } },
  muzzles: [2.55, 2.95].flatMap((x) => [V(-x, wingY(x), 2.1), V(x, wingY(x), 2.1)]),
  prop: { radius: 1.98, z: 0, blades: 3, tip: 0xc9a227 },
  side: { z: 6.35, y: 0.02, r: 0.34 },
  paint: {
    seed: 1944, tape: [SEA, PALE],
    top: (r) => {
      r.base({ c: SEA, r: 0.6 });
      r.line((c) => { c.moveTo(2.25, -3.5); c.lineTo(2.25, 1); }, 0.022, { c: '#1d2b3b', h: 0.36 }); // where the wing folds back
      r.rect(0.55, -3.0, 0.95, -0.35, { c: '#2b3641', r: 0.8 });
    },
    under: (r) => r.base({ c: PALE, r: 0.6 }),
    flank: (r) => {
      r.base({ c: MIST, r: 0.6 });
      r.fill((c) => { for (const [z, v] of [[0, 0.32], [3, 0.42], [6, 0.36], [10, 0.3]]) c.lineTo(z, v); c.lineTo(10, 4); c.lineTo(0, 4); }, { c: SEA, r: 0.6 });
      belly(r, body, PALE, 0.5);
      panels(r, [2.05, 2.95, 4.2, 5.2, 5.9, 7.2, 8.1], [-0.3, 0.32]);
      r.text('19', 5.2, 0.05, 0.58, WHITE);
      r.stain(1.75, -0.5, 2.4, 0, 0.2, '16,16,18', 0.5);
    },
    metal: (r) => { r.base({ c: MIST, r: 0.6 }); r.rect(0, 0.3, 3, 4, { c: SEA, r: 0.6 }); belly(r, body, PALE, 0.5); },
    vert: (r) => { r.base({ c: MIST, r: 0.6 }); r.fill((c) => { c.moveTo(6, 1.3); c.lineTo(10, 1.3); c.lineTo(10, 3); c.lineTo(6, 3); }, { c: SEA, r: 0.6 }); r.text('19', 8.12, 1.0, 0.44, WHITE); r.text('NAVY', 7.75, 0.62, 0.15, '#26303a'); },
    horiz: (r) => r.base({ c: SEA, r: 0.6 }),
  },
  low: {
    hull: [[1.1, sea], [2.1, 0x4f6c89], [3.3, sea], [4.5, 0x4f6c89], [5.7, sea], [7.4, 0x4f6c89]], belly: pale,
    wing: [sea, 0x4a6683], under: pale, tailplane: sea, fin: sea, rudder: [mist],
  },
  fit: (b) => {
    b.radial(0.6, 18, 0.64);
    b.turned([[0.52, 0.42], [0.55, 0.32], [0.61, 0.28], [0.68, 0.34], [0.725, 0.55], [0.73, 0.9], [0.695, 1.16]], sea);
    b.rod(0.65, 0.01, 'inside', 'z', 0, 0, 1.0);
    b.fairing([ // the "smile": cooler intakes under the cowl
      { z: 0.4, w: 0.34, top: -0.42, mid: -0.62, bot: -0.8, kt: 2, kb: 2 }, { z: 0.9, w: 0.46, top: -0.36, mid: -0.62, bot: -0.92, kt: 2, kb: 2 }, { z: 2.1, w: 0.48, top: -0.3, mid: -0.62, bot: -0.97, kt: 2, kb: 2 },
    ], mist);
    b.blob(0.28, 0.13, 0.02, 'inside', 0, -0.62, 0.4);
    b.rod(0.17, 0.5, 'steel', 'z', 0, 0, 0.28);
    b.turned([[0.02, -0.34], [0.09, -0.3], [0.14, -0.16], [0.15, 0.12]], 'steel', 0, b.props[0]);
    b.strut(V(0, 0.9, 5.4), V(0, 1.62, 5.5), 0.02, sea, 1.8);
    b.wire(V(0, 1.6, 5.5), V(0, 2.22, 8.9));
    b.blob(0.27, 0.27, 1.15, pale, 0, -1.28, 3.7); // belly tank
    for (const dz of [-0.4, 0.4]) b.box(0.03, 0.22, 0.12, 'gun', 0, -1.02, 3.7 + dz);
    b.strut(V(0, 0, 9.1), V(0, -0.14, 9.8), 0.028, 'gun'); // arrester hook
    for (const s of [-1, 1] as const) {
      for (const y of [-0.5, -0.38]) b.rod(0.05, 0.34, 0x4a3c32, 'z', s * 0.69, y, 1.4);
      b.flame(s * 0.72, -0.44, 1.58, 0.4, 0.05);
      b.on(s);
      for (const x of [2.5, 2.74, 2.98]) b.rod(0.028, 0.5, 'gun', 'z', s * x, wingY(x), 2.4);
      b.on(0);
    }
  },
};
