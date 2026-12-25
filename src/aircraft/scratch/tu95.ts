import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, seams, sharp, spinner } from './parts';

/**
 * Tupolev Tu-95MS (1956): 50 m span, 46 m long. Swept wings like a jet's, with
 * four huge turboprops on them, each turning two propellers in opposite
 * directions; a thin tube of a body and a fuelling probe over the nose.
 */
const POST = 44.4, IN = 6.6, OUT = 13.4, LE = 13.2, SLOPE = 0.7, Y = 0.2, RISE = -0.03, TIP = 25.05;
const METAL = { c: '#c0c6c9', r: 0.34, m: 0.58 }, INK = '#25282c', RED = '#b5322a';
const silver = 0xc3c9cc, shade = 0xb1b9be, dark = 0x555d63, WINDOW = 0x1b2329;
const body = sections([
  { z: 0, w: 0.3, top: 0.16, mid: -0.2, bot: -0.6, kt: 2, kb: 2 },
  { z: 0.6, w: 0.9, top: 0.62, mid: -0.2, bot: -1.1, kt: 2, kb: 2 },
  { z: 2.0, w: 1.28, top: 1.12, mid: -0.1, bot: -1.42, kt: 2, kb: 2 },
  { z: 4.0, w: 1.45, top: 1.52, mid: 0, bot: -1.5, kt: 2, kb: 2 },
  { z: 7.0, w: 1.47, top: 1.5, mid: 0, bot: -1.47, kt: 2, kb: 2 },
  { z: 30.0, w: 1.47, top: 1.47, mid: 0, bot: -1.47, kt: 2, kb: 2 },
  { z: 37.0, w: 1.14, top: 1.36, mid: 0.2, bot: -0.92, kt: 2, kb: 2 },
  { z: 42.0, w: 0.7, top: 1.16, mid: 0.4, bot: -0.32, kt: 2, kb: 2 },
  { z: POST, w: 0.56, top: 1.06, mid: 0.46, bot: -0.12, kt: 2, kb: 2 },
]);
const lead = (x: number): number => LE + x * SLOPE;
const W = cranked([[0, LE], [24.5, lead(24.5)], [TIP, lead(TIP) + 0.8]], [[0, 22.4], [7.6, 24.6], [24.5, 34.0], [TIP, 34.0]], 1.4);
const wingY = (x: number): number => Y + x * RISE;
const noseOf = (x: number): number => lead(x) - 4.3;
const hub = (x: number, dz: number): { x: number; y: number; z: number } => ({ x, y: wingY(x) - 0.38, z: noseOf(x) - 0.5 + dz });

