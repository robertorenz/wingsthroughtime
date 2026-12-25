import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, radialPod, seams, sharp } from './parts';

/**
 * Hughes H-4 Hercules, the "Spruce Goose" (1947): 97.5 m span, 66.7 m long.
 * A wooden flying boat for 750 soldiers, with eight engines, and one flight of
 * twenty-six seconds with Howard Hughes at the controls.
 */
const POST = 65, Y = 3.9, RISE = 0.055, LE = 17.6, ENGINES = [10.6, 17.4, 24.2, 31.0];
const SILVER = { c: '#cfd4d6', r: 0.4, m: 0.25 }, silver = 0xcfd4d6, shade = 0xbfc5c8, WINDOW = 0x2a343a;
const body = sections([
  oval(0, 0.5, 1.4, -0.6), oval(1.6, 2.3, 3.0, -2.6, 0, 2.2), oval(4.5, 3.3, 4.6, -4.1, 0, 2.3), oval(8, 3.75, 5.4, -4.7, 0, 2.3), oval(20, 3.8, 5.5, -4.8, 0, 2.3), oval(34, 3.7, 5.3, -4.1, 0, 2.3), oval(48, 2.7, 4.9, -1.6, 1.2, 2.2), oval(58, 1.5, 4.5, 0.6, 2.4), oval(POST, 0.5, 4.0, 2.4),
]);
const W = cranked([[0, LE], [47.6, LE + 6.6], [48.75, LE + 8.4]], [[0, 33.6], [47.6, 28.6], [48.75, 27.2]], 2.6);
const nose = (x: number): number => LE + W.lead(x) - 3.4, wy = (x: number): number => Y + RISE * x;

export const H4: Airframe = {
  key: 'h4', insignia: 'star43', scale: 0.185, offset: V(0, 0.75, -4.7), body, post: POST, metal: [0, 1.6], girth: 9, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: Y, rise: RISE, thick: 0.17, camber: 0.012, spars: [0.2, 0.7], taut: true, split: true, cuts: [3.8], aileron: { x0: 30, x1: 46.5, chord: 2.2 }, sheet: 2048 }],
  cockpit: { z: 6, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 61.6, y: 5.0, rudderY: 4.6, post: 62.2, thick: 1.0,
    stab: sharp([0.4, 53.2], [16.4, 57.2], [17.2, 58.6], [17.2, 61.4], [0.4, 61.4]), elev: sharp([0.6, 61.8], [17.2, 61.8], [16.8, 63.4], [0.6, 66.2]),
    fin: sharp([49, 4.4], [53.2, 6.2], [57.4, 18.2], [58.6, 19.4], [62.1, 19.4], [62.1, 3.6], [49, 3.6]), rudder: sharp([62.3, 4.4], [62.3, 19.4], [65.2, 19.0], [67.6, 4.8]),
  },
  retract: { x: 4.2, y: -5.3, z: 26, r: 0.9, top: -2, door: shade, leg: 0.35, third: { y: -5.3, z: 8, r: 0.8, top: -2.5 } },
  muzzles: [V(-3, 0, 1), V(3, 0, 1)],
  prop: { radius: 2.62, z: nose(ENGINES[0]) - 0.7, x: ENGINES[0], y: wy(ENGINES[0]), outer: { x: ENGINES[1], y: wy(ENGINES[1]), z: nose(ENGINES[1]) - 0.7 }, more: ENGINES.slice(2).map((x) => ({ x, y: wy(x), z: nose(x) - 0.7 })), blades: 4, tip: 0xd8b23c },
  paint: {
    seed: 4, tape: ['#cfd4d6', '#cfd4d6'],
    top: (r, w, side) => { r.base(SILVER); seams(r, [10.6, 17.4, 24.2, 31, 38, 44], []); if (side > 0) r.text('NX37602', 40, -(w.lead(40) + w.trail(40)) / 2 - 1.2, 2.5, '#22262a'); },
    under: (r, w, side) => { r.base(SILVER); if (side < 0) r.text('NX37602', 40, -(w.lead(40) + w.trail(40)) / 2 - 1.2, 2.5, '#22262a'); },
    flank: (r) => { r.base(SILVER); seams(r, [8, 14, 20, 26, 32, 38, 44, 50, 56], [-2.4]); r.text('HUGHES FLYING BOAT', 12.4, 2.9, 1.5, '#22262a'); for (const z of [9.4, 36]) r.line((c) => c.rect(z, -1.2, 1.4, 2.5), 0.12, { c: 'rgba(20,24,28,0.5)' }); },
    metal: (r) => r.base(SILVER), vert: (r) => { r.base(SILVER); r.text('NX37602', 59.2, 8.4, 1.5, '#22262a'); }, horiz: (r) => r.base(SILVER),
  },
  low: { hull: [[0, silver], [1.6, shade], [4.5, silver], [8, shade], [14, silver], [20, shade], [27, silver], [34, shade], [41, silver], [48, shade], [58, silver]], belly: 0xaeb5b8, wing: [silver, shade], under: 0xb3babd, tailplane: silver, fin: silver, rudder: [shade] },
  fit: (b) => {
    b.facets([...pane(body, 4.6, 6.3, 0.04, 0.34), ...pane(body, 4.7, 6.4, 0.38, 0.66), ...pane(body, 5.1, 7.0, 0.7, 0.92), ...Array.from({ length: 9 }, (_, i) => pane(body, 10 + i * 2.6, 10.7 + i * 2.6, 1.5, 1.62, 1)).flat()], WINDOW);
    b.fairing([oval(15.5, 1.0, 5.4, 3.6), oval(19, 3.6, 6.4, 3.0, 4, 2.4), oval(29, 3.4, 6.2, 3.0, 4, 2.4), oval(37, 0.8, 5.2, 3.6)], silver); // the wing's root over the hull
    for (const s of [-1, 1] as const) {
      b.on(s);
      for (const x of ENGINES) radialPod(b, s * x, wy(x), nose(x), 2.4, silver, shade);
      const x = 40.2, y = wy(x) - 3.7; // tip float
      for (const z of [22.6, 26.2]) b.strut(V(s * x, wy(x) - 0.4, z), V(s * x, y + 0.6, z), 0.28, shade, 2.6);
      b.fairing([oval(18.4, 0.1, y + 0.1, y - 0.2), oval(20.6, 0.85, y + 0.7, y - 0.9), oval(25.5, 0.85, y + 0.7, y - 0.9), oval(30.2, 0.1, y + 0.3, y)], silver, s * x);
      const p = b.at(0, s, 47.4, 0.2, true);
      b.blob(0.32, 0.24, 0.6, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
