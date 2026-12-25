import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { coat, cranked, nozzle, oval, pane, seams, sharp } from './parts';

/**
 * Douglas X-3 Stiletto (1952): 6.9 m span, 20.4 m long. The sharpest thing on
 * wings, meant for twice the speed of sound, with engines so weak that it
 * could only pass once in a dive.
 */
const POST = 20.0;
const WHITE = { c: '#eef0ef', r: 0.3 }, white = 0xeef0ef, shade = 0xdcdfdf, metal = 0xaab1b5, WINDOW = 0x25313a;
const body = sections([
  oval(0, 0.03, 0.03, -0.03), oval(2, 0.17, 0.17, -0.17), oval(4.5, 0.38, 0.4, -0.36), oval(6.6, 0.55, 0.64, -0.5), oval(8.2, 0.68, 0.84, -0.6), oval(9.6, 0.8, 0.88, -0.68, 0.05, 2.4), oval(13.5, 0.88, 0.84, -0.72, 0.05, 2.6), oval(16.0, 0.72, 0.84, -0.4, 0.2, 2.4), oval(18, 0.38, 0.82, 0.16, 0.5), oval(POST, 0.12, 0.74, 0.42),
]);
const W = cranked([[0.7, 11.5], [3.35, 12.75], [3.46, 12.95]], [[0.7, 14.5], [3.35, 13.95], [3.46, 13.9]], 0.4);

export const X3: Airframe = {
  key: 'x3', insignia: 'star47', scale: 0.72, offset: V(0, 1.15, -7.9), body, post: POST, metal: [0, 2], girth: 1.8, flex: true, modern: true, sealed: true,
  wings: [{ ...W, y: 0.02, thick: 0.05, camber: 0.001, spars: [0.2, 0.76], taut: true, split: true, aileron: { x0: 1.8, x1: 3.2, chord: 0.35 }, top: { x: 2.3, f: 0.5, r: 0.45 }, under: { x: 2.3, f: 0.5, r: 0.45 }, sheet: 1024 }],
  cockpit: { z: 7, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 18.7, y: 0.66, rudderY: 0.8, post: 19.2, thick: 0.1,
    elev: sharp([0.14, 17.6], [2.0, 18.7], [2.05, 19.3], [0.14, 19.4]), fin: sharp([16.4, 0.7], [18.3, 2.5], [19.15, 2.5], [19.15, 0.7]), rudder: sharp([19.23, 0.85], [19.23, 2.5], [19.75, 2.5], [20.1, 0.85]),
  },
  retract: { x: 0.95, y: -1.7, z: 14.0, r: 0.3, top: -0.4, door: white, leg: 0.07, third: { y: -1.72, z: 7.4, r: 0.24, top: -0.4 } },
  muzzles: [V(-0.4, -0.2, 5), V(0.4, -0.2, 5)],
  paint: {
    seed: 3, tape: ['#eef0ef', '#eef0ef'], top: (r) => { r.base({ c: '#c4cacd', r: 0.32, m: 0.6 }); }, under: coat('#c4cacd', 0.32, 0.6),
    flank: (r) => { r.base(WHITE); seams(r, [4.5, 8.8, 11, 15], []); r.rect(14.2, -3, 21, 0.1, { c: '#8d9498', r: 0.36, m: 0.7 }); r.text('U.S. AIR FORCE', 11.2, 0.28, 0.42, '#1d2f55'); r.text('X-3', 5.6, 0.02, 0.34, '#1d2f55'); },
    metal: (r) => { r.base(WHITE); r.rect(-1, -1, 0.9, 1, { c: '#c4cacd', r: 0.3, m: 0.7 }); },
    vert: (r) => { r.base(WHITE); r.text('2892', 18.75, 1.5, 0.36, '#1d2f55'); }, horiz: coat('#c4cacd', 0.32, 0.6),
  },
  low: { hull: [[0, metal], [2, white], [4.5, shade], [6.6, white], [8.2, shade], [9.6, white], [13.5, metal], [16, white], [18, shade]], wing: [metal, 0x9fa7ab], under: metal, tailplane: metal, fin: white, rudder: [shade] },
  fit: (b) => {
    b.facets([...pane(body, 6.5, 7.2, 0.12, 0.8), ...pane(body, 7.26, 7.9, 0.5, 1.0)], WINDOW);
    b.rod(0.015, 1.4, 'steel', 'z', 0, 0, -0.6);
    for (const s of [-1, 1] as const) {
      b.fairing([oval(9.0, 0.24, 0.5, -0.44, 0.03, 3), oval(9.8, 0.3, 0.54, -0.5, 0.03, 3), oval(13, 0.24, 0.5, -0.5, 0, 3), oval(15.5, 0.05, 0.2, -0.2)], white, s * 0.78);
      b.box(0.38, 0.78, 0.02, 'inside', s * 0.78, 0.03, 8.99);
      nozzle(b, s * 0.4, -0.2, 16.0, 0.7, 0.36, 0.3, 2.6);
    }
  },
};
