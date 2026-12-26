import { bands, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, gunRing, oval, ridges } from './parts';

/**
 * Junkers J.I (1917): 16 m span, 9.1 m long. Hardly any wood: thick wings of
 * corrugated duralumin with almost no struts, and the engine, the fuel and both
 * men inside one steel tub.
 */
const POST = 8.2, HIGH = 1.38, LOW = -0.68;
const GREEN = '#59664a', BROWN = '#6a6152', PALE = '#9fb0b3', INK = '#1b1a1c', WHITE = '#e9e4d6';
const green = 0x5f6c50, brown = 0x6f6656, pale = 0x9fb0b3, white = 0xe9e4d6, steel = 0x565c56;
const body = sections([
  oval(0, 0.3, 0.28, -0.42, -0.05, 2.6), oval(0.45, 0.48, 0.42, -0.62, -0.05, 2.7), oval(1.4, 0.54, 0.5, -0.7, -0.05, 2.8), oval(4.3, 0.54, 0.54, -0.68, -0.03, 2.8), oval(4.7, 0.46, 0.5, -0.58, 0, 3, 5), oval(6.6, 0.24, 0.36, -0.26, 0.06, 3.4, 7), oval(POST, 0.04, 0.28, 0.02, 0.15, 4, 7),
]);
const top = cranked([[0, 1.1], [7.4, 1.75], [8.0, 2.2]], [[0, 3.6], [7.4, 3.55], [8.0, 3.3]]), low = cranked([[0, 1.65], [5.3, 1.95], [5.8, 2.3]], [[0, 3.2], [5.3, 3.12], [5.8, 2.95]]);
const metal = { thick: 0.13, camber: 0.028, spars: [0.2, 0.62], taut: true, sheet: 2048 };

