import { belly, camo, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, sharp } from './parts';

/**
 * Mikoyan MiG-29 (1983): 11.4 m span, 17.3 m long. Smaller and stubbier than the
 * Su-27: broad root extensions with gun and air louvres in them, wedge intakes
 * slung below, two canted fins, and patches of grey and green.
 */
const POST = 14.9, ENG = 1.04, FIN = 1.72;
const GREY = '#9aa6a5', GREEN = '#6f8374', LIGHT = '#b0babb', PALE = '#c3ccce';
const grey = 0x9ca8a7, green = 0x71866f, pale = 0xc5ced0;
const body = sections([
  { z: 0, w: 0.04, top: -0.22, mid: -0.26, bot: -0.31, kt: 2, kb: 2 },
  { z: 0.9, w: 0.35, top: 0.08, mid: -0.22, bot: -0.55, kt: 2, kb: 2 },
  { z: 2.1, w: 0.53, top: 0.36, mid: -0.12, bot: -0.68, kt: 2, kb: 2 },
  { z: 3.8, w: 0.6, top: 0.74, mid: 0, bot: -0.62, kt: 2, kb: 2.2 },
  { z: 5.8, w: 0.66, top: 0.94, mid: 0.06, bot: -0.42, kt: 1.9, kb: 2.4 },
  { z: 8.2, w: 0.84, top: 0.76, mid: 0.06, bot: -0.28, kt: 1.8, kb: 3 },
  { z: 11.0, w: 0.74, top: 0.5, mid: 0.04, bot: -0.24, kt: 1.9, kb: 3 },
  { z: 13.4, w: 0.46, top: 0.3, mid: 0, bot: -0.24, kt: 2.2, kb: 2.2 },
  { z: POST, w: 0.36, top: 0.14, mid: 0, bot: -0.14, kt: 3, kb: 3 },
]);
const duct = sections([
  { z: 6.1, w: 0.42, top: 0, mid: -0.5, bot: -1.0, kt: 8, kb: 6 },
  { z: 7.6, w: 0.48, top: 0.08, mid: -0.46, bot: -1.05, kt: 7, kb: 5 },
  { z: 10.2, w: 0.56, top: 0.2, mid: -0.34, bot: -0.94, kt: 3.2, kb: 3 },
  { z: 12.4, w: 0.58, top: 0.32, mid: -0.24, bot: -0.82, kt: 2.3, kb: 2.3 },
  { z: 14.2, w: 0.48, top: 0.22, mid: -0.24, bot: -0.72, kt: 2, kb: 2 },
]);
const W = cranked([[0.45, 4.0], [1.05, 5.0], [1.5, 6.3], [1.95, 7.75], [5.62, 11.25]], [[0.45, 12.3], [1.95, 12.2], [5.62, 12.85]], 0.4);

