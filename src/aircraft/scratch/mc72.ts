import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { spinner, tapered } from './parts';

/**
 * Macchi M.C.72 (1934): 9.5 m span, 8.3 m long. Two V-12s in line, two
 * propellers turning opposite ways, wings covered in brass radiators, and
 * 709 km/h on floats: no piston seaplane has gone faster.
 */
const POST = 8.05, FLOAT = 1.16, DECK = -1.34;
const RED = { c: '#b5231d', r: 0.24 }, BRASS = { c: '#cf9f55', r: 0.42, m: 0.35 };
const red = 0xb5231d, deep = 0x9d1d18, brass = 0xb58a45, dim = 0xa47b3a, WHITE = '#f0ece1';
const body = sections([
  { z: 0.5, w: 0.27, top: 0.27, mid: 0, bot: -0.27, kt: 2, kb: 2 }, { z: 1.2, w: 0.35, top: 0.4, mid: 0, bot: -0.37, kt: 2.2, kb: 2 }, { z: 2.6, w: 0.37, top: 0.47, mid: 0, bot: -0.43, kt: 2.3, kb: 2 }, { z: 4.0, w: 0.36, top: 0.52, mid: 0.02, bot: -0.45, kt: 2, kb: 2 },
  { z: 5.2, w: 0.3, top: 0.56, mid: 0.04, bot: -0.4, kt: 1.9, kb: 2 }, { z: 6.7, w: 0.16, top: 0.46, mid: 0.08, bot: -0.28, kt: 2, kb: 2 }, { z: POST, w: 0.04, top: 0.38, mid: 0.12, bot: -0.1, kt: 2, kb: 2 },
]);
const W = tapered({ root: 1.85, tipChord: 1.2, tip: 4.74, last: 4.0, sweep: 0.05, round: 0.5 });

