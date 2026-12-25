import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, sharp, spat, spinner, stripeArt, stripes, type Stripe } from './parts';

/**
 * Cirrus SR22 (2001): 11.7 m span, 7.9 m long. The modern family four-seater:
 * moulded from composites, a glass cockpit, fixed wheels in spats, and a
 * parachute behind the cabin big enough for the whole aeroplane.
 */
const POST = 7.35, COWL = 0.95;
const WHITE = '#f4f5f4', GRAPHITE = '#2f3a44', RED = '#c23327';
const white = 0xf4f5f4, shade = 0xe1e4e4, graphite = 0x2f3a44, red = 0xc23327, WINDOW = 0x1f2930;
const body = sections([
  { z: 0, w: 0.2, top: 0.17, mid: 0, bot: -0.22, kt: 2, kb: 2 },
  { z: 0.14, w: 0.4, top: 0.28, mid: 0, bot: -0.4, kt: 2.2, kb: 2.3 },
  { z: COWL, w: 0.52, top: 0.39, mid: 0, bot: -0.55, kt: 2.4, kb: 2.6 },
  { z: 1.65, w: 0.59, top: 0.5, mid: 0.02, bot: -0.58, kt: 2.4, kb: 2.8 },
  { z: 2.05, w: 0.62, top: 0.72, mid: 0.03, bot: -0.58, kt: 2.3, kb: 2.8 },
  { z: 2.65, w: 0.64, top: 1.0, mid: 0.04, bot: -0.57, kt: 2.3, kb: 2.8 },
  { z: 3.3, w: 0.63, top: 1.06, mid: 0.06, bot: -0.54, kt: 2.3, kb: 2.7 },
  { z: 4.2, w: 0.53, top: 0.94, mid: 0.12, bot: -0.42, kt: 2.2, kb: 2.5 },
  { z: 5.4, w: 0.3, top: 0.63, mid: 0.2, bot: -0.16, kt: 2.1, kb: 2.2 },
  { z: 6.6, w: 0.16, top: 0.5, mid: 0.25, bot: 0, kt: 2, kb: 2 },
  { z: POST, w: 0.05, top: 0.44, mid: 0.29, bot: 0.14, kt: 2, kb: 2 },
]);
const W = cranked([[0, 1.95], [3.1, 2.12], [3.14, 2.06], [5.5, 2.26], [5.84, 2.56]], [[0, 3.42], [5.5, 3.12], [5.84, 3.06]], 0.55);
const LINES: Stripe[] = [
  { z0: 0.3, z1: 7.2, hi: (z) => -0.1 + Math.max(0, z - 1.2) * 0.035, lo: (z) => -0.24 + Math.max(0, z - 1.2) * 0.03, color: graphite },
  { z0: 0.6, z1: 7.0, hi: (z) => -0.27 + Math.max(0, z - 1.2) * 0.03, lo: (z) => -0.32 + Math.max(0, z - 1.2) * 0.031, color: red },
];
const HULL: [number, number][] = [[0, white], [0.14, shade], [COWL, white], [1.65, shade], [2.05, white], [2.65, white], [3.3, shade], [4.2, white], [5.4, shade], [6.6, white]];

