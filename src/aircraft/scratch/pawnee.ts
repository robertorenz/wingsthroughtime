import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, spinner, straight, stripeArt, stripes, tipLight, type Stripe } from './parts';

/**
 * Piper PA-25 Pawnee (1959): 11.02 m span, 7.49 m long. A crop duster designed to be crashed
 * in: engine first, then the hopper, and the pilot high up behind both. The wing is braced
 * from above. After the maker's drawing and a photograph of a glider tug.
 */
const POST = 6.72;
const WHITE = '#edeeeb', RED = '#b3261e', INK = '#24272a';
const white = 0xedeeeb, shade = 0xd8dbda, red = 0xb3261e, grey = 0x8a9094, black = 0x24272a, WINDOW = 0x2a383f;
const body = sections([
  oval(0, 0.28, 0.2, -0.3), oval(0.14, 0.41, 0.29, -0.43, -0.02, 2.5), oval(1.0, 0.46, 0.42, -0.55, 0, 2.6, 3), oval(2.5, 0.46, 0.6, -0.6, 0, 2.6, 3.4), oval(2.72, 0.45, 0.64, -0.6, 0.02, 2.6, 3.4), oval(3.02, 0.43, 1.1, -0.57, 0.05, 3.4, 3.4), oval(3.68, 0.4, 1.14, -0.5, 0.06, 3.4, 3.4), oval(4.15, 0.36, 0.84, -0.43, 0.08, 2.4, 3.2), oval(5.3, 0.24, 0.64, -0.19, 0.16, 2.4, 3), oval(POST, 0.045, 0.47, 0.08, 0.27),
]);
const LINES: Stripe[] = [
  { z0: 0.4, z1: 6.3, hi: (z) => 0.05 + Math.max(0, z - 4) * 0.02, lo: (z) => -0.07 + Math.max(0, z - 4) * 0.03, color: red },
  { z0: 0.4, z1: 6.0, hi: (z) => -0.1 + Math.max(0, z - 4) * 0.03, lo: (z) => -0.14 + Math.max(0, z - 4) * 0.035, color: grey },
];
const HULL: [number, number][] = [[0, white], [0.14, white], [1.0, shade], [2.5, white], [2.72, white], [3.02, white], [3.68, shade], [4.15, white], [5.3, shade]];
const tips = (r: Parameters<Airframe['paint']['top']>[0]): void => { r.base({ c: WHITE, r: 0.4 }); r.rect(4.95, -3, 5.2, 1, { c: RED, r: 0.4 }); r.rect(4.74, -3, 4.95, 1, { c: '#8a9094', r: 0.4 }); };

