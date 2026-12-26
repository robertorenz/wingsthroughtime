import { belly, camo, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, spinner, tapered } from './parts';

/**
 * Lavochkin La-7 (1944): 9.8 m span, 8.6 m long. A part-wooden fighter with a
 * big round engine. In this one, white 27 with the red nose, Ivan Kozhedub flew the
 * last months of the war; it stands in a museum near Moscow.
 */
const POST = 7.95, LE = 1.75, Y = -0.42, RISE = 0.075;
const GREY = '#8a979d', DARK = '#5d6b73', BLUE = '#a3bccb', RED = '#b3281f', WHITE = '#eceade';
const grey = 0x909da3, dark = 0x637179, blue = 0xa3bccb, red = 0xb3281f;
const body = sections([
  oval(0, 0.5, 0.5, -0.5), oval(0.25, 0.6, 0.6, -0.62), oval(1.4, 0.62, 0.63, -0.66), oval(2.4, 0.56, 0.6, -0.68, 0, 2.1), oval(3.6, 0.46, 0.6, -0.6, 0, 2, 2.2), oval(5.2, 0.33, 0.52, -0.4, 0.05), oval(6.8, 0.18, 0.42, -0.16, 0.12), oval(POST, 0.05, 0.36, 0.06, 0.2),
]);
const W = tapered({ root: 2.45, tipChord: 1.15, tip: 4.9, last: 4.25, sweep: 0.12, round: 0.42 });

