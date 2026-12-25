import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { centreFin, coat, cranked, oval, seams, sharp } from './parts';

/**
 * Curtiss-Wright XP-55 Ascender (1943): 12.4 m span, 9 m long. Back to front:
 * propeller at the tail, elevator on the nose, rudders out on the swept wings.
 */
const POST = 8.35, FIN = 4.7;
const OLIVE = '#5a5a3c', GREY = '#8d9599', olive = 0x5a5a3c, shade = 0x504f35, grey = 0x8d9599;
const body = sections([oval(0, 0.08, 0.06, -0.1), oval(0.4, 0.24, 0.2, -0.26), oval(1.4, 0.4, 0.4, -0.46), oval(2.8, 0.48, 0.56, -0.56), oval(4.6, 0.5, 0.7, -0.6), oval(6.4, 0.5, 0.68, -0.58), oval(7.7, 0.4, 0.5, -0.42), oval(POST, 0.24, 0.26, -0.24)]);
const W = cranked([[0.3, 3.7], [1.5, 4.95], [6.0, 7.05], [6.18, 7.4]], [[0.3, 7.5], [1.5, 7.5], [6.0, 8.4], [6.18, 8.35]], 0.42);

export const XP55: Airframe = {
  key: 'xp55', insignia: 'star43', scale: 0.86, offset: V(0, 1.3, -4.9), body, post: POST, metal: [0, 0.4], girth: 1.3, flex: true,
  wings: [{ ...W, y: -0.3, rise: 0.06, thick: 0.09, camber: 0.01, spars: [0.25, 0.7], taut: true, split: true, aileron: { x0: 2.0, x1: 4.4, chord: 0.42 }, top: { x: 3.3, f: 0.48, r: 0.52 }, under: { x: 3.3, f: 0.48, r: 0.52 }, sheet: 2048 }],
  cockpit: { z: 3.0, half: 0.4, width: 0.27, depth: 0.7 },
  canopy: { frame: olive, frames: [2.5, 3.3, 3.8], keys: [oval(2.0, 0.16, 0.54, 0.44, 0.46), oval(2.5, 0.28, 0.98, 0.42, 0.5), oval(3.1, 0.31, 1.12, 0.44, 0.54), oval(3.8, 0.28, 1.04, 0.5, 0.6), oval(4.7, 0.1, 0.78, 0.64, 0.68)] },
  tail: {
    hingeZ: 0.95, y: -0.02, rudderY: 0.1, post: 8.65, twin: FIN,
    elev: sharp([0.24, 0.42], [2.1, 0.8], [2.15, 1.2], [0.26, 1.3]),
    fin: [[7.1, 0.0, 1], [7.6, 1.0], [8.2, 1.35], [8.61, 1.4, 1], [8.61, -0.6, 1], [8.0, -0.5]],
    rudder: [[8.67, -0.6, 1], [8.67, 1.4, 1], [9.1, 1.2], [9.25, 0.5], [9.15, -0.4]],
  },
  retract: { x: 1.7, y: -1.6, z: 5.9, r: 0.36, top: -0.4, door: grey, leg: 0.06, third: { y: -1.6, z: 1.2, r: 0.28, top: -0.3 } },
  muzzles: [V(-0.17, 0.12, 0.2), V(0.17, 0.12, 0.2)],
  prop: { radius: 1.5, z: 8.62, blades: 3, tip: 0xd8b23c },
  side: { z: 6.0, y: 0.05, r: 0.3 },
  paint: {
    seed: 55, tape: [OLIVE, GREY], top: coat(OLIVE, 0.62), under: coat(GREY, 0.6),
    flank: (r) => { r.base({ c: OLIVE, r: 0.62 }); r.rect(0, -3, 9, -0.3, { c: GREY, r: 0.6 }); panels(r, [1.4, 2.3, 4.6, 5.3, 7.2], [0.1]); },
    metal: coat(OLIVE, 0.6), vert: (r) => { r.base({ c: OLIVE, r: 0.62 }); r.text('278845', 8.2, 0.25, 0.26, '#d8b23c'); }, horiz: (r) => { r.base({ c: OLIVE, r: 0.62 }); seams(r, [1.1], []); },
  },
  low: { hull: [[0, shade], [0.4, olive], [1.4, shade], [2.8, olive], [4.6, shade], [6.4, olive], [7.7, shade]], belly: grey, wing: [olive, shade], under: grey, tailplane: olive, fin: olive, rudder: [shade] },
  fit: (b) => {
    for (const x of [-0.17, 0.17]) for (const y of [0.12, -0.02]) b.rod(0.026, 0.7, 'gun', 'z', x, y, 0.5);
    b.box(0.5, 0.26, 0.5, olive, 0, 0.78, 5.2, 0.1); b.box(0.42, 0.18, 0.03, 'inside', 0, 0.8, 4.94); // carburettor intake
    b.fairing([oval(4.6, 0.2, -0.5, -0.75), oval(5.2, 0.34, -0.45, -0.92), oval(7.2, 0.3, -0.4, -0.8), oval(8.0, 0.1, -0.35, -0.5)], grey); // radiator
    b.box(0.5, 0.28, 0.03, 'inside', 0, -0.74, 4.85);
    centreFin(b, [[6.6, 0.55], [7.4, 1.25], [8.2, 1.25], [8.3, 0.3], [6.6, 0.4]], 0.04, olive);
    centreFin(b, [[6.8, -0.5], [7.5, -1.15], [8.1, -1.15], [8.3, -0.2], [6.8, -0.3]], 0.04, olive);
    b.turned([[0.26, -0.24], [0.24, 0.1], [0.15, 0.35], [0.02, 0.5]], olive, 0, b.props[0]);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.rod(0.04, 0.2, 0x4a3c32, 'x', s * 0.5, 0.35, 5.5 + i * 0.2);
  },
};
