import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { bays, oval, straight } from './parts';

/**
 * Royal Aircraft Factory B.E.2c (1914): 11.3 m span, 8.3 m long. The observer
 * sits in front, in the middle of the struts and wires; the pilot sits behind.
 * 2693 is the one in which William Leefe Robinson brought down an airship.
 */
const POST = 7.25, HIGH = 1.2, LOW = -0.68;
const LINEN = '#dccfa6', GREY = '#8b9190', INK = '#1c1b19', WHITE = '#e9e4d6';
const linen = 0xdccfa6, shade = 0xcbbd92, grey = 0x8f9594, dark = 0x7e8483;
const body = sections([
  oval(0.35, 0.2, 0.14, -0.3, -0.06, 3), oval(0.7, 0.34, 0.24, -0.48, -0.06, 4, 5), oval(1.6, 0.39, 0.34, -0.52, 0, 3, 8), oval(2.6, 0.4, 0.38, -0.5, 0.02, 2.6, 9), oval(3.8, 0.37, 0.38, -0.44, 0.03, 2.6, 9), oval(5.4, 0.22, 0.28, -0.22, 0.05, 3, 9), oval(POST, 0.03, 0.18, 0.02, 0.1, 5, 8),
]);
const wing = { ...straight(1.68, 5.2, 5.64, 0.5, 0.25), ribs: ribsAt(0, 5.2, 0.38), rise: 0.06, thick: 0.052, camber: 0.045, spars: [0.1, 0.66], sheet: 2048, aileron: { x0: 3.0, x1: 5.15, chord: 0.4 } };

export const BE2: Airframe = {
  key: 'be2', insignia: 'rfc', scale: 0.96, offset: V(0, 1.42, -2.95), body, post: POST, metal: [0.35, 1.45],
  wings: [
    { ...wing, y: HIGH, le: 1.0, top: { x: 4.3, f: 0.5, r: 0.66 } },
    { ...wing, y: LOW, le: 1.62, under: { x: 4.3, f: 0.5, r: 0.66 } },
  ],
  cockpit: { z: 3.5, half: 0.36, width: 0.27 },
  crew: [{ z: 2.05, half: 0.36, width: 0.27 }],
  tail: {
    hingeZ: 6.6, y: 0.24, rudderY: 0.15,
    stab: [[0.03, 5.55, 1], [1.5, 5.6], [2.1, 5.85], [2.2, 6.58, 1], [0.03, 6.58, 1]],
    elev: [[0.05, 6.62, 1], [2.2, 6.62, 1], [2.1, 7.05], [1.7, 7.22], [0.5, 7.22], [0.12, 7.05, 1]],
    fin: [[6.3, 0.26, 1], [6.7, 0.75], [POST - 0.014, 1.05, 1], [POST - 0.014, 0.1, 1]],
    rudder: [[POST + 0.014, -0.2, 1], [POST + 0.014, 1.07, 1], [POST + 0.35, 1.12], [POST + 0.75, 0.88], [POST + 0.92, 0.42], [POST + 0.75, -0.05], [POST + 0.35, -0.25]],
  },
  gear: { y: -1.65, z: 1.55, track: 0.88, r: 0.36, legs: [V(0.34, -0.5, 1.15), V(0.36, -0.5, 2.35)], leg: 'spruce', cover: linen },
  muzzles: [V(0, 0.8, 1.3)],
  prop: { radius: 1.38, z: 0.1, blades: 4, wood: true },
  side: { z: 4.45, y: 0.03, r: 0.27 },
  paint: {
    seed: 1912, tape: ['#eadfbd', '#e6dab4'],
    top: (r) => r.base({ c: LINEN, r: 0.75 }), under: (r) => r.base({ c: '#d2c598', r: 0.77 }),
    flank: (r) => {
      r.base({ c: LINEN, r: 0.75 });
      for (const z of [1.5, 2.75, 4.15, 5.2, 5.9, 6.6]) r.rect(z - 0.012, -0.9, z + 0.012, 0.9, { c: '#8a7446', a: 0.4, h: 0.58 });
      r.text('2693', 5.12, 0.03, 0.24, INK);
    },
    metal: (r) => { r.base({ c: GREY, r: 0.45, m: 0.4 }); for (const u of [0.72, 1.42]) r.screws(u, -1, u, 1, 0.08); },
    vert: (r) => { r.base({ c: LINEN, r: 0.75 }); ['#243a6b', WHITE, '#a8301f'].forEach((c, i) => r.rect(POST + 0.31 * i, -0.5, POST + 0.31 * (i + 1) + 0.04, 1.3, { c })); r.text('2693', POST + 0.46, 0.5, 0.13, INK); },
    horiz: (r) => r.base({ c: LINEN, r: 0.75 }),
  },
  low: {
    hull: [[0.35, dark], [0.7, grey], [1.45, linen], [2.75, shade], [4.0, linen], [5.4, shade]],
    wing: [linen, shade], under: shade, tailplane: linen, fin: linen, rudder: [0x243a6b, 0xe9e4d6, 0xa8301f],
  },
  fit: (b) => {
    // ---- the air-cooled V8, out in the wind, with a scoop on top and two chimneys
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) { b.strut(V(s * 0.12, 0.1, 0.55 + i * 0.24), V(s * 0.34, 0.44, 0.55 + i * 0.24), 0.085, 'cylinder'); b.strut(V(s * 0.3, 0.4, 0.55 + i * 0.24), V(s * 0.38, 0.52, 0.55 + i * 0.24), 0.05, 'steel'); }
      b.strut(V(s * 0.42, 0.3, 0.5), V(s * 0.42, 0.3, 1.45), 0.045, 0x5b4636);
      b.strut(V(s * 0.42, 0.3, 1.42), V(s * 0.4, HIGH + 0.35, 1.8), 0.05, 0x5b4636);
      b.flame(s * 0.4, HIGH + 0.37, 1.84, 0.45, 0.05);
    }
    b.fairing([oval(0.35, 0.2, 0.62, 0.3, 0.46, 4), oval(0.9, 0.16, 0.6, 0.3, 0.45, 4), oval(1.45, 0.06, 0.42, 0.3, 0.36, 3)], dark);
    b.rod(0.06, 0.4, 'steel', 'z', 0, 0, 0.22);
    b.strut(V(0, 0.42, 1.62), V(0, 0.72, 1.6), 0.022, 'steel'); b.rod(0.05, 0.75, 'gun', 'z', 0, 0.78, 1.65); b.rod(0.1, 0.06, 'gun', 'y', 0, 0.86, 1.8);
    for (const s of [-1, 1] as const) {
      bays(b, s, [2.05, 4.45], 0.022, 'spruce', [0.1, 0.66], 0.5);
      for (const f of [0.1, 0.66]) b.strut(V(s * 0.37, 0.28, 1.35 + f * 1.3), b.at(0, s, 0.5, f, false), 0.021, 'spruce', 2.2);
      b.wire(V(s * 1.4, 0.26, 6.2), V(0, 0.95, POST - 0.1)); b.wire(V(s * 1.4, 0.22, 6.2), V(0, 0, 6.6));
    }
    b.box(1.55, 0.05, 0.13, 'spruce', 0, -1.65, 1.55);
    b.strut(V(0, -0.1, 6.4), V(0, -0.6, 7.0), 0.025, 'ash', 1.4);
  },
};
