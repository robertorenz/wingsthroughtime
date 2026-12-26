import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, radialPod, ring, seams } from './parts';

/**
 * Douglas A-26B Invader (1944): 21.34 m span, 15.4 m long. Two engines of 2,000 hp hung low
 * on straight wings, a flat-sided body, and eight machine guns in a solid nose. It fought
 * in three wars, and in the last of them it was still wanted.
 */
const POST = 14.1, ENG = 3.05, Y = 0.18, RISE = 0.055, TIP = 10.67;
const BARE = { c: '#c0c6c8', r: 0.3, m: 0.55 }, BLACK = '#1f2224', RED = '#b22a22', YELLOW = '#d9ae35', OLIVE = '#4a5140';
const bare = 0xc0c6c8, dull = 0xaab1b4, red = 0xb22a22, olive = 0x4a5140, GLASS = 0x9fbcc8;
const body = sections([
  oval(0, 0.18, 0.1, -0.4), oval(0.4, 0.46, 0.38, -0.66, -0.12), oval(1.4, 0.58, 0.62, -0.84, -0.08, 2.4), oval(3.0, 0.62, 0.84, -0.94, -0.02, 2.6, 3), oval(5.0, 0.64, 0.96, -0.96, 0, 2.8, 3.4), oval(8.6, 0.62, 0.96, -0.88, 0.02, 2.8, 3.2), oval(11.4, 0.42, 0.84, -0.4, 0.2, 2.4), oval(POST, 0.14, 0.66, 0.1, 0.38),
]);
const W = cranked([[0, 4.6], [ENG, 4.7], [10.1, 5.35], [TIP, 5.9]], [[0, 7.75], [ENG, 7.7], [10.1, 6.85], [TIP, 6.75]], 0.6);
const podY = Y + ENG * RISE - 0.2, podZ = 2.55;

