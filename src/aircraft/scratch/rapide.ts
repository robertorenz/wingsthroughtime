import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { pane, stripeArt, stripes, tapered, type Stripe } from './parts';

/**
 * De Havilland DH.89 Dragon Rapide (1934): 14.6 m span, 10.5 m long. A plywood
 * airliner for eight, with slender pointed biplane wings, two Gipsy Sixes and
 * the wheels in streamlined trousers.
 */
const POST = 10.0, ENG = 2.0, LOW = -0.5, UP = 1.3, FRONT = 2.0;
const GREEN = '#1f4d3a', SILVER = '#c9cccb', CREAM = '#efe8d4';
const green = 0x1f4d3a, deep = 0x1a4232, silver = 0xc9cccb, shade = 0xb7bcbb, cream = 0xefe8d4, WINDOW = 0x25323a;
const body = sections([
  { z: 0, w: 0.1, top: 0.14, mid: 0.02, bot: -0.1, kt: 2, kb: 2 },
  { z: 0.35, w: 0.32, top: 0.42, mid: 0.04, bot: -0.34, kt: 2, kb: 2 },
  { z: 1.0, w: 0.5, top: 0.86, mid: 0.06, bot: -0.54, kt: 2.3, kb: 2.5 },
  { z: 1.8, w: 0.58, top: 1.1, mid: 0.08, bot: -0.64, kt: 2.7, kb: 3.2 },
  { z: 5.6, w: 0.58, top: 1.1, mid: 0.08, bot: -0.6, kt: 2.8, kb: 3.4 },
  { z: 7.8, w: 0.36, top: 0.9, mid: 0.2, bot: -0.24, kt: 2.5, kb: 3 },
  { z: POST, w: 0.05, top: 0.7, mid: 0.42, bot: 0.16, kt: 2, kb: 2.2 },
]);
const wing = { ...tapered({ root: 1.72, tipChord: 0.7, tip: 7.31, last: 6.2, sweep: 0.05, round: 0.5 }), ribs: ribsAt(0, 6.2, 0.38), spars: [0.16, 0.64], thick: 0.1, camber: 0.026 };
const LINES: Stripe[] = [
  { z0: 0.35, z1: 9.8, hi: (z) => 0.06 + Math.max(0, z - 6) * 0.012, lo: (z) => -0.1 + Math.max(0, z - 6) * 0.03, color: cream },
];
const HULL: [number, number][] = [[0, green], [0.35, deep], [1.0, green], [1.8, deep], [3.6, green], [5.6, deep], [7.8, green]];

