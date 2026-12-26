import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, ring, seams, sharp, tapered } from './parts';

/**
 * Convair B-36J Peacemaker (1954): 70.1 m span, 49.4 m long. "Six turning, four
 * burning": six piston engines pushing from the back of the wing and four jets
 * out near the tips. No combat aircraft has ever had a longer wing.
 */
const POST = 46.8, LE = 17.2, Y = 1.0, RISE = 0.03, ENGINES = [7.0, 13.6, 20.2], JET = 26.8;
const METAL = { c: '#b9c0c4', r: 0.34, m: 0.5 }, DULL = '#8e979c', INK = '#23282d', BLUE = '#23477f';
const metal = 0xbfc6ca, shade = 0xa6afb4, dull = 0x8e979c, dark = 0x4d555b, WINDOW = 0x12171c;
const body = sections([
  oval(0, 0.5, 0.0, -1.1, -0.5), oval(0.8, 1.2, 0.72, -1.64, -0.4), oval(2.2, 1.68, 1.4, -1.86, -0.15), oval(4, 1.86, 1.84, -1.92, 0), oval(8, 1.9, 1.92, -1.92), oval(34, 1.9, 1.92, -1.9),
  oval(40, 1.6, 1.88, -1.1, 0.4), oval(44.5, 1.02, 1.74, 0.0, 0.87), oval(POST, 0.62, 1.5, 0.34, 0.92),
]);
const W = tapered({ root: 12.6, tipChord: 4.0, tip: 35.05, last: 33.4, sweep: 0.265, round: 0.3 });
const wingY = (x: number): number => Y + RISE * x, back = (x: number): number => LE + W.trail(x), lead = (x: number): number => LE + W.lead(x);
const hub = (x: number) => ({ x, y: wingY(x) + 0.06, z: back(x) + 1.75 });