export const MC72: Airframe = {
  key: 'mc72', insignia: 'rafA', scale: 1.08, offset: V(0, 1.75, -3.7), body, post: POST, metal: [0.5, 2.0], girth: 1.0, flex: true,
  wings: [{
    ...W, y: -0.2, le: 2.5, rise: 0.012, thick: 0.08, camber: 0.004, spars: [0.2, 0.7], ribs: ribsAt(0, 4.0, 0.3), taut: true, aileron: { x0: 2.3, x1: 3.95, chord: 0.24 }, sheet: 2048,
  }],
  cockpit: { z: 4.7, half: 0.33, width: 0.22, depth: 0.7 },
  tail: {
    hingeZ: 7.6, y: 0.2, rudderY: 0.12,
    stab: [[0.03, 6.85, 1], [0.7, 6.95], [1.2, 7.2], [1.32, 7.588, 1], [0.03, 7.588, 1]],
    elev: [[0.05, 7.612, 1], [1.32, 7.612, 1], [1.2, 7.9], [0.8, 8.02], [0.15, 8.0, 1]],
    fin: [[6.2, 0.42, 1], [6.9, 0.75], [7.5, 1.2], [7.85, 1.34], [POST - 0.012, 1.36, 1], [POST - 0.012, -0.05, 1]], keel: [[6.7, -0.2, 1], [7.5, -0.55], [POST - 0.012, -0.6, 1], [POST - 0.012, 0, 1]],
    rudder: [[POST + 0.012, -0.6, 1], [POST + 0.012, 1.36, 1], [POST + 0.22, 1.26], [POST + 0.42, 0.85], [POST + 0.46, 0.3], [POST + 0.36, -0.3], [POST + 0.18, -0.58]],
  },
  retract: { x: FLOAT, y: -2.4, z: 3.8, r: 0.2, top: -2.1, door: red, more: [{ x: FLOAT, y: -2.4, z: 1.6, r: 0.16, top: -2.1 }] },
  muzzles: [V(-0.42, 0.16, 0.8), V(0.42, 0.16, 0.8)],
  prop: { radius: 1.3, z: 0.05, blades: 2, more: [{ x: 0, y: 0, z: 0.34 }] },
  paint: {
    seed: 1934, tape: ['#c49a55', '#c49a55'],
    top: (r, w) => {
      r.base(RED);
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.fill((c) => { c.moveTo(0.35, at(0.35, 0.06)); c.lineTo(4.3, at(4.3, 0.06)); c.lineTo(4.3, at(4.3, 0.74)); c.lineTo(0.35, at(0.35, 0.74)); }, BRASS);
      for (let i = 0; i < 40; i++) { const x = 0.4 + i * 0.1; r.line((c) => { c.moveTo(x, at(x, 0.07)); c.lineTo(x, at(x, 0.73)); }, 0.012, { c: 'rgba(60,38,10,0.5)', h: 0.4 }); }
    },
    under: (r) => r.base(BRASS),
    flank: (r) => {
      r.base(RED); panels(r, [2.7, 3.5, 5.6, 6.6], []);
      r.rect(5.05, -1, 5.12, 1, { c: WHITE });
      r.text('MM 181', 6.05, 0.04, 0.2, WHITE);
      for (const [i, c] of ['#2f7a45', '#f0ece1', '#b5231d'].entries()) r.rect(4.05 + i * 0.12, -0.18, 4.17 + i * 0.12, 0.08, { c });
    },
    metal: (r) => { r.base(RED); panels(r, [0.55, 1.25, 1.94], []); },
    vert: (r) => { r.base(RED); ['#2f7a45', '#f0ece1', '#b5231d'].forEach((c, i) => r.rect(POST + 0.155 * i, -0.8, POST + 0.155 * (i + 1) + 0.03, 1.5, { c, r: 0.35 })); },
    horiz: (r) => r.base(RED),
  },
  low: { hull: [[0.5, deep], [1.2, red], [2.6, deep], [4.0, red], [5.2, deep], [6.7, red]], wing: [brass, dim], under: dim, tailplane: red, fin: red, rudder: [0x2f7a45, 0xf0ece1, red] },
  fit: (b) => {
    b.turned(spinner(0.25, 0.5, 0.12), red, 0, b.props[0]);
    b.turned([[0.25, 0.14], [0.27, 0.3], [0.275, 0.5]], red);
    for (const s of [-1, 1] as const) {
      b.fairing([ // cam covers: twelve cylinders a side, one engine behind the other
        { z: 0.7, w: 0.03, top: 0.34, mid: 0.28, bot: 0.2, kt: 2, kb: 2 }, { z: 1.1, w: 0.1, top: 0.5, mid: 0.34, bot: 0.22, kt: 2, kb: 2 }, { z: 3.4, w: 0.1, top: 0.6, mid: 0.42, bot: 0.3, kt: 2, kb: 2 }, { z: 4.1, w: 0.02, top: 0.52, mid: 0.42, bot: 0.36, kt: 2, kb: 2 },
      ], red, s * 0.18);
      for (let i = 0; i < 12; i++) b.strut(V(s * 0.32, 0.19, 1.05 + i * 0.19), V(s * 0.42, 0.19, 1.1 + i * 0.19), 0.028, 0x4a3c32, 1.4);
      b.flame(s * 0.44, 0.19, 3.3, 0.6, 0.06);
      const x = s * FLOAT, at = (z: number, w: number, top: number, bot: number) => ({ z, w, top: DECK + top, mid: DECK - 0.22, bot: DECK - bot, kt: 2, kb: 1.6 });
      b.fairing([at(-0.1, 0.03, -0.14, 0.26), at(0.4, 0.2, -0.02, 0.46), at(1.4, 0.31, 0.02, 0.62), at(3.9, 0.32, 0.02, 0.66), at(4.0, 0.31, 0.02, 0.54), at(5.8, 0.2, -0.04, 0.42), at(7.4, 0.03, -0.12, 0.22)], red, x);
      b.fairing([at(1.0, 0.02, 0, 0.1), at(1.5, 0.21, 0.035, 0.12), at(4.8, 0.18, 0.02, 0.12), at(5.6, 0.02, -0.03, 0.1)], brass, x);
      b.strut(V(s * 0.28, -0.34, 1.75), V(x, DECK, 1.9), 0.065, brass, 3); b.strut(V(s * 0.3, -0.38, 3.9), V(x, DECK, 4.0), 0.065, brass, 3);
      for (const f of [0.2, 0.7]) { b.wire(V(x, DECK, 1.9 + f * 3), b.at(0, s, 2.7, f, false)); b.wire(V(s * 0.3, 0.38, 2.5 + f * 1.8), b.at(0, s, 2.7, f, true)); }
      b.wire(V(x, DECK, 1.9), V(-x, DECK, 4.0));
    }
    b.fairing([{ z: 5.05, w: 0.13, top: 0.72, mid: 0.52, bot: 0.4, kt: 2, kb: 2 }, { z: 5.35, w: 0.14, top: 0.74, mid: 0.5, bot: 0.38, kt: 2, kb: 2 }, { z: 6.8, w: 0.04, top: 0.54, mid: 0.42, bot: 0.3, kt: 2, kb: 2 }], red);
  },
};
