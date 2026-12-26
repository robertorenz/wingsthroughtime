import { type Airframe, type Builder } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, tapered } from './parts';

/**
 * Fokker F.VIIb/3m "Southern Cross" (1928): 21.7 m span, 14.5 m long. One
 * thick wooden wing across the top, three Whirlwinds, and Charles Kingsford
 * Smith's crew on the way from California to Australia.
 */
const POST = 13.6, NOSE = 1.15, LE = 3.0, HIGH = 1.36, ENG = 2.75, HUNG = -0.42, FRONT = 2.5;
const BLUE = '#24477a', blue = 0x24477a, deep = 0x1d3b68, SILVER = '#cfd3d2', silver = 0xcfd3d2, shade = 0xb9bfc0, WHITE = '#eeeade', WINDOW = 0x1f2930;
const body = sections([
  oval(0.55, 0.36, 0.36, -0.38, 0), oval(NOSE, 0.56, 0.52, -0.66, 0, 2.6, 3), oval(2.0, 0.7, 0.84, -0.96, 0, 3.6, 5), oval(2.9, 0.74, 1.3, -1.04, 0, 5, 7), oval(8.2, 0.7, 1.24, -0.94, 0, 5, 8), oval(11.2, 0.4, 1.0, -0.34, 0.2, 4, 8), oval(POST, 0.07, 0.78, 0.12, 0.45, 3, 6),
]);
const W = tapered({ root: 3.85, tipChord: 2.2, tip: 10.85, last: 9.9, sweep: 0.075, round: 0.45 });

const star = (b: Builder, x: number, y: number, z: number): void => {
  b.rod(0.22, 0.4, 'steel', 'z', x, y, z + 0.08);
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9 + Math.PI / 2, p = (r: number) => V(x + r * Math.cos(a), y + r * Math.sin(a), z);
    b.strut(p(0.18), p(0.55), 0.08, 'cylinder');
  }
};

