import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, skinPoint, tapered } from './parts';

/**
 * Solar Impulse 2 (2014): 71.9 m span, 22.4 m long, and no heavier than a van. More wing than a
 * 747, covered in 17,248 solar cells; four electric motors in pods beneath it, and one
 * seat for five days and nights.
 */
const POST = 20.6, LE = 4.3, Y = 1.35, IN = 6.0, OUT = 16.2, HUNG = 0.35;
const WHITE = '#f3f5f5', CELL = '#1d3049', GRID = '#a9bac4', BLUE = '#2b6ca3';
const white = 0xf3f5f5, shade = 0xdfe5e7, cell = 0x233851, blue = 0x2b6ca3, WINDOW = 0x2c3d49;
const body = sections([
  oval(0, 0.1, -0.5, -0.76, -0.62), oval(0.5, 0.5, 0.0, -1.16, -0.56), oval(1.6, 0.82, 0.66, -1.5, -0.4), oval(3.2, 0.9, 1.1, -1.5, -0.2, 2.1, 2.3), oval(5.2, 0.76, 1.3, -1.2, 0.05), oval(8.4, 0.5, 1.3, -0.4, 0.45), oval(14, 0.32, 1.12, 0.34, 0.73), oval(POST, 0.12, 0.98, 0.66, 0.82),
]);
const W = tapered({ root: 4.3, tipChord: 2.5, tip: 35.95, last: 35.2, sweep: 0.012, round: 0.22 });
const bend = (x: number): number => 0.0012 * x * x + 0.05 * Math.max(0, x - 28);