export const RAPIDE: Airframe = {
  key: 'rapide', insignia: 'rafA', scale: 0.8, offset: V(0, 1.22, -3.5), body, post: POST, metal: [0, 0.35], girth: 1.5, civil: true, sealed: true,
  wings: [
    { ...wing, y: UP, le: 2.75, rise: 0.045, aileron: { x0: 4.2, x1: 6.2, chord: 0.3 }, sheet: 2048 },
    { ...wing, y: LOW, le: 3.0, rise: 0.045, aileron: { x0: 4.2, x1: 6.2, chord: 0.3 }, sheet: 2048 },
  ],
  cockpit: { z: 2, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 9.35, y: 0.6, rudderY: 0.5, thick: 0.08,
    stab: [[0.04, 8.3, 1], [1.4, 8.5], [2.3, 8.85], [2.5, 9.33, 1], [0.04, 9.33, 1]],
    elev: [[0.1, 9.37, 1], [2.5, 9.37, 1], [2.3, 9.75], [1.5, 9.95], [0.2, 9.95, 1]],
    fin: [[8.2, 0.85, 1], [9.0, 1.15], [9.5, 1.75], [9.8, 1.98], [POST - 0.015, 2.02, 1], [POST - 0.015, 0.3, 1]],
    rudder: [[POST + 0.015, 0.14, 1], [POST + 0.015, 2.02, 1], [POST + 0.3, 1.9], [POST + 0.52, 1.4], [POST + 0.55, 0.8], [POST + 0.38, 0.28], [POST + 0.15, 0.12]],
  },
  muzzles: [V(-3.2, -0.4, 3.0), V(3.2, -0.4, 3.0)],
  prop: { radius: 1.02, z: FRONT - 0.12, x: ENG, y: LOW + 0.14, blades: 2 },
  paint: {
    seed: 89, tape: [SILVER, SILVER],
    top: (r) => r.base({ c: SILVER, r: 0.45, m: 0.2 }),
    under: (r) => r.base({ c: SILVER, r: 0.5, m: 0.2 }),
    flank: (r) => {
      r.base({ c: GREEN, r: 0.35 });
      stripes(r, LINES);
      r.text('G-ADRW', 7.5, 0.16, 0.36, CREAM);
      r.line((c) => c.rect(5.15, -0.5, 0.62, 1.2), 0.025, { c: 'rgba(240,232,212,0.6)' }); // cabin door
    },
    metal: (r) => r.base({ c: GREEN, r: 0.35 }),
    vert: (r) => { r.base({ c: GREEN, r: 0.35 }); r.rect(8, 1.2, 11, 1.36, { c: CREAM, r: 0.35 }); r.rect(8, 1.42, 11, 1.48, { c: CREAM, r: 0.35 }); },
    horiz: (r) => r.base({ c: SILVER, r: 0.45, m: 0.2 }),
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [silver, shade], under: shade, tailplane: silver, fin: green, rudder: [deep],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 0.52, 0.98, 0.05, 0.86), ...pane(body, 1.06, 1.62, 0.05, 0.62), ...pane(body, 1.06, 1.68, 0.72, 1.14), ...pane(body, 0.56, 0.96, 0.95, 1.25, 2),
      ...Array.from({ length: 5 }, (_, i) => pane(body, 2.05 + i * 0.66, 2.52 + i * 0.66, 0.84, 1.22)).flat(),
    ], WINDOW);
    b.strut(V(0, 0.2, 9.4), V(0, -0.2, 9.75), 0.03, shade);
    b.wheel(0, -0.26, 9.8, 0.13, 0x7a7d80);
    for (const p of b.props) b.turned([[0.02, -0.2], [0.09, -0.15], [0.12, -0.04], [0.13, 0.06]], 'alu', 0, p);
    for (const s of [-1, 1] as const) {
      const x = s * ENG, y = LOW + 0.1;
      b.fairing([ // engine, and the trouser below it
        { z: FRONT, w: 0.15, top: y + 0.18, mid: y, bot: y - 0.22, kt: 2.2, kb: 2.2 }, { z: FRONT + 0.3, w: 0.23, top: y + 0.27, mid: y, bot: y - 0.42, kt: 2.6, kb: 2.6 },
        { z: FRONT + 1.0, w: 0.25, top: y + 0.29, mid: y, bot: y - 0.78, kt: 2.6, kb: 2.4 }, { z: FRONT + 1.7, w: 0.25, top: y + 0.27, mid: y, bot: y - 0.92, kt: 2.6, kb: 2.4 },
        { z: FRONT + 2.6, w: 0.2, top: y + 0.2, mid: y, bot: y - 0.62, kt: 2.4, kb: 2.2 }, { z: FRONT + 3.7, w: 0.03, top: y + 0.08, mid: y, bot: y - 0.12, kt: 2, kb: 2 },
      ], green, x);
      b.box(0.2, 0.14, 0.02, 'inside', x, y - 0.24, FRONT + 0.14);
      b.wheel(x, y - 0.84, FRONT + 1.35, 0.34, 0x7a7d80);
      b.rod(0.035, 0.9, 0x4a3c32, 'z', x + s * 0.25, y - 0.3, FRONT + 1.0);
      b.flame(x + s * 0.27, y - 0.3, FRONT + 1.5, 0.4, 0.045);
      b.strut(V(s * 0.08, 0.3, 9.0), V(s * 1.3, 0.58, 9.0), 0.02, shade, 2);
      for (const f of [0.16, 0.64]) {
        const lo = b.at(1, s, 5.1, f, true), up = b.at(0, s, 5.1, f, false), mid = b.at(1, s, ENG, f, true), over = b.at(0, s, ENG, f, false);
        b.strut(lo, up, 0.024, silver, 2.6);
        b.strut(mid, over, 0.024, silver, 2.6);
        b.wire(mid, up); b.wire(over, lo);
        b.wire(V(s * 0.56, 0.9, 3 + 1.7 * f), mid);
      }
      b.wire(b.at(1, s, 5.1, 0.16, true), b.at(0, s, 5.1, 0.64, false));
    }
  },
};