export const A26: Airframe = {
  key: 'a26', insignia: 'star43', scale: 0.72, offset: V(0, 1.15, -5.1), body, post: POST, metal: [0, 1.3], girth: 1.8, flex: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.14, camber: 0.012, spars: [0.26, 0.7], taut: true, split: true, cuts: [...W.cuts, 6.4],
    aileron: { x0: 7.0, x1: 9.9, chord: 0.45 }, top: { x: 7.6, f: 0.46, r: 0.62 }, under: { x: 7.6, f: 0.46, r: 0.62 }, sheet: 2048,
  }],
  cockpit: { z: 2.75, half: 0.5, width: 0.38, depth: 0.85 },
  canopy: {
    frame: bare, frames: [2.22, 2.42, 3.1], blown: true,
    keys: [oval(1.8, 0.24, 0.76, 0.56, 0.62, 2.8, 2), oval(2.22, 0.46, 1.16, 0.6, 0.72, 2.5, 2), oval(2.8, 0.52, 1.34, 0.64, 0.78, 2.2, 2), oval(3.5, 0.46, 1.26, 0.7, 0.82, 2.1, 2), oval(4.3, 0.2, 0.98, 0.78, 0.86, 2, 2)],
  },
  tail: {
    hingeZ: 13.35, y: 0.58, rudderY: 0.5, droop: -0.18, thick: 0.13,
    stab: [[0.05, 11.75, 1], [2.9, 12.2], [3.45, 12.5], [3.5, 13.33, 1], [0.05, 13.33, 1]],
    elev: [[0.1, 13.37, 1], [3.5, 13.37, 1], [3.4, 13.85], [2.9, 14.0], [0.4, 14.2, 1]],
    fin: [[10.2, 0.88, 1], [11.6, 1.25], [12.7, 3.0], [13.3, 3.45], [POST - 0.02, 3.52, 1], [POST - 0.02, 0.25, 1]],
    rudder: [[POST + 0.02, 0.2, 1], [POST + 0.02, 3.52, 1], [POST + 0.55, 3.42], [POST + 0.95, 2.7], [POST + 1.12, 1.2], [POST + 0.95, 0.35]],
  },
  side: { z: 9.6, y: 0.16, r: 0.46 },
  retract: { x: ENG, y: -1.95, z: 6.0, r: 0.46, top: -0.5, door: bare, leg: 0.1, third: { y: -2.0, z: 1.9, r: 0.36, top: -0.6 } },
  muzzles: [V(-0.2, 0.05, -0.1), V(0.2, 0.05, -0.1), V(-0.2, -0.3, -0.1), V(0.2, -0.3, -0.1)],
  prop: { radius: 1.92, z: podZ - 0.3, x: ENG, y: podY, blades: 3, tip: 0xd9ae35 },
  paint: {
    seed: 1942, tape: ['#c0c6c8', '#b4bbbd'],
    top: (r) => { r.base(BARE); seams(r, [4.6, 6.6, 9.2], []); r.rect(ENG - 0.62, -9, ENG + 0.62, 1, { c: '#9ba2a5', r: 0.4, m: 0.5 }); }, under: (r) => r.base({ c: '#b4bbbd', r: 0.34, m: 0.5 }),
    flank: (r) => {
      r.base(BARE); r.rect(0, 0.56, 2.3, 2, { c: OLIVE, r: 0.75 }); panels(r, [2.0, 3.6, 5.2, 7.0, 8.6, 10.4, 12.2], [-0.3, 0.42]);
      r.text('INVADER', 3.75, 0.28, 0.34, RED); r.text('BC', 11.3, 0.22, 0.56, BLACK);
      for (let i = 0; i < 18; i++) r.rect(2.0 + (i % 9) * 0.17, 0.02 - Math.floor(i / 9) * 0.24, 2.07 + (i % 9) * 0.17, 0.18 - Math.floor(i / 9) * 0.24, { c: BLACK });
      r.stain(6.0, -0.2, 3.2, 0, 0.3, '30,26,22', 0.3);
    },
    metal: (r) => { r.base(BARE); r.rect(-1, 0.3, 2, 2, { c: OLIVE, r: 0.75 }); r.rect(-1, -2, 0.3, 2, { c: RED, r: 0.4 }); panels(r, [0.9, 1.26], []); },
    vert: (r) => { r.base(BARE); r.rect(10, 2.75, 16, 3.25, { c: YELLOW, r: 0.45 }); r.rect(10, 2.6, 16, 2.75, { c: BLACK, r: 0.45 }); r.rect(10, 3.25, 16, 3.4, { c: BLACK, r: 0.45 }); r.text('434313', 12.75, 1.6, 0.34, BLACK); },
    horiz: (r) => r.base(BARE),
  },
  low: {
    hull: [[0, red], [0.4, bare], [1.4, dull], [3.0, bare], [5.0, dull], [8.6, bare], [11.4, dull]],
    wing: [bare, dull], under: dull, tailplane: bare, fin: bare, rudder: [dull],
  },
  fit: (b) => {
    for (const p of b.props) b.turned([[0.02, -0.4], [0.13, -0.34], [0.2, -0.16], [0.21, 0.12]], 'steel', 0, p);
    for (const s of [-1, 1]) for (const [x, y] of [[0.13, 0.16], [0.13, -0.02], [0.13, -0.2], [0.13, -0.38]]) b.rod(0.032, 0.8, 'gun', 'z', s * (x + 0.06), y - 0.06, -0.02); // eight in the nose
    b.fairing([oval(6.6, 0.3, 1.06, 0.8), oval(7.1, 0.42, 1.28, 0.8, 1.0), oval(8.0, 0.4, 1.22, 0.8, 1.0), oval(8.7, 0.2, 1.0, 0.8)], bare); // upper turret, worked from inside by a periscope
    b.fairing([oval(8.2, 0.2, -0.76, -1.0), oval(8.7, 0.38, -0.7, -1.18, -0.9), oval(9.5, 0.34, -0.6, -1.1, -0.85), oval(10.1, 0.1, -0.6, -0.8)], bare);
    b.facets([...pane(body, 9.1, 10.0, 0.05, 0.85)], GLASS);
    b.strut(V(0, 1.0, 5.3), V(0, 1.65, 5.45), 0.025, bare, 2.2); b.wire(V(0, 1.62, 5.45), V(0, 3.4, 13.6));
    for (const s of [-1, 1] as const) {
      for (const x of [0.09, 0.2]) { b.strut(V(s * x, 1.14, 7.0), V(s * x, 1.2, 5.9), 0.032, 'gun'); b.strut(V(s * x, -1.04, 9.3), V(s * x, -1.14, 10.4), 0.032, 'gun'); }
      b.on(s);
      radialPod(b, s * ENG, podY, podZ, 1.05, bare, red);
      b.fairing([oval(podZ + 1.1, 0.4, podY - 0.3, podY - 0.92), oval(podZ + 2.6, 0.58, podY, podY - 0.96), oval(podZ + 4.6, 0.46, podY, podY - 0.76), oval(podZ + 6.6, 0.06, podY + 0.04, podY - 0.1)], bare, s * ENG); // wheel bay under the engine
      b.box(0.5, 0.18, 0.7, bare, s * ENG, podY + 0.78, podZ + 0.9);
      for (const q of [-1, 1]) { b.box(0.07, 0.5, 0.36, 0x4a3c32, s * ENG + q * 0.76, podY, podZ + 1.35); b.flame(s * ENG + q * 0.78, podY, podZ + 1.6, 0.6, 0.07); }
      for (const x of [5.4, 6.1]) { const p = b.at(0, s, x, 0.28, false); b.box(0.06, 0.16, 0.4, bare, p.x, p.y - 0.06, p.z); b.fairing([ring(p.z - 0.7, 0.03, p.y - 0.3), ring(p.z - 0.4, 0.17, p.y - 0.3), ring(p.z + 0.3, 0.17, p.y - 0.3), ring(p.z + 0.8, 0.05, p.y - 0.3)], olive, p.x); b.box(0.36, 0.02, 0.22, olive, p.x, p.y - 0.3, p.z + 0.72); b.box(0.02, 0.36, 0.22, olive, p.x, p.y - 0.3, p.z + 0.72); }
      for (const x of [4.35, 4.6, 4.85]) { const p = b.at(0, s, x, 0.02, true); b.rod(0.03, 0.5, 'gun', 'z', p.x, p.y - 0.06, p.z - 0.15); }
      const p = b.at(0, s, 10.3, 0.2, true); b.blob(0.08, 0.06, 0.16, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
