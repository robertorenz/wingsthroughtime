import { type Airframe } from './assemble';
import { V, sections } from './kit';
import type { Region } from './paint';
import { cranked, pane, radialPod } from './parts';

/**
 * Junkers Ju 52/3m (1932): 29.25 m span, 18.9 m long. "Auntie Ju": three
 * radial engines, a skin of corrugated duralumin like a garden shed, and the
 * Junkers double wing, whose flaps hang clear behind the trailing edge.
 */
const POST = 17.9, NOSE = 1.5, ENG = 3.35, LE = 5.0, LOW = -0.86, RISE = 0.1;
const ALU = { c: '#b9bfc2', r: 0.36, m: 0.6 }, BLACK = '#1f2124';
const alu = 0xbfc5c8, shade = 0xa9b0b4, black = 0x26282c, WINDOW = 0x1f2930;
const body = sections([
  { z: 0.95, w: 0.7, top: 0.7, mid: 0, bot: -0.72, kt: 2, kb: 2 },
  { z: 2.2, w: 0.82, top: 0.86, mid: 0, bot: -1.0, kt: 2.3, kb: 2.8 },
  { z: 3.1, w: 0.86, top: 1.05, mid: 0, bot: -1.1, kt: 2.5, kb: 4 },
  { z: 3.9, w: 0.88, top: 1.6, mid: 0.02, bot: -1.14, kt: 2.6, kb: 5 },
  { z: 5.2, w: 0.88, top: 1.56, mid: 0.05, bot: -1.14, kt: 2.5, kb: 5 },
  { z: 11.0, w: 0.86, top: 1.5, mid: 0.05, bot: -1.06, kt: 2.5, kb: 5 },
  { z: 14.6, w: 0.56, top: 1.28, mid: 0.2, bot: -0.5, kt: 2.3, kb: 4 },
  { z: POST, w: 0.1, top: 1.0, mid: 0.6, bot: 0.25, kt: 2, kb: 2.6 },
]);
const W = cranked([[0, LE], [ENG, LE + 0.35], [13.9, LE + 2.35], [14.62, LE + 2.75]], [[0, LE + 4.0], [ENG, LE + 4.0], [13.9, LE + 3.95], [14.62, LE + 3.75]], 0.8);
/** The corrugations: a light and a dark line for each ridge, wide enough to read at half size. */
const ridges = (r: Region, across: boolean, step: number): void => {
  const { u0, u1, v0, v1 } = r.m, lo = across ? Math.min(u0, u1) : v0, hi = across ? Math.max(u0, u1) : v1;
  for (let q = lo; q < hi; q += step) for (const [d, c, h] of [[0, 'rgba(24,28,32,0.34)', 0.3], [step / 2, 'rgba(255,255,255,0.16)', 0.66]] as const) {
    r.line((k) => { if (across) { k.moveTo(q + d, v0); k.lineTo(q + d, v1); } else { k.moveTo(u0, q + d); k.lineTo(u1, q + d); } }, step * 0.42, { c, h });
  }
};
const HULL: [number, number][] = [[0.95, black], [NOSE, black], [2.2, alu], [3.1, shade], [3.9, alu], [6.4, shade], [9.0, alu], [11.6, shade], [14.6, alu], [16.4, shade]];

