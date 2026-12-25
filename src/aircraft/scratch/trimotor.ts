import { type Airframe, type Builder } from './assemble';
import { V, ribsAt, sections } from './kit';
import { pane, ridges, stripeArt, stripes, tapered, type Stripe } from './parts';

/**
 * Ford Trimotor (1926): 22.6 m span, 15.2 m long. The "Tin Goose": Henry
 * Ford's corrugated airliner, with a thick cantilever wing over the cabin,
 * three bare radials and wheels hung below the outer two.
 */
const POST = 14.5, NOSE = 1.3, LE = 3.3, HIGH = 1.52, RISE = 0.045, ENG = 2.75, HUNG = -0.3, FRONT = 2.75;
const ALU = { c: '#c0c5c7', r: 0.36, m: 0.6 }, NAVY = '#1d3f66';
const alu = 0xc3c8ca, shade = 0xaeb5b8, navy = 0x1d3f66, red = 0xb3372a, WINDOW = 0x1f2930;
const body = sections([
  { z: 0.75, w: 0.4, top: 0.4, mid: 0, bot: -0.42, kt: 2, kb: 2 },
  { z: NOSE, w: 0.6, top: 0.56, mid: 0, bot: -0.72, kt: 2.5, kb: 3 },
  { z: 2.0, w: 0.74, top: 0.74, mid: 0, bot: -0.95, kt: 3, kb: 4.5 },
  { z: 2.7, w: 0.79, top: 1.32, mid: 0, bot: -1.02, kt: 4, kb: 5 },
  { z: 3.4, w: 0.8, top: 1.48, mid: 0, bot: -1.04, kt: 4.5, kb: 5 },
  { z: 8.6, w: 0.78, top: 1.48, mid: 0, bot: -0.98, kt: 4.5, kb: 5 },
  { z: 11.6, w: 0.48, top: 1.22, mid: 0.15, bot: -0.42, kt: 3.5, kb: 4 },
  { z: POST, w: 0.08, top: 0.95, mid: 0.5, bot: 0.1, kt: 2.4, kb: 2.6 },
]);
const W = tapered({ root: 4.0, tipChord: 2.3, tip: 11.28, last: 10.5, sweep: 0.05, round: 0.42 });
const LINES: Stripe[] = [
  { z0: NOSE, z1: 14.2, hi: (z) => 0.2 + Math.max(0, z - 9) * 0.02, lo: (z) => -0.16 + Math.max(0, z - 9) * 0.03, color: navy },
  { z0: 1.6, z1: 13.8, hi: (z) => -0.24 + Math.max(0, z - 9) * 0.035, lo: (z) => -0.33 + Math.max(0, z - 9) * 0.04, color: red },
];
const HULL: [number, number][] = [[0.75, navy], [NOSE, alu], [2.0, shade], [2.7, alu], [3.4, shade], [5.2, alu], [7.0, shade], [8.6, alu], [11.6, shade]];

/** Nine bare cylinders round a crankcase. */
const star = (b: Builder, x: number, y: number, z: number): void => {
  b.rod(0.24, 0.42, 'steel', 'z', x, y, z + 0.08);
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9 + Math.PI / 2, p = (r: number) => V(x + r * Math.cos(a), y + r * Math.sin(a), z);
    b.strut(p(0.2), p(0.56), 0.085, 'cylinder');
    b.strut(V(x + 0.4 * Math.cos(a + 0.2), y + 0.4 * Math.sin(a + 0.2), z + 0.1), V(x + 0.34 * Math.cos(a + 0.2), y + 0.34 * Math.sin(a + 0.2), z + 0.42), 0.03, 0x4a3c32);
  }
};

