import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, seams, sharp, spinner, stripeArt, stripes, turboPod, type Stripe } from './parts';

/**
 * De Havilland Canada DHC-6 Twin Otter (1965): 19.8 m span, 15.8 m long. The
 * bush plane with two turboprops: at home on a beach, a glacier or a mountain
 * strip, and here in the red, white and yellow that shows up on snow.
 */
const POST = 14.9, ENG = 2.7, HIGH = 1.45, LE = 5.0;
const WHITE = '#f1f2ee', RED = '#c2321f', YELLOW = '#efb21e';
const white = 0xf1f2ee, shade = 0xdee0db, red = 0xc2321f, yellow = 0xefb21e, WINDOW = 0x25323a;
const body = sections([
  { z: 0, w: 0.12, top: -0.12, mid: -0.24, bot: -0.36, kt: 2, kb: 2 },
  { z: 0.5, w: 0.42, top: 0.14, mid: -0.2, bot: -0.58, kt: 2.1, kb: 2.2 },
  { z: 2.0, w: 0.66, top: 0.42, mid: -0.08, bot: -0.84, kt: 2.4, kb: 2.8 },
  { z: 2.9, w: 0.76, top: 0.62, mid: 0, bot: -0.92, kt: 2.7, kb: 3.4 },
  { z: 3.6, w: 0.84, top: 1.2, mid: 0.06, bot: -0.95, kt: 3, kb: 4 },
  { z: 4.3, w: 0.87, top: 1.36, mid: 0.08, bot: -0.96, kt: 3.4, kb: 4.2 },
  { z: 9.6, w: 0.87, top: 1.36, mid: 0.08, bot: -0.94, kt: 3.4, kb: 4.2 },
  { z: 12.4, w: 0.52, top: 1.24, mid: 0.34, bot: -0.3, kt: 3, kb: 3.2 },
  { z: POST, w: 0.1, top: 1.06, mid: 0.74, bot: 0.42, kt: 2.2, kb: 2.4 },
]);
const W = cranked([[0, LE], [9.8, LE], [9.91, LE + 0.12]], [[0, LE + 1.98], [9.8, LE + 1.98], [9.91, LE + 1.9]], 0.75);
const LINES: Stripe[] = [
  { z0: 0.5, z1: 14.6, hi: (z) => -0.02 + Math.max(0, z - 9.6) * 0.02, lo: (z) => -0.42 + Math.max(0, z - 9.6) * 0.075, color: red },
  { z0: 0.7, z1: 14.2, hi: (z) => 0.12 + Math.max(0, z - 9.6) * 0.012, lo: (z) => 0.02 + Math.max(0, z - 9.6) * 0.018, color: yellow },
];
const HULL: [number, number][] = [[0, 0x2b2e31], [0.5, white], [2.0, shade], [2.9, white], [3.6, shade], [4.3, white], [7.0, shade], [9.6, white], [12.4, shade]];

