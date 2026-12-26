import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, spat, stripeArt, stripes, tapered, tipLight, type Stripe } from './parts';

/**
 * Gee Bee R-6H "Conquistador del Cielo" (1934): 10.44 m span, 8.28 m long. The last and
 * largest Gee Bee, which never finished a race until Francisco Sarabia of Durango bought
 * it and flew from Mexico City to New York without stopping, in May 1939.
 */
const POST = 7.45, LEG = 1.2;
const CREAM = '#efe8d3', INK = '#1c1b1f', cream = 0xefe8d3, shade = 0xdcd4bc, red = 0xa8262a, black = 0x1c1b1f;
const body = sections([
  oval(1.0, 0.78, 0.78, -0.78), oval(1.7, 0.8, 0.82, -0.86), oval(2.8, 0.76, 0.86, -0.84), oval(4.2, 0.58, 0.8, -0.62, 0.02), oval(5.6, 0.34, 0.64, -0.32, 0.08), oval(6.7, 0.16, 0.5, -0.08, 0.14), oval(POST, 0.05, 0.42, 0.04, 0.2),
]);
const W = tapered({ root: 2.35, tipChord: 1.75, tip: 5.22, last: 4.35, sweep: 0.045, round: 0.5 });
const LINES: Stripe[] = [
  { z0: 1.15, z1: 6.4, hi: (z) => 0.12 - (z - 1.15) * 0.012, lo: (z) => -0.08 + (z - 1.15) * 0.02, color: black },
  { z0: 1.15, z1: 6.1, hi: (z) => 0.08 - (z - 1.15) * 0.011, lo: (z) => -0.04 + (z - 1.15) * 0.014, color: red },
];
const HULL: [number, number][] = [[1.0, cream], [1.7, shade], [2.8, cream], [4.2, shade], [5.6, cream], [6.7, shade]];

