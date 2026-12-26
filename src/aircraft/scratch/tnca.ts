import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { bays, oval, straight } from './parts';

/**
 * TNCA Serie A (1917): 10.15 m span, 7.2 m long. The first aircraft built entirely in
 * Mexico, down to its Aztatl engine and Anáhuac propeller: six bare cylinders, clear
 * varnished cloth, and the green, white and red of the flag on the rudder.
 */
const POST = 6.4, HIGH = 1.22, LOW = -0.5;
const LINEN = '#e2d3a4', INK = '#26241f';
const linen = 0xe2d3a4, shade = 0xd0be8c, wood = 0x8c5a30, tin = 0x9aa0a2;
const body = sections([
  oval(0.5, 0.3, 0.3, -0.36, -0.02, 3.4), oval(1.0, 0.36, 0.38, -0.46, 0, 3.6, 6), oval(2.0, 0.38, 0.42, -0.48, 0.01, 3, 8), oval(3.3, 0.36, 0.42, -0.44, 0.02, 2.8, 8), oval(4.8, 0.22, 0.28, -0.24, 0.04, 3, 8), oval(POST, 0.03, 0.17, 0.02, 0.09, 4, 6),
]);
const wing = { ...straight(1.78, 4.6, 5.07, 0.4, 0.25), ribs: ribsAt(0, 4.6, 0.36), thick: 0.055, camber: 0.045, spars: [0.1, 0.66], sheet: 2048 };

export const TNCA: Airframe = {
  key: 'tnca', insignia: 'mexico', scale: 1.05, offset: V(0, 1.4, -2.6), body, post: POST, metal: [0.5, 1.1],
  wings: [
    { ...wing, y: HIGH, le: 0.95, rise: 0.02, aileron: { x0: 2.9, x1: 4.55, chord: 0.42 } },
    { ...wing, y: LOW, le: 1.05, rise: 0.035 },
  ],
  cockpit: { z: 3.35, half: 0.36, width: 0.28 },
  crew: [{ z: 2.3, half: 0.34, width: 0.28 }],
  tail: {
    hingeZ: 5.75, y: 0.2, rudderY: 0.14,
    stab: [[0.03, 4.7, 1], [1.0, 4.95], [1.55, 5.35], [1.62, 5.735, 1], [0.03, 5.735, 1]],
    elev: [[0.05, 5.765, 1], [1.62, 5.765, 1], [1.55, 6.15], [1.15, 6.35], [0.4, 6.35], [0.12, 6.15, 1]],
    fin: [[5.3, 0.24, 1], [5.9, 0.62], [POST - 0.014, 0.8, 1], [POST - 0.014, 0.08, 1]],
    rudder: [[POST + 0.014, -0.2, 1], [POST + 0.014, 0.82, 1], [POST + 0.3, 0.98], [POST + 0.62, 0.82], [POST + 0.8, 0.4], [POST + 0.68, -0.04], [POST + 0.34, -0.25]],
  },
  gear: { y: -1.5, z: 1.4, track: 0.85, r: 0.36, legs: [V(0.33, -0.42, 1.0), V(0.35, -0.44, 2.2)], leg: 'ash', cover: linen },
  muzzles: [V(0, 0.75, 1.2)],
  prop: { radius: 1.2, z: 0.02 },
  paint: {
    seed: 1917, tape: ['#ecdfb8', '#e6d8ae'],
    top: (r) => r.base({ c: LINEN, r: 0.7 }), under: (r) => r.base({ c: '#d6c595', r: 0.72 }),
    flank: (r) => {
      r.base({ c: LINEN, r: 0.7 });
      for (const z of [1.6, 2.8, 3.9, 4.7, 5.3, 5.9]) r.rect(z - 0.012, -0.9, z + 0.012, 0.9, { c: '#8a7446', a: 0.4, h: 0.58 });
      r.text('SERIE A', 4.35, 0.04, 0.25, INK);
    },
    metal: (r) => { r.base({ c: '#9aa0a2', r: 0.4, m: 0.5 }); for (const u of [0.58, 1.05]) r.screws(u, -1, u, 1, 0.08); },
    vert: (r) => { r.base({ c: LINEN, r: 0.7 }); ['#1f6b44', '#efeadb', '#b22a26'].forEach((c, i) => r.rect(POST + 0.27 * i, -0.5, POST + 0.27 * (i + 1) + 0.04, 1.3, { c })); },
    horiz: (r) => r.base({ c: LINEN, r: 0.7 }),
  },
  low: {
    hull: [[0.5, tin], [1.1, linen], [2.0, shade], [3.0, linen], [4.0, shade], [5.0, linen]],
    wing: [linen, shade], under: shade, tailplane: linen, fin: linen, rudder: [0x1f6b44, 0xefeadb, 0xb22a26],
  },
  fit: (b) => {
    b.radial(0.52, 6, 0.36); // the Aztatl, six cylinders in the wind
    b.rod(0.16, 0.34, 'steel', 'z', 0, 0, 0.3, 0.2);
    b.turned([[0.02, -0.12], [0.1, -0.1], [0.14, -0.02], [0.14, 0.1]], 'brass', 0, b.props[0]);
    b.strut(V(0, 0.42, 1.7), V(0, 0.78, 1.66), 0.02, 'steel'); b.rod(0.045, 0.75, 'gun', 'z', 0, 0.8, 1.6);
    b.fairing([oval(1.3, 0.36, HIGH + 0.02, HIGH - 0.14), oval(1.8, 0.4, HIGH + 0.06, HIGH - 0.16), oval(2.5, 0.3, HIGH, HIGH - 0.1)], 'brass'); // petrol tank under the upper wing
    for (const s of [-1, 1] as const) {
      bays(b, s, [1.95, 4.0], 0.024, 'spruce', [0.1, 0.66], 0.5);
      for (const f of [0.1, 0.66]) b.strut(V(s * 0.34, 0.34, 1.12 + f * 1.4), b.at(0, s, 0.5, f, false), 0.022, 'spruce', 2.2);
      b.strut(V(s * 0.55, -1.42, 0.45), V(s * 0.55, -1.52, 2.0), 0.035, wood, 1.6); // skids, for rough fields
      b.strut(V(s * 0.55, -1.42, 0.45), V(s * 0.55, -1.22, 0.2), 0.035, wood, 1.6);
      b.strut(V(s * 0.55, -1.44, 0.75), V(s * 0.3, -0.42, 0.95), 0.024, wood, 2);
      b.wire(V(s * 1.2, 0.22, 5.5), V(0, 0.76, POST - 0.1)); b.wire(V(s * 1.2, 0.18, 5.5), V(0, -0.04, 6.0));
    }
    b.box(1.6, 0.05, 0.12, wood, 0, -1.5, 1.4);
    b.strut(V(0, -0.1, 5.6), V(0, -0.52, 6.15), 0.025, 'ash', 1.4);
  },
};
