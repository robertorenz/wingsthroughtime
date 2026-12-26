import { belly, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, oval, sharp } from './parts';

/**
 * Saab JAS 39 Gripen (1996): 8.4 m span, 14.1 m long. The griffin: one engine,
 * all-moving canards, wheels stout enough for a country road, and only ten
 * minutes on the ground before it is off again.
 */
const POST = 12.3, IN = 0.82;
const GREY = '#8b969b', LIGHT = '#a9b3b6', DARK = '#6c777d', INK = '#23292d', YELLOW = '#e2b93b', BLUE = '#2f5f94';
const grey = 0x909ba0, light = 0xadb7ba, dark = 0x727d83;
const body = sections([
  oval(0, 0.03, 0.0, -0.06), oval(0.9, 0.3, 0.24, -0.34, -0.04), oval(2.2, 0.48, 0.46, -0.54, -0.02), oval(3.6, 0.56, 0.76, -0.62, 0), oval(5.4, 0.68, 0.98, -0.66, 0, 1.9, 2.4),
  oval(7.6, 0.74, 0.96, -0.68, 0, 1.9, 2.6), oval(10, 0.66, 0.82, -0.64, 0.02, 2, 2.2), oval(POST, 0.52, 0.56, -0.5, 0.03),
]);
const duct = sections([oval(4.2, 0.26, 0.38, -0.42, -0.02, 4), oval(4.8, 0.31, 0.44, -0.48, -0.02, 3.4), oval(7.2, 0.28, 0.42, -0.5, -0.02, 2.8), oval(9.8, 0.04, 0.2, -0.3)]);
const W = cranked([[0.72, 6.0], [1.5, 7.3], [1.52, 7.12], [3.95, 10.3], [4.03, 10.5]], [[0.72, 11.3], [4.03, 11.5]], 0.36);
const C = cranked([[0.78, 4.35], [2.2, 5.95], [2.3, 6.2]], [[0.78, 6.0], [2.3, 6.55]], 0.3);