export const JU52: Airframe = {
  key: 'ju52', insignia: 'balken', scale: 0.52, offset: V(0, 1.42, -4.6), body, post: POST, metal: [0.95, NOSE], girth: 2.55, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: LOW, rise: RISE, thick: 0.15, camber: 0.014, spars: [0.3, 0.7], taut: true, cuts: [ENG, 7, 10.5], split: true, sheet: 2048,
  }],
  cockpit: { z: 3.6, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 17.1, y: 0.82, rudderY: 0.7, thick: 0.17,
    stab: [[0.05, 15.3, 1], [3.9, 15.75, 1], [4.05, 15.95], [4.1, 17.08, 1], [0.05, 17.08, 1]],
    elev: [[0.1, 17.12, 1], [4.65, 17.12, 1], [4.65, 17.7], [4.4, 17.88], [0.6, 18.25], [0.15, 18.1, 1]],
    fin: [[14.7, 1.15, 1], [16.4, 2.75, 1], [16.7, 2.95], [POST - 0.02, 3.05, 1], [POST - 0.02, 0.5, 1]],
    rudder: [[POST + 0.02, 0.25, 1], [POST + 0.02, 3.3, 1], [POST + 0.7, 3.25], [POST + 0.95, 3.0], [POST + 1.15, 1.2], [POST + 1.05, 0.5], [POST + 0.6, 0.25]],
  },
  muzzles: [V(-5, -0.3, 5.3), V(5, -0.3, 5.3)],
  prop: { radius: 1.45, z: -0.12, blades: 2, outer: { x: ENG, y: LOW + 0.5, z: 3.0 } },
  paint: {
    seed: 1932, tape: ['#b9bfc2', '#b9bfc2'],
    top: (r, _, side) => { r.base(ALU); ridges(r, true, 0.22); if (side > 0) r.text('D-AQUI', 5.6, -3.2, 1.7, BLACK); },
    under: (r, _, side) => { r.base(ALU); ridges(r, true, 0.22); if (side < 0) r.text('D-AQUI', 5.6, -3.2, 1.7, BLACK); },
    flank: (r) => {
      r.base(ALU);
      r.fill((c) => { c.moveTo(1, -3); c.lineTo(4.6, -0.1); c.lineTo(3.5, 0.42); c.lineTo(3.5, 3); c.lineTo(1, 3); }, { c: BLACK, r: 0.5, m: 0 }); // glare panel
      ridges(r, false, 0.13);
      r.text('D-AQUI', 11.5, -0.28, 0.85, BLACK);
      r.text('WINGS THROUGH TIME', 7.4, 1.12, 0.3, BLACK);
      r.line((c) => { c.rect(9.6, -0.85, 0.95, 1.6); }, 0.04, { c: BLACK, a: 0.7 }); // cabin door
    },
    metal: (r) => r.base({ c: BLACK, r: 0.42 }),
    vert: (r) => { r.base(ALU); ridges(r, false, 0.17); r.rect(14, 2.0, 20, 2.32, { c: BLACK, r: 0.5, m: 0 }); r.rect(14, 2.42, 20, 2.54, { c: '#b3261e', r: 0.5, m: 0 }); },
    horiz: (r) => { r.base(ALU); ridges(r, true, 0.17); },
  },
  low: {
    hull: HULL,
    // One bold line per few corrugations is all the flat style needs.
    art: HULL.slice(2, -2).flatMap(([z], i) => [-0.6, -0.35, -0.1].map((y) => ({ z: [z, HULL[i + 3][0]] as [number, number], pts: [[z, y], [HULL[i + 3][0], y], [HULL[i + 3][0], y + 0.06], [z, y + 0.06]] as [number, number][], color: 0x98a0a5 }))),
    wing: [alu, shade], under: shade, tailplane: alu, fin: alu, rudder: [black],
  },
  fit: (b) => {
    // Centre engine.
    b.radial(0.6, 9, 0.5);
    b.turned([[0.56, 0.3], [0.6, 0.18], [0.66, 0.15], [0.71, 0.25], [0.73, 0.5], [0.72, 0.85], [0.7, 1.0]], black);
    b.rod(0.55, 0.01, 'inside', 'z', 0, 0, 0.72);
    b.rod(0.14, 0.5, 'steel', 'z', 0, 0, 0.12);
    for (const p of b.props) b.turned([[0.02, -0.2], [0.1, -0.17], [0.14, -0.08], [0.15, 0.06]], 'steel', 0, p);
    b.facets([
      ...pane(body, 3.25, 3.85, 0.06, 0.55), ...pane(body, 3.3, 3.88, 0.62, 0.98), ...pane(body, 4.0, 4.7, 0.78, 1.1),
      ...[0, 1, 2, 3, 4, 5].flatMap((i) => pane(body, 5.4 + i * 1.05, 5.98 + i * 1.05, 0.94, 1.24)),
    ], WINDOW);
    b.strut(V(0, 1.55, 5.0), V(0, 2.2, 5.1), 0.03, shade, 2);
    b.wire(V(0, 2.18, 5.1), V(0, 3.25, POST));
    b.rod(0.07, 2.2, 0x4a3c32, 'z', 0.74, -0.5, 1.8);
    b.flame(0.76, -0.5, 2.95, 0.5, 0.06);
    b.strut(V(0, 0.1, 16.9), V(0, -0.35, 17.2), 0.05, shade);
    b.wheel(0, -0.42, 17.25, 0.24, 0x7a7d80);
    for (const s of [-1, 1] as const) {
      // Fixed legs: one oleo and a V to the belly.
      const hub = V(s * 2.0, -2.3, 5.75);
      b.strut(V(s * 2.05, LOW + 0.15, 5.8), hub, 0.1, shade, 1.6);
      b.strut(V(s * 0.6, -1.1, 5.4), hub, 0.06, shade, 1.8);
      b.strut(V(s * 0.6, -1.1, 7.0), hub, 0.06, shade, 1.8);
      b.wheel(s * 2.28, -2.32, 5.75, 0.58, 0x7a7d80);
      b.strut(V(s * 0.1, 0.45, 16.4), V(s * 1.9, 0.8, 16.4), 0.05, shade, 2);
      b.on(s);
      radialPod(b, s * ENG, LOW + 0.5, 3.25, 1.0, alu, black);
      b.rod(0.08, 1.4, 0x4a3c32, 'z', s * (ENG + 0.6), LOW + 0.1, 4.8);
      // Double wing: flaps inboard, ailerons outboard, on brackets below the trailing edge.
      for (const [x0, x1] of [[1.0, 7.4], [7.55, 14.3]]) {
        const p = b.at(0, s, x0, 1, false), q = b.at(0, s, x1, 1, false);
        b.strut(V(p.x, p.y - 0.12, p.z + 0.3), V(q.x, q.y - 0.12, q.z + 0.26), 0.05, x0 > 5 ? alu : shade, 9);
        for (const f of [0.15, 0.5, 0.85]) {
          const c = b.at(0, s, x0 + (x1 - x0) * f, 0.92, false);
          b.box(0.06, 0.2, 0.7, shade, c.x, c.y - 0.08, c.z + 0.35);
        }
      }
      b.on(0);
    }
  },
};