export const TRIMOTOR: Airframe = {
  key: 'trimotor', insignia: 'star30', scale: 0.57, offset: V(0, 1.1, -3.7), body, post: POST, metal: [0.75, NOSE], girth: 2.3, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: HIGH, le: LE, rise: RISE, thick: 0.17, camber: 0.016, spars: [0.28, 0.68], ribs: ribsAt(0, 10.5, 0.75), taut: true, split: true,
    aileron: { x0: 6.6, x1: 10.3, chord: 0.62 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 13.6, y: 0.98, rudderY: 0.8, thick: 0.15,
    stab: [[0.05, 11.9, 1], [2.6, 12.25], [3.45, 12.8], [3.55, 13.57, 1], [0.05, 13.57, 1]],
    elev: [[0.15, 13.63, 1], [3.55, 13.63, 1], [3.35, 14.2], [2.4, 14.5], [0.3, 14.6, 1]],
    fin: [[11.9, 1.1, 1], [13.0, 1.75], [13.7, 2.35], [14.1, 2.5], [POST - 0.02, 2.52, 1], [POST - 0.02, 0.4, 1]],
    rudder: [[POST + 0.02, 0.1, 1], [POST + 0.02, 2.52, 1], [POST + 0.45, 2.4], [POST + 0.8, 1.9], [POST + 0.85, 1.1], [POST + 0.6, 0.35], [POST + 0.3, 0.1]],
  },
  muzzles: [V(-4.6, 1.5, LE), V(4.6, 1.5, LE)],
  prop: { radius: 1.4, z: 0.02, blades: 2, outer: { x: ENG, y: HUNG, z: FRONT - 0.42 } },
  paint: {
    seed: 1926, tape: ['#c0c5c7', '#c0c5c7'],
    top: (r, _, side) => { r.base(ALU); ridges(r, true, 0.2); if (side > 0) r.text('NC1926', 5.4, -2.5, 1.5, NAVY); },
    under: (r, _, side) => { r.base(ALU); ridges(r, true, 0.2); if (side < 0) r.text('NC1926', 6.6, -2.5, 1.5, NAVY); },
    flank: (r) => {
      r.base(ALU);
      ridges(r, false, 0.12);
      stripes(r, LINES);
      r.text('WINGS THROUGH TIME', 6.2, 1.12, 0.3, NAVY);
      r.line((c) => c.rect(9.0, -0.85, 0.8, 1.7), 0.04, { c: '#20262b', a: 0.7 }); // cabin door
    },
    metal: (r) => r.base({ c: NAVY, r: 0.4 }),
    vert: (r) => { r.base(ALU); ridges(r, false, 0.15); r.rect(11, 1.55, 16, 1.95, { c: NAVY, r: 0.4, m: 0 }); r.rect(11, 1.38, 16, 1.48, { c: '#b3372a', r: 0.4, m: 0 }); },
    horiz: (r) => { r.base(ALU); ridges(r, true, 0.15); },
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [alu, shade], under: shade, tailplane: alu, fin: alu, rudder: [navy],
  },
  fit: (b) => {
    star(b, 0, 0, 0.42);
    b.facets([
      ...pane(body, 2.1, 2.66, 0.05, 0.72), ...pane(body, 2.78, 3.35, 0.74, 1.16),
      ...Array.from({ length: 6 }, (_, i) => pane(body, 3.7 + i * 0.86, 4.26 + i * 0.86, 0.78, 1.16)).flat(),
    ], WINDOW);
    b.strut(V(0, 0.1, 13.7), V(0, -0.5, 14.0), 0.05, shade);
    b.wheel(0, -0.58, 14.05, 0.22, 0x7a7d80);
    for (const p of b.props) b.turned([[0.02, -0.16], [0.09, -0.13], [0.12, -0.05], [0.13, 0.06]], 'steel', 0, p);
    for (const s of [-1, 1] as const) {
      const x = s * ENG, hub = V(s * 2.62, -1.9, FRONT + 0.95);
      star(b, x, HUNG, FRONT);
      const n = (z: number, r: number) => ({ z: FRONT + z, w: r, top: HUNG + r, mid: HUNG, bot: HUNG - r, kt: 2, kb: 2 });
      b.fairing([n(0.15, 0.26), n(0.35, 0.44), n(0.9, 0.46), n(1.6, 0.34), n(2.3, 0.05)], alu, x);
      // ---- engine bearers, then the legs below them
      for (const [z, q] of [[0.5, 0.35], [1.3, 1.9]]) for (const d of [-0.3, 0.3]) b.strut(V(x + d, HUNG + 0.2, FRONT + z), V(x + d * 2.2, HIGH - 0.05, LE + 0.2 + q), 0.045, shade, 2);
      b.strut(V(x, HUNG - 0.4, FRONT + 0.8), hub, 0.085, shade, 1.6);
      b.strut(V(s * 0.74, -0.9, 3.3), hub, 0.05, shade, 2);
      b.strut(V(s * 0.74, -0.9, 5.0), hub, 0.05, shade, 2);
      b.strut(V(s * 0.74, -0.3, 3.3), V(x, HUNG - 0.1, FRONT + 0.9), 0.045, shade, 2);
      b.wheel(s * 2.88, -1.92, FRONT + 0.95, 0.52, 0x7a7d80);
      b.flame(x + s * 0.4, HUNG - 0.3, FRONT + 0.9, 0.45, 0.05);
      b.strut(V(s * 0.1, 0.35, 12.9), V(s * 1.9, 0.94, 12.9), 0.04, shade, 2);
      b.on(s);
      const p = b.at(0, s, 10.9, 0.3, true);
      b.blob(0.08, 0.08, 0.16, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
