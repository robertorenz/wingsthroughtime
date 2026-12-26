import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, ring, seams, sharp, sixPod, spinner, stripeArt, stripes, sweptFin, type Stripe } from './parts';

/**
 * Cessna 310 (1954; first flew in 1953): 10.67 m span, 8.23 m long. Fuel in two "tuna tanks"
 * on the wingtips, flat engines close to the wing, and a nose like a fighter's. Shown as
 * the Air Force's U-3A, the Blue Canoe, after a photograph of 58-2107.
 */
const POST = 7.5, METAL = 1.4, ENG = 1.75, LOW = -0.38, RISE = 0.087, ENGY = LOW + ENG * RISE + 0.1, TIP = 5.05;
const WHITE = '#f1f2ee', BLUE = '#1c3a63', RED = '#b22a30';
const white = 0xf1f2ee, blue = 0x1c3a63, deep = 0x173152, shade = 0xdde1df, WINDOW = 0x4f6a72;
const body = sections([
  oval(0, 0.05, -0.1, -0.22), oval(0.45, 0.3, 0.08, -0.4, -0.15), oval(METAL, 0.5, 0.33, -0.53, -0.08, 2.1, 2.4), oval(1.95, 0.58, 0.44, -0.56, -0.02, 2.2, 2.6), oval(2.65, 0.62, 0.93, -0.58, 0.02, 2.4, 2.8), oval(3.4, 0.61, 1.0, -0.58, 0.04, 2.4, 2.8), oval(4.6, 0.5, 0.8, -0.46, 0.08, 2.3, 2.8), oval(6.2, 0.27, 0.55, -0.14, 0.18, 2.2, 2.4), oval(POST, 0.06, 0.43, 0.12, 0.28),
]);
const W = cranked([[0, 2.55], [1.2, 2.75], [TIP, 3.1]], [[0, 4.62], [1.2, 4.58], [TIP, 4.2]], 0.42);
const LINES: Stripe[] = [{ z0: 1.8, z1: 7.4, hi: (z) => 0.1 + Math.max(0, z - 5) * 0.02, lo: (z) => 0.06 + Math.max(0, z - 5) * 0.02, color: white }];
const HULL: [number, number][] = [[0, blue], [0.45, blue], [METAL, blue], [1.95, white], [2.65, white], [3.4, shade], [4.6, white], [6.2, shade]];

export const C310: Airframe = {
  key: 'c310', insignia: 'star43', scale: 0.94, offset: V(0, 1.02, -3.4), body, post: POST, metal: [0, METAL], girth: 1.5, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: LOW, rise: RISE, thick: 0.14, camber: 0.014, spars: [0.26, 0.7], taut: true, split: true, aileron: { x0: 3.1, x1: 4.85, chord: 0.32 }, top: { x: 4.0, f: 0.46, r: 0.3 }, under: { x: 4.0, f: 0.46, r: 0.3 }, sheet: 2048 }],
  cockpit: { z: 2.8, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 7.32, y: 0.36, stab: sharp([0.05, 6.55], [2.55, 6.85], [2.6, 7.305], [0.05, 7.305]), elev: sharp([0.12, 7.335], [2.6, 7.335], [2.55, 7.6], [0.12, 7.78]),
    ...sweptFin(7.48, 0.4, 0.1, [0.14, 1.95], [[5.5, 0.62], [6.5, 0.76], [7.05, 1.95]], [[8.08, 1.95], [8.2, 0.5], [8.0, 0.18]]),
  },
  side: { z: 5.0, y: 0.0, r: 0.2 },
  retract: { x: 1.75, y: -1.24, z: 3.75, r: 0.25, top: -0.3, door: blue, leg: 0.05, third: { y: -1.26, z: 1.2, r: 0.2, top: -0.5 } },
  muzzles: [V(-2.9, -0.05, 2.7), V(2.9, -0.05, 2.7)],
  prop: { radius: 1.03, z: 1.52, x: ENG, y: ENGY, blades: 2, tip: 0xe0b32e },
  paint: {
    seed: 310, tape: [WHITE, WHITE],
    top: (r, _, side) => { r.base({ c: BLUE, r: 0.36 }); if (side > 0) r.text('USAF', 3.75, -0.8, 0.5, WHITE); }, under: (r, _, side) => { r.base({ c: BLUE, r: 0.42 }); if (side < 0) r.text('USAF', 3.75, -0.8, 0.5, WHITE); },
    flank: (r) => { r.base({ c: WHITE, r: 0.33 }); r.fill((c) => { c.moveTo(1, 0.06); c.lineTo(5, 0.06); c.lineTo(7.6, 0.12); c.lineTo(7.6, -3); c.lineTo(1, -3); }, { c: BLUE, r: 0.35 }); r.rect(1.2, 0.02, 2.0, 3, { c: BLUE, r: 0.4 }); seams(r, [2.0, 5.6], []); stripes(r, LINES); r.text('U.S. AIR FORCE', 2.75, -0.12, 0.17, WHITE); },
    metal: (r) => { r.base({ c: BLUE, r: 0.36 }); seams(r, [0.75], []); },
    vert: (r) => { r.base({ c: WHITE, r: 0.35 }); r.rect(5, 1.1, 9, 3, { c: BLUE, r: 0.35 }); r.text('82107', 7.52, 1.35, 0.24, WHITE); r.rect(5, 1.02, 9, 1.07, { c: RED, r: 0.35 }); },
    horiz: (r) => r.base({ c: BLUE, r: 0.36 }),
  },
  low: { hull: HULL, belly: blue, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [blue, deep], under: deep, tailplane: blue, fin: blue, rudder: [blue] },
  fit: (b) => {
    for (const p of b.props) b.turned(spinner(0.18, 0.36, 0.1), 'alu', 0, p);
    b.facets([...pane(body, 2.02, 2.62, 0.05, 0.95), ...pane(body, 2.72, 3.24, 0.72, 1.18), ...pane(body, 3.32, 3.86, 0.74, 1.18), ...pane(body, 3.96, 4.5, 0.78, 1.12)], WINDOW);
    b.strut(V(0, 1.0, 3.6), V(0, 1.38, 3.85), 0.01, 'steel'); b.blob(0.05, 0.07, 0.06, 0xb0202a, 0, 2.0, 7.7);
    for (const s of [-1, 1] as const) {
      b.on(s);
      sixPod(b, s * ENG, ENGY, 1.6, 3.3, blue, 0.94);
      for (const q of [-1, 1]) b.rod(0.05, 0.5, 0x6d6a66, 'z', s * ENG + q * 0.24, ENGY + 0.1, 4.75); // augmenter tubes: the exhaust leaves behind the wing
      const p = b.at(0, s, TIP - 0.02, 0.45, true), y = p.y - 0.02, x = s * 5.06;
      b.fairing([ring(2.1, 0.05, y), ring(2.35, 0.19, y), ring(2.95, 0.275, y), ring(3.7, 0.275, y), ring(4.5, 0.17, y), ring(5.1, 0.03, y)], blue, x); // tuna tank
      b.blob(0.1, 0.1, 0.12, s < 0 ? 0xb0202a : 0x2f8f56, x, y, 2.12);
      b.on(0);
    }
  },
};
