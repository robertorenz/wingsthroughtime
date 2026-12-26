import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, straight, stripeArt, stripes, tipLight, type Stripe } from './parts';

/**
 * Tonatiuh MX-1 (1980): 10 m span, 7 m long. Named after the sun god of the Aztecs and
 * built by the Mexican Navy with engineers of the Polytechnic, who had rebuilt a Super Cub
 * and thought they could do as well. White with a navy blue stripe is a guess.
 */
const POST = 6.4, COWL = 1.05;
const WHITE = '#eef0ec', NAVY = 0x1d3a63, INK = '#1d2a3f', white = 0xeef0ec, shade = 0xd6dad6, WINDOW = 0x25323a;
const body = sections([
  oval(0, 0.24, 0.16, -0.3), oval(0.12, 0.38, 0.26, -0.44), oval(COWL, 0.42, 0.36, -0.56, 0, 2.6, 2.8), oval(1.5, 0.42, 0.46, -0.6, 0, 3, 4), oval(1.95, 0.42, 1.06, -0.6, 0.02, 3.4, 5), oval(3.5, 0.41, 1.02, -0.54, 0.04, 3.2, 5), oval(4.3, 0.29, 0.66, -0.36, 0.08, 3, 5), oval(5.4, 0.16, 0.42, -0.14, 0.12, 3, 5), oval(POST, 0.04, 0.3, 0.02, 0.16, 4, 5),
]);
const LINES: Stripe[] = [
  { z0: 0.2, z1: 6.2, hi: (z) => 0.1 - Math.max(0, z - 2) * 0.012, lo: (z) => -0.1 + Math.max(0, z - 2) * 0.012, color: NAVY },
  { z0: 0.4, z1: 6.0, hi: (z) => -0.14 + Math.max(0, z - 2) * 0.016, lo: (z) => -0.19 + Math.max(0, z - 2) * 0.018, color: 0xd9a52a },
];
const HULL: [number, number][] = [[0, white], [0.12, white], [COWL, shade], [1.5, white], [1.95, white], [3.5, shade], [4.3, white], [5.4, shade]];

export const TONATIUH: Airframe = {
  key: 'tonatiuh', insignia: 'mexico', scale: 1.03, offset: V(0, 1.25, -2.6), body, post: POST, metal: [0, COWL], girth: 1.6, flex: true, civil: true, sealed: true,
  wings: [{ ...straight(1.6, 4.65, 5.0, 0.3, 0.25), y: 1.08, le: 1.6, rise: 0.02, ribs: ribsAt(0, 4.65, 0.36), thick: 0.13, camber: 0.024, spars: [0.22, 0.68], taut: true, aileron: { x0: 2.8, x1: 4.6, chord: 0.36 }, top: { x: 3.9, f: 0.48, r: 0.36 }, under: { x: 3.9, f: 0.48, r: 0.36 }, sheet: 2048 }],
  cockpit: { z: 2.4, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 6.0, y: 0.2, rudderY: 0.14, thick: 0.07,
    stab: [[0.03, 5.25, 1], [0.8, 5.35], [1.35, 5.65], [1.5, 5.988, 1], [0.03, 5.988, 1]],
    elev: [[0.05, 6.012, 1], [1.5, 6.012, 1], [1.42, 6.35], [1.0, 6.5], [0.4, 6.5], [0.12, 6.34, 1]],
    fin: [[5.1, 0.4, 1], [5.7, 0.8], [6.05, 1.3], [POST - 0.012, 1.38, 1], [POST - 0.012, 0.05, 1]],
    rudder: [[POST + 0.012, -0.06, 1], [POST + 0.012, 1.38, 1], [POST + 0.3, 1.3], [POST + 0.52, 0.9], [POST + 0.58, 0.4], [POST + 0.44, 0.0]],
  },
  muzzles: [V(-1.4, 1.02, 1.6), V(1.4, 1.02, 1.6)],
  prop: { radius: 0.96, z: -0.1, blades: 2, tip: 0xd9ae35 },
  side: { z: 4.65, y: 0.0, r: 0.2 },
  paint: {
    seed: 1980, tape: [WHITE, WHITE],
    top: (r) => { r.base({ c: WHITE, r: 0.36 }); r.rect(4.5, -9, 6, 2, { c: '#1d3a63', r: 0.36 }); }, under: (r) => { r.base({ c: WHITE, r: 0.4 }); r.rect(4.5, -9, 6, 2, { c: '#1d3a63', r: 0.36 }); },
    flank: (r) => { r.base({ c: WHITE, r: 0.36 }); stripes(r, LINES); r.text('MARINA', 3.7, -0.32, 0.18, INK); r.text('MX-1', 5.4, 0.16, 0.18, INK); r.line((c) => c.rect(2.05, -0.5, 0.85, 1.4), 0.025, { c: 'rgba(20,24,28,0.5)' }); },
    metal: (r) => { r.base({ c: WHITE, r: 0.32 }); stripes(r, LINES); r.screws(COWL - 0.05, -1, COWL - 0.05, 1, 0.08); },
    vert: (r) => { // the sun, on navy blue
      r.base({ c: '#1d3a63', r: 0.36 }); r.fill((c) => { for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12, q = i % 2 ? 0.14 : 0.25; c.lineTo(6.3 + q * Math.cos(a), 0.86 + q * Math.sin(a)); } }, { c: '#d9a52a' });
      r.fill((c) => c.arc(6.3, 0.86, 0.1, 0, 7), { c: '#f0ecdc' });
    },
    horiz: (r) => r.base({ c: WHITE, r: 0.36 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, shade, white, shade, white, shade, white, NAVY], under: shade, tailplane: white, fin: NAVY, rudder: [NAVY] },
  fit: (b) => {
    b.turned([[0.02, -0.26], [0.1, -0.2], [0.16, -0.08], [0.19, 0.08]], 0xd9ae35, 0, b.props[0]);
    b.facets([...pane(body, 1.54, 1.92, 0.05, 0.95), ...pane(body, 2.02, 2.72, 0.7, 1.22), ...pane(body, 2.82, 3.4, 0.7, 1.18), ...pane(body, 3.6, 4.1, 0.2, 0.9)], WINDOW);
    b.box(0.3, 0.12, 0.03, 'inside', 0, -0.36, 0.11); b.rod(0.035, 0.3, 'steel', 'y', 0.16, -0.62, 0.95);
    b.strut(V(0, 0.0, 5.8), V(0, -0.4, 6.2), 0.025, 'steel', 1.5); b.wheel(0, -0.44, 6.24, 0.1, white);
    for (const s of [-1, 1] as const) {
      b.blob(0.1, 0.08, 0.05, 'inside', s * 0.2, 0.02, 0.05);
      b.wheel(s * 0.95, -1.16, 1.5, 0.3, white);
      b.strut(V(s * 0.4, -0.54, 1.4), V(s * 0.88, -1.14, 1.5), 0.045, NAVY, 2); b.strut(V(s * 0.4, -0.54, 2.2), V(s * 0.88, -1.14, 1.54), 0.028, NAVY, 2);
      b.on(s);
      for (const f of [0.22, 0.68]) b.strut(V(s * 0.42, -0.5, 1.95 + (f > 0.5 ? 0.35 : 0)), b.at(0, s, 2.6, f, false), 0.034, white, 2.4);
      b.on(0); tipLight(b, s, 4.85);
    }
  },
};
