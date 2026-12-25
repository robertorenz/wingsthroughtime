import { belly, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, sharp } from './parts';

/**
 * Mikoyan-Gurevich MiG-25P (1970): 14 m span, 23.8 m long with its probe. Two
 * enormous engines with intakes like packing cases, a thin high wing, twin
 * fins, and four missiles as long as a car. Painted as "Red 31", the one that
 * Viktor Belenko flew to Japan.
 */
const POST = 18.4, IN = 1.16, FIN = 1.42;
const GREY = '#a3abad', PALE = '#b1b8b9', STEEL = '#8b8a84', INK = '#2b3034', RED = '#b5322a';
const grey = 0xa7afb1, shade = 0x98a1a4, pale = 0xb5bcbd, steel = 0x8f8e88, nose = 0x3f464b;
const body = sections([
  { z: 0, w: 0.04, top: -0.1, mid: -0.14, bot: -0.18, kt: 2, kb: 2 },
  { z: 1.5, w: 0.42, top: 0.26, mid: -0.1, bot: -0.5, kt: 2, kb: 2 },
  { z: 3.3, w: 0.64, top: 0.56, mid: -0.05, bot: -0.7, kt: 2, kb: 2 },
  { z: 5.3, w: 0.76, top: 0.92, mid: 0, bot: -0.78, kt: 2, kb: 2.2 },
  { z: 7.6, w: 0.88, top: 1.06, mid: 0, bot: -0.7, kt: 2, kb: 2.6 },
  { z: 10.8, w: 1.0, top: 1.04, mid: 0, bot: -0.64, kt: 2.1, kb: 3 },
  { z: 14.2, w: 1.0, top: 0.92, mid: 0, bot: -0.6, kt: 2.2, kb: 3 },
  { z: 16.8, w: 0.8, top: 0.7, mid: 0, bot: -0.52, kt: 2.2, kb: 2.6 },
  { z: POST, w: 0.5, top: 0.44, mid: 0, bot: -0.4, kt: 2.4, kb: 2.4 },
]);
const duct = sections([
  { z: 6.5, w: 0.56, top: 0.84, mid: -0.05, bot: -0.98, kt: 10, kb: 9 },
  { z: 8.4, w: 0.6, top: 0.9, mid: -0.05, bot: -1.02, kt: 9, kb: 7 },
  { z: 12.0, w: 0.66, top: 0.84, mid: -0.08, bot: -0.98, kt: 5, kb: 4 },
  { z: 15.6, w: 0.7, top: 0.62, mid: -0.12, bot: -0.86, kt: 2.6, kb: 2.6 },
  { z: 18.2, w: 0.66, top: 0.54, mid: -0.12, bot: -0.78, kt: 2, kb: 2 },
]);
const W = cranked([[0.9, 8.7], [6.65, 13.9], [7.0, 14.5]], [[0.9, 14.5], [6.65, 15.75], [7.0, 15.7]], 0.5);

