import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, sharp, spinner, stripeArt, stripes, sweptFin, tipLight, type Stripe } from './parts';

/**
 * Cessna 188 AGwagon (1966; first flew in 1965): 12.7 m span, 8 m long. Cessna's crop duster,
 * one strut to each low wing and a thousand litres in the nose. After Cessna's drawing and
 * photographs of C-GSWZ and of one at work.
 */
const POST = 7.2;
const RED = '#c22a2a', NAVY = '#21345e', WHITE = '#f1f1ec';
const red = 0xc22a2a, deep = 0xa82323, navy = 0x21345e, white = 0xf1f1ec, shade = 0xdcdfdc, black = 0x23272b, WINDOW = 0x2a383f;
const body = sections([
  oval(0, 0.23, 0.2, -0.28), oval(0.14, 0.4, 0.3, -0.46, -0.02, 2.4), oval(1.1, 0.48, 0.42, -0.62, 0, 2.6, 3), oval(2.75, 0.5, 0.62, -0.66, 0, 2.6, 3.2), oval(3.0, 0.49, 0.7, -0.65, 0.02, 2.6, 3.2), oval(3.42, 0.44, 1.26, -0.62, 0.05, 3.2, 3.2), oval(4.05, 0.42, 1.3, -0.56, 0.06, 3.2, 3.2), oval(4.75, 0.36, 0.82, -0.46, 0.08, 2.4, 3), oval(6.0, 0.21, 0.56, -0.2, 0.14, 2.3, 2.7), oval(POST, 0.05, 0.42, 0.04, 0.24),
]);
const W = cranked([[0.3, 1.8], [3.3, 1.85], [6.35, 2.12]], [[0.3, 3.5], [3.3, 3.5], [6.35, 3.2]], 0.45);
const LINES: Stripe[] = [
  { z0: 3.0, z1: 7.1, hi: (z) => 0.36 - (z - 3) * 0.05, lo: (z) => 0.12 - (z - 3) * 0.005, color: navy },
  { z0: 3.0, z1: 7.1, hi: (z) => 0.12 - (z - 3) * 0.005, lo: (z) => 0.06 - (z - 3) * 0.002, color: white },
];
const HULL: [number, number][] = [[0, red], [0.14, red], [1.1, deep], [2.75, red], [3.0, red], [3.42, white], [4.05, white], [4.75, red], [6.0, deep]];

