import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, sharp } from './parts';

/**
 * Space Shuttle orbiter (1981): 23.8 m span, 37.2 m long. White above and black
 * below, with thousands of tiles to keep the heat out. It went up as a rocket and
 * came home as a glider: one approach, no engines, no second try.
 */
const POST = 31.6;
const WHITE = { c: '#eceeed', r: 0.5 }, white = 0xeceeed, shade = 0xdadedd, BLACK = '#26282c', black = 0x26282c, soot = 0x323539, INK = '#17191c', WINDOW = 0x14191e;
const body = sections([
  oval(0, 0.2, -1.0, -1.4, -1.2), oval(0.7, 1.15, -0.05, -2.15, -1.2, 2, 2.2), oval(2.2, 1.85, 1.0, -2.55, -1.0, 2, 2.8), oval(4.2, 2.35, 2.05, -2.7, -0.7, 2, 3.6), oval(6.0, 2.6, 2.75, -2.75, -0.4, 2.2, 4.5), oval(8.0, 2.7, 2.95, -2.75, -0.2, 2.3, 5), oval(26.5, 2.7, 2.95, -2.75, -0.2, 2.3, 5), oval(29.5, 2.85, 2.95, -2.75, -0.1, 2.5, 5), oval(POST, 2.9, 2.9, -2.4, 0.1, 2.6, 4.5),
]);
const W = cranked([[2.4, 11.0], [5.4, 21.6], [11.7, 27.6], [11.9, 28.0]], [[2.4, 32.0], [5.4, 31.7], [11.7, 30.6], [11.9, 30.4]], 0.9);