export const SOUTHERNCROSS: Airframe = {
  key: 'southerncross', insignia: 'star30', scale: 0.59, offset: V(0, 1.05, -3.7), body, post: POST, metal: [0.55, NOSE], girth: 2.2, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: HIGH, le: LE, rise: 0.012, thick: 0.17, camber: 0.016, spars: [0.28, 0.68], ribs: ribsAt(0, 9.9, 0.75), taut: true, split: true,
    aileron: { x0: 6.4, x1: 9.8, chord: 0.6 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 12.75, y: 0.72, rudderY: 0.7, thick: 0.12,
    stab: [[0.05, 11.2, 1], [2.3, 11.6], [2.9, 12.1], [2.95, 12.72, 1], [0.05, 12.72, 1]],
    elev: [[0.15, 12.78, 1], [2.95, 12.78, 1], [2.85, 13.35], [2.1, 13.7], [0.3, 13.75, 1]],
    fin: [[11.5, 0.9, 1], [12.5, 1.4], [POST - 0.02, 1.75, 1], [POST - 0.02, 0.3, 1]],
    rudder: [[POST + 0.02, 0.1, 1], [POST + 0.02, 2.1, 1], [POST + 0.35, 2.35], [POST + 0.75, 2.1], [POST + 0.9, 1.3], [POST + 0.75, 0.45], [POST + 0.4, 0.05]],
  },
  muzzles: [V(-4.6, 1.3, LE), V(4.6, 1.3, LE)],
  prop: { radius: 1.35, z: 0.0, blades: 2, outer: { x: ENG, y: HUNG, z: FRONT - 0.42 } },
  paint: {
    seed: 1928, tape: ['#dfe2e0', '#d6dad8'],
    top: (r, _, side) => { r.base({ c: SILVER, r: 0.5, m: 0.25 }); if (side > 0) r.text('1985', 5.6, -2.5, 1.7, '#20252b'); },
    under: (r, _, side) => { r.base({ c: SILVER, r: 0.5, m: 0.25 }); if (side < 0) r.text('1985', 6.2, -2.5, 1.7, '#20252b'); },
    flank: (r) => {
      r.base({ c: BLUE, r: 0.45 });
      r.text('SOUTHERN CROSS', 7.4, 0.02, 0.56, WHITE);
      for (const [z, v, k] of [[11.0, 0.78, 0.13], [11.05, -0.02, 0.15], [10.62, 0.42, 0.12], [11.42, 0.5, 0.11], [11.3, 0.24, 0.07]]) r.text('★', z, v - k, k * 3, WHITE); // the constellation it was named after
      r.line((c) => c.rect(8.6, -0.72, 0.7, 1.45), 0.03, { c: '#101f38', a: 0.8 });
      for (let i = 0; i < 9; i++) r.rect(2.2 + i * 1.1, -0.9, 2.215 + i * 1.1, 1.1, { c: '#132a4c', a: 0.4, h: 0.56 });
    },
    metal: (r) => r.base({ c: '#b9bdbd', r: 0.3, m: 0.7 }),
    vert: (r) => { r.base({ c: BLUE, r: 0.45 }); r.rect(POST, -1, POST + 2, 3, { c: SILVER, r: 0.5, m: 0.2 }); r.text('1985', POST + 0.42, 1.05, 0.34, '#20252b'); }, horiz: (r) => r.base({ c: SILVER, r: 0.5, m: 0.25 }),
  },
  low: {
    hull: [[0.55, shade], [NOSE, blue], [2.0, deep], [2.9, blue], [4.8, deep], [6.6, blue], [8.2, deep], [9.8, blue], [11.2, deep]],
    art: [{ z: [4.8, 6.6], pts: [[4.9, 0], [6.5, 0], [6.5, 0.14], [4.9, 0.14]], color: 0xeeeade }, { z: [6.6, 8.2], pts: [[6.7, 0], [8.1, 0], [8.1, 0.14], [6.7, 0.14]], color: 0xeeeade }],
    wing: [silver, shade], under: shade, tailplane: silver, fin: blue, rudder: [silver],
  },
  fit: (b) => {
    star(b, 0, 0, 0.32);
    b.facets([...pane(body, 2.12, 2.72, 0.05, 0.62), ...pane(body, 2.3, 2.85, 0.72, 1.05), ...Array.from({ length: 3 }, (_, i) => pane(body, 3.5 + i * 1.25, 4.1 + i * 1.25, 0.78, 1.08)).flat()], WINDOW);
    b.strut(V(0, 0.2, 12.7), V(0, -0.5, 13.3), 0.06, 'ash', 1.5);
    b.box(0.05, 0.3, 0.05, 'steel', 0, -1.15, 3.4); b.rod(0.12, 0.35, shade, 'z', 0, -1.32, 3.45); // wind-driven generator for the radio
    for (const p of b.props) b.turned([[0.02, -0.16], [0.09, -0.13], [0.12, -0.05], [0.13, 0.06]], 'steel', 0, p);
    for (const s of [-1, 1] as const) {
      const x = s * ENG, hub = V(s * 2.2, -1.78, FRONT + 1.0);
      star(b, x, HUNG, FRONT);
      const n = (z: number, r: number) => oval(FRONT + z, r, HUNG + r, HUNG - r);
      b.fairing([n(0.15, 0.25), n(0.35, 0.42), n(1.0, 0.42), n(1.7, 0.28), n(2.3, 0.04)], shade, x);
      for (const [z, q] of [[0.5, 0.45], [1.3, 1.7]]) for (const d of [-0.28, 0.28]) b.strut(V(x + d, HUNG + 0.2, FRONT + z), V(x + d * 1.8, HIGH - 0.1, LE + 0.2 + q), 0.04, blue, 2);
      b.strut(V(s * 0.7, -0.4, 3.0), V(x, HUNG - 0.1, FRONT + 0.6), 0.04, blue, 2); b.strut(V(s * 0.7, -0.4, 4.4), V(x, HUNG - 0.1, FRONT + 1.2), 0.04, blue, 2);
      b.strut(V(x, HUNG - 0.35, FRONT + 0.8), hub, 0.07, blue, 1.8);
      b.strut(V(s * 0.68, -0.95, 3.2), hub, 0.045, blue, 2); b.strut(V(s * 0.68, -0.95, 5.0), hub, 0.045, blue, 2);
      b.wheel(s * 2.42, -1.8, FRONT + 1.0, 0.52, silver);
      b.flame(x + s * 0.36, HUNG - 0.3, FRONT + 0.9, 0.45, 0.05);
      b.strut(V(s * 0.1, 0.2, 12.3), V(s * 1.7, 0.68, 12.3), 0.03, blue, 2);
    }
  },
};
