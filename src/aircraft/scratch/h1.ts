import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, ring, tapered } from './parts';

/**
 * Hughes H-1 Racer (1935): 9.7 m span, 8.2 m long. Bright metal with every
 * rivet filed flush, blue wings with yellow numbers, and a millionaire at the
 * controls.
 */
const POST = 7.7;
const ALU = { c: '#c9cdce', r: 0.18, m: 0.9 }, alu = 0xc9cdce, shade = 0xb3b9bb, BLUE = '#1f3a66', blue = 0x1f3a66, deep = 0x1a3159, GOLD = '#e0ac2b';
const body = sections([
  ring(0.55, 0.55), ring(1.4, 0.57), oval(2.4, 0.54, 0.56, -0.6), oval(3.8, 0.46, 0.55, -0.54, 0), oval(5.2, 0.32, 0.47, -0.36, 0.06), oval(6.6, 0.16, 0.38, -0.12, 0.12), oval(POST, 0.04, 0.28, 0.06, 0.17),
]);
const W = tapered({ root: 2.05, tipChord: 1.0, tip: 4.84, last: 4.2, sweep: 0.075, round: 0.45 });

export const H1: Airframe = {
  key: 'h1', insignia: 'star30', scale: 1.06, offset: V(0, 1.12, -2.8), body, post: POST, metal: [0.55, 1.5], girth: 1.15, flex: true,
  wings: [{
    ...W, y: -0.36, le: 1.75, rise: 0.055, thick: 0.13, camber: 0.012, spars: [0.26, 0.68], ribs: ribsAt(0, 4.2, 0.4), taut: true, split: true, aileron: { x0: 2.4, x1: 4.1, chord: 0.28 }, sheet: 2048,
  }],
  cockpit: { z: 3.55, half: 0.42, width: 0.27, depth: 0.75 },
  canopy: { frame: alu, frames: [3.12, 3.4], keys: [oval(2.75, 0.14, 0.56, 0.44, 0.48, 2.4, 2), oval(3.12, 0.27, 0.86, 0.42, 0.48, 2.2, 2), oval(3.42, 0.28, 0.92, 0.42, 0.48, 2, 2)] },
  tail: {
    hingeZ: 7.2, y: 0.28, rudderY: 0.18,
    stab: [[0.03, 6.35, 1], [0.8, 6.5], [1.4, 6.85], [1.55, 7.188, 1], [0.03, 7.188, 1]],
    elev: [[0.05, 7.212, 1], [1.55, 7.212, 1], [1.45, 7.5], [1.0, 7.7], [0.4, 7.72], [0.12, 7.6, 1]],
    fin: [[6.0, 0.4, 1], [6.8, 0.78], [7.3, 1.2], [POST - 0.012, 1.32, 1], [POST - 0.012, 0.12, 1]],
    rudder: [[POST + 0.012, 0.0, 1], [POST + 0.012, 1.32, 1], [POST + 0.24, 1.24], [POST + 0.46, 0.85], [POST + 0.5, 0.42], [POST + 0.38, 0.08], [POST + 0.18, -0.03]],
  },
  retract: { x: 1.15, y: -1.32, z: 2.2, r: 0.33, top: -0.45, door: blue, leg: 0.055 },
  muzzles: [V(-0.5, 0.2, 0.8), V(0.5, 0.2, 0.8)],
  prop: { radius: 1.35, z: 0.2, blades: 2 },
  paint: {
    seed: 258, tape: [BLUE, BLUE],
    top: (r, _, side) => { r.base({ c: BLUE, r: 0.25 }); if (side > 0) r.text('NR258Y', 2.5, -1.0, 0.7, GOLD); }, under: (r, _, side) => { r.base({ c: BLUE, r: 0.25 }); if (side < 0) r.text('NR258Y', 2.5, -1.0, 0.7, GOLD); },
    flank: (r) => { r.base(ALU); panels(r, [2.1, 2.9, 4.4, 5.6, 6.6], [0.24]); },
    metal: (r) => { r.base(ALU); r.swirls(0.06); panels(r, [1.44], []); },
    vert: (r) => { r.base(ALU); r.rect(POST, -0.2, POST + 1, 1.5, { c: BLUE, r: 0.25, m: 0 }); r.text('NR258Y', 7.25, 0.72, 0.17, '#1c1d20'); }, horiz: (r) => r.base({ c: BLUE, r: 0.25 }),
  },
  low: { hull: [[0.55, shade], [1.4, alu], [2.4, shade], [3.8, alu], [5.2, shade], [6.6, alu]], wing: [blue, deep], under: deep, tailplane: blue, fin: alu, rudder: [blue] },
  fit: (b) => {
    b.radial(0.44, 9, 0.62);
    b.turned([[0.38, 0.62], [0.4, 0.46], [0.46, 0.4], [0.53, 0.46], [0.56, 0.62], [0.575, 0.95], [0.575, 1.45]], 'metal');
    b.rod(0.5, 0.02, 'inside', 'z', 0, 0, 0.9);
    b.turned([[0.02, -0.24], [0.1, -0.2], [0.15, -0.08], [0.16, 0.1]], 'alu', 0, b.props[0]);
    for (const s of [-1, 1] as const) {
      for (let i = 0; i < 3; i++) b.strut(V(s * (0.47 + i * 0.03), -0.32 + i * 0.13, 1.42), V(s * (0.51 + i * 0.03), -0.34 + i * 0.13, 1.64), 0.035, 0x4a3c32);
      b.flame(s * 0.55, -0.28, 1.68, 0.45, 0.055);
      b.on(s); // wing root fillets
      b.fairing([oval(1.85, 0.05, -0.3, -0.4), oval(2.5, 0.22, -0.12, -0.5), oval(3.6, 0.2, -0.1, -0.44), oval(4.6, 0.03, -0.08, -0.2)], 'alu', s * 0.5);
      b.on(0);
    }
    b.fairing([oval(3.86, 0.24, 0.9, 0.4), oval(4.1, 0.24, 0.88, 0.38), oval(5.0, 0.14, 0.68, 0.36), oval(6.2, 0.03, 0.44, 0.34)], 'alu'); // spine behind the pilot's head
    b.strut(V(0, 0.02, 7.0), V(0, -0.36, 7.3), 0.03, 'steel');
  },
};
