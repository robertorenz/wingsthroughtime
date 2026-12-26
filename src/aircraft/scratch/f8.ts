import { belly, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, oval, shark, sharkArt, sharp } from './parts';

/**
 * Vought F-8E Crusader (1962): 10.9 m span, 16.5 m long. The "last of the
 * gunfighters": a wing on top of the body that tilts up for landing, a grinning
 * intake under a pointed nose, and here the shark and rising sun of VF-111.
 */
const POST = 15.0, HIGH = 0.84;
const GREY = '#a7b0b3', WHITE = '#e9e8e2', INK = '#1d1f22', RED = '#b62c22';
const grey = 0xadb6b9, deep = 0x9aa4a8, white = 0xe9e8e2, red = 0xb62c22;
const body = sections([
  oval(0, 0.04, 0.24, 0.12), oval(0.8, 0.28, 0.46, -0.12, 0.17), oval(1.38, 0.38, 0.54, -0.18, 0.14), oval(1.52, 0.4, 0.56, -0.72, 0.1, 2, 2.2), oval(1.9, 0.44, 0.6, -0.8, 0.06, 2, 2.3), oval(2.6, 0.5, 0.68, -0.82, 0, 2, 2.3), oval(4.2, 0.58, 0.92, -0.92, 0, 2, 2.5),
  oval(6.4, 0.64, 0.98, -0.95, 0, 2, 2.6), oval(10, 0.66, 0.9, -0.9, 0, 2, 2.5), oval(13, 0.62, 0.76, -0.74, 0.02), oval(POST, 0.52, 0.56, -0.5, 0.04),
]);
const W = cranked([[0.4, 6.1], [3.55, 8.95], [3.62, 8.68], [5.25, 10.25], [5.43, 10.65]], [[0.4, 11.0], [2.6, 10.95], [5.43, 11.95]], 0.4);

