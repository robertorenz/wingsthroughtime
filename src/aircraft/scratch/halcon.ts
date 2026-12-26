import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, seams, sharp, spat, spinner, tipLight } from './parts';

/**
 * Horizontec Halcón II (2017): 9.4 m span, 6.4 m long. A falcon from Querétaro: a smooth
 * white shell with a bubble over two seats side by side, thin straight wings, wheels in
 * slippers, and a red swirl on a swept fin.
 */
const POST = 5.75, TIP = 4.7;
const WHITE = '#f3f4f2', INK = '#17191c', RED = '#b3202b', white = 0xf3f4f2, shade = 0xdde0df, dark = 0x2b2f33;
const body = sections([
  oval(0, 0.17, 0.14, -0.2), oval(0.1, 0.32, 0.22, -0.36), oval(0.8, 0.48, 0.36, -0.5, -0.02, 2.3, 2.4), oval(1.5, 0.57, 0.46, -0.54, 0, 2.3, 2.5), oval(2.4, 0.57, 0.5, -0.52, 0.02, 2.2, 2.5), oval(3.2, 0.42, 0.54, -0.38, 0.08), oval(4.4, 0.2, 0.4, -0.08, 0.16), oval(POST, 0.06, 0.32, 0.08, 0.2),
]);
const W = cranked([[0, 1.55], [0.6, 1.62], [4.4, 1.85], [TIP, 2.05]], [[0, 2.9], [0.6, 2.85], [4.4, 2.65], [TIP, 2.6]], 0.42);

export const HALCON: Airframe = {
  key: 'halcon', insignia: 'mexico', scale: 1.06, offset: V(0, 1.05, -2.5), body, post: POST, metal: [0, 0.8], girth: 1.0, flex: true, civil: true,
  wings: [{ ...W, y: -0.36, rise: 0.085, thick: 0.14, camber: 0.016, spars: [0.28, 0.7], taut: true, split: true, aileron: { x0: 2.6, x1: 4.3, chord: 0.28 }, sheet: 2048 }],
  cockpit: { z: 1.95, half: 0.42, width: 0.44, depth: 0.7, abreast: 0.24 },
  canopy: { frame: white, blown: true, clear: true, frames: [2.35], keys: [oval(0.95, 0.24, 0.4, 0.24, 0.3, 2.6, 2), oval(1.45, 0.48, 0.8, 0.28, 0.42, 2.3, 2), oval(1.95, 0.53, 1.0, 0.32, 0.48, 2.1, 2), oval(2.5, 0.48, 0.96, 0.38, 0.52, 2, 2), oval(3.5, 0.14, 0.6, 0.44, 0.52, 2, 2)] },
  tail: {
    hingeZ: 5.72, y: 0.24, rudderY: 0.22, post: 5.6, rake: 0.36, thick: 0.07,
    stab: sharp([0.04, 5.1], [1.35, 5.3], [1.4, 5.35], [1.4, 5.708], [0.04, 5.708]),
    elev: sharp([0.06, 5.732], [1.4, 5.732], [1.38, 5.95], [0.06, 6.0]),
    fin: sharp([4.0, 0.42], [4.9, 0.6], [5.65, 1.55], [6.08, 1.55], [5.588, 0.18]),
    rudder: sharp([5.612, 0.12], [6.1, 1.5], [6.4, 1.5], [6.1, 0.14]),
  },
  muzzles: [V(-1.5, -0.2, 1.6), V(1.5, -0.2, 1.6)],
  prop: { radius: 0.89, z: -0.08, blades: 3, tip: 0xe9e4d6 },
  paint: {
    seed: 2017, tape: [WHITE, WHITE],
    top: (r, _w, side) => { r.base({ c: WHITE, r: 0.26 }); if (side > 0) r.text('XB-AKR', 2.7, -0.75, 0.55, INK); }, under: (r, _w, side) => { r.base({ c: WHITE, r: 0.3 }); if (side < 0) r.text('XB-AKR', 2.7, -0.75, 0.55, INK); },
    flank: (r) => { r.base({ c: WHITE, r: 0.26 }); r.text('XB-AKR', 3.75, 0.0, 0.38, INK); r.text('HALCÓN II', 1.65, -0.1, 0.13, INK); },
    metal: (r) => { r.base({ c: WHITE, r: 0.26 }); seams(r, [0.76], []); },
    vert: (r) => { // the swirl
      r.base({ c: WHITE, r: 0.26 }); r.line((c) => c.ellipse(5.62, 0.98, 0.3, 0.17, 0.5, 0.6, 5.6), 0.07, { c: RED }); r.line((c) => c.ellipse(5.7, 1.0, 0.2, 0.1, 0.5, 0.9, 5.2), 0.045, { c: RED });
      ['#1f6b44', '#f3f4f2', '#b22a26'].forEach((c, i) => r.rect(5.72 + i * 0.07, 1.36, 5.79 + i * 0.07, 1.46, { c }));
    },
    horiz: (r) => r.base({ c: WHITE, r: 0.26 }),
  },
  low: { hull: [[0, white], [0.1, white], [0.8, shade], [1.5, white], [2.4, shade], [3.2, white], [4.4, shade]], wing: [white, shade], under: shade, tailplane: white, fin: white, rudder: [white] },
  fit: (b) => {
    b.turned(spinner(0.17, 0.32, 0.1), white, 0, b.props[0]);
    b.box(0.34, 0.08, 0.03, 'inside', 0, -0.26, 0.1);
    b.strut(V(0, -0.42, 0.7), V(0, -0.92, 0.6), 0.035, 'alu'); b.wheel(0, -0.98, 0.58, 0.16, white); spat(b, 0, -0.97, 0.58, 0.18, dark);
    b.rod(0.035, 0.3, 0x4a3c32, 'z', 0.16, -0.5, 0.95); b.flame(0.16, -0.5, 1.12, 0.3, 0.04);
    b.strut(V(0, 0.14, 5.5), V(0, -0.12, 5.95), 0.03, white, 3);
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 0.4, -0.44, 2.3), V(s * 1.05, -0.92, 2.45), 0.045, white, 2.6);
      b.wheel(s * 1.1, -0.98, 2.45, 0.18, white); spat(b, s * 1.1, -0.97, 2.45, 0.2, dark);
      b.blob(0.09, 0.05, 0.05, 'inside', s * 0.17, 0.05, 0.07);
      tipLight(b, s, 4.6, 0.3, 0.6);
    }
  },
};
