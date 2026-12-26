import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, ring, seams, sharp, spinner, stripeArt, stripes, tipLight, turboPod, type Stripe } from './parts';

/**
 * FMA I.A. 50 Guaraní II (1963): 19.53 m span, 14.86 m long. The first aircraft built in
 * Latin America to fly across the Atlantic: a square-sided cabin for fifteen, two
 * turboprops, one tall swept fin, tip tanks, and a black nose for the radar.
 */
const POST = 13.35, ENG = 2.75, Y = -0.5, RISE = 0.085, TIP = 9.51, podY = Y + ENG * RISE + 0.16, podZ = 2.95;
const WHITE = '#f2f3ef', GREY = '#b5bec2', INK = '#1d2126';
const white = 0xf2f3ef, shade = 0xdfe2df, blue = 0x1f4f8c, grey = 0xb5bec2, black = 0x23272a, WINDOW = 0x25323a;
const body = sections([
  oval(0, 0.06, -0.1, -0.26), oval(0.5, 0.36, 0.16, -0.54, -0.16), oval(1.5, 0.64, 0.42, -0.8, -0.1, 2.2, 2.4), oval(2.4, 0.78, 0.6, -0.92, -0.04, 2.5, 3), oval(3.2, 0.84, 1.14, -0.96, 0, 3, 3.6), oval(4.4, 0.85, 1.2, -0.96, 0.02, 3.2, 4), oval(8.6, 0.84, 1.18, -0.9, 0.04, 3.2, 4), oval(11.0, 0.5, 1.02, -0.22, 0.36, 2.5, 2.6), oval(POST, 0.12, 0.84, 0.42, 0.64),
]);
const W = cranked([[0, 4.35], [ENG, 4.45], [TIP, 5.35]], [[0, 7.2], [ENG, 7.1], [TIP, 6.6]], 0.6);
const up = (z: number): number => Math.max(0, z - 9) * 0.05;
const LINES: Stripe[] = [
  { z0: 0.75, z1: 13.0, hi: (z) => 0.0 + up(z), lo: (z) => -0.16 + up(z) * 1.5, color: blue },
  { z0: 1.0, z1: 12.4, hi: (z) => -0.2 + up(z) * 1.6, lo: (z) => -0.25 + up(z) * 1.75, color: 0x74acd6 },
  { z0: 1.6, z1: 11.6, hi: () => -0.52, lo: () => -4, color: grey },
];
const HULL: [number, number][] = [[0, black], [0.5, black], [1.05, white], [1.5, shade], [2.4, white], [3.2, white], [4.4, shade], [8.6, white], [11.0, shade]];

