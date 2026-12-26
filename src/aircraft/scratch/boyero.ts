import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, straight, stripeArt, stripes, tipLight, type Stripe } from './parts';

/**
 * FMA 20 El Boyero (1940): 11.5 m span, 7.1 m long. The Shepherd: a red club aeroplane
 * for two side by side, with a flat-four in front, a wing on top, and yellow struts.
 */
const POST = 6.55, COWL = 1.1;
const RED = '#b5231f', red = 0xb5231f, deep = 0xa01e1b, yellow = 0xe0b13a, YELLOW = '#e0b13a', WINDOW = 0x28343b;
const body = sections([
  oval(0, 0.3, 0.2, -0.3), oval(0.12, 0.42, 0.28, -0.42), oval(COWL, 0.5, 0.36, -0.56, 0, 2.6, 2.8), oval(1.55, 0.54, 0.46, -0.6, 0, 3, 4), oval(2.05, 0.55, 1.04, -0.6, 0.02, 3.4, 5), oval(3.0, 0.54, 1.02, -0.58, 0.02, 3.2, 5), oval(4.0, 0.4, 0.68, -0.42, 0.06, 3, 5), oval(5.3, 0.22, 0.44, -0.18, 0.1, 3, 5), oval(POST, 0.04, 0.28, 0.0, 0.14, 4, 5),
]);
const LINES: Stripe[] = [
  { z0: 0.3, z1: 6.4, hi: (z) => 0.12 - Math.max(0, z - 2) * 0.012, lo: (z) => 0.07 - Math.max(0, z - 2) * 0.012, color: yellow },
  { z0: 0.3, z1: 6.2, hi: (z) => 0.02 - Math.max(0, z - 2) * 0.01, lo: (z) => -0.03 - Math.max(0, z - 2) * 0.01, color: yellow },
];
const HULL: [number, number][] = [[0, red], [0.12, red], [COWL, deep], [1.55, red], [2.05, red], [3.0, deep], [4.0, red], [5.3, deep]];

export const BOYERO: Airframe = {
  key: 'boyero', insignia: 'argentina', scale: 0.98, offset: V(0, 1.25, -2.6), body, post: POST, metal: [0, COWL], girth: 1.6, flex: true, civil: true, sealed: true,
  wings: [{ ...straight(1.62, 4.9, 5.75, 0.5, 0.4), y: 1.06, le: 1.7, rise: 0.022, ribs: ribsAt(0, 4.9, 0.36), thick: 0.12, camber: 0.022, spars: [0.2, 0.68], aileron: { x0: 3.1, x1: 4.85, chord: 0.36 }, sheet: 2048, split: true }],
  cockpit: { z: 2.4, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 6.15, y: 0.18, rudderY: 0.12,
    stab: [[0.03, 5.35, 1], [0.8, 5.42], [1.35, 5.7], [1.5, 6.138, 1], [0.03, 6.138, 1]],
    elev: [[0.05, 6.162, 1], [1.5, 6.162, 1], [1.4, 6.5], [1.0, 6.7], [0.4, 6.7], [0.12, 6.52, 1]],
    fin: [[5.4, 0.36, 1], [5.9, 0.7], [6.25, 1.12], [POST - 0.012, 1.24, 1], [POST - 0.012, 0.04, 1]],
    rudder: [[POST + 0.012, -0.08, 1], [POST + 0.012, 1.24, 1], [POST + 0.26, 1.16], [POST + 0.48, 0.8], [POST + 0.54, 0.36], [POST + 0.4, 0.0]],
  },
  muzzles: [V(-1.4, 1.0, 1.7), V(1.4, 1.0, 1.7)],
  prop: { radius: 0.92, z: -0.1 },
  paint: {
    seed: 1940, tape: [RED, RED],
    top: (r, _w, side) => { r.base({ c: RED, r: 0.32 }); if (side > 0) r.text('LV-ZGP', 3.1, -1.05, 0.72, YELLOW); }, under: (r, _w, side) => { r.base({ c: RED, r: 0.35 }); if (side < 0) r.text('LV-ZGP', 3.1, -1.05, 0.72, YELLOW); },
    flank: (r) => { r.base({ c: RED, r: 0.32 }); stripes(r, LINES); r.line((c) => c.rect(2.1, -0.5, 0.75, 1.4), 0.025, { c: 'rgba(40,8,8,0.6)' }); },
    metal: (r) => { r.base({ c: RED, r: 0.28 }); stripes(r, LINES); r.screws(COWL - 0.04, -1, COWL - 0.04, 1, 0.09); for (let i = 0; i < 4; i++) r.rect(0.62 + i * 0.09, -0.3, 0.66 + i * 0.09, -0.12, { c: '#2a1210' }); },
    vert: (r) => { r.base({ c: RED, r: 0.32 }); r.text('LV-ZGP', 6.1, 0.42, 0.17, YELLOW); ['#74acd6', '#f4f2ea', '#74acd6'].forEach((c, i) => r.rect(6.62, 0.86 - i * 0.07, 6.9, 0.93 - i * 0.07, { c })); },
    horiz: (r) => r.base({ c: RED, r: 0.32 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [red, deep], under: deep, tailplane: red, fin: red, rudder: [deep] },
  fit: (b) => {
    b.turned([[0.02, -0.14], [0.08, -0.11], [0.11, -0.03], [0.11, 0.1]], 'alu', 0, b.props[0]);
    b.facets([...pane(body, 1.6, 2.02, 0.05, 1.0), ...pane(body, 2.12, 2.8, 0.76, 1.24), ...pane(body, 2.95, 3.4, 0.8, 1.15)], WINDOW);
    b.rod(0.035, 0.3, 'steel', 'y', 0, -0.62, 0.95);
    b.strut(V(0, 0.0, 5.9), V(0, -0.38, 6.35), 0.025, 'steel', 1.5); b.wheel(0, -0.42, 6.4, 0.09, red);
    for (const s of [-1, 1] as const) {
      b.blob(0.11, 0.1, 0.05, 'inside', s * 0.22, 0.06, 0.04);
      for (const z of [0.4, 0.7]) b.rod(0.09, 0.14, 'cylinder', 'x', s * 0.47, -0.02, z); // the four cylinders, two a side
      b.wheel(s * 0.92, -1.12, 1.55, 0.27, yellow);
      b.fairing([oval(1.25, 0.02, -0.5, -0.9), oval(1.5, 0.05, -0.46, -1.1), oval(1.85, 0.02, -0.5, -0.9)], red, s * 0.7);
      b.strut(V(s * 0.5, -0.52, 1.5), V(s * 0.86, -1.1, 1.55), 0.06, red, 2.4); b.strut(V(s * 0.5, -0.52, 2.5), V(s * 0.86, -1.1, 1.6), 0.028, red, 2);
      b.on(s);
      for (const f of [0.2, 0.68]) b.strut(V(s * 0.54, -0.5, 2.15 + (f > 0.5 ? 0.45 : 0)), b.at(0, s, 2.7, f, false), 0.035, yellow, 2.2);
      b.strut(V(s * 1.6, 0.27, 2.3), b.at(0, s, 1.6, 0.2, false), 0.018, yellow); b.strut(V(s * 1.6, 0.27, 2.6), b.at(0, s, 1.6, 0.68, false), 0.018, yellow);
      b.on(0); tipLight(b, s, 5.6);
      b.wire(V(s * 1.0, 0.2, 6.1), V(0, 1.0, 6.4));
    }
  },
};
