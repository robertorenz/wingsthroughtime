import { belly, camo, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, oval, tapered } from './parts';

/**
 * Yakovlev Yak-3 (1944): 9.2 m span, 8.5 m long. One of the smallest fighters of
 * the war: a clean nose with nothing under it, a wing hardly longer than the
 * body, and the tricolour spinner of the French pilots who flew for Russia.
 */
const POST = 7.6, LE = 1.72, Y = -0.44, RISE = 0.09;
const GREY = '#6f7c85', DARK = '#4a5660', BLUE = '#a9bfcb', WHITE = '#ece9df';
const grey = 0x74818a, dark = 0x4f5b65, blue = 0xadc3cf, white = 0xece9df;
const body = sections([
  oval(0, 0.31, 0.3, -0.34, 0), oval(0.7, 0.37, 0.39, -0.48, 0, 2.2), oval(1.9, 0.4, 0.44, -0.58, 0, 2.3), oval(3.0, 0.42, 0.52, -0.61, 0, 2.1, 2.4), oval(4.1, 0.38, 0.56, -0.56, 0.02, 2, 2.4),
  oval(5.4, 0.25, 0.47, -0.36, 0.06), oval(6.6, 0.13, 0.37, -0.14, 0.12), oval(POST, 0.04, 0.29, 0.02, 0.15),
]);
const W = tapered({ root: 2.45, tipChord: 1.05, tip: 4.6, last: 3.9, sweep: 0.1, round: 0.45 });