export const SOLAR: Airframe = {
  key: 'solar', insignia: 'french', scale: 0.21, offset: V(0, 0.55, -1.5), body, post: POST, metal: [0, 0.5], girth: 2.2, flex: true, civil: true, sealed: true,
  wings: [{ ...W, y: Y, le: LE, bend, thick: 0.1, camber: 0.02, spars: [0.3, 0.7], ribs: ribsAt(0, 35.2, 1.4), taut: true, cuts: [IN, OUT, 28], sheet: 2048 }],
  cockpit: { z: 2, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 20.0, y: 0.95, rudderY: 1.0, thick: 0.16,
    stab: [[0.05, 18.0, 1], [6.1, 18.3, 1], [6.3, 18.6], [6.3, 19.96, 1], [0.05, 19.96, 1]],
    elev: [[0.1, 20.04, 1], [6.3, 20.04, 1], [6.25, 20.8], [6.0, 20.95], [0.1, 21.2, 1]],
    fin: [[18.4, 0.85, 1], [18.7, 3.6], [19.0, 4.1], [19.5, 4.3], [POST - 0.03, 4.35, 1], [POST - 0.03, 0.7, 1]],
    rudder: [[POST + 0.03, 0.5, 1], [POST + 0.03, 4.35, 1], [POST + 0.8, 4.3], [POST + 1.4, 4.0], [POST + 1.75, 0.9], [POST + 1.5, 0.5]],
  },
  retract: { x: 0.5, y: -2.2, z: 4.4, r: 0.42, top: -0.9, door: white, leg: 0.08, third: { y: -0.5, z: 17.8, r: 0.26, top: 0.5 } },
  muzzles: [V(-2, 1.3, 4), V(2, 1.3, 4)],
  prop: { radius: 2.0, z: 2.4, x: IN, y: HUNG, outer: { x: OUT, y: HUNG + bend(OUT), z: 2.6 }, blades: 2, tip: 0xf3f5f5 },
  paint: {
    seed: 2015, tape: [CELL, WHITE],
    top: (r, w) => {
      r.base({ c: CELL, r: 0.2, m: 0.25 });
      for (let x = 0; x < 36; x += 0.72) r.line((c) => { c.moveTo(x, -w.lead(x)); c.lineTo(x, -w.trail(x)); }, 0.06, { c: GRID, a: 0.55 });
      for (let i = 1; i < 6; i++) r.line((c) => { for (const x of [0, 12, 24, 35.6]) c.lineTo(x, -(w.lead(x) + ((w.trail(x) - w.lead(x)) * i) / 6)); }, 0.05, { c: GRID, a: 0.45 });
      r.line((c) => { for (const x of [0, 12, 24, 35.6]) c.lineTo(x, -w.lead(x) - 0.12); }, 0.3, { c: WHITE });
    },
    under: (r, _, side) => { r.base({ c: WHITE, r: 0.4 }); if (side === 0) for (let x = 1.4; x < 36; x += 1.4) r.line((c) => { c.moveTo(x, 1); c.lineTo(x, -6); }, 0.05, { c: '#cdd6da' }); },
    flank: (r) => {
      r.base({ c: WHITE, r: 0.32 });
      r.text('SOLAR IMPULSE', 7.4, 0.12, 0.52, BLUE); r.text('HB-SIB', 15.6, 0.0, 0.42, CELL);
      r.rect(12.4, -0.2, 13.0, 0.3, { c: '#c8302a' }); r.rect(12.66, -0.1, 12.74, 0.2, { c: WHITE }); r.rect(12.55, 0.01, 12.85, 0.09, { c: WHITE });
    },
    metal: (r) => r.base({ c: WHITE, r: 0.32 }),
    vert: (r) => { r.base({ c: WHITE, r: 0.32 }); r.rect(17, 3.7, 24, 5, { c: BLUE, r: 0.34 }); },
    horiz: (r) => { r.base({ c: CELL, r: 0.2, m: 0.25 }); for (let i = 0; i < 20; i++) r.line((c) => { c.moveTo(-7 + i * 0.72, -22); c.lineTo(-7 + i * 0.72, -17); }, 0.05, { c: GRID, a: 0.5 }); },
  },
  low: { hull: [[0, white], [0.5, white], [1.6, shade], [3.2, white], [5.2, shade], [8.4, white], [14, shade]], belly: shade, wing: [cell, 0x2d4664], under: white, tailplane: cell, fin: white, rudder: [blue] },
  fit: (b) => {
    b.facets([...pane(body, 0.8, 2.1, 0.05, 0.6), ...pane(body, 0.9, 2.2, 0.68, 1.15), ...pane(body, 2.35, 3.0, 0.75, 1.15)], WINDOW);
    for (const p of b.props) b.turned([[0.01, -0.34], [0.12, -0.26], [0.2, -0.06], [0.23, 0.1]], white, 0, p);
    for (const s of [-1, 1] as const) {
      const p = skinPoint(body, 4.9, 1.3 * s); b.blob(0.03, 0.3, 0.3, blue, p.x, p.y, p.z);
      b.on(s);
      for (const [x, z] of [[IN, 2.5], [OUT, 2.7]] as const) { // motor, gearbox and batteries
        const y = HUNG + (x === OUT ? bend(OUT) : 0), wy = Y + bend(x);
        b.fairing([oval(z, 0.24, y + 0.24, y - 0.26, y), oval(z + 0.9, 0.42, y + 0.5, y - 0.52, y), oval(z + 2.6, 0.46, y + 0.7, y - 0.5, y), oval(z + 5.0, 0.06, y + 0.7, y + 0.4, y + 0.55)], white, s * x);
        b.fairing([oval(z + 1.7, 0.1, wy, y, y + 0.5, 3), oval(z + 2.8, 0.2, wy, y, y + 0.5, 3), oval(z + 4.8, 0.08, wy, y + 0.4, y + 0.7, 3)], white, s * x);
      }
      const q = b.at(0, s, 35.3, 0.2, true); b.blob(0.16, 0.1, 0.3, s < 0 ? 0xb0202a : 0x2f8f56, q.x, q.y, q.z);
      b.on(0);
    }
  },
};