export const GUARANI: Airframe = {
  key: 'guarani', insignia: 'argentina', scale: 0.7, offset: V(0, 1.15, -5.0), body, post: POST, metal: [0, 1.05], girth: 2.05, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: Y, rise: RISE, thick: 0.15, camber: 0.012, spars: [0.26, 0.7], taut: true, cuts: [...W.cuts, 5.8], aileron: { x0: 6.0, x1: 9.2, chord: 0.4 }, top: { x: 7.6, f: 0.47, r: 0.5 }, under: { x: 7.6, f: 0.47, r: 0.5 }, sheet: 2048 }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 13.55, y: 0.82, rudderY: 0.85, post: 13.2, rake: 0.42, thick: 0.13,
    stab: sharp([0.05, 11.35], [3.1, 12.75], [3.25, 12.95], [3.25, 13.52], [0.05, 13.52]),
    elev: sharp([0.2, 13.56], [3.25, 13.56], [3.2, 13.9], [0.2, 14.15]),
    fin: sharp([9.3, 1.1], [10.8, 1.34], [12.75, 3.98], [14.0, 3.98], [13.18, 0.75]),
    rudder: sharp([13.22, 0.8], [14.0, 3.8], [14.72, 3.8], [14.25, 0.85]),
  },
  side: { z: 10.3, y: 0.02, r: 0.3 },
  retract: { x: ENG, y: -1.75, z: 6.1, r: 0.34, top: -0.5, door: white, leg: 0.08, third: { y: -1.78, z: 1.9, r: 0.28, top: -0.7 }, more: [{ x: ENG + 0.4, y: -1.75, z: 6.1, r: 0.34, top: -0.5 }] },
  muzzles: [V(-4.6, -0.1, 4.7), V(4.6, -0.1, 4.7)],
  prop: { radius: 1.3, z: podZ - 0.1, x: ENG, y: podY, blades: 3, tip: 0xd9ae35 },
  paint: {
    seed: 33, tape: [WHITE, WHITE],
    top: (r) => { r.base({ c: '#ccd3d5', r: 0.36, m: 0.3 }); seams(r, [1.6, 4.6, 7.0], []); r.rect(ENG - 0.4, -9, ENG + 0.4, 1, { c: '#8d969a', r: 0.5 }); }, under: (r) => r.base({ c: GREY, r: 0.4, m: 0.3 }),
    flank: (r) => { r.base({ c: WHITE, r: 0.32 }); stripes(r, LINES); seams(r, [2.5, 4.3, 8.8], []); r.text('FUERZA AEREA ARGENTINA', 6.4, 0.98, 0.22, INK); r.text('II BRIGADA AEREA', 6.4, 0.78, 0.13, INK); r.text('F-33', 2.95, 0.16, 0.3, INK); r.line((c) => c.rect(8.35, -0.55, 0.72, 1.4), 0.04, { c: 'rgba(20,24,28,0.5)' }); },
    metal: (r) => { r.base({ c: '#1f2326', r: 0.5 }); },
    vert: (r) => { r.base({ c: WHITE, r: 0.32 }); ['#74acd6', '#f7f7f2', '#74acd6'].forEach((c, i) => r.rect(12.35, 2.5 - i * 0.18, 13.3, 2.68 - i * 0.18, { c })); r.fill((c) => { c.moveTo(9, 0.9); c.lineTo(10.8, 1.34); c.lineTo(12.75, 3.98); c.lineTo(13.05, 3.98); c.lineTo(11.0, 1.2); c.lineTo(9, 0.7); }, { c: INK }); },
    horiz: (r) => { r.base({ c: '#ccd3d5', r: 0.36, m: 0.3 }); r.line((c) => { c.moveTo(0, -11.3); c.lineTo(3.2, -12.8); }, 0.3, { c: INK, r: 0.6 }); },
  },
  low: { hull: HULL, belly: grey, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES.slice(0, 2).map((l) => ({ ...l, z0: 1.5 }))), wing: [0xccd3d5, 0xbcc5c8], under: grey, tailplane: 0xccd3d5, fin: white, rudder: [shade] },
  fit: (b) => {
    b.facets([...pane(body, 2.5, 3.12, 0.04, 0.55), ...pane(body, 2.55, 3.18, 0.62, 1.02), ...pane(body, 3.3, 3.8, 0.88, 1.14), ...[4.7, 5.25, 6.2, 6.75, 7.7].flatMap((z) => pane(body, z, z + 0.42, 0.96, 1.2))], WINDOW);
    for (const p of b.props) b.turned(spinner(0.24, 0.5, 0.12), 'alu', 0, p);
    b.strut(V(0, 1.18, 4.6), V(0, 1.6, 4.8), 0.02, white, 2.6); b.blob(0.08, 0.07, 0.1, 0xb0202a, 0, 1.24, 6.0);
    for (const s of [-1, 1] as const) {
      b.on(s);
      turboPod(b, s * ENG, podY, podZ, 0.98, white);
      const p = b.at(0, s, TIP - 0.05, 0.5, true), y = p.y - 0.04;
      b.fairing([ring(p.z - 1.5, 0.03, y), ring(p.z - 0.9, 0.2, y), ring(p.z - 0.1, 0.26, y), ring(p.z + 0.7, 0.2, y), ring(p.z + 1.6, 0.03, y)], white, s * TIP); // tip tank
      b.on(0); tipLight(b, s, 9.3, 0.1, 1.2);
    }
  },
};
