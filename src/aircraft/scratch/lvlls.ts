import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, sharp, spinner, stripeArt, stripes, sweptFin, tipLight, type Stripe } from './parts';

/**
 * Piper PA-28-140 Cherokee Cruiser LV-LLS (1974, c/n 28-7425277): 9.14 m span, 7.15 m long.
 * Shape after the PA-28-140 three-view drawing; the blue and black band is that of a photographed
 * sister, G-SCPL, because the one known picture of LV-LLS could not be opened. Colours are a guess.
 */
const POST = 6.13, COWL = 1.03;
const WHITE = '#f3f3ee', BLUE = '#4f9cc9', INK = '#1d2127';
const white = 0xf3f3ee, shade = 0xdfe2e1, blue = 0x4f9cc9, black = 0x1d2127, WINDOW = 0x25323a;
const body = sections([
  oval(0, 0.3, 0.17, -0.3), oval(0.12, 0.43, 0.2, -0.44, -0.04, 2.6), oval(COWL, 0.51, 0.32, -0.55, -0.02, 2.9, 3), oval(1.25, 0.54, 0.39, -0.56, 0, 2.8, 3), oval(1.85, 0.55, 0.72, -0.56, 0.02, 2.6, 3), oval(2.35, 0.55, 0.77, -0.56, 0.03, 2.6, 3), oval(3.1, 0.5, 0.7, -0.51, 0.04, 2.5, 3), oval(4.2, 0.34, 0.57, -0.36, 0.07, 2.4, 2.8), oval(5.3, 0.18, 0.44, -0.22, 0.1, 2.3, 2.5), oval(POST, 0.05, 0.33, -0.1, 0.12),
]);
const W = cranked([[0.3, 1.36], [1.24, 1.71], [4.34, 1.71], [4.57, 1.95]], [[0.3, 3.29], [4.34, 3.29], [4.57, 3.1]], 0.42);
const LINES: Stripe[] = [
  { z0: 0.1, z1: 5.5, hi: () => 0.14, lo: () => 0.06, color: blue },
  { z0: 0.1, z1: 5.75, hi: () => 0.045, lo: () => -0.02, color: black },
];
const HULL: [number, number][] = [[0, white], [0.12, white], [COWL, shade], [1.25, white], [1.85, white], [2.35, shade], [3.1, white], [4.2, shade], [5.3, white]];

export const LVLLS: Airframe = {
  key: 'lvlls', insignia: 'star43', scale: 1.04, offset: V(0, 1.05, -2.9), body, post: POST, metal: [0, COWL], girth: 1.4, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: -0.4, rise: 0.122, thick: 0.15, camber: 0.014, spars: [0.4, 0.75], taut: true, split: true, aileron: { x0: 2.7, x1: 4.3, chord: 0.28 }, sheet: 2048 }],
  cockpit: { z: 2.1, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 6.5, y: 0.13, elev: sharp([0.05, 6.0], [1.46, 6.0], [1.52, 6.12], [1.52, 6.66], [1.46, 6.76], [0.05, 6.76]),
    ...sweptFin(6.13, 0.1, 0.284, [-0.04, 1.56], [[4.95, 0.42], [5.4, 0.52], [6.27, 1.56]], [[6.86, 1.52], [6.57, 0.3], [6.52, -0.04]]),
  },
  muzzles: [V(-1.9, -0.2, 1.6), V(1.9, -0.2, 1.6)],
  prop: { radius: 0.94, z: -0.1, blades: 2, tip: 0xe9e6dc },
  paint: {
    seed: 28, tape: [WHITE, WHITE],
    top: (r, _, side) => { r.base({ c: WHITE, r: 0.33 }); r.rect(0.6, -1.6, 0.95, -0.25, { c: '#2b2d2f', r: 0.8 }); if (side > 0) r.text('LV-LLS', 2.9, -0.8, 0.55, INK); },
    under: (r, _, side) => { r.base({ c: WHITE, r: 0.4 }); if (side < 0) r.text('LV-LLS', 2.9, -0.8, 0.55, INK); },
    flank: (r) => { r.base({ c: WHITE, r: 0.33 }); seams(r, [1.2, 3.35], []); stripes(r, LINES); r.text('LV-LLS', 4.2, -0.17, 0.25, BLUE); },
    metal: (r) => { r.base({ c: WHITE, r: 0.33 }); stripes(r, LINES); },
    vert: (r) => {
      r.base({ c: WHITE, r: 0.33 });
      const band = (a: number, b: number, c0: string) => r.fill((c) => { c.moveTo(5.15 + a, 0.1); c.lineTo(5.15 + b, 0.1); c.lineTo(5.15 + b + 1.3, 1.7); c.lineTo(5.15 + a + 1.3, 1.7); }, { c: c0, r: 0.35 });
      band(0.06, 0.25, BLUE); band(0.27, 0.44, INK);
      for (let y = 0.3; y < 1.5; y += 0.13) r.line((c) => { c.moveTo(6.18 + (y - 0.1) * 0.292, y); c.lineTo(8, y); }, 0.018, { c: 'rgba(30,34,38,0.35)' });
    },
    horiz: (r) => r.base({ c: WHITE, r: 0.35 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade], under: shade, tailplane: white, fin: blue, rudder: [white] },
  fit: (b) => {
    b.turned(spinner(0.18, 0.3, 0.09), white, 0, b.props[0]);
    b.facets([...pane(body, 1.27, 1.8, 0.05, 0.95), ...pane(body, 1.87, 2.38, 0.8, 1.22), ...pane(body, 2.46, 3.05, 0.8, 1.2)], WINDOW);
    b.blob(0.09, 0.09, 0.04, 0xe8ecec, 0, -0.27, 0.02); b.strut(V(0.18, -0.48, 0.85), V(0.18, -0.66, 1.0), 0.028, 'steel');
    b.strut(V(0, -0.48, 0.62), V(0, -0.95, 0.58), 0.035, 'alu'); b.wheel(0, -0.99, 0.58, 0.2, white);
    b.strut(V(0, 0.7, 3.0), V(0, 1.05, 3.4), 0.009, 'steel'); b.blob(0.05, 0.06, 0.06, 0xb0202a, 0, 1.6, 6.42);
    for (const s of [-1, 1] as const) {
      b.box(0.24, 0.13, 0.05, 'inside', s * 0.27, 0.0, 0.07);
      b.strut(V(s * 1.52, -0.32, 2.45), V(s * 1.52, -0.92, 2.48), 0.045, 'alu'); b.wheel(s * 1.52, -0.97, 2.48, 0.22, white);
      tipLight(b, s, 4.48, 0.3);
    }
  },
};