export const AGWAGON: Airframe = {
  key: 'agwagon', insignia: 'star43', scale: 0.92, offset: V(0, 1.15, -3.2), body, post: POST, metal: [0, 1.1], girth: 1.75, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: -0.46, rise: 0.13, thick: 0.13, camber: 0.026, spars: [0.26, 0.7], taut: true, split: true, aileron: { x0: 3.9, x1: 6.1, chord: 0.32 }, sheet: 2048 }],
  cockpit: { z: 3.6, half: 0.36, width: 0.3 },
  tail: {
    hingeZ: 6.95, y: 0.3, stab: sharp([0.04, 6.2], [1.62, 6.45], [1.65, 6.935], [0.04, 6.935]), elev: sharp([0.12, 6.965], [1.65, 6.965], [1.62, 7.25], [0.12, 7.4]),
    ...sweptFin(7.15, 0.3, 0.08, [0.06, 1.82], [[5.0, 0.68], [6.1, 0.84], [6.45, 1.06], [6.8, 1.82]], [[7.58, 1.82], [7.68, 0.4], [7.52, 0.1]]),
  },
  muzzles: [V(-1.8, -0.2, 1.7), V(1.8, -0.2, 1.7)],
  prop: { radius: 1.09, z: -0.1, blades: 2, tip: 0xe9e6dc },
  paint: {
    seed: 188, tape: [WHITE, WHITE],
    top: (r, _, side) => { r.base({ c: WHITE, r: 0.38 }); r.rect(5.75, -3, 7, 1, { c: RED, r: 0.38 }); r.rect(5.55, -3, 5.68, 1, { c: NAVY, r: 0.38 }); if (side > 0) r.text('N188BM', 3.7, -0.85, 0.6, NAVY); }, under: (r, _, side) => { r.base({ c: WHITE, r: 0.42 }); if (side < 0) r.text('N188BM', 3.7, -0.85, 0.6, NAVY); },
    flank: (r) => { r.base({ c: RED, r: 0.38 }); r.rect(3.02, 0.4, 5, 4, { c: WHITE, r: 0.38 }); seams(r, [1.2, 3.0, 5.0], []); stripes(r, LINES); r.text('N188BM', 5.45, -0.12, 0.25, WHITE); r.stain(1.6, -0.4, 2.8, -0.2, 0.2, '60,60,50', 0.3); },
    metal: (r) => { r.base({ c: RED, r: 0.36 }); r.rect(0.2, 0.22, 2, 3, { c: '#2b2d2f', r: 0.8 }); },
    vert: (r) => { r.base({ c: WHITE, r: 0.38 }); r.text('AG', 6.98, 1.25, 0.3, RED); r.rect(5, 0.42, 9, 0.56, { c: NAVY, r: 0.38 }); }, horiz: (r) => r.base({ c: WHITE, r: 0.38 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade, white, shade, white, shade, white, red], under: shade, tailplane: white, fin: white, rudder: [shade] },
  fit: (b) => {
    b.turned(spinner(0.2, 0.36, 0.1), 'alu', 0, b.props[0]);
    b.facets([...pane(body, 3.04, 3.38, 0.05, 0.6, 2), ...pane(body, 3.1, 3.5, 0.68, 1.14), ...pane(body, 3.56, 4.06, 0.6, 1.14), ...pane(body, 4.16, 4.64, 0.5, 1.05)], WINDOW);
    b.box(0.5, 0.05, 0.5, deep, 0, 0.62, 2.35); b.blob(0.05, 0.06, 0.06, 0xb0202a, 0, 1.36, 3.8);
    b.box(0.28, 0.1, 0.03, 'inside', 0, -0.35, 0.11); b.strut(V(0.18, -0.56, 0.9), V(0.18, -0.76, 1.05), 0.03, 'steel');
    b.box(0.12, 0.18, 0.28, 'steel', 0, -0.78, 2.5); b.rod(0.18, 0.02, 'alu', 'z', 0, -0.8, 2.32);
    b.strut(V(0, 1.33, 3.6), V(0, 1.8, 7.0), 0.007, 'steel'); // cable from cabin to fin
    b.strut(V(0, 0.06, 6.9), V(0, -0.26, 7.25), 0.028, 'steel', 1.6); b.wheel(0, -0.3, 7.3, 0.14, black);
    for (const s of [-1, 1] as const) {
      b.blob(0.1, 0.07, 0.05, 'inside', s * 0.26, 0.04, 0.11);
      b.strut(V(s * 0.38, -0.56, 1.95), V(s * 1.08, -1.32, 1.85), 0.04, white, 3.2); b.wheel(s * 1.18, -1.36, 1.85, 0.28, white);
      b.on(s);
      b.strut(V(s * 0.46, 0.46, 2.55), b.at(0, s, 3.25, 0.36, true), 0.042, red, 2.4);
      const a = b.at(0, s, 0.9, 0.95, false), z = b.at(0, s, 5.6, 0.95, false);
      b.strut(V(a.x, a.y - 0.15, a.z + 0.14), V(z.x, z.y - 0.15, z.z + 0.14), 0.02, 'steel');
      for (let i = 0; i < 10; i++) { const p = b.at(0, s, 1.0 + i * 0.5, 0.95, false); b.rod(0.018, 0.1, 'brass', 'y', p.x, p.y - 0.2, p.z + 0.14); if (i % 3 === 0) b.strut(p, V(p.x, p.y - 0.15, p.z + 0.14), 0.013, 'steel'); }
      b.on(0); tipLight(b, s, 6.28, 0.2);
    }
  },
};
