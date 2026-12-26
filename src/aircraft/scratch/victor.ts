import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, seams, sharp } from './parts';

/**
 * Handley Page Victor B.1 (1958): 33.5 m span, 35 m long. The third of Britain's
 * V-bombers and the strangest to look at: wings bent like a crescent moon, a
 * chin like a deep-sea fish, and white paint against the flash of its own bomb.
 */
const POST = 32.6, Y = 0.45, RISE = -0.02;
const WHITE = '#eff0ee', PALE = '#d9dcdb', BLUE = '#8fa3c2', PINK = '#d3a09a', INK = '#7d8894';
const white = 0xeff0ee, shade = 0xdadddd, line = 'rgba(40,50,60,0.4)', WINDOW = 0x1a2026;
const body = sections([
  oval(0, 0.05, -0.36, -0.46), oval(1.0, 0.52, 0.06, -0.86, -0.4), oval(2.6, 1.0, 0.72, -1.5, -0.34), oval(4.4, 1.32, 1.24, -1.94, -0.24), oval(6.4, 1.46, 1.5, -1.98, -0.12), oval(9.0, 1.46, 1.55, -1.6, 0), oval(20, 1.5, 1.56, -1.6, 0), oval(26, 1.16, 1.4, -1.06, 0.14), oval(30.5, 0.66, 1.08, -0.36, 0.34), oval(POST, 0.34, 0.86, 0.06, 0.45),
]);
// The crescent: swept less and less towards the tip.
const W = cranked([[1.2, 9.2], [3.9, 11.4], [7.2, 16.0], [11.4, 19.6], [16.1, 22.4], [16.76, 23.2]], [[1.2, 20.6], [4.4, 20.9], [7.2, 22.0], [11.4, 23.9], [16.1, 25.4], [16.76, 25.3]], 1.1);