export const TU95: Airframe = {
  key: 'tu95', insignia: 'soviet', scale: 0.3, offset: V(0, 0.92, -6.9), body, post: POST, metal: [0, 1.0], girth: 2.7, flex: true, sealed: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.11, camber: 0.008, spars: [0.2, 0.7], taut: true, cuts: [2, ...W.cuts, 13, 19],
    aileron: { x0: 16.0, x1: 23.8, chord: 0.9 }, top: { x: 19.4, f: 0.5, r: 1.35 }, under: { x: 19.4, f: 0.5, r: 1.35 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 42.6, y: 0.95, rudderY: 1.4, post: 43.2, rake: 0.27, thick: 0.34,
    elev: sharp([0.5, 37.4], [7.1, 42.6], [7.35, 44.6], [7.0, 44.7], [0.5, 42.9]),
    fin: sharp([31.4, 1.3], [35.2, 1.9], [40.6, 7.9], [45.0, 7.9], [43.2, 1.35], [43.2, 0.8], [31.4, 0.8]),
    rudder: sharp([43.26, 1.4], [44.95, 7.4], [46.3, 7.4], [45.2, 1.4]),
  },
  rudderMark: { z: 41.7, y: 5.0, r: 1.1 },
  retract: {
    x: IN - 0.45, y: -3.5, z: 21.4, r: 0.75, top: -0.8, door: shade, leg: 0.18, third: { y: -3.65, z: 5.4, r: 0.55, top: -1.2 },
    more: [{ x: IN + 0.45, y: -3.5, z: 21.4, r: 0.75, top: -0.8 }, { x: IN - 0.45, y: -3.5, z: 23.1, r: 0.75, top: -0.8 }, { x: IN + 0.45, y: -3.5, z: 23.1, r: 0.75, top: -0.8 }],
  },
  muzzles: [V(-0.16, 0.5, 46.8), V(0.16, 0.5, 46.8)],
  prop: { radius: 2.8, z: hub(IN, 0).z, x: IN, y: hub(IN, 0).y, outer: hub(OUT, 0), more: [hub(IN, 0.85), hub(OUT, 0.85)], blades: 4, tip: 0xc9a227 },
  paint: {
    seed: 95, tape: ['#c0c6c9', '#c0c6c9'],
    top: (r, w) => {
      r.base(METAL);
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const x of [4.4, 8.8, 11.2, 15.6]) r.line((c) => { c.moveTo(x, at(x, 0.72)); c.lineTo(x, at(x, 1)); }, 0.07, { c: 'rgba(20,24,28,0.45)' });
      r.line((c) => { for (const x of [2, 7.6, 24]) c.lineTo(x, at(x, 0.72)); }, 0.07, { c: 'rgba(20,24,28,0.45)' });
      for (const x of [IN, OUT]) r.stain(x, at(x, 0.3), 0, -4.4, 0.75, '30,26,22', 0.5);
    },
    under: (r) => r.base({ c: '#b3babe', r: 0.4, m: 0.5 }),
    flank: (r) => {
      r.base(METAL);
      seams(r, [5.6, 8.4, 11.6, 15, 18.6, 22.4, 26, 29.6, 33.4, 37, 40.4], [0.85, -0.95]);
      r.text('21', 9.7, 0.1, 1.15, RED);
      r.text('ИРКУТСК', 6.9, 0.62, 0.42, INK);
      r.line((c) => { c.moveTo(14, -0.02); c.lineTo(36, 0.1); }, 0.09, { c: RED, r: 0.5, m: 0 });
      r.fill((c) => c.rect(0.9, -4, 1.4, 8), { c: '#8e979c', r: 0.45, m: 0.4 });
    },
    metal: (r) => { r.base({ c: '#e2e4e0', r: 0.45 }); seams(r, [0.95], []); },
    vert: (r) => { r.base(METAL); r.rect(30, 7.35, 47, 8.2, { c: '#e2e4e0', r: 0.45 }); r.text('21', 40.2, 2.7, 1.1, RED); },
    horiz: (r) => { r.base(METAL); seams(r, [2.4, 4.8], []); },
  },
  low: {
    hull: [[0, 0xe2e4e0], [0.6, 0xe2e4e0], [1.4, silver], [4.0, shade], [7.0, silver], [11, shade], [15, silver], [19, shade], [23, silver], [27, shade], [31, silver], [37, shade], [42, silver]], belly: shade,
    wing: [silver, 0xbbc2c6], under: shade, tailplane: silver, fin: silver, rudder: [shade],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.35, 3.05, 0.06, 0.46), ...pane(body, 2.4, 3.15, 0.54, 0.9), ...pane(body, 3.3, 3.9, 0.62, 0.92), ...pane(body, 4.15, 4.7, 0.66, 0.92),
      ...pane(body, 5.4, 5.75, 1.15, 1.36), ...pane(body, 40.6, 41.4, 0.9, 1.3),
    ], WINDOW);
    b.rod(0.09, 2.4, silver, 'z', 0, 0.66, -0.4, 0.13); // fuelling probe
    b.blob(0.13, 0.13, 0.3, dark, 0, 0.66, -1.65);
    b.fairing([ // radar under the chin
      { z: 1.2, w: 0.2, top: -1.0, mid: -1.3, bot: -1.5, kt: 2, kb: 2 }, { z: 2.6, w: 1.0, top: -0.8, mid: -1.4, bot: -2.05, kt: 2, kb: 2.2 }, { z: 4.6, w: 0.95, top: -0.8, mid: -1.4, bot: -1.95, kt: 2, kb: 2.2 }, { z: 6.4, w: 0.2, top: -1.1, mid: -1.38, bot: -1.56, kt: 2, kb: 2 },
    ], 0xe2e4e0);
    b.fairing([ // tail gunner's cabin, and the radar above it
      { z: 43.6, w: 0.58, top: 1.0, mid: 0.45, bot: -0.2, kt: 2.4, kb: 2.2 }, { z: 45.4, w: 0.56, top: 0.98, mid: 0.45, bot: -0.12, kt: 2.4, kb: 2.2 }, { z: 46.2, w: 0.34, top: 0.8, mid: 0.45, bot: 0.1, kt: 2.2, kb: 2.2 },
    ], shade);
    b.blob(0.34, 0.3, 0.8, 0xe2e4e0, 0, 1.35, 45.4);
    b.fairing([ // where the wing goes through the body
      { z: 12.4, w: 0.8, top: 0.7, mid: 0.2, bot: -0.3, kt: 2, kb: 2 }, { z: 15.4, w: 1.85, top: 0.95, mid: 0.2, bot: -0.6, kt: 2.4, kb: 2.4 }, { z: 21.4, w: 1.8, top: 0.8, mid: 0.2, bot: -0.55, kt: 2.4, kb: 2.4 }, { z: 25.4, w: 0.9, top: 0.5, mid: 0.2, bot: -0.2, kt: 2, kb: 2 },
    ], silver);
    b.props.forEach((p, i) => {
      if (i > 3) { for (const c of p.children) c.rotation.z = Math.PI / 4; b.turned([[0.5, -0.22], [0.56, 0], [0.56, 0.3]], shade, 0, p); } // the second row stands between the blades of the first
      else b.turned(spinner(0.5, 1.15, 0.3), shade, 0, p);
    });
    for (const s of [-1, 1] as const) {
      b.box(0.72, 0.3, 0.6, WINDOW, 0, 0.72, 45.5);
      b.rod(0.05, 1.0, 'gun', 'z', s * 0.13, 0.4, 46.5);
      b.on(s);
      for (const x of [IN, OUT]) {
        const y = hub(x, 0).y, z = noseOf(x), inner = x === IN;
        const n = (d: number, w: number, up: number, down: number) => ({ z: z + d, w, top: y + up, mid: y, bot: y - down, kt: 2, kb: 2.2 });
        b.fairing([n(0.7, 0.58, 0.58, 0.62), n(1.5, 0.72, 0.68, 0.95), n(4.2, 0.76, 0.7, 1.0), n(7.4, 0.72, 0.62, 0.95), ...(inner ? [n(12.5, 0.86, 0.5, 1.1), n(17.8, 0.5, 0.3, 0.6), n(20.4, 0.05, 0.08, 0.1)] : [n(10.4, 0.45, 0.35, 0.5), n(12.6, 0.05, 0.05, 0.1)])], silver, s * x);
        b.box(0.7, 0.3, 0.04, 'inside', s * x, y - 0.68, z + 1.12);
        for (const q of [-1, 1]) {
          b.strut(V(s * x + q * 0.66, y - 0.15, z + 4.6), V(s * x + q * 0.9, y - 0.2, z + 5.6), 0.19, 0x4a3c32, 1.3);
          b.flame(s * x + q * 0.94, y - 0.2, z + 5.7, 1.3, 0.14);
        }
      }
      for (const X of [10.2, 17.0, 20.6]) { const p = b.at(0, s, X, 0.42, true); b.box(0.05, 0.34, 4.0 - X * 0.08, shade, p.x, p.y + 0.12, p.z); } // fences
      b.on(0);
    }
    b.wire(V(0, 1.5, 8.6), V(0, 7.7, 41.6));
  },
};