export const LA7: Airframe = {
  key: 'la7', insignia: 'soviet', scale: 1.08, offset: V(0, 1.24, -3.0), body, post: POST, metal: [0, 1.5], girth: 1.2, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.14, camber: 0.012, spars: [0.26, 0.66], ribs: ribsAt(0, 4.25, 0.38), taut: true,
    aileron: { x0: 2.6, x1: 4.2, chord: 0.34 }, under: { x: 3.4, f: 0.47, r: 0.5 }, sheet: 2048,
  }],
  cockpit: { z: 3.75, half: 0.44, width: 0.29, depth: 0.8 },
  canopy: {
    frame: dark, frames: [3.2, 3.42, 4.05],
    keys: [oval(2.75, 0.18, 0.62, 0.48, 0.54, 2.8, 2), oval(3.2, 0.31, 1.0, 0.48, 0.54, 2.7, 2), oval(3.7, 0.35, 1.13, 0.5, 0.56, 2.2, 2), oval(4.3, 0.31, 1.04, 0.5, 0.56, 2, 2), oval(5.3, 0.08, 0.62, 0.48, 0.52, 2, 2)],
  },
  tail: {
    hingeZ: 7.35, y: 0.34, rudderY: 0.22,
    stab: [[0.03, 6.4, 1], [0.9, 6.55], [1.45, 6.8], [1.7, 7.05], [1.74, 7.338, 1], [0.03, 7.338, 1]],
    elev: [[0.05, 7.362, 1], [1.74, 7.362, 1], [1.62, 7.66], [1.1, 7.82], [0.5, 7.86], [0.14, 7.74, 1]],
    fin: [[5.9, 0.44, 1], [6.8, 0.75], [7.3, 1.3], [7.65, 1.62], [POST - 0.012, 1.68, 1], [POST - 0.012, 0.12, 1]],
    rudder: [[POST + 0.012, 0, 1], [POST + 0.012, 1.68, 1], [POST + 0.28, 1.6], [POST + 0.55, 1.25], [POST + 0.64, 0.75], [POST + 0.54, 0.28], [POST + 0.28, 0]],
  },
  retract: { x: 1.4, y: -1.42, z: 1.95, r: 0.34, top: -0.45, door: blue, third: { y: -0.45, z: 7.2, r: 0.14, top: 0 } },
  muzzles: [V(-0.16, 0.56, 0.05), V(0, 0.6, 0.05), V(0.16, 0.56, 0.05)],
  prop: { radius: 1.55, z: -0.14, blades: 3, tip: 0xd8b23c },
  side: { z: 5.85, y: 0.08, r: 0.33 },
  paint: {
    seed: 27, tape: [GREY, BLUE],
    top: (r) => camo(r, [GREY, DARK], 1.6, 0.6, 2), under: (r) => r.base({ c: BLUE, r: 0.55 }),
    flank: (r) => {
      camo(r, [GREY, DARK], 1.6, 0.6, 2); belly(r, body, BLUE, 0.32);
      panels(r, [2.4, 3.2, 4.9], [0.2]);
      r.text('27', 4.35, -0.16, 0.56, WHITE);
      for (let i = 0; i < 62; i++) { // a star for each victory
        const u = 1.72 + (i % 13) * 0.115, v = 0.2 - Math.floor(i / 13) * 0.115;
        r.fill((c) => { for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? 0.02 : 0.05; c.lineTo(u + q * Math.cos(a), v + q * Math.sin(a)); } }, { c: WHITE });
      }
      r.stain(1.6, -0.16, 1.6, 0, 0.14, '26,22,16', 0.5);
    },
    metal: (r) => { r.base({ c: RED, r: 0.42 }); r.rect(1.34, -3, 2, 3, { c: GREY, r: 0.5 }); panels(r, [0.3, 1.32], [0]); },
    vert: (r) => { camo(r, [GREY, DARK], 1.2, 0.5, 2); r.rect(5, 1.42, 9, 2, { c: RED, r: 0.5 }); r.fill((c) => { for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? 0.12 : 0.31; c.lineTo(7.95 + q * Math.cos(a), 0.86 + q * Math.sin(a)); } }, { c: RED }); },
    horiz: (r) => camo(r, [GREY, DARK], 1.2, 0.5, 2),
  },
  low: {
    hull: [[0, red], [0.25, 0xa3241c], [1.4, dark], [2.4, grey], [3.6, dark], [5.2, grey], [6.8, dark]], belly: blue,
    wing: [grey, dark], under: blue, tailplane: grey, fin: dark, rudder: [red],
  },
  fit: (b) => {
    b.turned(spinner(0.3, 0.6, 0.12), red, 0, b.props[0]);
    b.turned([[0.5, 0.0], [0.42, 0.03], [0.3, 0.05]], 0x3a3f43); // shutters behind the propeller
    b.fairing([oval(1.35, 0.1, 0.72, 0.5, 0.58), oval(1.9, 0.16, 0.76, 0.5, 0.6), oval(2.9, 0.05, 0.66, 0.52, 0.58)], dark);
    b.fairing([oval(3.1, 0.2, -0.5, -0.78, -0.62, 3), oval(3.6, 0.24, -0.46, -0.84, -0.6, 3), oval(4.9, 0.08, -0.4, -0.6, -0.5, 2)], blue); // oil cooler under the pilot
    b.box(0.34, 0.2, 0.02, 'inside', 0, -0.64, 3.09);
    b.strut(V(0, 0.6, 4.9), V(0, 1.18, 5.0), 0.016, 'steel'); b.wire(V(0, 1.17, 5.0), V(0, 1.66, 7.9));
    for (const x of [-0.16, 0, 0.16]) b.rod(0.028, 0.5, 'gun', 'z', x, x ? 0.55 : 0.6, 0.3);
    for (const s of [-1, 1] as const) {
      for (let i = 0; i < 5; i++) b.strut(V(s * 0.59, -0.28 + i * 0.1, 1.42), V(s * 0.66, -0.3 + i * 0.1, 1.62), 0.032, 0x4a3c32, 1.4);
      b.flame(s * 0.68, -0.1, 1.72, 0.4, 0.05);
      b.on(s);
      const q = b.at(0, s, 0.85, 0, false); b.box(0.32, 0.08, 0.04, 'inside', q.x, q.y + 0.05, q.z + 0.03);
      const p = b.at(0, s, 4.5, 0.2, true); b.blob(0.05, 0.035, 0.08, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
