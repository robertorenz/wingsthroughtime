import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, seams } from './parts';

/**
 * Cessna O-1 Bird Dog (1950): 10.97 m span, 7.87 m long. A Cessna 170 made narrow, with two
 * seats one behind the other and glass wherever you look, so that somebody could circle
 * over a battle and say where the guns should aim. After a colour photograph of an Army one.
 */
const POST = 7.3, COWL = 1.2;
const OLIVE = '#4b4c35', ORANGE = '#e2492c', INK = '#1f211b', YELLOW = '#d9c55a', WHITE = '#e9e7dc';
const olive = 0x4b4c35, shade = 0x41422d, orange = 0xe2492c, black = 0x1f211b;
const body = sections([
  oval(0, 0.3, 0.24, -0.34), oval(0.13, 0.41, 0.33, -0.47, -0.02, 2.4), oval(COWL, 0.45, 0.4, -0.6, 0, 2.8), oval(1.45, 0.45, 0.42, -0.62, 0, 3.2), oval(3.55, 0.43, 0.42, -0.55, 0, 3.2), oval(4.3, 0.34, 0.44, -0.42, 0.03, 2.6, 3), oval(5.7, 0.19, 0.4, -0.14, 0.12, 2.4, 2.7), oval(POST, 0.05, 0.34, 0.06, 0.2),
]);
const W = cranked([[0, 1.8], [2.6, 1.8], [5.485, 2.0]], [[0, 3.46], [2.6, 3.46], [5.485, 3.1]], 0.42);