export const B36: Airframe = {
  key: 'b36', insignia: 'star47', scale: 0.215, offset: V(0, 0.95, -5.4), body, post: POST, metal: [0, 1.2], girth: 3.5, flex: true, modern: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.17, camber: 0.012, spars: [0.25, 0.68], ribs: ribsAt(0, 33.4, 1.8), taut: true, split: true, cuts: [2.0],
    aileron: { x0: 23.6, x1: 33.0, chord: 1.4 }, top: { x: 23.4, f: 0.46, r: 1.7 }, under: { x: 23.4, f: 0.46, r: 1.7 }, sheet: 2048,
  }],
  cockpit: { z: 4, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 45.4, y: 1.35, rudderY: 1.9, post: 46.3, rake: 0.06, thick: 0.6,
    stab: [[0.3, 40.6, 1], [9.6, 43.0, 1], [11.0, 43.6], [11.2, 44.4], [11.2, 45.34, 1], [0.3, 45.34, 1]],
    elev: [[0.9, 45.46, 1], [11.2, 45.46, 1], [10.8, 46.2], [9.4, 46.7], [1.2, 48.0, 1]],
    fin: sharp([37.2, 1.7], [40.2, 2.8], [44.0, 9.6], [44.7, 10.2], [46.75, 10.3], [46.25, 1.9], [46.25, 1.1], [37.2, 1.1]),
    rudder: sharp([46.35, 1.9], [46.85, 10.3], [48.0, 10.1], [48.7, 6.4], [49.0, 2.0]),
  },
  side: { z: 37.0, y: 0.4, r: 1.05 },
  retract: {
    x: 4.6, y: -4.3, z: 25.6, r: 0.72, top: 0.2, door: shade, leg: 0.3, third: { y: -4.4, z: 5.2, r: 0.55, top: -1.7 },
    more: [{ x: 5.7, y: -4.3, z: 25.6, r: 0.72, top: 0.2 }, { x: 4.6, y: -4.3, z: 27.2, r: 0.72, top: 0.2 }, { x: 5.7, y: -4.3, z: 27.2, r: 0.72, top: 0.2 }],
  },
  muzzles: [V(-0.2, 0.3, -0.6), V(0.2, 0.3, -0.6)],
  prop: { radius: 2.9, ...hub(ENGINES[0]), outer: hub(ENGINES[1]), more: [hub(ENGINES[2])], blades: 3, tip: 0xc9a227 },
  paint: {
    seed: 36, tape: ['#b9c0c4', '#b9c0c4'],
    top: (r, w, side) => {
      r.base(METAL);
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      seams(r, [5.0, 9.0, 15.8, 22.2], []);
      r.fill((c) => { c.moveTo(3, at(3, 0.3)); c.lineTo(21, at(21, 0.3)); c.lineTo(21, at(21, 0.62)); c.lineTo(3, at(3, 0.62)); }, { c: '#a3abb0', r: 0.5 }); // fuel tanks
      if (side > 0) r.text('USAF', 27.6, -11.2, 2.3, BLUE);
    },
    under: (r, _w, side) => { r.base(METAL); seams(r, [5.0, 9.0, 15.8, 22.2], []); if (side < 0) r.text('USAF', 28.4, -11.2, 2.1, BLUE); },
    flank: (r) => {
      r.base(METAL);
      seams(r, [6.4, 9.6, 13.4, 18, 23, 28, 32, 35.4, 40, 43.4], [1.0, -0.9]);
      r.rect(9.6, -6, 32, -0.95, { c: '#a3abb0', r: 0.5 }); // the bomb bays
      r.text('U.S. AIR FORCE', 20.6, 0.05, 1.05, BLUE);
      r.text('BM-827', 41.3, 0.45, 0.7, INK);
    },
    metal: (r) => { r.base(METAL); r.rect(-1, -3, 0.35, 3, { c: DULL, r: 0.5 }); },
    vert: (r) => {
      r.base(METAL);
      r.fill((c) => { c.moveTo(43.8, 5.6); c.lineTo(45.3, 8.2); c.lineTo(46.8, 5.6); }, { c: INK, r: 0.45 });
      r.text('U', 45.3, 6.0, 1.1, '#e9e8e2');
      r.text('22827', 44.3, 3.8, 0.85, INK);
    },
    horiz: (r) => { r.base(METAL); seams(r, [3.8, 7.4], []); },
  },
  low: {
    hull: [[0, dull], [0.8, metal], [2.2, shade], [4, metal], [8, shade], [16, metal], [25, shade], [34, metal], [40, shade], [44.5, metal]], belly: shade,
    wing: [metal, shade], under: shade, tailplane: metal, fin: metal, rudder: [shade],
  },
  fit: (b) => {
    const c = sections([oval(2.0, 0.6, 1.5, 0.6, 1.0, 2.4), oval(2.9, 1.24, 2.6, 0.8, 1.4, 2.5), oval(4.4, 1.36, 2.84, 0.8, 1.5, 2.3), oval(6.2, 1.1, 2.4, 1.0, 1.5), oval(8.0, 0.5, 2.0, 1.2, 1.6)]);
    b.fairing([oval(2.0, 0.6, 1.5, 0.6, 1.0, 2.4), oval(2.9, 1.24, 2.6, 0.8, 1.4, 2.5), oval(4.4, 1.36, 2.84, 0.8, 1.5, 2.3), oval(6.2, 1.1, 2.4, 1.0, 1.5), oval(8.0, 0.5, 2.0, 1.2, 1.6)], metal); // the crew's greenhouse
    b.facets([
      ...pane(c, 2.3, 2.95, 0.05, 0.5), ...pane(c, 2.35, 3.0, 0.56, 1.05), ...pane(c, 3.15, 3.8, 0.06, 0.42), ...pane(c, 3.15, 3.8, 0.5, 1.1), ...pane(c, 3.95, 4.6, 0.6, 1.15), ...pane(c, 4.75, 5.3, 0.7, 1.15),
      ...pane(body, 0.5, 1.2, 0.1, 0.7), ...pane(body, 0.5, 1.2, 0.8, 1.4), ...pane(body, 1.4, 2.0, 0.9, 1.35),
    ], WINDOW);
    b.blob(0.5, 0.5, 0.6, dark, 0, 0.1, -0.1); // nose guns
    b.blob(1.15, 0.9, 1.5, dull, 0, -1.75, 5.9); // radar dome under the chin
    b.blob(0.56, 0.62, 0.95, dull, 0, 1.0, 47.2); b.blob(0.42, 0.4, 0.7, dull, 0, 1.85, 47.0); // tail guns and their radar
    for (const s of [-1, 1] as const) {
      b.rod(0.06, 1.3, 'gun', 'z', s * 0.16, 0.1, -0.9); b.rod(0.06, 1.3, 'gun', 'z', s * 0.18, 0.95, 48.6);
      for (const z of [9.0, 35.6]) b.blob(0.55, 0.55, 0.75, 'glass', s * 1.7, 0.75, z); // sighting blisters
      b.on(s);
      ENGINES.forEach((x) => {
        const h = hub(x), y = h.y, z = h.z;
        const n = (dz: number, w: number, up: number, down: number) => oval(z + dz, w, y + up, y - down, y, 2.2);
        b.fairing([n(-6.4, 0.2, 0.5, 0.4), n(-4.4, 0.8, 0.86, 0.86), n(-2.0, 0.86, 0.86, 0.86), n(-0.5, 0.62, 0.62, 0.62), n(-0.12, 0.5, 0.5, 0.5)], metal, s * x);
        b.fairing([ring(z - 0.05, 0.5, y), ring(z + 0.5, 0.4, y), ring(z + 1.2, 0.03, y)], dull, s * x); // spinner, pointing back
        b.box(2.3, 0.34, 0.1, 'inside', s * x, wingY(x) + 0.08, lead(x) + 0.12); // air intake in the leading edge
        b.flame(s * x + 0.86, y - 0.3, z - 0.9, 0.8, 0.09);
      });
      const y = wingY(JET) - 1.6, z = lead(JET) - 1.5; // twin jets, as on a B-47
      b.box(0.24, 1.3, 2.6, metal, s * JET, y + 0.9, z + 2.4); b.box(0.9, 0.5, 2.6, metal, s * JET, y, z + 2.0);
      for (const q of [-0.72, 0.72]) {
        b.fairing([ring(z, 0.42, y), ring(z + 0.5, 0.56, y), ring(z + 2.6, 0.56, y), ring(z + 4.3, 0.34, y)], metal, s * JET + q);
        b.rod(0.38, 0.03, 'inside', 'z', s * JET + q, y, z); b.blob(0.14, 0.14, 0.2, 'alu', s * JET + q, y, z);
        b.rod(0.28, 0.3, 0x5d5a57, 'z', s * JET + q, y, z + 4.35); b.flame(s * JET + q, y, z + 4.5, 1.6, 0.2);
      }
      const p = b.at(0, s, 34.0, 0.24, true);
      b.blob(0.2, 0.16, 0.4, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
