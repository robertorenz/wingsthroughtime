import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { tapered } from './parts';

/**
 * Aichi D3A1 (1940), called "Val" by those it dived on: 14.37 m span, 10.2 m long.
 * Broad rounded wings, fixed legs in spats and a long fin fillet. Flown only by the enemy.
 */
const POST = 9.3;
const GREY = '#aeb3a4', INK = '#1d1e20', RED = '#a83226';
const grey = 0xb3b8a9, shade = 0xa3a899, black = 0x23262a;
const body = sections([
  { z: 1.0, w: 0.66, top: 0.66, mid: 0, bot: -0.68, kt: 2, kb: 2 },
  { z: 2.0, w: 0.64, top: 0.72, mid: 0, bot: -0.76, kt: 2, kb: 2.2 },
  { z: 3.4, w: 0.56, top: 0.76, mid: 0, bot: -0.74, kt: 2, kb: 2.3 },
  { z: 5.2, w: 0.48, top: 0.72, mid: 0, bot: -0.62, kt: 2, kb: 2.2 },
  { z: 7.0, w: 0.3, top: 0.58, mid: 0.08, bot: -0.36, kt: 2, kb: 2.1 },
  { z: POST, w: 0.05, top: 0.38, mid: 0.18, bot: 0, kt: 2, kb: 2 },
]);
const W = tapered({ root: 3.1, tipChord: 1.5, tip: 7.18, last: 5.2, sweep: 0.05, round: 0.48 });

