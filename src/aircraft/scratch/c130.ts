import { belly, camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { pane, seams, spinner, tapered } from './parts';

/**
 * Lockheed C-130E Hercules (1962): 40.4 m span, 29.8 m long. A square hold with
 * a wing across the top of it, wheels in bulges at the sides, a loading ramp
 * under the tail, and the brown and green it wore in the 1970s.
 */
const POST = 28.4, IN = 5.0, OUT = 10.2, LE = 9.4, Y = 1.75, RISE = 0.03;
const TAN = '#9a8560', GREEN = '#5d6e4a', DARK = '#465339', GREY = '#a9adaa', INK = '#23282b';
const tan = 0x9c8762, green = 0x61724e, dark = 0x4b583e, grey = 0xa9adaa, WINDOW = 0x161b20;
const body = sections([
  { z: 0, w: 0.2, top: -0.25, mid: -0.5, bot: -0.75, kt: 2, kb: 2 },
  { z: 0.6, w: 1.0, top: 0.35, mid: -0.45, bot: -1.35, kt: 2, kb: 2 },
  { z: 1.9, w: 1.7, top: 1.0, mid: -0.25, bot: -1.85, kt: 2, kb: 2.2 },
  { z: 3.6, w: 2.05, top: 2.05, mid: 0, bot: -2.05, kt: 2.1, kb: 2.5 },
  { z: 6, w: 2.12, top: 2.12, mid: 0, bot: -2.12, kt: 2.1, kb: 2.7 },
  { z: 17, w: 2.12, top: 2.12, mid: 0, bot: -2.1, kt: 2.1, kb: 2.7 },
  { z: 22, w: 1.65, top: 2.0, mid: 0.3, bot: -0.95, kt: 2.1, kb: 2.4 },
  { z: POST, w: 0.4, top: 1.6, mid: 1.0, bot: 0.45, kt: 2, kb: 2 },
]);
const W = tapered({ root: 5.0, tipChord: 2.6, tip: 20.2, last: 19.0, sweep: 0.03, round: 0.25 });
const wingY = (x: number): number => Y + x * RISE;

export const C130: Airframe = {
  key: 'c130', insignia: 'star47', scale: 0.355, offset: V(0, 0.93, -5.0), body, post: POST, metal: [0, 1.6], girth: 3.6, flex: true, modern: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.15, camber: 0.014, spars: [0.2, 0.68], ribs: ribsAt(0, 19, 1.2), taut: true, split: true,
    aileron: { x0: 13.6, x1: 18.6, chord: 0.95 }, top: { x: 15.4, f: 0.44, r: 1.0 }, under: { x: 15.4, f: 0.44, r: 1.0 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 27.2, y: 1.45, rudderY: 2.1, post: 27.3, thick: 0.34, rake: 0.05,
    stab: [[0.1, 23.6, 1], [7.6, 25.0, 1], [8.0, 25.4], [8.0, 27.15, 1], [0.1, 27.15, 1]],
    elev: [[0.7, 27.25, 1], [8.0, 27.25, 1], [7.9, 28.0], [0.7, 28.9, 1]],
    fin: [[19.0, 1.9, 1], [21.6, 2.5], [23.2, 4.0], [25.3, 8.0], [26.0, 8.5], [27.55, 8.55, 1], [27.25, 1.2, 1], [22, 1.2, 1]],
    rudder: [[27.32, 1.7, 1], [27.62, 8.5, 1], [28.5, 8.3, 1], [29.3, 1.8, 1]],
  },
  side: { z: 18.4, y: 0.2, r: 0.8 },
  retract: { x: 1.95, y: -2.75, z: 12.1, r: 0.72, top: -1.7, door: grey, leg: 0.14, third: { y: -2.95, z: 3.4, r: 0.5, top: -1.7 }, more: [{ x: 1.95, y: -2.75, z: 13.8, r: 0.72, top: -1.7 }] },
  muzzles: [V(-2.4, -1.2, 5), V(2.4, -1.2, 5)],
  prop: { radius: 2.05, z: LE - 3.2, x: IN, y: wingY(IN) - 0.35, outer: { x: OUT, y: wingY(OUT) - 0.35, z: LE - 3.05 }, blades: 4, tip: 0xc9a227 },
  paint: {
    seed: 1130, tape: [GREEN, GREY],
    top: (r) => camo(r, [TAN, GREEN, DARK], 3.6, 0.72, 2), under: (r) => r.base({ c: GREY, r: 0.7 }),
    flank: (r) => {
      camo(r, [TAN, GREEN, DARK], 3.6, 0.72, 2);
      belly(r, body, GREY, 0.7);
      r.rect(3, -6, 24, -1.9, { c: GREY, r: 0.7 });
      seams(r, [5.0, 7.4, 9.6, 14.6, 17, 19.8, 22.4, 25], [1.3, -1.2]);
      r.text('U.S. AIR FORCE', 7.6, 1.05, 0.62, INK);
      r.line((c) => c.rect(16.9, -1.0, 0.95, 1.9), 0.05, { c: 'rgba(20,24,28,0.6)' }); // paratroop door
      r.line((c) => { c.moveTo(18.2, -2.2); c.lineTo(25.2, 0.15); }, 0.06, { c: 'rgba(20,24,28,0.6)' }); // edge of the ramp and cargo door
    },
    metal: (r) => { r.base({ c: INK, r: 0.6 }); r.rect(1.35, -4, 2, 4, { c: GREEN, r: 0.72 }); },
    vert: (r) => { camo(r, [TAN, GREEN, DARK], 3.0, 0.7, 1); r.text('63-7829', 25.2, 4.6, 0.5, INK); r.text('PB', 25.4, 5.6, 0.95, '#e4e1d5'); },
    horiz: (r) => camo(r, [TAN, GREEN], 3.0, 0.7, 1),
  },
  low: {
    hull: [[0, 0x343b41], [1.6, green], [3.6, tan], [6, green], [10, dark], [14, tan], [17, green], [22, tan]], belly: grey,
    wing: [green, 0x6d7552], under: grey, tailplane: green, fin: tan, rudder: [green],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.35, 3.2, 0.06, 0.5), ...pane(body, 2.4, 3.25, 0.58, 0.95), ...pane(body, 3.4, 4.1, 0.9, 1.2), ...pane(body, 4.25, 4.8, 0.9, 1.2),
      ...pane(body, 2.0, 2.6, 1.15, 1.4), ...pane(body, 5.4, 5.8, 1.2, 1.36),
    ], WINDOW);
    for (const p of b.props) b.turned(spinner(0.42, 0.85, 0.25), 0xc9ccc8, 0, p);
    b.blob(0.5, 0.26, 1.2, green, 0, 2.15, 15.5);
    b.facets(Array.from({ length: 5 }, (_, i) => pane(body, 6.9 + i * 2.1, 7.25 + i * 2.1, 1.28, 1.42, 1)).flat(), WINDOW);
    for (const s of [-1, 1] as const) {
      b.fairing([ // undercarriage sponson
        { z: 9.4, w: 0.1, top: -1.2, mid: -1.6, bot: -1.9, kt: 2, kb: 2 }, { z: 10.8, w: 0.6, top: -0.85, mid: -1.6, bot: -2.2, kt: 2.4, kb: 2.6 },
        { z: 14.8, w: 0.6, top: -0.85, mid: -1.6, bot: -2.2, kt: 2.4, kb: 2.6 }, { z: 17, w: 0.1, top: -1.2, mid: -1.6, bot: -1.9, kt: 2, kb: 2 },
      ], green, s * 1.95);
      b.on(s);
      for (const [x, dz] of [[IN, 0], [OUT, 0.15]]) {
        const y = wingY(x) - 0.35, z = LE - 2.95 + dz;
        const n = (d: number, w: number, top: number, bot: number) => ({ z: z + d, w, top: y + top, mid: y, bot: y - bot, kt: 2.2, kb: 2.4 });
        b.fairing([n(0, 0.44, 0.44, 0.5), n(0.6, 0.56, 0.52, 0.86), n(2.4, 0.6, 0.6, 0.82), n(5.0, 0.5, 0.4, 0.66), n(7.0, 0.3, 0.02, 0.5)], green, s * x);
        b.box(0.6, 0.34, 0.03, 'inside', s * x, y - 0.62, z + 0.32);
        b.rod(0.24, 0.3, 'steel', 'z', s * x, y - 0.25, z + 7.05);
        b.flame(s * x, y - 0.25, z + 7.2, 1.3, 0.16);
      }
      const x = 7.6, y = wingY(x) - 0.95; // tank between the engines
      const t = (d: number, r: number) => ({ z: LE - 1.6 + d, w: r, top: y + r, mid: y, bot: y - r, kt: 2, kb: 2 });
      b.fairing([t(0, 0.05), t(1.2, 0.5), t(4.6, 0.52), t(7.4, 0.05)], grey, s * x);
      b.box(0.16, 0.9, 2.0, grey, s * x, y + 0.7, LE + 1.4);
      b.on(0);
    }
  },
};
