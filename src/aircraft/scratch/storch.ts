import { belly, camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, straight } from './parts';

/**
 * Fieseler Fi 156 Storch (1936): 14.3 m span, 9.9 m long. Legs like a stork's,
 * a glasshouse wider than its body, and wings with slots all along the front:
 * in a good breeze it could land almost on the spot.
 */
const POST = 8.95, HIGH = 1.02, LE = 2.0;
const SAND = '#c2a56f', sand = 0xc2a56f, OLIVE = '#7b7a4c', olive = 0x7b7a4c, SKY = '#a9bcc4', sky = 0xa9bcc4, WHITE = '#ece8dc', INK = '#1c1c1d';
const body = sections([
  oval(0.15, 0.22, 0.22, -0.4, -0.05, 2.4, 2.4), oval(0.6, 0.34, 0.3, -0.56, -0.08, 2.8, 2.6), oval(1.5, 0.38, 0.4, -0.62, -0.08, 3, 3.4), oval(2.2, 0.42, 0.42, -0.68, -0.08, 3, 4), oval(4.2, 0.42, 0.42, -0.62, -0.04, 3, 4), oval(4.9, 0.32, 0.5, -0.46, 0.04, 2.8, 4), oval(6.8, 0.18, 0.36, -0.2, 0.1, 2.8, 4), oval(POST, 0.05, 0.28, 0.02, 0.16, 2.4, 3),
]);

