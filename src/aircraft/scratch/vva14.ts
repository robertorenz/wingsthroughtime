import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { coat, cranked, jetPod, oval, pane, seams, sharp } from './parts';

/**
 * Bartini Beriev VVA-14 (1972): 30 m span, 26 m long. Three hulls and a thick
 * slab of wing between them, for hunting submarines: it was to rise straight
 * from the sea, skim it on a cushion of air, or fly like anything else.
 */
const POST = 21, HULL = 4.75, ENG = 1.25, Y = 0.5;
const WHITE = { c: '#eff1ef', r: 0.32 }, white = 0xeff1ef, shade = 0xdce0df, blue = 0x2a5f9e, grey = 0xaab3b7, WINDOW = 0x26323a;
const body = sections([oval(0, 0.12, 0.1, -0.2), oval(1.0, 0.8, 0.75, -0.85), oval(2.8, 1.2, 1.5, -1.2), oval(4.8, 1.3, 1.75, -1.3), oval(9, 1.3, 1.7, -1.3), oval(16, 1.2, 1.5, -1.0), oval(POST, 0.3, 0.9, 0.1)]);
const hull = sections([oval(6.2, 0.2, 0.3, -0.5), oval(7.4, 0.95, 0.95, -1.25), oval(10, 1.15, 1.15, -1.5), oval(19, 1.1, 1.15, -1.4), oval(23, 0.7, 0.95, -0.5), oval(25.4, 0.2, 0.65, 0.1)]);
const W = cranked([[0.5, 6.4], [5.5, 7.6], [5.7, 11.2], [14.8, 13.4], [15, 13.8]], [[0.5, 20.4], [5.5, 19.6], [5.7, 16.2], [14.8, 15.6], [15, 15.4]], 0.9);

export const VVA14: Airframe = {
  key: 'vva14', insignia: 'soviet', scale: 0.52, offset: V(0, 0.85, -6.6), body, post: POST, metal: [0, 1], girth: 2.6, flex: true, sealed: true, modern: true,
  wings: [{ ...W, y: Y, rise: 0.02, thick: 0.1, camber: 0.012, spars: [0.2, 0.7], taut: true, split: true, aileron: { x0: 9.5, x1: 14.4, chord: 0.7 }, sheet: 2048 }],
  pod: { at: hull, z0: 6.2, z1: 25.4, x: HULL, girth: 2.4 },
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 24.8, y: 0.7, rudderY: 1.0, post: 24.2, twin: HULL, rake: 0.42, cant: 0.1, thick: 0.3,
    stab: sharp([HULL + 0.3, 21.6], [8.4, 23.6], [8.6, 24.7], [HULL + 0.3, 24.7]), elev: sharp([HULL + 0.4, 24.85], [8.6, 24.85], [8.5, 25.6], [HULL + 0.4, 25.8]),
    fin: sharp([19.8, 0.7], [23.6, 4.6], [25.8, 4.6], [24.15, 0.7]), rudder: sharp([24.3, 1.0], [25.9, 4.6], [27.0, 4.6], [26.0, 1.0]),
  },
  retract: { x: 2.0, y: -1.95, z: 12.6, r: 0.5, top: -0.4, door: shade, leg: 0.13, third: { y: -2.0, z: 3.6, r: 0.4, top: -0.8 } },
  muzzles: [V(-1.2, -0.3, 1.5), V(1.2, -0.3, 1.5)],
  paint: {
    seed: 14, tape: ['#eff1ef', '#eff1ef'],
    top: (r, w, side) => { r.base({ c: '#dfe3e2', r: 0.36, m: 0.15 }); seams(r, [2.6, 5.6, 8.4, 11.6], []); if (side > 0) r.text('10687', 11.2, -(w.lead(11.2) + 2.6), 1.5, '#1d2f55'); },
    under: (r) => r.base({ c: '#b3bbbe', r: 0.42, m: 0.2 }),
    flank: (r) => { r.base(WHITE); r.rect(0, 0.05, 22, 0.42, { c: '#2a5f9e', r: 0.34 }); r.rect(0, -5, 22, -0.75, { c: '#aab3b7', r: 0.4 }); seams(r, [4.4, 7, 10, 13], []); r.text('CCCP-10687', 6.0, 0.62, 0.36, '#1d2f55'); },
    metal: (r) => { r.base(WHITE); r.rect(-1, -5, 0.75, 5, { c: '#3a4147', r: 0.45 }); },
    pod: (r) => { r.base(WHITE); r.rect(5, 0.05, 26, 0.42, { c: '#2a5f9e', r: 0.34 }); r.rect(5, -5, 26, -0.75, { c: '#aab3b7', r: 0.4 }); seams(r, [9.4, 13, 16.6, 20], []); },
    vert: (r) => { r.base(WHITE); r.rect(18, 3.0, 28, 3.5, { c: '#2a5f9e', r: 0.34 }); }, horiz: coat('#eff1ef', 0.34),
  },
  low: { hull: [[0, 0x3a4147], [1, white], [2.8, shade], [4.8, white], [9, shade], [16, white]], belly: grey, pod: [[6.2, blue], [7.4, white], [10, shade], [14.5, white], [19, shade], [23, white]], wing: [white, shade], under: grey, tailplane: white, fin: white, rudder: [blue] },
  fit: (b) => {
    b.facets([...pane(body, 2.0, 2.9, 0.05, 0.55), ...pane(body, 2.1, 3.0, 0.62, 1.05), ...pane(body, 3.3, 3.9, 0.85, 1.15), ...[5.6, 7, 8.4].flatMap((z) => pane(body, z, z + 0.5, 1.1, 1.36, 1))], WINDOW);
    b.fairing([oval(8.4, 0.3, 1.7, 1.2), oval(10.5, 1.5, 2.1, 0.9, 1.3, 2.6), oval(17.5, 1.4, 1.9, 0.8, 1.2, 2.6), oval(20.4, 0.3, 1.2, 0.8)], white); // lift-engine housing
    for (let i = 0; i < 4; i++) b.box(1.9, 0.06, 0.8, 0x4a5257, 0, 2.12 - Math.abs(i - 0.5) * 0.04, 10.6 + i * 1.3);
    for (const s of [-1, 1] as const) {
      jetPod(b, s * ENG, 2.85, 13.4, 4.6, 0.78, white);
      b.strut(V(s * ENG, 1.6, 15.6), V(s * ENG, 2.3, 15.6), 0.12, shade, 8);
      b.on(s);
      b.blob(0.5, 0.6, 1.1, 'glass', s * HULL, -0.1, 7.0);
      const p = b.at(0, s, 14.7, 0.2, true); b.blob(0.14, 0.1, 0.24, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
    b.strut(V(0, 0.55, 20.8), V(0, 0.6, 24.6), 0.12, 0xb9462b); // boom that felt for submarines
  },
};