export const VAL: Airframe = {
  key: 'val', insignia: 'hinomaru', scale: 0.88, offset: V(0, 1.5, -3.8), body, post: POST, metal: [1.0, 1.55], girth: 1.35, flex: true,
  wings: [{
    ...W, y: -0.42, le: 2.05, rise: 0.09, thick: 0.13, camber: 0.012, spars: [0.28, 0.66], ribs: ribsAt(0, 6, 0.5), taut: true,
    aileron: { x0: 4.3, x1: 6.2, chord: 0.36 }, top: { x: 5.2, f: 0.46, r: 0.72 }, under: { x: 5.2, f: 0.46, r: 0.72 }, sheet: 2048,
  }],
  cockpit: { z: 3.3, half: 0.44, width: 0.3, depth: 0.8 },
  crew: [{ z: 5.1, half: 0.42, width: 0.28, depth: 0.8 }],
  canopy: {
    frame: grey, frames: [2.85, 3.1, 3.7, 4.2, 4.7, 5.1],
    keys: [
      { z: 2.5, w: 0.22, top: 0.72, mid: 0.6, bot: 0.55, kt: 2.8, kb: 2 }, { z: 2.95, w: 0.34, top: 1.14, mid: 0.6, bot: 0.54, kt: 2.6, kb: 2 },
      { z: 3.5, w: 0.36, top: 1.22, mid: 0.58, bot: 0.52, kt: 2.4, kb: 2 }, { z: 4.7, w: 0.34, top: 1.15, mid: 0.57, bot: 0.5, kt: 2.3, kb: 2 }, { z: 5.7, w: 0.24, top: 0.84, mid: 0.55, bot: 0.48, kt: 2.2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 8.75, y: 0.34, rudderY: 0.2,
    stab: [[0.03, 7.5, 1], [1.3, 7.65], [2.1, 8.0], [2.4, 8.4], [2.42, 8.738, 1], [0.03, 8.738, 1]],
    elev: [[0.05, 8.762, 1], [2.42, 8.762, 1], [2.2, 9.15], [1.5, 9.35], [0.6, 9.4], [0.2, 9.25, 1]],
    fin: [[5.9, 0.62, 1], [7.4, 0.86], [8.2, 1.3], [8.7, 1.72], [9.0, 1.82], [POST - 0.012, 1.84, 1], [POST - 0.012, 0.08, 1]],
    rudder: [[POST + 0.012, 0, 1], [POST + 0.012, 1.84, 1], [POST + 0.35, 1.7], [POST + 0.66, 1.25], [POST + 0.74, 0.7], [POST + 0.6, 0.2], [POST + 0.3, 0]],
  },
  muzzles: [V(-0.17, 0.76, 1.5), V(0.17, 0.76, 1.5)],
  prop: { radius: 1.5, z: 0.1, blades: 3, tip: 0xa83226 },
  side: { z: 6.4, y: 0.1, r: 0.36 },
  paint: {
    seed: 99, tape: [GREY, GREY],
    top: (r) => r.base({ c: GREY, r: 0.6 }), under: (r) => r.base({ c: GREY, r: 0.6 }),
    flank: (r) => {
      r.base({ c: GREY, r: 0.6 });
      panels(r, [2.0, 2.8, 4.2, 5.8, 7.4, 8.4], [-0.3, 0.3]);
      r.rect(7.35, -0.7, 7.7, 1, { c: RED });
      r.stain(1.6, -0.5, 2.6, -0.15, 0.2, '30,26,20', 0.45);
    },
    metal: (r) => r.base({ c: '#24272b', r: 0.5 }),
    vert: (r) => { r.base({ c: GREY, r: 0.6 }); r.text('BI-231', 8.55, 1.15, 0.22, INK); },
    horiz: (r) => r.base({ c: GREY, r: 0.6 }),
  },
  low: { hull: [[1.0, black], [1.55, grey], [3.4, shade], [5.2, grey], [7.35, 0xa83226], [7.7, grey]], belly: shade, wing: [grey, shade], under: grey, tailplane: grey, fin: grey, rudder: [shade] },
  fit: (b) => {
    b.radial(0.6, 9, 0.58);
    b.turned([[0.47, 0.42], [0.5, 0.33], [0.57, 0.3], [0.65, 0.35], [0.69, 0.5], [0.7, 0.82], [0.66, 1.1]], black);
    b.rod(0.15, 0.4, 'steel', 'z', 0, 0, 0.32);
    b.turned([[0.02, -0.28], [0.08, -0.24], [0.13, -0.12], [0.14, 0.1]], 'steel', 0, b.props[0]);
    b.rod(0.05, 0.5, 'gun', 'z', 0, 0.96, 2.5);
    b.strut(V(0, 0.98, 5.4), V(0, 1.16, 6.4), 0.026, 'gun');
    b.blob(0.2, 0.2, 0.6, 0x4d5a48, 0, -1.02, 3.0);
    b.box(0.4, 0.02, 0.26, 0x4d5a48, 0, -1.02, 3.7); b.box(0.02, 0.4, 0.26, 0x4d5a48, 0, -1.02, 3.7);
    b.strut(V(0, 0.74, 2.5), V(0, 1.6, 2.55), 0.02, grey, 1.8);
    b.wire(V(0, 1.58, 2.55), V(0, 1.8, 9.1));
    for (const s of [-1, 1] as const) {
      const g = s * 1.75;
      b.fairing([
        { z: 1.9, w: 0.05, top: -0.9, mid: -1.15, bot: -1.45, kt: 2.3, kb: 2 }, { z: 2.25, w: 0.19, top: -0.34, mid: -1.15, bot: -1.66, kt: 3, kb: 2.2 },
        { z: 2.8, w: 0.2, top: -0.34, mid: -1.2, bot: -1.7, kt: 3, kb: 2.2 }, { z: 3.7, w: 0.05, top: -0.8, mid: -1.2, bot: -1.4, kt: 2.4, kb: 2 },
      ], grey, g);
      b.wheel(g, -1.6, 2.5, 0.38, 0x7a7d80);
      b.on(s);
      const p = b.at(0, s, 2.6, 0.2, false), q = b.at(0, s, 4.4, 0.2, false); // dive brake under the front spar
      b.strut(V(p.x, p.y - 0.16, p.z), V(q.x, q.y - 0.16, q.z), 0.045, 'steel', 1.6);
      b.on(0);
    }
  },
};
