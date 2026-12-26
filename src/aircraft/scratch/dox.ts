import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { oval, pane, seams, tapered } from './parts';

/**
 * Dornier Do X (1929): 47.8 m span, 40.05 m long. A ship with wings: three decks, a dining
 * room and a bar, and twelve engines standing back to back in six towers. On one flight
 * it lifted 169 people. It had no wheels; the game lends it a trolley for runways.
 */
const POST = 37.6, LE = 10.6, Y = 3.05, RISE = 0.012, HIGH = 6.35, TOWERS = [2.7, 7.6, 12.5];
const SILVER = { c: '#c9cdcb', r: 0.42, m: 0.3 }, INK = '#1f2224', TAR = '#33383b';
const silver = 0xc9cdcb, shade = 0xb5bbba, tar = 0x3d4346, WINDOW = 0x22303a;
const body = sections([
  oval(0, 0.3, 0.9, -0.5, 0.2), oval(1.2, 1.1, 2.1, -1.9, 0.2, 2.2, 1.8), oval(3.4, 1.7, 3.0, -2.9, 0.2, 2.5, 1.9), oval(6.6, 1.78, 3.45, -3.2, 0.2, 2.9, 2.1), oval(19.0, 1.78, 3.3, -3.2, 0.2, 3, 2.2), oval(19.5, 1.76, 3.28, -2.6, 0.2, 3, 2.4), oval(27.0, 1.4, 2.9, -1.4, 0.6, 2.8, 2.4), oval(33.0, 0.8, 2.6, 0.2, 1.3, 2.4), oval(POST, 0.24, 2.4, 1.3, 1.8),
]);
const W = tapered({ root: 10.2, tipChord: 9.2, tip: 23.9, last: 21.6, sweep: 0.02, round: 0.32 });
const wingY = (x: number): number => Y + RISE * x;
const F = 13.1, A = 18.9; // stations of the front and back propellers

