import { camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, ring, seams, sharp, spinner, tapered } from './parts';

/**
 * Piper PA-48 Enforcer (1983): 12.6 m span over the tip tanks, 10.41 m long. The Mustang, forty
 * years on: a turbine in the nose, one great exhaust on the port side, no scoop under the
 * belly, and ten places to hang things. After photographs of N481PE and N482PE.
 */
const POST = 9.05, TIP = 5.72;
const OLIVE = '#5b6034', BROWN = '#5d5140', INK = '#1d1f1a';
const olive = 0x5f6437, brown = 0x625644, dark = 0x3e4428, black = 0x1f211d;
const body = sections([
  oval(0, 0.37, 0.36, -0.38), oval(0.8, 0.47, 0.48, -0.6, 0, 2.2, 2.4), oval(2.2, 0.51, 0.55, -0.74, 0, 2.3, 2.6), oval(3.5, 0.51, 0.6, -0.76, 0, 2.3, 2.6), oval(4.9, 0.46, 0.62, -0.7, 0.02, 2.1, 2.5), oval(6.4, 0.32, 0.53, -0.48, 0.06, 2.1, 2.3), oval(7.9, 0.17, 0.43, -0.18, 0.12), oval(POST, 0.05, 0.36, 0.02, 0.18),
]);
const W = tapered({ root: 2.75, tipChord: 1.42, tip: TIP, last: 5.66, sweep: 0.055, round: 0.04 });