export const SHUTTLE: Airframe = {
  key: 'shuttle', insignia: 'star47', scale: 0.38, offset: V(0, 1.45, -20.5), body, post: POST, metal: [0, 1.6], girth: 4.8, modern: true, sealed: true, flex: true,
  wings: [{ ...W, y: -2.1, rise: 0.06, thick: 0.055, camber: 0.002, spars: [0.3, 0.75], taut: true, split: true, aileron: { x0: 5.4, x1: 11.4, chord: 1.6 }, sheet: 2048 }],
  cockpit: { z: 5, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 33.2, y: 0, rudderY: 6, post: 34.0, rake: 0.55, thick: 0.45,
    fin: sharp([25.6, 2.7], [27.6, 3.4], [34.0, 10.7], [36.0, 10.7], [31.6, 2.7]), rudder: sharp([32.2, 3.6], [36.1, 10.7], [37.2, 10.7], [34.6, 3.6]),
  },
  retract: { x: 3.4, y: -4.4, z: 23.5, r: 0.56, top: -2.2, door: black, leg: 0.2, third: { y: -4.5, z: 5.2, r: 0.42, top: -2 } },
  muzzles: [V(-1.8, 0, 1.5), V(1.8, 0, 1.5)],
  paint: {
    seed: 103, tape: ['#eceeed', '#eceeed'],
    top: (r, w, side) => {
      r.base(WHITE);
      r.fill((c) => { c.moveTo(2.2, -w.lead(2.2)); for (let x = 2.4; x < 12; x += 0.4) c.lineTo(x, -w.lead(x)); for (let x = 11.8; x > 2.2; x -= 0.4) c.lineTo(x, -w.lead(x) - 0.75); }, { c: '#55595e', r: 0.4 }); // carbon leading edge
      seams(r, [], [-14, -16, -18]);
      if (side > 0) r.text('NASA', 6.6, -17.6, 1.7, '#8f2c25');
    },
    under: (r) => { r.base({ c: BLACK, r: 0.6 }); for (let i = 0; i < 34; i++) { r.line((c) => { c.moveTo(0, -i * 0.65); c.lineTo(12, -i * 0.65); }, 0.03, { c: '#3a3d42', a: 0.6 }); } },
    flank: (r) => {
      r.base(WHITE);
      r.fill((c) => { c.moveTo(0, -9); c.lineTo(0, 0.6); c.lineTo(3.2, -0.6); c.lineTo(8, -1.5); c.lineTo(33, -1.5); c.lineTo(33, -9); }, { c: BLACK, r: 0.6 });
      seams(r, [8.2, 12.8, 17.4, 22.0, 26.6], [1.15]);
      for (let i = 0; i < 24; i++) r.line((c) => { c.moveTo(1.6 + i * 1.25, -1.45); c.lineTo(1.6 + i * 1.25, 1.05); }, 0.02, { c: '#c4c9ca', a: 0.7 });
      r.text('United States', 14.6, 0.05, 1.0, INK); r.text('Discovery', 6.6, -0.5, 0.5, INK); r.text('NASA', 24.2, 0.05, 0.9, '#8f2c25');
      r.rect(20.0, 0.05, 21.6, 0.9, { c: '#eceeed' }); for (let i = 0; i < 7; i++) r.rect(19.6, 0.05 + i * 0.13, 21.4, 0.12 + i * 0.13, { c: i % 2 ? '#eceeed' : '#a8342a' }); r.rect(19.6, 0.5, 20.3, 0.96, { c: '#24365f' });
    },
    metal: (r) => r.base({ c: '#4a4e53', r: 0.5 }),
    vert: (r) => { r.base(WHITE); r.line((c) => { c.moveTo(25.5, 2.9); c.lineTo(27.6, 3.5); c.lineTo(34.0, 10.75); }, 0.9, { c: '#33363b', r: 0.5 }); seams(r, [], [6.4, 8.6]); }, horiz: (r) => r.base({ c: BLACK, r: 0.6 }),
  },
  low: {
    hull: [[0, soot], [0.7, soot], [2.2, white], [4.2, shade], [6, white], [8, shade], [12.5, white], [17, shade], [21.5, white], [26.5, shade], [29.5, white]], belly: black,
    wing: [white, shade], under: black, tailplane: black, fin: white, rudder: [shade],
  },
  fit: (b) => {
    b.facets([...pane(body, 3.35, 4.25, 0.04, 0.38), ...pane(body, 3.4, 4.3, 0.44, 0.78), ...pane(body, 3.6, 4.6, 0.84, 1.1), ...pane(body, 5.2, 5.75, 0.1, 0.3)], WINDOW);
    b.facets([[V(0.15, 1.42, 2.7), V(0.95, 1.2, 2.7), V(0.95, 1.2, 2.75), V(0.15, 1.42, 2.75)]], soot);
    for (const [x, y, z] of [[0, 1.85, POST + 0.2], [-1.35, -0.35, POST + 0.6], [1.35, -0.35, POST + 0.6]]) { // three main engines, cold and silent
      b.rod(0.5, 2.4, 0x6b6864, 'z', x, y, z + 1.0, 1.15); b.rod(1.08, 0.04, 'inside', 'z', x, y, z + 2.2);
    }
    b.box(5.2, 0.3, 2.2, black, 0, -2.6, POST + 1.0); // body flap
    b.box(5.2, 4.6, 0.12, 0x8e9396, 0, 0.1, POST + 0.05);
    for (const s of [-1, 1] as const) {
      const x = s * 1.85;
      b.fairing([oval(25.6, 0.1, 2.5, 2.2), oval(27.2, 0.95, 3.7, 1.4, 2.5), oval(30.2, 1.15, 4.0, 1.2, 2.5), oval(32.6, 1.0, 3.7, 1.4, 2.5), oval(33.2, 0.6, 3.2, 1.8, 2.5)], shade, x); // orbital manoeuvring pods
      b.rod(0.3, 0.9, 0x6b6864, 'z', x, 2.55, 33.5, 0.5);
      for (let i = 0; i < 3; i++) b.rod(0.13, 0.05, 'inside', 'x', s * 1.62, 0.4 - i * 0.02, 2.5 + i * 0.4);
    }
    b.strut(V(0, 2.98, 8.4), V(0, 2.98, 26.4), 0.05, 0xb8bebf); // the line where the payload bay doors meet
  },
};