export const SR22: Airframe = {
  key: 'sr22', insignia: 'star43', scale: 0.96, offset: V(0, 0.94, -2.9), body, post: POST, metal: [0, COWL], girth: 1.6, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: -0.42, rise: 0.08, thick: 0.13, camber: 0.012, spars: [0.27, 0.72], taut: true, split: true,
    aileron: { x0: 3.5, x1: 5.4, chord: 0.24 }, sheet: 2048,
  }],
  cockpit: { z: 2.4, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 7.05, y: 0.36, rudderY: 0.35, post: 7.36, rake: 0.2, thick: 0.075,
    stab: sharp([0.03, 6.3], [1.9, 6.58], [1.97, 6.68], [1.97, 7.03], [0.03, 7.03]),
    elev: sharp([0.1, 7.07], [1.97, 7.07], [1.97, 7.24], [0.1, 7.42]),
    fin: sharp([5.3, 0.55], [6.2, 0.68], [6.95, 1.88], [7.02, 1.94], [7.62, 1.94], [7.33, 0.2]),
    rudder: sharp([7.37, 0.18], [7.66, 1.94], [7.96, 1.94], [7.8, 0.24]),
  },
  muzzles: [V(-2.1, -0.3, 2.0), V(2.1, -0.3, 2.0)],
  prop: { radius: 0.98, z: -0.08, blades: 3, tip: 0xe9ebe9 },
  paint: {
    seed: 22, tape: [WHITE, WHITE],
    top: (r) => { r.base({ c: WHITE, r: 0.26 }); r.rect(5.0, -3, 6, 1, { c: GRAPHITE, r: 0.26 }); r.rect(4.86, -3, 4.94, 1, { c: RED, r: 0.26 }); },
    under: (r, _, side) => { r.base({ c: WHITE, r: 0.3 }); if (side < 0) r.text('N22WT', 3.6, -1.02, 0.6, GRAPHITE); },
    flank: (r) => {
      r.base({ c: WHITE, r: 0.26 });
      stripes(r, LINES);
      r.text('N22WT', 5.35, 0.09, 0.22, GRAPHITE);
      r.line((c) => { c.moveTo(1.95, -0.42); c.lineTo(3.0, -0.42); c.lineTo(3.1, 0.3); }, 0.014, { c: 'rgba(20,24,28,0.5)' }); // door
      r.line((c) => c.rect(3.75, 0.52, 0.5, 0.3), 0.012, { c: 'rgba(20,24,28,0.4)' }); // parachute hatch
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.26 }); stripes(r, LINES); },
    vert: (r) => {
      r.base({ c: WHITE, r: 0.26 });
      r.fill((c) => { c.moveTo(5, 0.5); c.lineTo(8.2, 1.5); c.lineTo(8.2, 2.2); c.lineTo(5, 2.2); }, { c: GRAPHITE, r: 0.26 });
      r.fill((c) => { c.moveTo(5, 0.4); c.lineTo(8.2, 1.4); c.lineTo(8.2, 1.47); c.lineTo(5, 0.47); }, { c: RED, r: 0.26 });
    },
    horiz: (r) => r.base({ c: WHITE, r: 0.26 }),
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [white, shade, white, shade, white, shade, white, shade, white, red, graphite, graphite, graphite], under: shade, tailplane: white, fin: graphite, rudder: [graphite],
  },
  fit: (b) => {
    b.turned(spinner(0.2, 0.38, 0.1), WINDOW, 0, b.props[0]);
    b.facets([
      ...pane(body, 1.78, 2.6, 0.03, 0.98, 4), ...pane(body, 2.12, 2.98, 1.02, 1.32), ...pane(body, 3.08, 3.72, 0.86, 1.28), ...pane(body, 3.8, 4.25, 0.92, 1.18),
    ], WINDOW);
    b.strut(V(0.16, -0.5, 0.95), V(0.16, -0.66, 1.15), 0.035, 'steel');
    b.strut(V(0, -0.5, 1.0), V(0, -0.98, 0.7), 0.035, white, 1.6);
    spat(b, 0, -0.98, 0.72, 0.2, white);
    b.wheel(0, -1.04, 0.74, 0.19, 0x8b9092);
    b.strut(V(0, 1.0, 3.6), V(0, 1.25, 3.75), 0.008, 'steel');
    for (const s of [-1, 1] as const) {
      b.blob(0.09, 0.06, 0.05, 'inside', s * 0.24, 0.06, 0.09); // cooling inlets
      b.strut(V(s * 0.45, -0.5, 2.75), V(s * 1.28, -0.95, 2.85), 0.035, white, 3);
      spat(b, s * 1.36, -1.0, 2.86, 0.23, white);
      b.wheel(s * 1.36, -1.06, 2.88, 0.21, 0x8b9092);
      b.on(s);
      const p = b.at(0, s, 5.8, 0.35, true);
      b.strut(V(p.x, p.y - 0.04, p.z + 0.02), V(p.x + s * 0.09, p.y + 0.26, p.z + 0.3), 0.025, graphite, 4); // turned-up tip
      b.blob(0.05, 0.045, 0.1, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y - 0.02, p.z - 0.12);
      b.on(0);
    }
  },
};
