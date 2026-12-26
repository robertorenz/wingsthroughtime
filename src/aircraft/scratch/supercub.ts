import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, spinner, straight, stripeArt, stripes, tipLight, type Stripe } from './parts';

/**
 * Piper PA-18 Super Cub (1949): 10.73 m span, 6.88 m long. The Cub with twice the engine, a
 * closed cowl and flaps, on the fat tyres that let it land on a river bank.
 */
const POST = 6.2, COWL = 0.95;
const WHITE = '#f1f0ea', RED = '#a6202b', INK = '#1d1f22';
const white = 0xf1f0ea, shade = 0xdedfd9, red = 0xa6202b, black = 0x1d1f22;
const body = sections([
  oval(0, 0.24, 0.17, -0.28), oval(0.12, 0.35, 0.26, -0.42, -0.02, 2.4), oval(COWL, 0.39, 0.32, -0.53, 0, 2.8), oval(1.15, 0.38, 0.33, -0.55, 0, 3.4), oval(3.15, 0.37, 0.36, -0.5, 0, 3.4),
  oval(3.5, 0.34, 0.8, -0.45, 0.02, 2.6, 3.2), oval(4.6, 0.24, 0.66, -0.24, 0.1, 2.5, 3), oval(5.5, 0.12, 0.57, 0, 0.24, 2.3, 2.6), oval(POST, 0.035, 0.52, 0.17, 0.33),
]);
const LINES: Stripe[] = [
  { z0: 0.35, z1: 5.9, hi: (z) => 0.12 + Math.max(0, z - 3) * 0.02, lo: (z) => 0 + Math.max(0, z - 3) * 0.045, color: red },
  { z0: 0.5, z1: 5.4, hi: (z) => -0.05 + Math.max(0, z - 3) * 0.05, lo: (z) => -0.09 + Math.max(0, z - 3) * 0.055, color: red },
];
const HULL: [number, number][] = [[0, white], [0.12, white], [COWL, shade], [1.15, white], [3.15, shade], [3.5, white], [4.6, shade], [5.5, white]];

export const SUPERCUB: Airframe = {
  key: 'supercub', insignia: 'star43', scale: 0.95, offset: V(0, 0.95, -2.75), body, post: POST, metal: [0, COWL], girth: 1.2, civil: true,
  wings: [{ ...straight(1.6, 4.8, 5.365, 0.42, 0.34), y: 0.86, le: 1.45, rise: 0.017, thick: 0.13, camber: 0.03, spars: [0.2, 0.66], ribs: ribsAt(0, 4.8, 0.4), aileron: { x0: 2.9, x1: 4.75, chord: 0.36 }, split: true, sheet: 2048 }],
  cockpit: { z: 1.95, half: 0.36, width: 0.31, depth: 0.62 }, crew: [{ z: 2.78, half: 0.34, width: 0.31, depth: 0.62 }],
  canopy: {
    frame: white, clear: true, frames: [1.5, 2.36, 3.1],
    keys: [oval(1.05, 0.35, 0.36, 0.22, 0.28, 3.2, 2), oval(1.5, 0.375, 0.84, 0.22, 0.28, 3.6, 2), oval(3.1, 0.37, 0.87, 0.22, 0.28, 3.6, 2), oval(3.52, 0.335, 0.8, 0.22, 0.28, 2.8, 2)],
  },
  tail: {
    hingeZ: 6.0, y: 0.42, rudderY: 0.4,
    stab: [[0.04, 5.2, 1], [0.7, 5.28], [1.3, 5.56], [1.46, 5.88], [1.46, 5.98, 1], [0.04, 5.98, 1]],
    elev: [[0.1, 6.02, 1], [1.46, 6.02, 1], [1.4, 6.34], [1.0, 6.56], [0.15, 6.52, 1]],
    fin: [[5.2, 0.6, 1], [5.6, 0.86], [5.85, 1.34], [6.02, 1.55], [6.188, 1.6, 1], [6.188, 0.2, 1]],
    rudder: [[6.212, 0.14, 1], [6.212, 1.6, 1], [6.42, 1.56], [6.72, 1.22], [6.78, 0.66], [6.6, 0.2]],
  },
  muzzles: [V(-1.6, 0.82, 1.3), V(1.6, 0.82, 1.3)],
  prop: { radius: 0.96, z: -0.1, blades: 2, tip: 0xe9e6dc },
  paint: {
    seed: 1949, tape: ['#fbfaf5', '#fbfaf5'],
    top: (r, _, side) => { r.base({ c: WHITE, r: 0.5 }); r.rect(4.75, -3, 6, 1, { c: RED, r: 0.5 }); if (side > 0) r.text('N18BM', 3.1, -0.85, 0.62, INK); },
    under: (r, _, side) => { r.base({ c: WHITE, r: 0.5 }); if (side < 0) r.text('N18BM', 3.3, -0.85, 0.66, INK); },
    flank: (r) => { r.base({ c: WHITE, r: 0.5 }); stripes(r, LINES); r.text('N18BM', 4.85, -0.1, 0.17, INK); },
    metal: (r) => { r.base({ c: WHITE, r: 0.38 }); stripes(r, LINES); r.text('SUPER CUB', 0.62, 0.17, 0.09, RED); },
    vert: (r) => { r.base({ c: WHITE, r: 0.5 }); r.fill((c) => { c.moveTo(5.3, 0.62); c.lineTo(6.4, 1.6); c.lineTo(6.4, 1.2); c.lineTo(5.8, 0.62); }, { c: RED, r: 0.45 }); },
    horiz: (r) => r.base({ c: WHITE, r: 0.5 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade, white, shade, white, shade, red], under: white, tailplane: white, fin: red, rudder: [white] },
  fit: (b) => {
    b.turned(spinner(0.16, 0.3, 0.1), white, 0, b.props[0]);
    b.box(0.2, 0.09, 0.03, 'inside', 0, -0.3, 0.09); b.strut(V(0.16, -0.5, 0.75), V(0.16, -0.66, 0.9), 0.028, 'steel');
    b.strut(V(0, 0.95, 2.6), V(0, 1.3, 2.8), 0.008, 'steel');
    for (const s of [-1, 1] as const) {
      b.blob(0.09, 0.06, 0.05, 'inside', s * 0.21, 0.03, 0.09);
      for (const z of [1.2, 2.05]) b.strut(V(s * 0.32, -0.5, z), V(s * 0.9, -1.12, 1.4), 0.03, white, 1.6);
      b.strut(V(0, -0.7, 1.4), V(s * 0.88, -1.12, 1.4), 0.026, black);
      b.wheel(s * 1.0, -1.12, 1.4, 0.32, white); // soft tundra tyres
      b.wire(V(s * 0.75, 0.42, 5.85), V(0, 1.35, 6.05)); b.wire(V(s * 0.75, 0.42, 5.85), V(0, 0.14, 6.0));
      b.on(s);
      for (const [z, f] of [[1.6, 0.2], [1.85, 0.66]]) b.strut(V(s * 0.35, -0.48, z), b.at(0, s, 2.85, f, false), 0.03, white, 2.2);
      b.strut(V(s * 0.95, -0.2, 1.68), b.at(0, s, 1.75, 0.4, false), 0.014, white);
      b.on(0); tipLight(b, s, 5.2, 0.35);
    }
    b.strut(V(0, 0.2, 6.0), V(0, -0.02, 6.35), 0.022, 'steel'); b.wheel(0, -0.05, 6.4, 0.1, black);
  },
};