export const PAWNEE: Airframe = {
  key: 'pawnee', insignia: 'star43', scale: 0.98, offset: V(0, 1.15, -3), body, post: POST, metal: [0, 1.0], girth: 1.6, flex: true, civil: true, sealed: true,
  wings: [{ ...straight(1.6, 4.95, 5.51, 0.42, 0.34), y: -0.42, le: 1.75, rise: 0.122, ribs: ribsAt(0, 4.95, 0.4), thick: 0.13, camber: 0.028, spars: [0.24, 0.7], split: true, aileron: { x0: 3.0, x1: 4.9, chord: 0.36 }, sheet: 2048 }],
  cockpit: { z: 3.2, half: 0.36, width: 0.3 },
  tail: {
    hingeZ: 6.5, y: 0.42, rudderY: 0.36,
    stab: [[0.03, 5.75, 1], [0.8, 5.84], [1.3, 6.08], [1.45, 6.36], [1.45, 6.485, 1], [0.03, 6.485, 1]],
    elev: [[0.08, 6.515, 1], [1.45, 6.515, 1], [1.38, 6.8], [1.0, 7.0], [0.16, 6.98, 1]],
    fin: [[5.7, 0.56, 1], [6.15, 0.94], [6.4, 1.32], [6.708, 1.5, 1], [6.708, 0.12, 1]],
    rudder: [[6.732, 0.08, 1], [6.732, 1.5, 1], [6.95, 1.44], [7.16, 1.1], [7.2, 0.6], [7.06, 0.12]],
  },
  muzzles: [V(-1.7, -0.2, 1.7), V(1.7, -0.2, 1.7)],
  prop: { radius: 1.07, z: -0.1, blades: 2, tip: 0xb3261e },
  paint: {
    seed: 25, tape: ['#f6f7f4', '#f6f7f4'],
    top: (r, _, side) => { tips(r); r.rect(0.5, -1.55, 1.0, -0.1, { c: INK, r: 0.85 }); if (side > 0) r.text('N25BM', 3.0, -0.85, 0.55, INK); },
    under: (r, _, side) => { tips(r); if (side < 0) r.text('N25BM', 3.0, -0.85, 0.55, INK); },
    flank: (r) => { r.base({ c: WHITE, r: 0.42 }); r.rect(1.0, 0.3, 2.62, 3, { c: INK, r: 0.8 }); stripes(r, LINES); r.text('N25BM', 5.05, 0.04, 0.24, RED); r.text('PAWNEE', 4.4, 0.36, 0.12, INK); r.stain(1.4, -0.3, 2.4, -0.2, 0.2, '70,60,50', 0.3); },
    metal: (r) => { r.base({ c: WHITE, r: 0.38 }); r.rect(0.3, 0.2, 2, 3, { c: INK, r: 0.8 }); stripes(r, LINES); },
    vert: (r) => { r.base({ c: WHITE, r: 0.42 }); r.fill((c) => { c.moveTo(6.1, 0.4); c.lineTo(6.9, 1.6); c.lineTo(7.3, 1.6); c.lineTo(6.5, 0.4); }, { c: RED, r: 0.4 }); },
    horiz: (r) => r.base({ c: WHITE, r: 0.42 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade, white, shade, white, shade, red], under: shade, tailplane: white, fin: red, rudder: [white] },
  fit: (b) => {
    b.turned(spinner(0.17, 0.28, 0.1), 'alu', 0, b.props[0]);
    b.facets([...pane(body, 2.76, 3.0, 0.05, 0.62, 2), ...pane(body, 3.0, 3.36, 0.6, 1.14), ...pane(body, 3.42, 3.7, 0.6, 1.1), ...pane(body, 3.78, 4.08, 0.5, 1.0)], WINDOW);
    b.box(0.46, 0.05, 0.5, black, 0, 0.6, 2.05); // hopper lid
    b.box(0.24, 0.1, 0.03, 'inside', 0, -0.33, 0.1); b.strut(V(0.2, -0.5, 0.8), V(0.2, -0.7, 0.95), 0.03, 'steel');
    b.blob(0.05, 0.06, 0.06, 0xb0202a, 0, 1.19, 3.5);
    b.box(0.12, 0.18, 0.28, 'steel', 0, -0.7, 2.2); b.rod(0.18, 0.02, 'alu', 'z', 0, -0.72, 2.02); // pump, turned by a windmill
    b.strut(V(0, 0.1, 6.4), V(0, -0.16, 6.72), 0.026, 'steel', 1.6); b.wheel(0, -0.2, 6.78, 0.12, black);
    for (const s of [-1, 1] as const) {
      b.blob(0.1, 0.07, 0.05, 'inside', s * 0.24, 0.02, 0.1);
      b.strut(V(s * 0.36, -0.5, 1.5), V(s * 1.02, -1.14, 1.7), 0.04, white, 1.6); b.strut(V(s * 0.36, -0.52, 2.2), V(s * 1.02, -1.14, 1.74), 0.03, white, 1.6);
      b.wheel(s * 1.1, -1.16, 1.72, 0.27, white);
      b.wire(V(s * 0.8, 0.42, 6.3), V(0, 1.25, 6.5));
      b.on(s);
      for (const [x, f] of [[2.75, 0.22], [2.75, 0.66]]) b.strut(V(s * 0.42, 0.5, f < 0.4 ? 2.1 : 2.62), b.at(0, s, x, f, true), 0.032, white, 2.4);
      b.strut(V(s * 1.55, 0.28, 2.18), b.at(0, s, 1.55, 0.4, true), 0.016, white);
      const a = b.at(0, s, 0.8, 0.95, false), z = b.at(0, s, 4.7, 0.95, false);
      b.strut(V(a.x, a.y - 0.15, a.z + 0.14), V(z.x, z.y - 0.15, z.z + 0.14), 0.02, 'steel'); // spray bar
      for (let i = 0; i < 8; i++) { const p = b.at(0, s, 1.0 + i * 0.52, 0.95, false); b.rod(0.018, 0.1, 'brass', 'y', p.x, p.y - 0.2, p.z + 0.14); if (i % 3 === 0) b.strut(p, V(p.x, p.y - 0.15, p.z + 0.14), 0.013, 'steel'); }
      b.on(0); tipLight(b, s, 5.3, 0.35);
    }
  },
};