export const QED: Airframe = {
  key: 'qed', insignia: 'mexico', scale: 1.0, offset: V(0, 1.25, -3.1), body, post: POST, metal: [1.0, 1.65], girth: 1.45, flex: true, civil: true,
  wings: [{ ...W, y: -0.42, le: 1.8, rise: 0.08, thick: 0.11, camber: 0.014, spars: [0.22, 0.68], ribs: ribsAt(0, 4.35, 0.4), taut: true, split: true, aileron: { x0: 2.7, x1: 4.3, chord: 0.34 }, sheet: 2048 }],
  cockpit: { z: 4.0, half: 0.4, width: 0.28, depth: 0.75 },
  crew: [{ z: 5.05, half: 0.36, width: 0.24, depth: 0.65 }],
  canopy: { frame: cream, frames: [3.6, 3.95, 4.5, 5.05], keys: [oval(3.2, 0.22, 0.86, 0.6, 0.68, 2.8, 2), oval(3.6, 0.34, 1.12, 0.58, 0.7, 2.6, 2), oval(4.0, 0.36, 1.2, 0.54, 0.68, 2.4, 2), oval(5.0, 0.3, 1.1, 0.46, 0.6, 2.3, 2), oval(5.9, 0.1, 0.72, 0.42, 0.52, 2, 2)] },
  tail: {
    hingeZ: 6.95, y: 0.28, rudderY: 0.2, thick: 0.08,
    stab: [[0.03, 6.1, 1], [1.0, 6.2], [1.6, 6.5], [1.75, 6.94, 1], [0.03, 6.94, 1]],
    elev: [[0.05, 6.97, 1], [1.75, 6.97, 1], [1.65, 7.3], [1.2, 7.5], [0.4, 7.5], [0.12, 7.32, 1]],
    fin: [[5.9, 0.6, 1], [6.5, 0.9], [6.9, 1.3], [7.2, 1.45], [POST - 0.012, 1.48, 1], [POST - 0.012, 0.05, 1]],
    rudder: [[POST + 0.012, -0.08, 1], [POST + 0.012, 1.48, 1], [POST + 0.35, 1.38], [POST + 0.68, 1.0], [POST + 0.78, 0.5], [POST + 0.62, 0.08], [POST + 0.3, -0.1]],
  },
  muzzles: [V(-0.4, 0.8, 0.8), V(0.4, 0.8, 0.8)],
  prop: { radius: 1.4, z: 0.12, blades: 2 },
  paint: {
    seed: 1939, tape: [CREAM, CREAM],
    top: (r, _w, side) => { r.base({ c: CREAM, r: 0.26 }); if (side > 0) r.text('XB-AKM', 2.85, -1.15, 0.8, INK); }, under: (r, _w, side) => { r.base({ c: CREAM, r: 0.3 }); if (side < 0) r.text('XB-AKM', 2.85, -1.15, 0.8, INK); },
    flank: (r) => { r.base({ c: CREAM, r: 0.26 }); stripes(r, LINES); panels(r, [2.6], []); r.text('Conquistador del Cielo', 3.6, 0.32, 0.27, INK, 'bold 100px "Old English Text MT", "Lucida Blackletter", Georgia, serif'); },
    metal: (r) => { r.base({ c: CREAM, r: 0.24 }); stripes(r, LINES); r.screws(1.6, -1.3, 1.6, 1.3, 0.09); },
    vert: (r) => { r.base({ c: CREAM, r: 0.26 }); ['#1f6b44', '#f6f3e8', '#b22a26'].forEach((c, i) => r.rect(POST + 0.22 * i, 0.4, POST + 0.22 * (i + 1), 1.05, { c })); r.text('XB-AKM', 7.0, 0.82, 0.19, INK); },
    horiz: (r) => r.base({ c: CREAM, r: 0.26 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [cream, shade], under: shade, tailplane: cream, fin: cream, rudder: [0x1f6b44, 0xf6f3e8, 0xb22a26] },
  fit: (b) => {
    b.radial(0.62, 9, 0.75);
    b.turned([[0.56, 0.5], [0.6, 0.36], [0.68, 0.32], [0.77, 0.42], [0.81, 0.66], [0.81, 1.0], [0.79, 1.12]], cream);
    b.rod(0.7, 0.02, 'inside', 'z', 0, 0, 1.0); b.rod(0.16, 0.5, 'steel', 'z', 0, 0, 0.42);
    b.turned([[0.02, -0.26], [0.09, -0.22], [0.13, -0.08], [0.14, 0.12]], 'steel', 0, b.props[0]);
    for (const s of [-1, 1]) { b.box(0.012, 0.3, 0.34, 0x8c5a30, s * 0.815, 0.12, 0.88); b.box(0.014, 0.12, 0.2, 0x3a2a22, s * 0.818, 0.15, 0.86); } // the badge on the cowl
    b.strut(V(0, 0.05, 6.8), V(0, -0.35, 7.2), 0.03, 'steel', 1.6); b.wheel(0, -0.38, 7.24, 0.11, cream);
    for (const s of [-1, 1] as const) {
      const x = s * LEG;
      spat(b, x, -1.42, 1.95, 0.42, cream); b.wheel(x, -1.56, 1.98, 0.34, red);
      b.fairing([oval(1.55, 0.02, -0.4, -1.1), oval(1.8, 0.1, -0.34, -1.3, -0.8, 3.4), oval(2.4, 0.02, -0.38, -1.15)], cream, x);
      b.box(0.02, 0.05, 1.3, red, x + s * 0.235, -1.42, 2.3);
      for (const f of [0.22, 0.68]) { b.wire(V(s * 0.5, 0.66, 1.9 + f), b.at(0, s, 3.2, f, true)); b.wire(V(x, -1.2, 1.95), b.at(0, s, 3.2, f, false)); }
      b.strut(V(s * 0.66, -0.52, 1.3), V(s * 0.76, -0.62, 1.7), 0.06, 0x4a3c32); b.flame(s * 0.78, -0.64, 1.78, 0.5, 0.06);
      tipLight(b, s, 5.0, 0.35);
    }
  },
};