export const TWINOTTER: Airframe = {
  key: 'twinotter', insignia: 'star43', scale: 0.62, offset: V(0, 1.02, -4.3), body, post: POST, metal: [0, 0.7], girth: 2.2, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: HIGH, rise: 0.045, thick: 0.16, camber: 0.02, spars: [0.25, 0.7], taut: true, split: true,
    aileron: { x0: 5.8, x1: 9.6, chord: 0.45 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 14.5, y: 1.35, rudderY: 1.0, post: 14.95, rake: 0.18, thick: 0.17,
    stab: sharp([0.05, 13.1], [3.1, 13.2], [3.1, 14.46], [0.05, 14.46]),
    elev: sharp([0.2, 14.54], [3.1, 14.54], [3.1, 15.0], [0.2, 15.15]),
    fin: sharp([11.2, 1.2], [12.8, 1.5], [14.5, 4.3], [15.5, 4.3], [14.9, 0.75]),
    rudder: sharp([14.96, 0.6], [15.58, 4.3], [16.2, 4.3], [15.85, 0.65]),
  },
  muzzles: [V(-4, 1.5, LE), V(4, 1.5, LE)],
  prop: { radius: 1.28, z: 3.62, x: ENG, y: HIGH + 0.02, blades: 3, tip: 0xefb21e },
  paint: {
    seed: 6, tape: [WHITE, WHITE],
    top: (r, _, side) => { r.base({ c: RED, r: 0.38 }); r.rect(0, -4, 3.6, 2, { c: WHITE, r: 0.38 }); r.rect(3.6, -4, 3.85, 2, { c: YELLOW, r: 0.38 }); if (side > 0) r.text('C-GOTR', 6.9, -1.4, 0.95, WHITE); },
    under: (r, _, side) => { r.base({ c: WHITE, r: 0.42 }); if (side < 0) r.text('C-GOTR', 6.9, -1.4, 0.95, RED); },
    flank: (r) => {
      r.base({ c: WHITE, r: 0.36 });
      stripes(r, LINES);
      seams(r, [3.6, 8.4, 11.0], []);
      r.text('POLAR AIR', 6.3, -0.33, 0.24, WHITE);
      r.text('C-GOTR', 11.4, 0.36, 0.32, RED);
      r.line((c) => c.rect(8.75, -0.85, 0.85, 1.6), 0.035, { c: 'rgba(20,24,28,0.55)' });
    },
    metal: (r) => { r.base({ c: '#2b2e31', r: 0.5 }); r.rect(0.46, -4, 2, 4, { c: WHITE, r: 0.36 }); stripes(r, LINES); },
    vert: (r) => { r.base({ c: RED, r: 0.36 }); r.rect(10, 1.95, 17, 2.1, { c: YELLOW, r: 0.36 }); r.rect(10, 0, 17, 1.95, { c: WHITE, r: 0.36 }); },
    horiz: (r) => { r.base({ c: RED, r: 0.38 }); r.rect(0, -16, 0.9, 0, { c: WHITE, r: 0.38 }); },
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [white, shade, white, shade, yellow, red, 0xb02c1b, red, 0xb02c1b, red, 0xb02c1b, red, red, red], under: shade, tailplane: red, fin: red, rudder: [red],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.98, 3.56, 0.04, 0.46), ...pane(body, 3.02, 3.62, 0.52, 0.98), ...pane(body, 3.7, 4.25, 0.84, 1.18),
      ...Array.from({ length: 6 }, (_, i) => pane(body, 4.6 + i * 0.68, 5.02 + i * 0.68, 0.94, 1.2, 2)).flat(), ...pane(body, 10.0, 10.4, 0.94, 1.2, 2),
    ], WINDOW);
    for (const p of b.props) b.turned(spinner(0.23, 0.42, 0.1), 'alu', 0, p);
    b.strut(V(0, -0.7, 1.9), V(0, -1.62, 1.8), 0.07, 'alu');
    b.wheel(0, -1.72, 1.8, 0.33, 0x8b9092);
    b.strut(V(0, 1.4, 8.0), V(0, 1.85, 8.3), 0.012, 'steel');
    b.blob(0.08, 0.09, 0.1, 0xb0202a, 0, 4.38, 15.4);
    for (const s of [-1, 1] as const) {
      b.fairing([ // step on the fuselage that carries the leg
        { z: 6.2, w: 0.1, top: -0.6, mid: -0.75, bot: -0.9, kt: 2, kb: 2 }, { z: 7.0, w: 0.34, top: -0.5, mid: -0.75, bot: -1.0, kt: 2.4, kb: 2.4 }, { z: 8.0, w: 0.32, top: -0.5, mid: -0.75, bot: -1.0, kt: 2.4, kb: 2.4 }, { z: 9.0, w: 0.06, top: -0.65, mid: -0.75, bot: -0.85, kt: 2, kb: 2 },
      ], white, s * 0.92);
      b.strut(V(s * 1.0, -0.8, 7.4), V(s * 1.72, -1.55, 7.45), 0.1, white, 2);
      b.wheel(s * 1.86, -1.62, 7.45, 0.44, 0x8b9092);
      b.on(s);
      b.strut(V(s * 1.1, -0.68, 7.1), b.at(0, s, 4.7, 0.4, false), 0.065, white, 2.4);
      turboPod(b, s * ENG, HIGH + 0.02, 3.72, 0.92, white);
      const p = b.at(0, s, 9.86, 0.15, true);
      b.blob(0.08, 0.08, 0.15, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y - 0.1, p.z);
      b.on(0);
    }
  },
};
