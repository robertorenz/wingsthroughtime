import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { bays, straight } from './parts';
import { NONE, airman, curtain, girder } from './frames';

/**
 * Wright Model EX "Vin Fiz" (1911): 9.75 m span, 6.4 m long. A small Wright
 * biplane named after a grape drink. It crossed America in 49 days, with a
 * train full of spare parts below it.
 */
const LE = 1.75, CHORD = 1.45, HIGH = 0.72, LOW = -0.72, PX = 1.42, FLOOR = -1.62;
const LINEN = '#e6dcc0', linen = 0xe6dcc0, shade = 0xd6caa8, INK = '#2d3a2c', GRAPE = '#3c5f3a';
const wing = { ...straight(CHORD, 4.6, 4.88, 0.15, 0.4), le: LE, ribs: ribsAt(0, 4.6, 0.32), thick: 0.035, camber: 0.05, spars: [0.05, 0.74], sheet: 2048 };

export const VINFIZ: Airframe = {
  key: 'vinfiz', insignia: 'star42', scale: 1.04, offset: V(0, 1.4, -3.0), body: sections(NONE), post: 5.6, metal: [0, 1], faceted: true,
  wings: [{ ...wing, y: HIGH }, { ...wing, y: LOW, split: true }],
  cockpit: { z: 1.6, half: 0.3, width: 0.3 },
  tail: {
    hingeZ: 5.75, y: 0, rudderY: 0, post: 5.05, twin: 0.24,
    elev: [[0.02, 5.62, 1], [1.55, 5.62, 1], [1.6, 6.0], [1.5, 6.4, 1], [0.02, 6.4, 1]],
    rudder: [[4.9, -0.68, 1], [5.5, -0.68, 1], [5.55, 0], [5.5, 0.68, 1], [4.9, 0.68, 1]],
  },
  muzzles: [V(-0.8, -0.3, 1.0), V(0.8, -0.3, 1.0)],
  prop: { radius: 1.28, z: 3.6, x: PX, y: 0 },
  paint: {
    seed: 1911, tape: ['#f2ead2', '#ece2c6'],
    top: (r) => r.base({ c: LINEN, r: 0.75 }),
    under: (r, w, side) => { r.base({ c: '#dbcfae', r: 0.78 }); if (w.split && side < 0) { r.text('VIN FIZ', 2.75, -0.72, 0.95, INK); } },
    flank: (r) => r.base({ c: LINEN }), metal: (r) => r.base({ c: LINEN }),
    vert: (r) => { r.base({ c: LINEN, r: 0.75 }); r.text('VIN', 5.21, 0.34, 0.24, INK); r.text('FIZ', 5.21, 0.08, 0.24, INK); for (const [x, y] of [[0, 0], [0.1, 0], [-0.1, 0], [0.05, -0.09], [-0.05, -0.09], [0, -0.18]]) r.fill((c) => c.arc(5.21 + x, -0.22 + y, 0.055, 0, 7), { c: GRAPE }); },
    horiz: (r) => r.base({ c: LINEN, r: 0.75 }),
  },
  low: { hull: [[0, linen]], wing: [linen, shade], under: shade, tailplane: linen, fin: linen, rudder: [linen] },
  fit: (b) => {
    for (const s of [-1, 1] as const) {
      bays(b, s, [0.7, 2.0, 3.3, 4.55], 0.024, 'spruce', [0.05, 0.74]);
      // ---- long skids that sweep up in front, with a blinker on each
      const x = s * 0.72;
      b.strut(V(x, FLOOR - 0.1, 3.7), V(x, FLOOR - 0.1, 1.5), 0.032, 'spruce', 1.4); b.strut(V(x, FLOOR - 0.1, 1.5), V(x, -1.25, 0.6), 0.032, 'spruce', 1.4); b.strut(V(x, -1.25, 0.6), V(x, -0.55, 0.15), 0.03, 'spruce', 1.4);
      b.strut(V(x, -0.55, 0.15), b.at(0, s, 0.7, 0.05, false), 0.022, 'spruce'); b.strut(V(x, -1.3, 0.7), b.at(1, s, 0.7, 0.05, false), 0.022, 'spruce');
      curtain(b, V(x, -1.2, 0.72), V(x, -0.62, 0.72), 0.6, linen);
      for (const f of [0.05, 0.74]) b.strut(b.at(1, s, 0.7, f, false), V(x, FLOOR - 0.08, LE + CHORD * f), 0.024, 'spruce', 1.8);
      for (const d of [-0.18, 0.18]) b.wheel(x + d, FLOOR, 2.4, 0.27, 0xd8cba4);
      b.strut(V(x - 0.22, FLOOR, 2.4), V(x + 0.22, FLOOR, 2.4), 0.02, 'steel');
      // ---- chain drive to the propellers
      const px = s * PX;
      b.rod(0.034, 1.0, 'steel', 'z', px, 0, 3.1); b.rod(0.15, 0.03, 'steel', 'z', px, 0, 2.7);
      for (const z of [2.7, 3.35]) { b.strut(V(px, 0, z), b.at(0, s, PX, 0.72, false), 0.016, 'steel'); b.strut(V(px, 0, z), b.at(1, s, PX, 0.72, true), 0.016, 'steel'); }
      for (const q of [-0.11, 0.11]) b.strut(V(px, q, 2.7), V(0.34, -0.32 + q * 0.5, 2.7), 0.02, 'gun');
      // ---- the tail and its lattice
      girder(b, [b.at(0, s, 0.7, 0.76, false), V(s * 0.24, 0.62, 5.0)], [b.at(1, s, 0.7, 0.76, true), V(s * 0.24, -0.62, 5.0)], 3, 0.022, 'spruce');
      b.strut(V(s * 0.24, 0, 4.9), V(s * 0.24, 0, 5.8), 0.02, 'spruce'); b.wire(V(s * 1.3, 0, 5.7), V(s * 0.24, 0.62, 5.0)); b.wire(V(s * 1.3, 0, 5.7), V(s * 0.24, -0.62, 5.0));
      b.strut(V(s * 0.24, -0.62, 4.9), V(s * 0.1, -1.2, 5.4), 0.02, 'spruce');
    }
    // ---- the engine beside the pilot
    const ex = 0.36;
    b.box(0.26, 0.26, 0.8, 'cylinder', ex, LOW + 0.28, 2.1);
    for (let i = 0; i < 4; i++) { b.rod(0.085, 0.34, 'alu', 'y', ex, LOW + 0.55, 1.82 + i * 0.19); b.strut(V(ex + 0.05, LOW + 0.68, 1.82 + i * 0.19), V(ex + 0.22, LOW + 0.74, 1.86 + i * 0.19), 0.022, 'copper'); }
    b.rod(0.2, 0.05, 'steel', 'z', ex, LOW + 0.3, 2.62); b.box(0.3, 1.0, 0.09, 'steel', 0.62, -0.02, 1.95); b.rod(0.12, 0.6, 'brass', 'y', 0.0, 0.3, 2.45);
    b.box(0.44, 0.05, 0.4, 'leather', -0.34, LOW + 0.1, 1.7); b.box(0.42, 0.36, 0.04, 'leather', -0.34, LOW + 0.3, 1.92, 0.12);
    airman(b, -0.34, LOW + 0.14, 1.68, 0x55483a, 0x3a3f47);
    b.strut(V(-0.14, LOW - 0.05, 1.25), V(-0.12, -0.28, 1.2), 0.018, 'spruce'); b.strut(V(-0.7, -0.86, 0.95), V(0.7, -0.86, 0.95), 0.022, 'spruce');
  },
};