export const GRIPEN: Airframe = {
  key: 'gripen', insignia: 'sweden', scale: 0.93, offset: V(0, 1.2, -6.9), body, post: POST, metal: [0, 1.6], girth: 1.6, flex: true, modern: true,
  wings: [
    { ...W, y: 0.02, rise: -0.03, thick: 0.045, camber: 0.004, spars: [0.14, 0.76], taut: true, aileron: { x0: 1.3, x1: 3.75, chord: 0.62 }, top: { x: 2.75, f: 0.54, r: 0.42 }, under: { x: 2.75, f: 0.54, r: 0.42 }, sheet: 2048 },
    { ...C, y: 0.42, rise: 0.12, thick: 0.05, camber: 0.003, spars: [0.5], taut: true, sheet: 1024 },
  ],
  pod: { at: duct, z0: 4.2, z1: 9.8, x: IN, girth: 1.05 },
  cockpit: { z: 3.1, half: 0.56, width: 0.34, depth: 0.8 },
  canopy: {
    frame: dark, blown: true, frames: [2.5, 2.7],
    keys: [
      oval(1.8, 0.14, 0.48, 0.34, 0.4, 2.4, 2), oval(2.5, 0.37, 1.0, 0.38, 0.48, 2.3, 2), oval(3.2, 0.44, 1.26, 0.46, 0.56, 2.1, 2),
      oval(4.0, 0.42, 1.26, 0.58, 0.7, 2, 2), oval(5.2, 0.22, 1.08, 0.84, 0.92, 2, 2),
    ],
  },
  tail: {
    hingeZ: 11.7, y: 0, rudderY: 1.0, post: 11.8, rake: 0.3, thick: 0.1,
    fin: sharp([7.9, 0.8], [9.0, 1.15], [11.35, 3.2], [13.05, 3.2], [12.95, 2.85], [12.4, 2.85], [11.78, 0.95], [11.78, 0.5], [7.9, 0.5]),
    rudder: sharp([11.83, 1.0], [12.43, 2.83], [12.98, 2.83], [12.7, 1.0]),
  },
  side: { z: 2.75, y: 0.02, r: 0.24 },
  retract: { x: 1.3, y: -1.65, z: 8.3, r: 0.32, top: -0.4, door: light, leg: 0.06, third: { y: -1.7, z: 3.4, r: 0.24, top: -0.5 } },
  muzzles: [V(-0.42, -0.6, 4.2)],
  paint: {
    seed: 39, tape: [GREY, LIGHT],
    top: (r) => { r.base({ c: GREY, r: 0.5 }); r.fill((c) => { c.moveTo(1.6, -2); c.lineTo(3.9, -4.9); c.lineTo(2.9, -5.6); c.lineTo(1.2, -4.2); }, { c: DARK, r: 0.5 }); },
    under: (r) => r.base({ c: LIGHT, r: 0.5 }),
    flank: (r) => {
      r.base({ c: GREY, r: 0.5 });
      belly(r, body, LIGHT, 0.36);
      panels(r, [2.1, 4.0, 7.4, 8.8, 10.4, 11.4], [-0.3, 0.45]);
      r.stain(11.4, 0, 1.2, 0, 0.6, '34,30,26', 0.35);
    },
    metal: (r) => { r.base({ c: GREY, r: 0.5 }); r.rect(-1, -2, 0.14, 2, { c: INK, r: 0.5 }); panels(r, [1.5], []); },
    pod: (r) => { r.base({ c: GREY, r: 0.5 }); r.rect(4, -2, 4.3, 2, { c: INK, r: 0.5 }); r.text('39', 5.9, -0.18, 0.52, YELLOW); panels(r, [5.1, 7.2], []); },
    vert: (r) => {
      r.base({ c: GREY, r: 0.5 });
      r.fill((c) => { c.moveTo(9.6, 1.7); c.lineTo(13.4, 3.0); c.lineTo(13.4, 2.5); c.lineTo(9.0, 1.15); }, { c: BLUE, r: 0.5 }); r.fill((c) => { c.moveTo(9.4, 1.5); c.lineTo(13.4, 2.8); c.lineTo(13.4, 2.65); c.lineTo(9.2, 1.32); }, { c: YELLOW, r: 0.5 });
      r.text('217', 11.3, 1.15, 0.36, INK);
    },
    horiz: (r) => r.base({ c: GREY, r: 0.5 }),
  },
  low: {
    hull: [[0, dark], [0.9, grey], [2.2, light], [3.6, grey], [5.4, dark], [7.6, grey], [10, dark]], belly: light, pod: [[4.2, dark], [4.8, grey], [7.2, light]],
    wing: [grey, dark], under: light, tailplane: grey, fin: grey, rudder: [dark],
  },
  fit: (b) => {
    b.rod(0.014, 0.6, 'steel', 'z', 0, -0.03, -0.28);
    nozzle(b, 0, 0.03, POST - 0.02, 0.75, 0.5, 0.4, 2.8);
    b.fairing([oval(5.0, 0.2, 1.12, 0.8, 0.95), oval(7, 0.24, 1.12, 0.8, 0.95), oval(11.2, 0.1, 0.82, 0.5, 0.65)], grey);
    b.fairing([oval(5.2, 0.02, -1.02, -1.06), oval(6.2, 0.26, -0.78, -1.3), oval(8.8, 0.26, -0.78, -1.3), oval(10.4, 0.03, -1.0, -1.06)], light); // belly tank
    b.box(0.1, 0.3, 1.6, light, 0, -0.75, 7.4);
    for (const s of [-1, 1] as const) {
      b.box(0.42, 0.72, 0.03, 'inside', s * (IN + 0.02), -0.02, 4.19);
      b.strut(V(s * 0.55, 0.4, 4.3), V(s * 0.55, -0.42, 4.3), 0.03, dark, 5);
      b.on(s);
      const t = b.at(0, s, 3.98, 0.4, true);
      b.box(0.07, 0.08, 1.9, light, s * 4.06, t.y - 0.02, 10.9); missile(b, s * 4.16, t.y - 0.02, 9.2, 2.95, 0.063); // at the tips
      for (const [x, len, r] of [[1.75, 3.7, 0.09], [2.85, 3.65, 0.075]] as const) {
        const p = b.at(0, s, x, 0.34, false);
        b.box(0.09, 0.28, 1.4, light, p.x, p.y - 0.1, p.z + 0.4); missile(b, p.x, p.y - 0.32, p.z - 1.4, len, r);
      }
      b.on(0);
    }
  },
};
