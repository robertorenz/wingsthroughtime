import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, straight } from './parts';

/**
 * TNCA Serie H Parasol (1916): 11.7 m span, 7.2 m long. One long wing on a cage of tubes
 * above two open seats, six bare cylinders, a slim body that ends in nothing much, and
 * the flag of Mexico on the rudder. It carried its bombs under its belly.
 */
const POST = 6.5, HIGH = 1.02;
const CREAM = '#dcd3b4', NAVY = '#27405f', cream = 0xdcd3b4, shade = 0xc6bc9a, navy = 0x27405f;
const sq = (z: number, w: number, top: number, bot: number, k = 7) => oval(z, w, top, bot, (top + bot) / 2, k);
const body = sections([sq(0.45, 0.32, 0.3, -0.36, 3), sq(1.0, 0.37, 0.38, -0.42), sq(2.2, 0.37, 0.4, -0.42), sq(3.4, 0.32, 0.36, -0.34), sq(5.0, 0.18, 0.26, -0.16), sq(POST, 0.04, 0.16, 0.0)]);

export const PARASOL: Airframe = {
  key: 'parasol', insignia: 'mexico', scale: 0.98, offset: V(0, 1.45, -2.7), body, post: POST, metal: [0.45, 1.1], girth: 0.95,
  wings: [{ ...straight(1.62, 5.4, 5.85, 0.12, 0.45), y: HIGH, le: 1.05, ribs: ribsAt(0, 5.4, 0.36), rise: 0.018, thick: 0.045, camber: 0.045, spars: [0.12, 0.64], sheet: 2048, top: { x: 4.6, f: 0.48, r: 0.46 }, under: { x: 4.6, f: 0.48, r: 0.46 } }],
  cockpit: { z: 2.15, half: 0.38, width: 0.27, depth: 0.65 },
  crew: [{ z: 3.25, half: 0.36, width: 0.25, depth: 0.6 }],
  tail: {
    hingeZ: 5.75, y: 0.16, rudderY: 0.14,
    stab: [[0.05, 5.1, 1], [0.8, 5.2], [1.3, 5.735, 1], [0.05, 5.735, 1]],
    elev: [[0.05, 5.765, 1], [1.3, 5.765, 1], [1.62, 6.0], [1.62, 6.4], [1.3, 6.62], [0.45, 6.62, 1], [0.08, 6.25, 1]],
    rudder: [[POST + 0.01, -0.12, 1], [POST - 0.16, 0.2], [POST - 0.1, 0.72], [POST + 0.12, 0.94], [POST + 0.48, 0.84], [POST + 0.66, 0.42], [POST + 0.56, -0.04], [POST + 0.25, -0.22]],
  },
  gear: { y: -1.45, z: 1.35, track: 0.82, r: 0.35, legs: [V(0.33, -0.4, 0.95), V(0.33, -0.4, 2.0)], leg: 'steel', cover: cream },
  muzzles: [V(0.42, 0.5, 2.4)],
  prop: { radius: 1.2, z: 0.02 },
  paint: {
    seed: 1916, tape: ['#e8e0c6', '#e2d9ba'],
    top: (r) => r.base({ c: CREAM, r: 0.6 }), under: (r) => r.base({ c: '#cfc6a4', r: 0.65 }),
    flank: (r) => {
      r.base({ c: CREAM, r: 0.6 }); r.rect(1.1, 0.16, 3.9, 2, { c: NAVY, r: 0.45 });
      for (const z of [1.7, 2.7, 3.9, 4.6, 5.3, 5.9]) r.rect(z - 0.012, -0.9, z + 0.012, 0.16, { c: '#8a7446', a: 0.4, h: 0.58 });
      r.text('SERIE H', 4.45, 0.02, 0.2, '#26241f');
    },
    metal: (r) => { r.base({ c: '#a9aeb0', r: 0.3, m: 0.65 }); r.swirls(0.09); r.screws(1.05, -0.9, 1.05, 0.9); },
    vert: (r) => { r.base({ c: CREAM, r: 0.6 }); ['#b22a26', '#efeadb', '#1f6b44'].forEach((c, i) => r.rect(POST + 0.04 + 0.2 * i, -0.5, POST + 0.04 + 0.2 * (i + 1), 1.3, { c })); },
    horiz: (r) => r.base({ c: CREAM, r: 0.6 }),
  },
  low: { hull: [[0.45, 0xa9aeb0], [1.0, navy], [2.2, navy], [3.4, cream], [4.2, shade], [5.0, cream]], wing: [cream, shade], under: shade, tailplane: cream, fin: cream, rudder: [0xb22a26, 0xefeadb, 0x1f6b44] },
  fit: (b) => {
    b.radial(0.52, 6, 0.32); b.rod(0.16, 0.34, 'steel', 'z', 0, 0, 0.28, 0.2);
    b.turned([[0.02, -0.12], [0.1, -0.1], [0.14, -0.02], [0.14, 0.1]], 'brass', 0, b.props[0]);
    const king = V(0, 1.75, 1.75), foot = V(0, -1.38, 1.7);
    b.strut(V(0.34, 0.34, 2.95), V(0.42, 0.62, 2.9), 0.02, 'steel'); b.rod(0.04, 0.8, 'gun', 'z', 0.42, 0.64, 2.75); // the observer's Rexer, firing past the propeller
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { b.blob(0.075, 0.075, 0.2, 0x4b5648, s * 0.14, -0.54, 1.75 + i * 0.5); b.box(0.13, 0.012, 0.08, 0x4b5648, s * 0.14, -0.54, 1.96 + i * 0.5); } // six Chapultepec bombs
    for (const s of [-1, 1] as const) {
      const f0 = b.at(0, s, 0.45, 0.12, false), f1 = b.at(0, s, 0.45, 0.64, false);
      b.strut(V(s * 0.33, 0.34, 1.1), f0, 0.018, 'steel', 1.8); b.strut(V(s * 0.33, 0.34, 1.75), f0, 0.018, 'steel', 1.8); b.strut(V(s * 0.33, 0.34, 1.8), f1, 0.018, 'steel', 1.8); b.strut(V(s * 0.33, 0.34, 2.65), f1, 0.018, 'steel', 1.8);
      b.strut(f0, king, 0.016, 'steel', 1.8); b.strut(f1, king, 0.016, 'steel', 1.8); b.strut(V(s * 0.3, -0.4, 1.95), foot, 0.02, 'steel', 1.8);
      for (const x of [2.2, 4.3]) for (const f of [0.12, 0.64]) { b.wire(king, b.at(0, s, x, f, true)); b.wire(f < 0.5 ? V(s * 0.55, -1.4, 1.35) : foot, b.at(0, s, x, f, false)); }
    }
    b.strut(V(0, -0.08, 5.6), V(0, -0.5, 6.05), 0.022, 'ash', 1.5);
  },
};
