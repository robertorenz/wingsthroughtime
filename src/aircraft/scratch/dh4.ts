import { belly, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { bays, gunRing, oval, straight } from './parts';

/**
 * Airco DH.4 (1917): 12.9 m span, 9.3 m long. A day bomber quick enough to
 * outrun most fighters. A big petrol tank separates the two men, so far apart
 * that they could hardly talk to each other.
 */
const POST = 8.3, HIGH = 1.12, LOW = -0.76;
const PC10 = '#5d5330', GREY = '#8b9293', LINEN = '#d2c090', WHITE = '#e9e4d6';
const khaki = 0x675c36, brown = 0x5a502d, linen = 0xd2c090, grey = 0x8b9293, dark = 0x7a8182;
const body = sections([
  oval(0, 0.33, 0.4, -0.5, -0.03, 3), oval(0.5, 0.39, 0.46, -0.6, -0.03, 3, 4), oval(1.8, 0.42, 0.48, -0.64, 0, 2.8, 8), oval(3.2, 0.42, 0.5, -0.62, 0.02, 2.6, 10), oval(5.2, 0.36, 0.46, -0.46, 0.04, 2.8, 10), oval(6.8, 0.2, 0.36, -0.2, 0.08, 3.2, 9), oval(POST, 0.03, 0.26, 0.02, 0.14, 5, 8),
]);
const wing = { ...straight(1.68, 6.0, 6.46, 0.45, 0.3), ribs: ribsAt(0, 6.0, 0.4), rise: 0.052, thick: 0.055, camber: 0.045, spars: [0.12, 0.64], sheet: 2048, aileron: { x0: 3.9, x1: 5.95, chord: 0.42 } };

export const DH4: Airframe = {
  key: 'dh4', insignia: 'rfc', scale: 0.87, offset: V(0, 1.45, -3.35), body, post: POST, metal: [0, 1.75],
  wings: [
    { ...wing, y: HIGH, le: 1.25, top: { x: 5.0, f: 0.5, r: 0.7 } },
    { ...wing, y: LOW, le: 1.55, under: { x: 5.0, f: 0.5, r: 0.7 } },
  ],
  cockpit: { z: 2.5, half: 0.37, width: 0.29 },
  crew: [{ z: 5.05, half: 0.38, width: 0.29 }],
  tail: {
    hingeZ: 7.65, y: 0.34, rudderY: 0.2,
    stab: [[0.03, 6.5, 1], [1.2, 6.55], [1.95, 6.85], [2.08, 7.63, 1], [0.03, 7.63, 1]],
    elev: [[0.05, 7.67, 1], [2.08, 7.67, 1], [2.0, 8.05], [1.6, 8.25], [0.5, 8.25], [0.12, 8.1, 1]],
    fin: [[7.1, 0.34, 1], [7.7, 0.85], [POST - 0.014, 1.02, 1], [POST - 0.014, 0.14, 1]],
    rudder: [[POST + 0.014, -0.2, 1], [POST + 0.014, 1.04, 1], [POST - 0.12, 1.12], [POST + 0.1, 1.32], [POST + 0.5, 1.2], [POST + 0.85, 0.75], [POST + 0.92, 0.3], [POST + 0.7, -0.06], [POST + 0.35, -0.24]],
  },
  gear: { y: -1.75, z: 1.45, track: 0.92, r: 0.38, legs: [V(0.36, -0.6, 1.1), V(0.4, -0.63, 2.4)], leg: 'spruce', cover: linen },
  guns: { x: 0, y: 0.6, z: 1.5 },
  prop: { radius: 1.52, z: -0.2, blades: 4, wood: true },
  side: { z: 6.05, y: 0.05, r: 0.3 },
  paint: {
    seed: 1917, tape: ['#776a40', '#e4d5ab'],
    top: (r) => r.base({ c: PC10, r: 0.62 }), under: (r) => r.base({ c: LINEN, r: 0.75 }),
    flank: (r) => {
      r.base({ c: PC10, r: 0.62 }); belly(r, body, LINEN);
      for (const z of [1.8, 3.2, 4.5, 5.6, 6.6, 7.3]) r.rect(z - 0.013, -1, z + 0.013, 1, { c: '#8a7c4c', a: 0.4, h: 0.58 });
      r.text('A7559', 7.1, 0.06, 0.2, WHITE); r.text('B', 3.95, -0.05, 0.5, WHITE);
    },
    metal: (r) => {
      r.base({ c: GREY, r: 0.42, m: 0.3 });
      for (const u of [0.06, 0.85, 1.7]) { r.seam((c) => { c.moveTo(u, -1.2); c.lineTo(u, 1.2); }); r.screws(u + 0.03, -1, u + 0.03, 1); }
      for (let i = 0; i < 7; i++) r.rect(0.95 + i * 0.09, -0.35, 0.99 + i * 0.09, -0.08, { c: '#26282a', h: 0.3 });
    },
    vert: (r) => { r.base({ c: PC10, r: 0.62 }); ['#243a6b', WHITE, '#a8301f'].forEach((c, i) => r.rect(i ? POST + 0.31 * i : POST + 0.012, -0.5, POST + 0.31 * (i + 1) + 0.05, 1.5, { c })); },
    horiz: (r) => r.base({ c: PC10, r: 0.62 }),
  },
  low: {
    hull: [[0, dark], [0.5, grey], [1.75, khaki], [3.2, brown], [4.6, khaki], [6.4, brown]], belly: linen,
    wing: [khaki, brown], under: linen, tailplane: khaki, fin: khaki, rudder: [0x243a6b, 0xe9e4d6, 0xa8301f],
  },
  fit: (b) => {
    b.box(0.56, 0.74, 0.05, 'brass', 0, -0.04, -0.01); for (let i = 0; i < 8; i++) b.box(0.5, 0.025, 0.02, 'inside', 0, -0.34 + i * 0.085, -0.045);
    b.rod(0.07, 0.25, 'steel', 'z', 0, 0, -0.1);
    gunRing(b, 0.52, 5.05, 0.38, 1, 2);
    for (const s of [-1, 1] as const) {
      for (let i = 0; i < 6; i++) b.strut(V(s * 0.36, 0.26, 0.45 + i * 0.2), V(s * 0.5, 0.3, 0.5 + i * 0.2), 0.035, 0x5b4636);
      b.strut(V(s * 0.51, 0.3, 0.45), V(s * 0.53, 0.3, 2.2), 0.045, 0x5b4636); b.flame(s * 0.53, 0.3, 2.25, 0.5, 0.055);
      bays(b, s, [2.35, 5.0], 0.025, 'spruce', [0.12, 0.64], 0.5);
      for (const f of [0.12, 0.64]) b.strut(V(s * 0.38, 0.38, 1.35 + f * 1.55), b.at(0, s, 0.52, f, false), 0.023, 'spruce', 2.2);
      b.blob(0.13, 0.13, 0.45, 0x3a4046, s * 1.35, -0.98, 2.35); b.box(0.04, 0.16, 0.5, 'ash', s * 1.35, -0.84, 2.35);
      b.wire(V(s * 1.4, 0.38, 7.2), V(0, 0.95, POST - 0.1)); b.wire(V(s * 1.4, 0.3, 7.2), V(0, 0, 7.6));
    }
    b.box(1.6, 0.05, 0.14, 'spruce', 0, -1.75, 1.45);
    b.strut(V(0, -0.1, 7.4), V(0, -0.66, 8.0), 0.028, 'ash', 1.4);
  },
};