export const DOX: Airframe = {
  key: 'dox', insignia: 'balken', scale: 0.32, offset: V(0, 0.95, -5.2), body, post: POST, metal: [0, 1.2], girth: 4.2, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.12, camber: 0.02, spars: [0.16, 0.68], ribs: Array.from({ length: 15 }, (_, i) => i * 1.54), taut: true, split: true, cuts: TOWERS,
    aileron: { x0: 12.0, x1: 21.4, chord: 1.7 }, sheet: 2048,
  }],
  cockpit: { z: 5, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 36.4, y: 2.9, rudderY: 3.0, thick: 0.34,
    stab: [[0.05, 32.2, 1], [5.6, 32.9], [6.6, 33.6], [6.7, 36.34, 1], [0.05, 36.34, 1]],
    elev: [[0.4, 36.46, 1], [7.4, 36.46, 1], [7.3, 38.1], [6.6, 38.5], [0.7, 38.9, 1]],
    fin: [[30.6, 2.6, 1], [32.4, 4.6], [35.0, 6.6], [36.4, 7.0], [POST - 0.05, 7.1, 1], [POST - 0.05, 1.7, 1]],
    rudder: [[POST + 0.05, 1.5, 1], [POST + 0.05, 7.1, 1], [POST + 1.5, 6.9], [POST + 2.3, 5.6], [POST + 2.4, 3.0], [POST + 1.6, 1.6]],
  },
  retract: { x: 2.4, y: -3.4, z: 17.4, r: 0.6, top: -2.2, door: shade, leg: 0.2, third: { y: -3.45, z: 4.8, r: 0.55, top: -2.2 } },
  muzzles: [V(-3, 2.6, LE - 1), V(3, 2.6, LE - 1)],
  prop: {
    radius: 1.72, z: F, x: TOWERS[0], y: HIGH, outer: { x: TOWERS[1], y: HIGH, z: F },
    more: [{ x: TOWERS[2], y: HIGH, z: F }, ...TOWERS.map((x) => ({ x, y: HIGH, z: A }))], blades: 4, wood: true,
  },
  paint: {
    seed: 1929, tape: ['#d6d9d7', '#c9cdcb'],
    top: (r, w, side) => { r.base(SILVER); r.rect(0, -40, 26, -(w.lead(12) + 1.6) + 1.45, { c: '#c0c5c3', r: 0.5, a: 0.5 }); if (side > 0) r.text('D-1929', 17.9, -6.6, 3.2, INK); },
    under: (r, _w, side) => { r.base(SILVER); if (side < 0) r.text('D-1929', 17.9, -6.6, 3.2, INK); },
    flank: (r) => {
      r.base(SILVER);
      r.fill((c) => { c.moveTo(0, -1.75); c.lineTo(20, -1.75); c.lineTo(31, -1.1); c.lineTo(31, -7); c.lineTo(0, -7); }, { c: TAR, r: 0.6, m: 0 });
      seams(r, [4, 8, 12, 16, 19.4, 23, 27, 31], [2.05]);
      r.text('DO X', 3.0, 2.2, 0.85, INK); r.text('D-1929', 24.8, -0.05, 1.3, INK); r.text('WINGS THROUGH TIME', 28.6, 1.75, 0.46, INK);
      r.line((c) => c.rect(19.9, -1.1, 1.0, 1.9), 0.07, { c: 'rgba(20,24,28,0.6)' });
    },
    metal: (r) => { r.base(SILVER); r.rect(-1, -7, 2, -1.75, { c: TAR, r: 0.6, m: 0 }); },
    vert: (r) => { r.base(SILVER); r.text('D-1929', 34.6, 4.3, 0.9, INK); }, horiz: (r) => r.base(SILVER),
  },
  low: {
    hull: [[0, silver], [1.2, shade], [3.4, silver], [6.6, shade], [10.6, silver], [15, shade], [19.5, silver], [27.0, shade], [33.0, silver]], belly: 0x5a6163,
    wing: [silver, shade], under: shade, tailplane: silver, fin: silver, rudder: [shade],
  },
  fit: (b) => {
    b.fairing([oval(3.4, 0.7, 3.2, 2.6), oval(4.2, 1.2, 4.2, 2.6, 3.2, 3), oval(7.4, 1.3, 4.35, 2.6, 3.2, 3), oval(9.6, 1.2, 4.1, 2.6, 3.2, 3), oval(12.4, 0.5, 3.6, 3.0)], silver); // bridge
    const deck = sections([oval(3.4, 0.7, 3.2, 2.6), oval(4.2, 1.2, 4.2, 2.6, 3.2, 3), oval(7.4, 1.3, 4.35, 2.6, 3.2, 3), oval(9.6, 1.2, 4.1, 2.6, 3.2, 3)]);
    b.facets([
      ...pane(deck, 3.55, 4.15, 0.06, 0.6), ...pane(deck, 3.65, 4.2, 0.7, 1.2), ...[0, 1, 2, 3].flatMap((i) => pane(deck, 4.6 + i * 1.05, 5.3 + i * 1.05, 0.78, 1.12, 2)),
      ...Array.from({ length: 13 }, (_, i) => pane(body, 3.9 + i * 1.12, 4.55 + i * 1.12, 1.32, 1.5, 1)).flat(), ...Array.from({ length: 6 }, (_, i) => pane(body, 21.4 + i * 1.2, 21.95 + i * 1.2, 1.22, 1.42, 1)).flat(),
    ], WINDOW);
    b.strut(V(0, 4.2, 8.6), V(0, 5.9, 8.8), 0.06, 'steel'); b.wire(V(0, 5.85, 8.8), V(0, 7.0, 36.8));
    for (const s of [-1, 1] as const) {
      // Stub wings to float on, and to walk out along.
      b.fairing([oval(9.6, 0.9, -1.55, -1.85, -1.7, 3), oval(11.2, 2.0, -1.2, -2.25, -1.7, 3.4), oval(17.6, 2.0, -1.2, -2.2, -1.7, 3.4), oval(20.4, 0.9, -1.5, -1.8, -1.65, 3)], silver, s * 3.2);
      for (const z of [12.0, 14.6, 17.4]) b.strut(V(s * 4.7, -1.4, z), V(s * 10.2, wingY(10.2) - 0.35, z + 0.2), 0.14, silver, 2.6);
      b.strut(V(s * 5.8, 2.95, 35.0), V(s * 0.6, 0.95, 34.4), 0.09, silver, 2.4); b.strut(V(s * 4.0, 2.95, 34.4), V(s * 0.15, 5.4, 35.6), 0.06, silver, 2.4);
      b.on(s);
      for (const x of TOWERS) { // an engine that pulls and one that pushes, on one tower
        const N = (z: number, r: number) => oval(z, r, HIGH + r, HIGH - r * 1.15);
        b.fairing([N(F + 0.18, 0.5), N(F + 0.6, 0.68), N(F + 1.9, 0.66), N(16, 0.5), N(A - 1.9, 0.66), N(A - 0.6, 0.68), N(A - 0.18, 0.5)], silver, s * x);
        b.box(0.86, 0.92, 0.05, tar, s * x, HIGH - 0.08, F + 0.2); b.box(0.86, 0.92, 0.05, tar, s * x, HIGH - 0.08, A - 0.2);
        b.fairing([oval(13.9, 0.1, HIGH - 0.4, wingY(x)), oval(14.6, 0.32, HIGH - 0.3, wingY(x), HIGH - 1.5, 3), oval(17.2, 0.3, HIGH - 0.3, wingY(x), HIGH - 1.5, 3), oval(18.2, 0.08, HIGH - 0.4, wingY(x))], silver, s * x);
        for (const q of [-1, 1]) { b.strut(V(s * x + q * 0.36, HIGH - 0.4, 14.6), V(s * x + q * 1.7, wingY(x) + 0.4, 14.2), 0.07, shade, 2.2); b.strut(V(s * x + q * 0.36, HIGH - 0.4, 17.4), V(s * x + q * 1.7, wingY(x) + 0.3, 17.8), 0.07, shade, 2.2); for (const z of [14.6, 17.4]) b.strut(V(s * x + q * 0.62, HIGH + 0.3, z - 0.5), V(s * x + q * 0.62, HIGH + 0.3, z + 0.5), 0.08, 0x4a3c32); }
        b.flame(s * x + 0.66, HIGH + 0.3, 18.0, 0.8, 0.08);
      }
      for (const [p, q] of [[TOWERS[0], TOWERS[1]], [TOWERS[1], TOWERS[2]]]) b.strut(V(s * p, HIGH, 16), V(s * q, HIGH, 16), 0.12, silver, 2.6);
      const p = b.at(0, s, 23.0, 0.25, true); b.blob(0.16, 0.12, 0.3, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
    b.strut(V(-TOWERS[0], HIGH, 16), V(TOWERS[0], HIGH, 16), 0.12, silver, 2.6);
  },
};