export const YAK3: Airframe = {
  key: 'yak3', insignia: 'soviet', scale: 1.12, offset: V(0, 1.24, -3.2), body, post: POST, metal: [0, 0.8], girth: 1.12, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.14, camber: 0.012, spars: [0.26, 0.66], ribs: ribsAt(0, 3.9, 0.36), taut: true,
    aileron: { x0: 2.4, x1: 3.95, chord: 0.34 }, under: { x: 3.1, f: 0.46, r: 0.46 }, sheet: 2048,
  }],
  cockpit: { z: 3.35, half: 0.44, width: 0.28, depth: 0.78 },
  canopy: {
    frame: dark, frames: [2.86, 3.04, 3.62],
    keys: [
      { z: 2.55, w: 0.17, top: 0.54, mid: 0.4, bot: 0.36, kt: 2.8, kb: 2 }, { z: 2.86, w: 0.29, top: 0.9, mid: 0.4, bot: 0.36, kt: 2.7, kb: 2 },
      { z: 3.3, w: 0.33, top: 1.02, mid: 0.42, bot: 0.37, kt: 2.2, kb: 2 }, { z: 3.75, w: 0.31, top: 0.98, mid: 0.43, bot: 0.38, kt: 2, kb: 2 },
      { z: 4.3, w: 0.21, top: 0.78, mid: 0.45, bot: 0.4, kt: 2, kb: 2 }, { z: 4.75, w: 0.06, top: 0.58, mid: 0.48, bot: 0.43, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 7.0, y: 0.3, rudderY: 0.18,
    stab: [[0.03, 6.15, 1], [0.8, 6.3], [1.35, 6.5], [1.62, 6.75], [1.65, 6.988, 1], [0.03, 6.988, 1]],
    elev: [[0.05, 7.012, 1], [1.65, 7.012, 1], [1.55, 7.3], [1.1, 7.42], [0.5, 7.48], [0.14, 7.38, 1]],
    fin: [[5.7, 0.42, 1], [6.35, 0.6], [6.8, 1.05], [7.15, 1.36], [POST - 0.012, 1.44, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, -0.02, 1], [POST + 0.012, 1.44, 1], [POST + 0.25, 1.38], [POST + 0.46, 1.1], [POST + 0.56, 0.7], [POST + 0.5, 0.25], [POST + 0.25, 0]],
  },
  retract: { x: 1.3, y: -1.26, z: 1.95, r: 0.32, top: -0.4, door: blue, third: { y: -0.4, z: 6.6, r: 0.14, top: -0.05 } },
  muzzles: [V(0, 0, -0.5), V(-0.14, 0.38, 0.6), V(0.14, 0.38, 0.6)],
  prop: { radius: 1.5, z: -0.2, blades: 3, tip: 0xc9a227 },
  side: { z: 5.0, y: 0.06, r: 0.32 },
  rudderMark: { z: 7.52, y: 0.82, r: 0.27 },
  paint: {
    seed: 303, tape: [GREY, BLUE],
    top: (r) => camo(r, [GREY, DARK], 1.35, 0.55, 1), under: (r) => r.base({ c: BLUE, r: 0.55 }),
    flank: (r) => {
      camo(r, [GREY, DARK], 1.35, 0.55, 1);
      belly(r, body, BLUE, 0.36);
      panels(r, [1.6, 2.4, 4.3], [0.2]);
      const bolt: [number, number][] = [[0.82, 0.06], [2.5, 0.2], [2.36, 0.08], [4.5, 0.13], [2.85, -0.03], [2.98, 0.07], [0.82, -0.08]]; // the white lightning of the Normandie-Niemen
      r.fill((c) => bolt.forEach(([z, v]) => c.lineTo(z, v)), { c: WHITE, r: 0.45 });
      r.text('4', 5.5, -0.05, 0.42, WHITE);
      r.stain(1.9, 0.12, 1.8, 0, 0.12, '26,22,16', 0.45);
    },
    metal: (r) => { r.base({ c: GREY, r: 0.5 }); belly(r, body, BLUE, 0.36); r.fill((c) => { c.moveTo(0.1, 0); c.lineTo(0.9, 0.07); c.lineTo(0.9, -0.09); }, { c: WHITE, r: 0.45 }); },
    vert: (r) => camo(r, [GREY, DARK], 1.1, 0.5, 1),
    horiz: (r) => camo(r, [GREY, DARK], 1.1, 0.5, 1),
  },
  low: {
    hull: [[0, grey], [0.7, dark], [1.9, grey], [3.0, dark], [4.1, grey], [5.4, dark]], belly: blue,
    art: [{ z: [0.7, 1.9], pts: [[0.8, -0.08], [1.88, 0.02], [1.88, 0.16], [0.8, 0.06]], color: white }, { z: [1.9, 3.0], pts: [[1.92, 0.02], [2.95, 0.0], [2.95, 0.1], [2.5, 0.2], [1.92, 0.16]], color: white }],
    wing: [grey, dark], under: blue, tailplane: grey, fin: dark, rudder: [grey],
  },
  fit: (b) => {
    const p = b.props[0]; // blue, white and red, tip first
    b.turned([[0.01, -0.5], [0.09, -0.48], [0.17, -0.41], [0.2, -0.36]], 0x27497f, 0, p);
    b.turned([[0.2, -0.36], [0.245, -0.27], [0.275, -0.19]], white, 0, p);
    b.turned([[0.275, -0.19], [0.3, -0.08], [0.31, 0.06], [0.31, 0.2]], 0xb0281f, 0, p);
    exhausts(b, 0.66, 6, 0.17, (z) => 0.36 + z * 0.03, 0.16);
    b.fairing([ // radiator under the cockpit
      { z: 2.95, w: 0.22, top: -0.5, mid: -0.66, bot: -0.84, kt: 4, kb: 3.5 }, { z: 3.5, w: 0.25, top: -0.48, mid: -0.66, bot: -0.88, kt: 4, kb: 3.5 }, { z: 4.7, w: 0.16, top: -0.36, mid: -0.5, bot: -0.62, kt: 3, kb: 3 },
    ], blue);
    b.box(0.36, 0.26, 0.02, 'inside', 0, -0.68, 2.945);
    for (const s of [-1, 1] as const) {
      b.rod(0.022, 0.5, 'gun', 'z', s * 0.13, 0.355, 0.8);
      b.on(s);
      const q = b.at(0, s, 0.72, 0.0, false);
      b.box(0.34, 0.075, 0.04, 'inside', q.x, q.y + 0.05, q.z + 0.03); // oil coolers in the wing roots
      b.on(0);
    }
    b.strut(V(-3.6, Y + 3.6 * RISE, LE + 0.7), V(-3.6, Y + 3.6 * RISE, LE + 0.1), 0.014, 'steel');
    b.wire(V(0, 0.95, 4.0), V(0, 1.42, 7.5));
  },
};