export const BIRDDOG: Airframe = {
  key: 'birddog', insignia: 'star43', scale: 0.92, offset: V(0, 1.05, -3), body, post: POST, metal: [0, COWL], girth: 1.15, flex: true,
  wings: [{ ...W, y: 1.05, rise: 0.03, thick: 0.12, camber: 0.022, spars: [0.3, 0.7], taut: true, split: true, aileron: { x0: 3.0, x1: 5.2, chord: 0.3 }, top: { x: 4.3, f: 0.45, r: 0.36 }, under: { x: 4.3, f: 0.45, r: 0.36 }, sheet: 2048 }],
  cockpit: { z: 2.15, half: 0.38, width: 0.38, depth: 0.7 }, crew: [{ z: 3.05, half: 0.36, width: 0.37, depth: 0.7 }],
  canopy: {
    frame: olive, clear: true, frames: [1.78, 2.6, 3.4],
    keys: [oval(1.32, 0.4, 0.42, 0.28, 0.34, 3, 2), oval(1.78, 0.47, 1.02, 0.28, 0.36, 3.4, 2), oval(3.4, 0.46, 1.05, 0.28, 0.36, 3.4, 2), oval(4.35, 0.31, 0.5, 0.3, 0.36, 2.8, 2)],
  },
  tail: {
    hingeZ: 7.02, y: 0.3, rudderY: 0.25,
    stab: [[0.04, 6.3, 1], [1.3, 6.42, 1], [1.62, 6.62], [1.66, 7.0, 1], [0.04, 7.0, 1]], elev: [[0.1, 7.04, 1], [1.66, 7.04, 1], [1.6, 7.36], [1.2, 7.48], [0.14, 7.46, 1]],
    fin: [[5.0, 0.4, 1], [5.9, 0.62], [6.4, 1.05], [6.75, 1.5], [7.0, 1.64], [7.288, 1.66, 1], [7.288, 0.1, 1]],
    rudder: [[7.312, 0.02, 1], [7.312, 1.66, 1], [7.5, 1.56], [7.7, 1.15], [7.76, 0.5], [7.6, 0.05]],
  },
  side: { z: 4.2, y: -0.02, r: 0.19 },
  muzzles: [V(-2.7, 0.75, 1.7), V(2.7, 0.75, 1.7)],
  prop: { radius: 1.14, z: -0.12, blades: 2, tip: 0xd9c55a },
  paint: {
    seed: 1950, tape: [OLIVE, OLIVE],
    top: (r, _, side) => { r.base({ c: OLIVE, r: 0.6 }); r.rect(4.95, -3, 6, 1, { c: ORANGE, r: 0.6 }); r.rect(0.12, -1.0, 0.52, -0.2, { c: '#9fbcc4', r: 0.2 }); if (side > 0) r.text('ARMY', 3.7, -0.72, 0.6, WHITE); },
    under: (r, _, side) => { r.base({ c: OLIVE, r: 0.62 }); r.rect(4.95, -3, 6, 1, { c: ORANGE, r: 0.6 }); if (side < 0) r.text('ARMY', 3.7, -0.72, 0.6, WHITE); },
    flank: (r) => { r.base({ c: OLIVE, r: 0.6 }); seams(r, [1.5, 4.0], []); r.rect(5.95, -3, 6.5, 3, { c: ORANGE, r: 0.6 }); r.text('ARMY', 5.28, -0.02, 0.27, WHITE); },
    metal: (r) => {
      r.base({ c: OLIVE, r: 0.6 }); r.rect(-1, -3, 0.55, 3, { c: ORANGE, r: 0.6 });
      r.fill((c) => { c.moveTo(0.5, 0.2); c.lineTo(1.3, -0.3); c.lineTo(1.3, -3); c.lineTo(0.5, -3); }, { c: ORANGE, r: 0.6 }); r.rect(0.1, 0.24, 2, 3, { c: INK, r: 0.8 });
    },
    vert: (r) => { r.base({ c: OLIVE, r: 0.6 }); r.text('U.S.ARMY', 6.96, 1.22, 0.16, YELLOW); r.text('112711', 6.94, 0.95, 0.22, YELLOW); }, horiz: (r) => { r.base({ c: OLIVE, r: 0.6 }); r.rect(1.2, -9, 2, 0, { c: ORANGE, r: 0.6 }); },
  },
  low: { hull: [[0, orange], [0.13, orange], [0.55, olive], [COWL, olive], [1.45, shade], [3.55, olive], [4.3, shade], [5.95, orange], [6.5, olive]], wing: [olive, shade, olive, shade, olive, shade, orange], under: olive, tailplane: olive, fin: olive, rudder: [shade] },
  fit: (b) => {
    b.blob(0.12, 0.12, 0.16, 'steel', 0, 0, -0.14);
    b.box(0.3, 0.12, 0.03, 'inside', 0, -0.34, 0.1); b.strut(V(0.2, -0.52, 1.0), V(0.2, -0.72, 1.15), 0.03, 'steel');
    b.strut(V(0, 1.2, 3.0), V(0, 1.75, 3.35), 0.008, 'steel'); b.strut(V(0, 0.42, 5.2), V(0, 1.0, 5.5), 0.008, 'steel');
    for (const s of [-1, 1] as const) {
      b.blob(0.11, 0.07, 0.05, 'inside', s * 0.25, 0.04, 0.1);
      b.strut(V(s * 0.34, -0.55, 1.75), V(s * 1.12, -1.3, 1.6), 0.036, olive, 3.2); b.wheel(s * 1.2, -1.34, 1.6, 0.25, black);
      b.on(s);
      b.strut(V(s * 0.42, -0.5, 2.3), b.at(0, s, 2.7, 0.35, false), 0.038, olive, 2.2);
      for (const x of [2.55, 2.95]) { const p = b.at(0, s, x, 0.32, false); b.box(0.04, 0.14, 0.4, olive, p.x, p.y - 0.04, p.z); b.rod(0.045, 0.95, 0xe6e4da, 'z', p.x, p.y - 0.16, p.z); b.blob(0.045, 0.045, 0.14, 0xd8b83a, p.x, p.y - 0.16, p.z - 0.48); } // white-smoke rockets to mark the target
      const t = b.at(0, s, 5.44, 0.2, true); b.blob(0.05, 0.05, 0.09, s < 0 ? 0xb0202a : 0x2f8f56, t.x, t.y - 0.05, t.z);
      b.on(0);
    }
    b.strut(V(0, 0.1, 7.05), V(0, -0.22, 7.4), 0.026, 'steel', 1.6); b.wheel(0, -0.26, 7.46, 0.12, black);
  },
};
