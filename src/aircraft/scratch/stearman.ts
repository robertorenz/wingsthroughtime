import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, straight } from './parts';

/**
 * Boeing-Stearman PT-17 Kaydet (1934): 9.8 m span, 7.5 m long. Blue body,
 * yellow wings, a bare radial and legs like fence posts: the biplane in which
 * a generation of Americans learned to fly.
 */
const POST = 6.72;
const BLUE = '#2c5f92', blue = 0x2c5f92, deep = 0x255280, YELLOW = '#e8ae22', yellow = 0xe8ae22, amber = 0xd69d1a, WHITE = '#efeae0';
const body = sections([
  oval(0.62, 0.4, 0.4, -0.42, 0), oval(1.1, 0.42, 0.44, -0.5, -0.01, 2.1, 2.4), oval(2.1, 0.42, 0.52, -0.54, 0, 2, 2.8), oval(3.4, 0.42, 0.58, -0.5, 0.02, 2, 2.8), oval(4.8, 0.28, 0.46, -0.3, 0.06, 2, 2.6), oval(POST, 0.04, 0.3, 0, 0.14, 2, 2.4),
]);
const rig = { thick: 0.095, camber: 0.03, spars: [0.14, 0.66], sheet: 2048 };

export const STEARMAN: Airframe = {
  key: 'stearman', insignia: 'star30', scale: 0.98, offset: V(0, 1.22, -2.75), body, post: POST, metal: [0.62, 1.3], girth: 1.05,
  crew: [{ z: 2.5, half: 0.4, width: 0.3 }],
  wings: [
    { ...straight(1.52, 4.4, 4.9, 0.45, 0.45), ...rig, ribs: ribsAt(0, 4.4, 0.34), y: 1.22, le: 1.0, rise: 0.015, top: { x: 3.85, f: 0.5, r: 0.6 } },
    { ...straight(1.52, 4.25, 4.74, 0.45, 0.45), ...rig, ribs: ribsAt(0, 4.25, 0.34), y: -0.46, le: 1.65, rise: 0.035, aileron: { x0: 2.0, x1: 4.2, chord: 0.36 }, under: { x: 3.7, f: 0.5, r: 0.6 } },
  ],
  cockpit: { z: 3.6, half: 0.42, width: 0.3 },
  tail: {
    hingeZ: 6.25, y: 0.27, rudderY: 0.18,
    stab: [[0.03, 5.25, 1], [0.8, 5.35], [1.5, 5.7], [1.72, 6.0], [1.74, 6.238, 1], [0.03, 6.238, 1]],
    elev: [[0.05, 6.262, 1], [1.74, 6.262, 1], [1.6, 6.6], [1.15, 6.82], [0.5, 6.82], [0.12, 6.6, 1]],
    fin: [[5.5, 0.4, 1], [5.9, 0.72], [6.3, 1.1], [6.5, 1.22], [POST - 0.012, 1.26, 1], [POST - 0.012, 0.14, 1]],
    rudder: [[POST + 0.012, -0.04, 1], [POST + 0.012, 1.26, 1], [POST + 0.28, 1.2], [POST + 0.58, 0.88], [POST + 0.68, 0.45], [POST + 0.54, 0.05], [POST + 0.25, -0.08]],
  },
  muzzles: [V(-1.6, -0.4, 1.7), V(1.6, -0.4, 1.7)],
  prop: { radius: 1.3, z: -0.02 },
  side: { z: 4.75, y: 0.1, r: 0.32 },
  paint: {
    seed: 75, tape: ['#f0bf46', '#f0bf46'],
    top: (r) => r.base({ c: YELLOW, r: 0.5 }),
    under: (r) => r.base({ c: YELLOW, r: 0.5 }),
    flank: (r) => { r.base({ c: BLUE, r: 0.45 }); r.text('75', 5.55, -0.0, 0.34, WHITE); r.text('KAYDET', 1.75, 0.1, 0.12, WHITE); for (const z of [2.95, 4.05]) r.line((c) => { c.moveTo(z, -0.1); c.lineTo(z, 0.7); }, 0.01, { c: '#142c44', a: 0.6 }); },
    metal: (r) => { r.base({ c: BLUE, r: 0.38 }); r.screws(1.24, -0.9, 1.24, 0.9); },
    vert: (r) => { r.base({ c: YELLOW, r: 0.5 }); r.rect(POST, -0.3, POST + 0.2, 1.4, { c: '#24406f' }); for (let i = 0; i < 13; i++) r.rect(POST + 0.2, -0.12 + i * 0.108, POST + 1, -0.12 + (i + 1) * 0.108, { c: i % 2 ? WHITE : '#b0352a' }); },
    horiz: (r) => r.base({ c: YELLOW, r: 0.5 }),
  },
  low: { hull: [[0.62, deep], [1.3, blue], [2.1, deep], [3.0, blue], [4.0, deep], [5.0, blue]], wing: [yellow, amber], under: amber, tailplane: yellow, fin: yellow, rudder: [0x24406f, 0xefeae0, 0xb0352a] },
  fit: (b) => {
    b.radial(0.55, 7, 0.36);
    b.rod(0.3, 0.3, 'steel', 'z', 0, 0, 0.5, 0.36);
    b.turned([[0.02, -0.18], [0.09, -0.15], [0.12, -0.06], [0.13, 0.06]], 'steel', 0, b.props[0]);
    b.strut(V(0.2, -0.4, 0.6), V(0.34, -0.56, 1.0), 0.05, 0x4a3c32); b.flame(0.36, -0.57, 1.02, 0.35, 0.045);
    b.fairing([oval(1.05, 0.55, 1.33, 1.17), oval(1.5, 0.55, 1.39, 1.13), oval(2.4, 0.5, 1.27, 1.17)], yellow); // petrol tank in the centre section
    for (const s of [-1, 1] as const) {
      const lo = (x: number, f: number) => b.at(1, s, x, f, true), hi = (x: number, f: number) => b.at(0, s, x, f, false);
      for (const f of [0.14, 0.66]) {
        b.strut(lo(3.35, f), hi(3.35, f), 0.026, blue, 2.4);
        b.strut(V(s * 0.36, 0.42, 1.35 + f * 1.1), hi(0.62, f), 0.024, blue, 2.2);
        b.wire(V(s * 0.4, -0.44, 1.65 + 1.52 * f), hi(3.35, f)); b.wire(hi(0.62, f), lo(3.35, f));
      }
      b.strut(lo(3.35, 0.66), hi(3.35, 0.14), 0.022, blue, 2.2);
      // ---- one stout leg a side, springs inside
      const hub = V(s * 0.94, -1.3, 1.55);
      b.strut(V(s * 0.34, -0.4, 1.6), hub, 0.075, blue, 1.8);
      b.wheel(s * 1.05, -1.3, 1.55, 0.34, blue);
      b.wire(V(s * 1.1, 0.3, 6.1), V(0, 1.15, 6.55));
    }
    b.strut(V(0, -0.12, 6.0), V(0, -0.4, 6.3), 0.035, blue); b.wheel(0, -0.44, 6.36, 0.12, blue);
  },
};
