import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, ring, seams, spinner, tapered, tipLight } from './parts';

/**
 * FMA I.Ae. 30 Ñancú (1948): 15 m span, 11.52 m long. An eagle of polished metal by
 * Pallavicino: two Merlins in nacelles as slim as the body between them, big pointed
 * spinners, four blades each, and the pilot under a bubble in front of the wing.
 */
const POST = 10.7, ENG = 2.45, Y = -0.2, RISE = 0.05, podY = Y + ENG * RISE - 0.02;
const BARE = { c: '#c6cccd', r: 0.24, m: 0.62 }, INK = '#22262a', bare = 0xc6cccd, dull = 0xadb5b8, black = 0x24272a;
const body = sections([
  oval(0.9, 0.1, 0.0, -0.22), oval(1.3, 0.3, 0.16, -0.46, -0.13), oval(2.2, 0.44, 0.38, -0.62, -0.08), oval(3.6, 0.5, 0.6, -0.68, -0.02), oval(5.4, 0.48, 0.68, -0.62, 0.02), oval(7.6, 0.34, 0.56, -0.36, 0.1), oval(9.4, 0.19, 0.46, -0.08, 0.19), oval(POST, 0.06, 0.4, 0.12, 0.26),
]);
const W = tapered({ root: 3.35, tipChord: 1.35, tip: 7.5, last: 6.85, sweep: 0.09, round: 0.4 });
const pod = sections([ring(1.15, 0.4, podY), oval(1.7, 0.45, podY + 0.44, podY - 0.5), oval(3.0, 0.47, podY + 0.46, podY - 0.58), oval(4.8, 0.44, podY + 0.38, podY - 0.52), oval(6.4, 0.3, podY + 0.2, podY - 0.36), oval(7.7, 0.05, podY + 0.05, podY - 0.05)]);