export const JUNKERSJ1: Airframe = {
  key: 'junkersj1', insignia: 'balken', scale: 0.78, offset: V(0, 1.5, -3.3), body, post: POST, metal: [0, 4.45], girth: 1.15,
  wings: [
    { ...top, ...metal, y: HIGH, rise: 0.012, aileron: { x0: 5.0, x1: 7.3, chord: 0.5 }, top: { x: 6.3, f: 0.5, r: 0.78 } },
    { ...low, ...metal, y: LOW, rise: 0.045, under: { x: 4.6, f: 0.48, r: 0.5 } },
  ],
  cockpit: { z: 2.75, half: 0.38, width: 0.3 },
  crew: [{ z: 3.85, half: 0.38, width: 0.3 }],
  tail: {
    hingeZ: 7.65, y: 0.36, rudderY: 0.25, thick: 0.08,
    stab: [[0.03, 6.5, 1], [0.6, 6.55, 1], [2.25, 7.25, 1], [2.3, 7.63, 1], [0.03, 7.63, 1]],
    elev: [[0.05, 7.67, 1], [2.3, 7.67, 1], [2.3, 8.1, 1], [0.3, 8.2, 1], [0.12, 8.0, 1]],
    fin: [[6.6, 0.36, 1], [7.7, 1.35, 1], [POST - 0.016, 1.4, 1], [POST - 0.016, 0.15, 1]],
    rudder: [[POST + 0.014, -0.12, 1], [POST + 0.014, 1.42, 1], [POST + 0.7, 1.36, 1], [POST + 0.88, 0.7, 1], [POST + 0.7, 0.05, 1]],
  },
  gear: { y: -1.75, z: 1.55, track: 1.05, r: 0.42, legs: [V(0.48, -0.62, 1.2), V(0.5, -0.66, 2.6)], leg: 'steel', cover: green },
  muzzles: [V(-0.2, 0.62, 0.9), V(0.2, 0.62, 0.9)],
  prop: { radius: 1.5, z: -0.2 },
  side: { z: 5.3, y: 0.04, r: 0.34 },
  rudderMark: { z: POST + 0.4, y: 0.72, r: 0.38 },
  paint: {
    seed: 4, tape: ['#59664a', '#9fb0b3'],
    top: (r) => { bands(r, [GREEN, BROWN], 1.7, 0.7); ridges(r, true, 0.16); }, under: (r) => { r.base({ c: PALE, r: 0.55, m: 0.15 }); ridges(r, true, 0.16); },
    flank: (r) => {
      r.base({ c: GREEN, r: 0.55 }); r.rect(5.0, -2, 7.0, 2, { c: BROWN, r: 0.55 }); ridges(r, false, 0.13);
      r.text('J.I 586/17', 6.12, 0.02, 0.14, WHITE);
    },
    metal: (r) => { // the armoured tub, plain riveted plate
      r.base({ c: '#565f4b', r: 0.45, m: 0.35 });
      for (const u of [0.45, 1.4, 2.2, 3.3, 4.4]) { r.seam((c) => { c.moveTo(u, -1.4); c.lineTo(u, 1.4); }); r.screws(u + 0.05, -1.2, u + 0.05, 1.2, 0.09, 'rgba(18,18,16,0.8)'); }
      r.seam((c) => { c.moveTo(0, 0); c.lineTo(4.4, 0); });
      for (let i = 0; i < 6; i++) r.rect(0.75 + i * 0.09, 0.08, 0.8 + i * 0.09, 0.32, { c: INK, h: 0.3 });
    },
    vert: (r) => r.base({ c: WHITE, r: 0.6 }), horiz: (r) => { r.base({ c: GREEN, r: 0.55 }); ridges(r, true, 0.16); },
  },
  low: {
    hull: [[0, steel], [0.45, green], [1.4, steel], [2.6, green], [4.45, brown], [5.2, green], [6.6, brown]], belly: steel,
    wing: [green, brown], under: pale, tailplane: green, fin: white, rudder: [white],
  },
  fit: (b) => {
    b.rod(0.08, 0.3, 'steel', 'z', 0, 0, -0.08); b.blob(0.24, 0.24, 0.16, 'steel', 0, -0.02, -0.02);
    for (let i = 0; i < 6; i++) b.rod(0.08, 0.3, 'cylinder', 'y', 0, 0.58, 0.7 + i * 0.2);
    b.rod(0.055, 1.2, 0x5b4636, 'z', 0.2, 0.62, 1.15); b.strut(V(0.2, 0.62, 1.7), V(0.34, HIGH + 0.75, 2.0), 0.08, 0x5b4636); b.flame(0.34, HIGH + 0.8, 2.05, 0.5, 0.07); // the tall stack
    b.box(0.95, 0.4, 0.42, 'brass', 0, HIGH + 0.02, 0.98); for (let i = 0; i < 7; i++) b.box(0.03, 0.34, 0.02, 'inside', -0.36 + i * 0.12, HIGH + 0.02, 0.76); // radiator in the middle of the upper wing
    for (const s of [-1, 1]) { b.rod(0.045, 0.8, 'gun', 'z', s * 0.2, 0.6, 1.6); }
    gunRing(b, 0.57, 3.85, 0.38);
    for (const s of [-1, 1] as const) {
      const f = b.at(0, s, 0.95, 0.2, false), r = b.at(0, s, 0.95, 0.62, false);
      for (const [p, q] of [[V(s * 0.46, 0.38, 1.25), f], [V(s * 0.46, 0.38, 2.15), r], [V(s * 0.46, 0.38, 2.15), f], [b.at(1, s, 1.5, 0.25, true), f], [b.at(1, s, 1.5, 0.62, true), r]]) b.strut(p, q, 0.035, 'steel', 1.8);
      b.strut(V(s * 1.5, 0.32, 7.4), V(s * 0.1, -0.12, 7.4), 0.025, 'steel', 1.8);
    }
    b.box(1.9, 0.07, 0.18, 'steel', 0, -1.75, 1.55);
    b.strut(V(0, -0.1, 7.2), V(0, -0.7, 7.95), 0.035, 'ash', 1.4);
  },
};