export const MIG25: Airframe = {
  key: 'mig25', insignia: 'soviet', scale: 0.62, offset: V(0, 1.38, -7.3), body, post: POST, metal: [0, 2.3], girth: 1.9, flex: true, modern: true,
  wings: [{
    ...W, chord: 5.4, y: 0.82, rise: -0.085, thick: 0.045, camber: 0.003, spars: [0.2, 0.74], taut: true,
    aileron: { x0: 3.9, x1: 6.3, chord: 0.6 }, top: { x: 5.1, f: 0.5, r: 0.62 }, under: { x: 5.1, f: 0.5, r: 0.62 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 6.5, z1: 18.2, x: IN, girth: 1.75 },
  cockpit: { z: 4.4, half: 0.55, width: 0.36, depth: 0.85 },
  canopy: {
    frame: shade, frames: [3.72, 3.95, 5.0],
    keys: [
      { z: 3.05, w: 0.2, top: 0.6, mid: 0.4, bot: 0.34, kt: 2.6, kb: 2 }, { z: 3.72, w: 0.4, top: 1.04, mid: 0.46, bot: 0.38, kt: 2.4, kb: 2 },
      { z: 4.4, w: 0.46, top: 1.26, mid: 0.54, bot: 0.44, kt: 2.2, kb: 2 }, { z: 5.1, w: 0.45, top: 1.27, mid: 0.64, bot: 0.54, kt: 2, kb: 2 }, { z: 6.6, w: 0.3, top: 1.12, mid: 0.8, bot: 0.7, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 17.9, y: -0.14, rudderY: 0.95, post: 17.75, twin: FIN, cant: 0.14, rake: 0.24, thick: 0.12,
    elev: sharp([1.8, 16.0], [4.35, 18.6], [4.4, 19.5], [1.8, 18.7]),
    fin: sharp([12.4, 0.5], [13.2, 0.95], [16.4, 3.75], [18.45, 3.75], [17.75, 0.95], [17.75, 0.4], [12.4, 0.4]),
    rudder: sharp([17.77, 0.98], [18.24, 2.85], [18.95, 2.85], [18.6, 0.98]),
  },
  retract: { x: 1.6, y: -2.15, z: 11.6, r: 0.6, top: -0.8, door: pale, leg: 0.09, third: { y: -2.35, z: 5.9, r: 0.38, top: -0.6 } },
  muzzles: [V(-3.0, 0.1, 10.2), V(3.0, 0.1, 10.2)],
  rudderMark: { z: 16.75, y: 2.3, r: 0.5 },
  paint: {
    seed: 25, tape: [GREY, PALE],
    top: (r) => r.base({ c: GREY, r: 0.55 }), under: (r) => r.base({ c: PALE, r: 0.55 }),
    flank: (r) => {
      r.base({ c: GREY, r: 0.55 });
      belly(r, body, PALE, 0.3);
      r.fill((c) => { c.moveTo(2.2, 0.36); c.lineTo(3.9, 0.56); c.lineTo(3.9, 3); c.lineTo(2.2, 3); }, { c: INK, r: 0.8 });
      panels(r, [2.9, 3.9, 5.4, 7.2, 9.2, 11.4, 13.4, 15.6], [-0.35, 0.5]);
      r.text('31', 4.75, -0.02, 0.86, RED);
    },
    metal: (r) => { r.base({ c: '#3f464b', r: 0.5 }); r.rect(2.1, -3, 3, 3, { c: GREY, r: 0.55 }); panels(r, [2.08], []); },
    pod: (r) => {
      r.base({ c: GREY, r: 0.55 });
      belly(r, duct, PALE, 0.4);
      r.rect(14.8, -3, 19, 3, { c: STEEL, r: 0.38, m: 0.65 }); // bare steel round the engines
      panels(r, [7.4, 8.8, 10.4, 12, 13.4, 14.8, 16.2, 17.4], [-0.5, 0.35]);
      r.stain(14.8, 0, 3, 0, 1.0, '60,44,30', 0.4);
    },
    vert: (r) => { r.base({ c: GREY, r: 0.55 }); r.rect(12, 3.42, 20, 4, { c: '#4b5358' }); r.fill((c) => { c.moveTo(12.4, 0.4); c.lineTo(13.2, 0.95); c.lineTo(14.6, 2.17); c.lineTo(14.9, 2.17); c.lineTo(13.4, 0.8); c.lineTo(12.9, 0.4); }, { c: '#4b5358' }); },
    horiz: (r) => r.base({ c: GREY, r: 0.55 }),
  },
  low: {
    hull: [[0, nose], [1.5, 0x4a5257], [2.2, grey], [3.6, shade], [5.3, grey], [7.6, shade], [10.8, grey], [14.2, shade], [16.8, steel]], belly: pale,
    pod: [[6.5, grey], [8.4, shade], [11.4, grey], [14.6, steel], [16.6, 0x7f7e79]],
    wing: [grey, shade], under: pale, tailplane: grey, fin: grey, rudder: [shade],
  },
  fit: (b) => {
    b.rod(0.03, 2.2, 'steel', 'z', 0, -0.14, -1.05);
    b.fairing([ // spine
      { z: 5.6, w: 0.3, top: 1.2, mid: 0.9, bot: 0.7, kt: 2, kb: 2 }, { z: 8, w: 0.34, top: 1.24, mid: 0.9, bot: 0.7, kt: 2, kb: 2 }, { z: 15.5, w: 0.14, top: 0.96, mid: 0.7, bot: 0.5, kt: 2, kb: 2 },
    ], shade);
    b.rod(0.13, 1.5, shade, 'z', 0, 0.42, 18.9, 0.24); // brake parachute
    for (const s of [-1, 1] as const) {
      const x = s * IN;
      b.box(0.98, 1.66, 0.03, 'inside', x, -0.06, 6.49);
      b.box(1.12, 0.06, 1.0, grey, x, 0.86, 6.15, 0.05); // the roof of the intake reaches forward
      for (const q of [-1, 1]) b.facets([[V(1, -0.95, 6.5), V(1, 0.84, 6.5), V(1, 0.86, 5.68)]], grey, s * (IN - 1) + q * 0.55);
      nozzle(b, s * 0.98, -0.12, POST - 0.1, 1.05, 0.68, 0.58, 3.4);
      b.strut(V(s * 1.45, -0.75, 15.6), V(s * 1.85, -1.42, 17.0), 0.06, grey, 7); // ventral fins
      b.on(s);
      for (const X of [3.0, 4.75]) {
        const p = b.at(0, s, X, 0.36, false);
        b.box(0.12, 0.34, 2.2, grey, p.x, p.y - 0.14, p.z);
        missile(b, p.x, p.y - 0.46, p.z - 3.2, 5.6, 0.17, 0xe2e4e1);
      }
      for (const X of [2.3, 4.1]) { const p = b.at(0, s, X, 0.38, true); b.box(0.03, 0.26, 2.6, shade, p.x, p.y + 0.1, p.z); } // wing fences
      const e = b.at(0, s, 6.95, 0.5, true); // wingtip pods against flutter
      b.rod(0.09, 2.6, shade, 'z', e.x, e.y, e.z - 0.3);
      b.on(0);
    }
  },
};