export const NANCU: Airframe = {
  key: 'nancu', insignia: 'argentina', scale: 0.84, offset: V(0, 1.2, -4.0), body, post: POST, metal: [0.9, 1.3], girth: 1.2, flex: true,
  wings: [{ ...W, le: 2.75, ribs: ribsAt(0, 6.85, 0.5), y: Y, rise: RISE, thick: 0.13, camber: 0.012, spars: [0.26, 0.7], taut: true, cuts: [ENG], aileron: { x0: 4.4, x1: 6.8, chord: 0.36 }, top: { x: 5.3, f: 0.46, r: 0.5 }, under: { x: 5.3, f: 0.46, r: 0.5 }, sheet: 2048 }],
  pod: { at: pod, z0: 1.15, z1: 7.7, x: ENG, girth: 0.95 },
  cockpit: { z: 2.75, half: 0.42, width: 0.3, depth: 0.75 },
  canopy: {
    frame: bare, blown: true, frames: [2.25, 2.42, 3.05],
    keys: [oval(1.8, 0.16, 0.42, 0.3, 0.34, 2.8, 2), oval(2.25, 0.32, 0.84, 0.36, 0.46, 2.5, 2), oval(2.75, 0.36, 1.0, 0.44, 0.54, 2.2, 2), oval(3.4, 0.32, 0.96, 0.5, 0.6, 2, 2), oval(4.4, 0.1, 0.7, 0.58, 0.63, 2, 2)],
  },
  tail: {
    hingeZ: 10.3, y: 0.34, rudderY: 0.3, thick: 0.1,
    stab: [[0.04, 9.0, 1], [1.9, 9.35], [2.4, 9.65], [2.5, 10.28, 1], [0.04, 10.28, 1]],
    elev: [[0.1, 10.32, 1], [2.5, 10.32, 1], [2.38, 10.7], [1.9, 10.84], [0.3, 10.9, 1]],
    fin: [[8.0, 0.5, 1], [9.1, 0.86], [9.9, 1.8], [10.35, 2.12], [POST - 0.015, 2.16, 1], [POST - 0.015, 0.15, 1]],
    rudder: [[POST + 0.015, 0.05, 1], [POST + 0.015, 2.16, 1], [POST + 0.4, 2.05], [POST + 0.72, 1.5], [POST + 0.8, 0.75], [POST + 0.6, 0.12]],
  },
  side: { z: 7.2, y: 0.05, r: 0.3 },
  retract: { x: ENG, y: -1.7, z: 3.4, r: 0.4, top: -0.5, door: bare, leg: 0.08, third: { y: -0.4, z: 9.9, r: 0.17, top: 0.1 } },
  muzzles: [V(-0.16, -0.24, 0.9), V(0.16, -0.24, 0.9)],
  prop: { radius: 1.68, z: 1.0, x: ENG, y: podY, blades: 4, tip: 0xd9ae35 },
  paint: {
    seed: 1948, tape: ['#c6cccd', '#b8c0c2'],
    top: (r) => { r.base(BARE); seams(r, [1.4, 3.6, 5.9], []); }, under: (r) => r.base({ c: '#b4bcbe', r: 0.3, m: 0.55 }),
    flank: (r) => { r.base(BARE); panels(r, [1.9, 3.4, 4.8, 6.2, 8.2, 9.6], [-0.3, 0.3]); r.rect(0, 0.42, 2.3, 2, { c: '#3c423c', r: 0.75 }); },
    metal: (r) => r.base(BARE), pod: (r) => { r.base(BARE); panels(r, [1.6, 2.4, 3.6, 5.2], [-0.2, 0.36]); r.rect(1.1, 0.5, 3.4, 2, { c: '#3c423c', r: 0.75 }); r.stain(2.9, 0.1, 2.6, 0, 0.24, '34,28,22', 0.45); },
    vert: (r) => { r.base(BARE); ['#74acd6', '#f0ede2', '#74acd6'].forEach((c, i) => r.rect(POST - 0.75, 1.62 - i * 0.12, POST - 0.1, 1.74 - i * 0.12, { c })); r.text('I.Ae.30', 9.95, 0.92, 0.2, INK); },
    horiz: (r) => r.base(BARE),
  },
  low: { hull: [[0.9, bare], [1.3, dull], [2.2, bare], [3.6, dull], [5.4, bare], [7.6, dull], [9.4, bare]], pod: [[1.15, bare], [1.7, dull], [3.0, bare], [4.8, dull]], wing: [bare, dull], under: dull, tailplane: bare, fin: bare, rudder: [dull] },
  fit: (b) => {
    for (const p of b.props) b.turned(spinner(0.4, 0.95, 0.16), black, 0, p);
    for (const x of [0.1, 0.22]) for (const y of [-0.05, -0.2, -0.35]) for (const s of [-1, 1]) if (x > 0.1 || y < 0) b.rod(0.025, 0.4, 'gun', 'z', s * x, y, 1.15);
    b.strut(V(0, 0.64, 6.0), V(0, 1.1, 6.1), 0.02, bare, 2.2); b.wire(V(0, 1.08, 6.1), V(0, 2.1, 10.3));
    for (const s of [-1, 1] as const) {
      for (const q of [-1, 1]) {
        for (let i = 0; i < 6; i++) b.strut(V(s * ENG + q * 0.42, podY + 0.14, 1.75 + i * 0.2), V(s * ENG + q * 0.54, podY + 0.12, 1.88 + i * 0.2), 0.035, 0x4a3c32, 1.4);
        b.flame(s * ENG + q * 0.56, podY + 0.12, 3.0, 0.45, 0.055);
      }
      b.on(s);
      for (const x of [1.15, 3.6]) { const p = b.at(0, s, x, 0.02, true); b.box(0.9, 0.16, 0.05, 'inside', p.x, p.y - 0.04, p.z - 0.06); } // radiators in the leading edge
      b.on(0); tipLight(b, s, 7.25);
    }

  },
};