export const VICTOR: Airframe = {
  key: 'victor', insignia: 'rafPale', scale: 0.4, offset: V(0, 1.05, -7.4), body, post: POST, metal: [0, 1.4], girth: 2.8, flex: true, modern: true, sealed: true,
  wings: [{
    ...W, chord: 11, y: Y, rise: RISE, thick: 0.1, camber: 0.006, spars: [0.24, 0.7], taut: true,
    aileron: { x0: 11.6, x1: 15.6, chord: 0.8 }, top: { x: 9.4, f: 0.5, r: 1.15 }, sheet: 2048,
  }],
  cockpit: { z: 4, half: 0.5, width: 0.4 },
  tail: {
    hingeZ: 32.0, y: 6.05, rudderY: 1.9, post: 31.2, rake: 0.42, thick: 0.36, droop: -0.16,
    elev: sharp([0.2, 29.3], [2.2, 30.5], [4.6, 32.6], [5.0, 33.4], [4.6, 34.0], [0.2, 33.3]),
    fin: sharp([24.0, 1.2], [26.6, 2.0], [29.4, 5.9], [33.72, 5.9], [33.7, 5.74], [32.88, 5.74], [31.15, 1.9], [31.15, 0.9], [24.0, 0.9]),
    rudder: sharp([31.24, 1.95], [32.9, 5.7], [33.7, 5.7], [32.9, 1.95]),
  },
  side: { z: 8.75, y: 0.1, r: 0.66 },
  retract: { x: 4.4, y: -3.7, z: 17.4, r: 0.44, top: -0.4, door: shade, leg: 0.15, third: { y: -3.7, z: 6.2, r: 0.4, top: -1.6 }, more: [{ x: 4.4, y: -3.7, z: 18.5, r: 0.44, top: -0.4 }] },
  muzzles: [V(-1.2, -1.1, 3.0), V(1.2, -1.1, 3.0)],
  paint: {
    seed: 1958, tape: [WHITE, WHITE],
    top: (r, w) => {
      r.base({ c: WHITE, r: 0.34 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const f of [0.1, 0.72]) r.line((c) => { for (const x of [5.4, 7.2, 11.4, 16]) c.lineTo(x, at(x, f)); }, 0.06, { c: line });
      for (const x of [7.2, 11.4]) r.line((c) => { c.moveTo(x, at(x, 0)); c.lineTo(x, at(x, 1)); }, 0.06, { c: line });
    },
    under: (r) => r.base({ c: WHITE, r: 0.34 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.32 });
      seams(r, [3.4, 7.6, 11.6, 15, 18.6, 22, 25, 28], [-0.7]);
      r.text('XA938', 26.3, 0.3, 0.72, INK);
      r.line((c) => { c.moveTo(11.8, -1.2); c.lineTo(19.6, -1.2); }, 0.07, { c: line }); // bomb doors
      r.rect(6.9, -0.7, 7.7, 0.95, { c: PALE, r: 0.34 }); r.line((c) => c.rect(6.9, -0.7, 0.8, 1.65), 0.05, { c: line });
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.32 }); r.rect(-1, -2, 0.45, 2, { c: '#3a4046', r: 0.5 }); },
    vert: (r) => { r.base({ c: WHITE, r: 0.34 }); [PINK, WHITE, BLUE].forEach((c, i) => r.rect(28.6 + i * 0.6, 2.6, 29.2 + i * 0.6, 3.7, { c })); r.text('10', 30.6, 4.4, 0.8, INK); },
    horiz: (r) => { r.base({ c: WHITE, r: 0.34 }); seams(r, [2.4], []); },
  },
  low: {
    hull: [[0, 0x3a4046], [0.5, white], [2.6, shade], [4.4, white], [6.4, shade], [9.0, white], [13, shade], [17, white], [20, shade], [26, white], [30.5, shade]], belly: shade,
    wing: [white, shade], under: shade, tailplane: white, fin: white, rudder: [shade],
  },
  fit: (b) => {
    b.facets([...pane(body, 1.5, 2.3, 0.05, 0.5), ...pane(body, 1.6, 2.45, 0.58, 1.0), ...pane(body, 2.6, 3.2, 0.62, 1.0), ...pane(body, 1.7, 2.2, 1.7, 2.0, 2)], WINDOW);
    b.fairing([oval(2.7, 0.3, -1.1, -1.65, -1.4), oval(4.2, 1.1, -0.9, -2.16, -1.5), oval(6.6, 1.1, -0.9, -2.16, -1.5), oval(9.2, 0.3, -1.1, -1.7, -1.4)], white); // the chin, with its radar
    b.rod(0.06, 1.8, 'alu', 'z', 0, -0.41, -0.8, 0.04);
    b.blob(0.42, 0.36, 1.6, white, 0, 6.08, 31.4); // where fin and tailplane meet
    b.rod(0.36, 0.7, shade, 'z', 0, 0.45, POST + 0.25, 0.34);
    for (const s of [-1, 1] as const) {
      b.fairing([oval(27.6, 0.06, 0.3, 0.0), oval(29.0, 0.3, 0.72, -0.34), oval(31.8, 0.3, 0.78, -0.22), oval(32.4, 0.1, 0.5, 0.1)], shade, s * 0.78); // air brakes
      b.on(s);
      b.fairing([
        oval(10.3, 1.12, Y + 0.38, Y - 0.52, Y - 0.06, 5), oval(11.4, 1.24, Y + 0.52, Y - 0.64, Y - 0.06, 5), oval(15, 1.3, Y + 0.56, Y - 0.64, Y - 0.04, 4), oval(19, 1.2, Y + 0.38, Y - 0.48, Y - 0.04, 4), oval(21.5, 1.05, Y + 0.28, Y - 0.36, Y - 0.04, 4),
      ], white, s * 2.6);
      b.box(1.9, 0.7, 0.05, 'inside', s * 2.6, Y - 0.07, 10.28); b.box(0.1, 0.8, 0.5, white, s * 2.6, Y - 0.07, 10.5);
      for (const x of [2.05, 3.15]) { b.rod(0.34, 1.1, 0x6d6a66, 'z', s * x, Y - 0.05, 21.9, 0.38); b.rod(0.29, 0.04, 'inside', 'z', s * x, Y - 0.05, 22.46); b.flame(s * x, Y - 0.05, 22.5, 2.6, 0.22); }
      const t = b.at(0, s, 16.4, 0.25, true); b.blob(0.12, 0.1, 0.24, s < 0 ? 0xb0202a : 0x2f8f56, t.x, t.y, t.z);
      b.on(0);
      for (const x of [2.05, 3.15]) b.glow(s * x, Y - 0.05, 22.49, 0.22);
    }
  },
};