export const MIG29: Airframe = {
  key: 'mig29', insignia: 'soviet', scale: 0.77, offset: V(0, 1.35, -6.6), body, post: POST, metal: [0, 1.5], girth: 1.6, flex: true, modern: true,
  wings: [{
    ...W, chord: 5, y: 0.05, rise: -0.03, thick: 0.045, camber: 0.004, spars: [0.2, 0.72], taut: true,
    aileron: { x0: 3.3, x1: 5.1, chord: 0.62 }, top: { x: 4.0, f: 0.52, r: 0.55 }, under: { x: 4.0, f: 0.52, r: 0.55 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 6.1, z1: 14.2, x: ENG, girth: 1.45 },
  cockpit: { z: 3.55, half: 0.55, width: 0.36, depth: 0.8 },
  canopy: {
    frame: 0x7d8a88, blown: true, frames: [2.95, 3.13],
    keys: [
      { z: 2.25, w: 0.16, top: 0.46, mid: 0.32, bot: 0.26, kt: 2.4, kb: 2 }, { z: 2.95, w: 0.38, top: 1.02, mid: 0.46, bot: 0.36, kt: 2.2, kb: 2 },
      { z: 3.65, w: 0.44, top: 1.26, mid: 0.54, bot: 0.44, kt: 2.1, kb: 2 }, { z: 4.5, w: 0.4, top: 1.22, mid: 0.66, bot: 0.54, kt: 2, kb: 2 },
      { z: 5.9, w: 0.16, top: 0.98, mid: 0.8, bot: 0.7, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 14.3, y: -0.12, rudderY: 0.75, post: 13.75, twin: FIN, cant: 0.1, rake: 0.42, thick: 0.09,
    elev: sharp([1.72, 12.9], [3.85, 15.2], [3.85, 16.05], [1.72, 15.2]),
    fin: sharp([8.7, 0.1], [9.2, 0.42], [11.5, 0.72], [13.5, 3.05], [15.0, 3.05], [14.62, 2.7], [13.72, 0.68], [14.2, 0.68], [14.2, 0.1]),
    rudder: sharp([13.7, 0.7], [14.58, 2.68], [15.3, 2.68], [14.65, 0.7]),
  },
  retract: { x: 1.55, y: -1.85, z: 9.3, r: 0.42, top: -0.3, door: pale, leg: 0.06, third: { y: -1.95, z: 4.7, r: 0.29, top: -0.45 } },
  muzzles: [V(-0.85, 0.2, 5.0)],
  rudderMark: { z: 13.55, y: 1.85, r: 0.42 },
  paint: {
    seed: 29, tape: [GREY, PALE],
    top: (r) => camo(r, [GREY, GREEN, LIGHT], 1.9, 0.7, 2), under: (r) => r.base({ c: PALE, r: 0.6 }),
    flank: (r) => {
      camo(r, [GREY, GREEN, LIGHT], 1.7, 0.7, 2);
      belly(r, body, PALE, 0.42);
      panels(r, [2.2, 2.9, 4.6, 6.0, 7.6, 9.4, 11.4], [-0.22, 0.42]);
      r.text('08', 2.1, -0.14, 0.5, '#2a5f9e');
    },
    metal: (r) => { r.base({ c: '#e1e4e1', r: 0.45 }); r.rect(1.4, -3, 1.8, 3, { c: GREY, r: 0.6 }); panels(r, [1.38], []); },
    pod: (r) => {
      camo(r, [GREY, GREEN], 1.7, 0.7, 2);
      belly(r, duct, PALE, 0.55);
      r.rect(12.2, -3, 14.6, 3, { c: '#7d7b76', r: 0.42, m: 0.6 });
      panels(r, [6.9, 8, 9.2, 10.6, 12.2, 13.2], [-0.28, 0.28]);
      r.stain(12.2, 0, 2, 0, 0.8, '34,28,22', 0.5);
    },
    vert: (r) => { camo(r, [GREY, GREEN], 1.4, 0.6, 1); r.rect(11, 2.78, 16, 3.3, { c: '#39424a' }); },
    horiz: (r) => camo(r, [GREY, GREEN], 1.4, 0.6, 1),
  },
  low: {
    hull: [[0, 0xe1e4e1], [1.5, grey], [2.9, green], [4.6, grey], [6.4, green], [8.2, grey], [10, green], [12, grey]], belly: pale,
    pod: [[6.1, pale], [7.6, grey], [10.2, green], [12.4, 0x7d7b76]],
    wing: [grey, green], under: pale, tailplane: grey, fin: green, rudder: [grey],
  },
  fit: (b) => {
    b.rod(0.014, 1.2, 'steel', 'z', 0, -0.26, -0.55);
    b.blob(0.11, 0.11, 0.14, 'glass', 0.12, 0.38, 2.15); // infra-red eye
    b.box(0.62, 0.05, 1.0, green, 0, 0.1, 15.3, 0.06); b.box(0.62, 0.05, 1.0, pale, 0, -0.12, 15.3, -0.06); // airbrakes between the jet pipes
    b.rod(0.03, 0.3, 'gun', 'z', -0.86, 0.16, 5.0);
    b.fairing([ // drop tank between the engines
      { z: 6.6, w: 0.04, top: -0.62, mid: -0.68, bot: -0.74, kt: 2, kb: 2 }, { z: 7.8, w: 0.33, top: -0.32, mid: -0.68, bot: -1.02, kt: 2, kb: 2 }, { z: 10.6, w: 0.33, top: -0.32, mid: -0.68, bot: -1.02, kt: 2, kb: 2 }, { z: 12.4, w: 0.06, top: -0.5, mid: -0.56, bot: -0.62, kt: 2, kb: 2 },
    ], pale);
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.box(0.74, 0.88, 0.03, 'inside', x, -0.52, 6.2);
      b.box(0.84, 0.05, 0.6, grey, x, -0.01, 5.95, -0.08);
      for (let i = 0; i < 5; i++) b.box(0.42, 0.02, 0.1, 0x39424a, s * 1.12, 0.17 + i * 0.006, 6.3 + i * 0.24); // louvres that breathe when the intakes shut
      nozzle(b, x, -0.24, 14.1, 1.35, 0.48, 0.36, 2.6);
      b.fairing([ // shelf that carries fin and tailplane
        { z: 11.6, w: 0.06, top: 0.14, mid: 0, bot: -0.14, kt: 3, kb: 3 }, { z: 13.2, w: 0.22, top: 0.18, mid: -0.04, bot: -0.26, kt: 3.4, kb: 3.4 }, { z: 15.0, w: 0.1, top: 0.05, mid: -0.08, bot: -0.2, kt: 3, kb: 3 },
      ], grey, s * 1.62);
      b.on(s);
      for (const [at, len] of [[2.75, 3.6], [3.75, 2.6], [4.75, 2.6]]) {
        const p = b.at(0, s, at, 0.42, false);
        b.box(0.08, 0.26, 1.3, grey, p.x, p.y - 0.1, p.z);
        missile(b, p.x, p.y - 0.3, p.z - len * 0.52, len, len > 3 ? 0.11 : 0.07);
      }
      b.on(0);
    }
  },
};