export const ENFORCER: Airframe = {
  key: 'enforcer', insignia: 'star43', scale: 0.92, offset: V(0, 1.25, -3.7), body, post: POST, metal: [0, 1.0], girth: 1.25, flex: true, modern: true,
  wings: [{
    ...W, lead: (x) => W.lead(x) - 0.32 * Math.max(0, 1 - x / 0.95), y: -0.58, le: 2.25, rise: 0.087, thick: 0.13, camber: 0.01, spars: [0.25, 0.68], ribs: ribsAt(0, 5.6, 0.4), taut: true, split: true, cuts: [0.95],
    aileron: { x0: 3.4, x1: 5.5, chord: 0.36 }, top: { x: 4.2, f: 0.46, r: 0.3 }, under: { x: 4.2, f: 0.46, r: 0.3 }, sheet: 2048,
  }],
  cockpit: { z: 3.75, half: 0.46, width: 0.31, depth: 0.8 },
  canopy: {
    frame: olive, blown: true, frames: [3.2, 3.42],
    keys: [oval(2.9, 0.2, 0.6, 0.42, 0.46, 3, 2), oval(3.22, 0.33, 0.98, 0.4, 0.46, 2.6, 2), oval(3.7, 0.37, 1.14, 0.4, 0.46, 2.1, 2), oval(4.3, 0.34, 1.06, 0.42, 0.48, 2, 2), oval(4.8, 0.22, 0.86, 0.46, 0.52, 2, 2), oval(5.25, 0.05, 0.62, 0.5, 0.55, 2, 2)],
  },
  tail: {
    hingeZ: 8.35, y: 0.3, rudderY: 0.18, thick: 0.09,
    stab: sharp([0.03, 7.35], [2.35, 7.75], [2.38, 8.335], [0.03, 8.335]), elev: sharp([0.05, 8.365], [2.38, 8.365], [2.35, 8.7], [0.12, 8.86]),
    fin: sharp([6.1, 0.54], [7.3, 0.72], [7.85, 0.95], [8.35, 2.0], [POST - 0.012, 2.0], [POST - 0.012, 0.12]),
    rudder: sharp([POST + 0.012, 0.02], [POST + 0.012, 2.0], [9.4, 2.0], [9.75, 0.6], [9.72, 0.12], [9.4, 0.02]),
  },
  side: { z: 6.1, y: 0.02, r: 0.2 },
  retract: { x: 1.8, y: -1.6, z: 2.6, r: 0.36, top: -0.5, door: olive, leg: 0.07, third: { y: -0.44, z: 7.6, r: 0.17, top: -0.08 } },
  muzzles: [V(-3.0, -0.62, 2.0), V(3.0, -0.62, 2.0)],
  prop: { radius: 1.75, z: -0.2, blades: 4, tip: 0xd9b92e },
  paint: {
    seed: 48, tape: [OLIVE, OLIVE],
    top: (r) => camo(r, [OLIVE, BROWN], 2.3, 0.7, 1), under: (r) => camo(r, [OLIVE, BROWN], 2.3, 0.7, 1),
    flank: (r) => { camo(r, [OLIVE, BROWN], 2.3, 0.7, 1); seams(r, [2.1, 5.2, 6.9], []); r.rect(0.95, 0.38, 2.9, 3, { c: '#33371f', r: 0.8 }); },
    metal: (r) => { camo(r, [OLIVE, BROWN], 2.3, 0.7, 1); r.rect(0, 0.34, 2, 3, { c: '#33371f', r: 0.8 }); },
    vert: (r) => { camo(r, [OLIVE, BROWN], 1.9, 0.6, 1); r.text('N481PE', 8.75, 0.82, 0.27, INK); },
    horiz: (r) => camo(r, [OLIVE, BROWN], 1.9, 0.6, 1),
  },
  low: { hull: [[0, olive], [0.8, olive], [2.2, brown], [3.5, olive], [4.9, brown], [6.4, olive], [7.9, brown]], belly: dark, wing: [olive, brown], under: dark, tailplane: olive, fin: olive, rudder: [brown] },
  fit: (b) => {
    b.turned(spinner(0.34, 0.62, 0.2), olive, 0, b.props[0]);
    b.box(0.5, 0.2, 0.05, 'inside', 0, -0.4, 0.02);
    b.strut(V(-0.36, 0.02, 1.75), V(-0.82, -0.02, 2.3), 0.23, 0x6b6660, 1); b.strut(V(-0.6, 0, 2.05), V(-0.84, -0.02, 2.33), 0.18, 'inside'); // the turbine's exhaust, port side only
    b.flame(-0.9, -0.03, 2.45, 0.7, 0.11);
    b.strut(V(0, 0.62, 5.6), V(0, 0.95, 5.8), 0.02, olive, 4); b.strut(V(0, -0.7, 5.4), V(0, -0.95, 5.6), 0.02, olive, 4);
    for (const s of [-1, 1] as const) {
      b.on(s);
      const p = b.at(0, s, TIP - 0.05, 0.45, true), y = p.y - 0.04;
      b.fairing([ring(1.35, 0.03, y), ring(1.8, 0.23, y), ring(2.6, 0.37, y), ring(3.5, 0.4, y), ring(4.5, 0.27, y), ring(5.4, 0.03, y)], olive, s * 5.9);
      if (s > 0) b.strut(V(s * 5.9, y, 1.4), V(s * 5.9, y, 0.5), 0.016, 'alu'); // air data boom
      [1.75, 2.35, 3.0, 3.7, 4.5].forEach((x, i) => {
        const q = b.at(0, s, x, 0.32, false);
        b.box(0.05, 0.2, 0.7, dark, q.x, q.y - 0.06, q.z);
        if (i === 2) { b.fairing([ring(q.z - 1.2, 0.05, q.y - 0.4), ring(q.z - 0.9, 0.2, q.y - 0.4), ring(q.z + 0.6, 0.2, q.y - 0.4), ring(q.z + 1.1, 0.06, q.y - 0.4)], dark, q.x); b.rod(0.03, 0.5, 'gun', 'z', q.x, q.y - 0.4, q.z - 1.35); } // gun pod
        else if (i < 4) { b.rod(0.15, 0.95, 0x4a4f46, 'z', q.x, q.y - 0.32, q.z); b.blob(0.15, 0.15, 0.22, black, q.x, q.y - 0.32, q.z - 0.48); } // rockets
      });
      b.on(0);
    }
  },
};