export const STORCH: Airframe = {
  key: 'storch', insignia: 'balken', scale: 0.82, offset: V(0, 1.4, -3.0), body, post: POST, metal: [0.15, 1.5], girth: 1.1,
  wings: [{
    ...straight(1.85, 6.85, 7.12, 0.12, 0.12), y: HIGH, le: LE, ribs: ribsAt(0, 6.85, 0.4), rise: 0.02, thick: 0.1, camber: 0.035, spars: [0.18, 0.66], sheet: 2048,
    aileron: { x0: 3.9, x1: 6.75, chord: 0.5 }, top: { x: 5.6, f: 0.5, r: 0.6 }, under: { x: 5.6, f: 0.5, r: 0.6 },
  }],
  cockpit: { z: 2.55, half: 0.42, width: 0.33, depth: 0.7 }, crew: [{ z: 3.7, half: 0.42, width: 0.33, depth: 0.7 }],
  canopy: {
    frame: olive, frames: [2.02, 2.6, 3.2, 3.8, 4.3],
    keys: [oval(1.5, 0.3, 0.42, 0.24, 0.3, 3.4, 2), oval(2.02, 0.56, 1.0, 0.16, 0.4, 3.4, 2.6), oval(4.1, 0.56, 1.02, 0.16, 0.4, 3.4, 2.6), oval(4.95, 0.3, 0.56, 0.24, 0.36, 2.8, 2)],
  },
  tail: {
    hingeZ: 8.55, y: 0.2, rudderY: 0.2,
    stab: [[0.03, 7.4, 1], [1.3, 7.55], [1.95, 7.85], [2.05, 8.538, 1], [0.03, 8.538, 1]],
    elev: [[0.05, 8.562, 1], [2.05, 8.562, 1], [2.05, 9.0], [1.7, 9.2], [0.5, 9.2], [0.15, 9.0, 1]],
    fin: [[7.2, 0.34, 1], [8.0, 0.9], [8.5, 1.5], [POST - 0.012, 1.66, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, -0.1, 1], [POST + 0.012, 1.66, 1], [POST + 0.4, 1.62], [POST + 0.85, 1.2], [POST + 0.95, 0.5], [POST + 0.75, 0.0], [POST + 0.35, -0.14]],
  },
  muzzles: [V(-0.5, 0.3, 0.6), V(0.5, 0.3, 0.6)],
  prop: { radius: 1.3, z: 0.0 },
  side: { z: 6.1, y: 0.06, r: 0.24 },
  paint: {
    seed: 156, tape: ['#cdb27e', '#b8c8ce'],
    top: (r) => { camo(r, [SAND, SAND, OLIVE], 0.9, 0.5, 2); r.rect(6.35, -3, 7.3, 1, { c: WHITE }); }, under: (r) => { r.base({ c: SKY, r: 0.7 }); r.rect(6.35, -3, 7.3, 1, { c: WHITE }); },
    flank: (r) => {
      camo(r, [SAND, SAND, OLIVE], 0.9, 0.5, 2); belly(r, body, SKY, 0.16);
      r.rect(6.65, -1, 7.15, 1, { c: WHITE });
      r.text('5F', 5.4, -0.1, 0.32, INK); r.text('YK', 7.55, -0.08, 0.2, INK);
    },
    metal: (r) => { camo(r, [SAND, SAND, OLIVE], 0.9, 0.5, 2); belly(r, body, SKY, 0.16); r.screws(1.42, -1, 1.42, 1); },
    vert: (r) => camo(r, [SAND, SAND, OLIVE], 0.9, 0.5, 2), horiz: (r) => camo(r, [SAND, SAND, OLIVE], 0.9, 0.5, 2),
  },
  low: {
    hull: [[0.15, sand], [0.6, olive], [1.5, sand], [2.6, olive], [3.6, sand], [4.9, olive], [5.7, sand], [6.65, 0xece8dc], [7.15, sand]], belly: sky, wing: [sand, sand, olive], under: sky, tailplane: sand, fin: sand, rudder: [olive],
  },
  fit: (b) => {
    b.blob(0.09, 0.09, 0.16, 'steel', 0, 0, -0.06);
    b.box(0.34, 0.24, 0.02, 'inside', 0, -0.24, 0.13);
    for (const s of [-1, 1] as const) {
      for (let i = 0; i < 4; i++) b.strut(V(s * 0.28, -0.42, 0.5 + i * 0.2), V(s * 0.38, -0.56, 0.6 + i * 0.2), 0.035, 0x4a3c32);
      b.flame(s * 0.4, -0.58, 1.3, 0.3, 0.04);
      // ---- fixed slot along the whole leading edge
      b.on(s);
      b.strut(b.at(0, s, 0.7, 0, true).add(V(0, 0.05, -0.1)), b.at(0, s, 6.9, 0, true).add(V(0, 0.05, -0.1)), 0.035, sand, 3);
      for (const x of [1.4, 2.8, 4.2, 5.6]) b.box(0.03, 0.06, 0.2, sand, b.at(0, s, x, 0, true).x, b.at(0, s, x, 0, true).y + 0.03, LE + 0.02);
      const low = V(s * 0.42, -0.55, 2.35);
      b.strut(low, b.at(0, s, 3.5, 0.18, false), 0.034, sand, 2.6); b.strut(low, b.at(0, s, 3.5, 0.66, false), 0.03, sand, 2.6);
      b.strut(V(s * 0.46, 0.0, 2.9).lerp(b.at(0, s, 3.5, 0.4, false), 0.5), b.at(0, s, 2.0, 0.4, false), 0.016, sand, 2);
      b.on(0);
      // ---- the stork's legs
      const foot = V(s * 1.3, -1.85, 1.95);
      b.strut(V(s * 0.52, 0.28, 2.05), foot, 0.065, sand, 1.6);
      b.strut(V(s * 0.4, -0.58, 1.5), foot, 0.03, 'steel'); b.strut(V(s * 0.4, -0.62, 3.1), foot, 0.03, 'steel');
      b.wheel(s * 1.42, -1.87, 1.95, 0.32, sand);
      b.strut(V(s * 0.1, 0.0, 8.1), V(s * 1.2, 0.18, 8.15), 0.02, sand, 2);
    }
    b.strut(V(0, 0.95, 4.35), V(0, 1.18, 4.9), 0.03, 'gun'); // the observer's machine gun
    b.strut(V(0, 0.0, 8.3), V(0, -0.5, 8.75), 0.04, 'steel', 1.5);
  },
};