export const F8: Airframe = {
  key: 'f8', insignia: 'star47', scale: 0.84, offset: V(0, 1.4, -8.3), body, post: POST, metal: [0, 1.5], girth: 1.7, flex: true, modern: true,
  wings: [{
    ...W, y: HIGH, rise: -0.09, thick: 0.055, camber: 0.006, spars: [0.16, 0.74], taut: true, split: true,
    aileron: { x0: 1.2, x1: 3.4, chord: 0.62 }, top: { x: 3.0, f: 0.46, r: 0.5 }, under: { x: 4.3, f: 0.5, r: 0.42 }, sheet: 2048,
  }],
  cockpit: { z: 3.3, half: 0.55, width: 0.34, depth: 0.82 },
  canopy: {
    frame: grey, frames: [2.62, 3.98],
    keys: [
      oval(1.95, 0.15, 0.64, 0.46, 0.54, 2.4, 2), oval(2.62, 0.37, 1.1, 0.48, 0.58, 2.3, 2), oval(3.3, 0.42, 1.3, 0.54, 0.64, 2.1, 2),
      oval(4.1, 0.38, 1.26, 0.66, 0.76, 2, 2), oval(5.3, 0.18, 1.06, 0.84, 0.92, 2, 2),
    ],
  },
  tail: {
    hingeZ: 14.4, y: -0.38, rudderY: 0.95, post: 14.6, rake: 0.1, thick: 0.1,
    elev: sharp([0.55, 12.7], [2.65, 14.8], [2.92, 15.6], [2.75, 15.75], [0.55, 15.1]),
    fin: sharp([10.0, 0.8], [11.6, 1.1], [13.7, 4.0], [15.55, 4.0], [15.45, 2.95], [14.8, 2.95], [14.58, 0.92], [14.58, 0.4], [10.0, 0.4]),
    rudder: sharp([14.62, 0.95], [14.83, 2.93], [15.45, 2.93], [15.35, 0.95]),
  },
  side: { z: 8.7, y: 0.02, r: 0.38 },
  retract: { x: 1.0, y: -1.9, z: 9.4, r: 0.36, top: -0.6, door: white, leg: 0.07, third: { y: -1.96, z: 3.6, r: 0.26, top: -0.7 } },
  muzzles: [V(-0.56, -0.2, 2.9), V(0.56, -0.2, 2.9)],
  paint: {
    seed: 111, tape: [GREY, WHITE],
    top: (r, _w, side) => {
      r.base({ c: GREY, r: 0.5 });
      r.line((c) => { c.moveTo(3.58, 2); c.lineTo(3.58, -20); }, 0.04, { c: 'rgba(20,24,28,0.5)' }); // where it folds
      if (side > 0) r.text('NAVY', 2.2, -4.3, 0.6, INK);
    },
    under: (r) => r.base({ c: WHITE, r: 0.5 }),
    flank: (r) => {
      r.base({ c: GREY, r: 0.5 });
      belly(r, body, WHITE, 0.62);
      shark(r, 1.25, 1.5, -0.12);
      panels(r, [5.0, 7.0, 10.4, 12.0, 13.4], [-0.4]);
      r.text('NAVY', 10.9, -0.1, 0.44, INK); r.text('VF-111', 12.6, -0.02, 0.24, INK);
      r.rect(14.2, -3, 16, 3, { c: '#8b857b', r: 0.4, m: 0.5 });
    },
    metal: (r) => { r.base({ c: GREY, r: 0.5 }); r.rect(-1, -3, 0.75, 3, { c: INK, r: 0.5 }); shark(r, 1.25, 1.5, -0.12); },
    vert: (r) => {
      r.base({ c: WHITE, r: 0.5 });
      for (let i = 0; i < 9; i++) { const a = 0.1 + i * 0.36, q = a + 0.18; r.fill((c) => { c.moveTo(14.2, 1.3); c.lineTo(14.2 + 5 * Math.cos(a), 1.3 + 5 * Math.sin(a)); c.lineTo(14.2 + 5 * Math.cos(q), 1.3 + 5 * Math.sin(q)); }, { c: RED, r: 0.5 }); } // the setting sun
      r.fill((c) => c.arc(14.2, 1.3, 0.62, 0, 7), { c: RED, r: 0.5 });
      r.text('AH', 12.9, 3.3, 0.55, INK);
    },
    horiz: (r) => r.base({ c: WHITE, r: 0.5 }),
  },
  low: {
    hull: [[0, 0x2a2c30], [0.8, grey], [2.6, deep], [4.2, grey], [6.4, deep], [10, grey], [13, deep]], belly: white,
    art: sharkArt([1.7, 2.6], 1.0, 1.55, -0.1),
    wing: [grey, deep], under: white, tailplane: white, fin: white, rudder: [red],
  },
  fit: (b) => {
    b.rod(0.016, 0.9, 'steel', 'z', 0, 0.18, -0.4);
    b.fairing([oval(1.4, 0.35, -0.12, -0.74, -0.43, 2.4), oval(1.52, 0.38, -0.08, -0.77, -0.43, 2.4), oval(1.7, 0.38, -0.06, -0.74, -0.43, 2.4)], white); // the mouth
    b.blob(0.32, 0.27, 0.02, 'inside', 0, -0.44, 1.41);
    nozzle(b, 0, 0.04, POST - 0.02, 0.7, 0.48, 0.4, 3.4);
    b.fairing([oval(5.7, 0.3, 1.02, 0.7, 0.85), oval(6.8, 0.5, 1.12, 0.65, 0.85, 2.6), oval(10.4, 0.48, 1.08, 0.65, 0.85, 2.6), oval(11.6, 0.2, 0.96, 0.7, 0.8)], grey); // the wing's own hump
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 0.45, -0.6, 12.0), V(s * 0.86, -1.22, 13.4), 0.035, white, 7); // ventral fins
      for (const y of [0.02, -0.18]) b.rod(0.03, 0.5, 'gun', 'z', s * 0.54, y - 0.1, 3.3);
      b.strut(V(s * 0.55, 0.05, 5.9), V(s * 0.95, 0.12, 5.9), 0.05, white, 7); // Y-shaped missile rail
      missile(b, s * 0.98, 0.32, 4.6, 2.85, 0.065); missile(b, s * 0.98, -0.06, 4.6, 2.85, 0.065);
    }
  },
};
