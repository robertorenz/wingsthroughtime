import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, ring, seams, sharp } from './parts';

/**
 * Boeing B-47E Stratojet (1953): 35.4 m span, 33.5 m long. Thin swept wings with
 * the engines slung below in pods, wheels in a row like a bicycle's, and a
 * fighter's canopy. Nearly every airliner since has been laid out this way.
 */
const POST = 32.2, LE = 10.6, SLOPE = 0.76, TIP = 17.68, Y = 1.0, RISE = 0.0, IN = 6.4, OUT = 14.3;
const METAL = { c: '#bac1c5', r: 0.32, m: 0.55 }, WHITE = '#eceae2', INK = '#22272b', BLUE = '#23477f', RED = '#b8291f';
const metal = 0xc0c7cb, shade = 0xa8b1b6, white = 0xeceae2, dark = 0x4d555b;
const body = sections([
  oval(0, 0.12, -0.16, -0.5, -0.33), oval(0.7, 0.55, 0.28, -0.9, -0.3), oval(2.2, 0.92, 0.72, -1.22, -0.2), oval(4.4, 1.1, 1.08, -1.4, -0.1, 2, 2.2), oval(8, 1.18, 1.42, -1.5, 0, 2, 2.4),
  oval(20, 1.18, 1.44, -1.5, 0, 2, 2.4), oval(25, 1.0, 1.4, -1.1, 0.2), oval(29.5, 0.66, 1.26, -0.2, 0.55), oval(POST, 0.36, 1.06, 0.34, 0.7),
]);
const lead = (x: number): number => LE + x * SLOPE;
const W = cranked([[0, LE], [17.3, lead(17.3)], [TIP, lead(TIP) + 0.4]], [[0, 17.8], [TIP, 26.4]], 1.0);
const droop = (x: number): number => -0.0022 * Math.max(0, x - 3) ** 2;

export const B47: Airframe = {
  key: 'b47', insignia: 'star47', scale: 0.37, offset: V(0, 0.95, -6.6), body, post: POST, metal: [0, 1.5], girth: 2.8, flex: true, modern: true,
  wings: [{
    ...W, y: Y, rise: RISE, bend: droop, thick: 0.1, camber: 0.008, spars: [0.2, 0.66], taut: true, split: true,
    aileron: { x0: 10.6, x1: 16.8, chord: 0.7 }, top: { x: 11.8, f: 0.48, r: 1.0 }, under: { x: 11.8, f: 0.48, r: 1.0 }, sheet: 2048,
  }],
  cockpit: { z: 5.1, half: 0.6, width: 0.42, depth: 0.95 },
  crew: [{ z: 6.9, half: 0.55, width: 0.42, depth: 0.95 }],
  canopy: {
    frame: shade, blown: true, frames: [4.35, 6.0, 7.7],
    keys: [
      oval(3.4, 0.26, 0.96, 0.66, 0.76, 2.6, 2), oval(4.35, 0.52, 1.6, 0.78, 0.92, 2.4, 2), oval(5.4, 0.6, 1.92, 0.92, 1.08, 2.1, 2),
      oval(7.2, 0.58, 2.0, 1.04, 1.2, 2.1, 2), oval(8.6, 0.4, 1.76, 1.18, 1.3, 2, 2), oval(9.8, 0.14, 1.5, 1.28, 1.36, 2, 2),
    ],
  },
  tail: {
    hingeZ: 31.0, y: 1.9, rudderY: 1.7, post: 31.3, rake: 0.18, thick: 0.28,
    elev: sharp([0.2, 27.7], [4.9, 31.7], [5.1, 32.5], [4.9, 33.1], [0.2, 31.3]),
    fin: sharp([24.4, 1.2], [26.8, 2.3], [30.3, 6.7], [32.6, 6.7], [32.35, 6.0], [32.05, 6.0], [31.26, 1.65], [31.26, 0.9], [24.4, 0.9]),
    rudder: sharp([31.34, 1.7], [32.13, 5.95], [33.05, 5.95], [32.75, 1.7]),
  },
  side: { z: 22.4, y: 0.2, r: 0.78 },
  retract: {
    x: 0.5, y: -2.75, z: 19.6, r: 0.56, top: -1.3, door: white, leg: 0.16,
    more: [{ x: 0.5, y: -2.75, z: 8.6, r: 0.56, top: -1.3 }, { x: IN, y: -2.75, z: 14.6, r: 0.36, top: -0.6 }],
  },
  muzzles: [V(-0.2, 0.75, 33.4), V(0.2, 0.75, 33.4)],
  paint: {
    seed: 47, tape: ['#bac1c5', WHITE],
    top: (r, w, side) => {
      r.base(METAL);
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.line((c) => { for (const x of [1.4, 10.4]) c.lineTo(x, at(x, 0.72)); }, 0.06, { c: 'rgba(20,24,28,0.5)' });
      seams(r, [4.6, 8.2], []);
      if (side > 0) r.text('USAF', 6.2, at(6.2, 0.58), 1.2, BLUE);
    },
    under: (r, w, side) => { r.base({ c: WHITE, r: 0.35 }); if (side < 0) r.text('USAF', 8.8, -(w.lead(8.8) + (w.trail(8.8) - w.lead(8.8)) * 0.58), 1.1, BLUE); },
    flank: (r) => {
      r.base(METAL);
      r.rect(-1, -5, 40, -0.45, { c: WHITE, r: 0.35 }); // to throw back the flash of the bomb
      seams(r, [3.2, 7.4, 10.2, 13.6, 17, 20.2, 24.4, 27.2, 29.8], [0.7]);
      r.text('U.S. AIR FORCE', 14.6, 0.0, 0.78, BLUE);
      r.text('STRATOJET', 3.9, -0.12, 0.34, INK);
      r.rect(24.7, -3, 25.2, 3, { c: RED, r: 0.4 });
    },
    metal: (r) => { r.base(METAL); r.rect(-1, -3, 3, -0.45, { c: WHITE, r: 0.35 }); r.rect(-1, -3, 0.25, 3, { c: INK, r: 0.5 }); },
    vert: (r) => { r.base(METAL); r.text('0-32280', 29.8, 3.1, 0.66, INK); r.rect(24, 5.2, 36, 5.7, { c: RED, r: 0.4 }); r.rect(24, 4.85, 36, 5.02, { c: INK, r: 0.4 }); },
    horiz: (r) => r.base(METAL),
  },
  low: {
    hull: [[0, dark], [0.7, metal], [2.2, shade], [4.4, metal], [8, shade], [14, metal], [20, shade], [25, metal], [29.5, shade]], belly: white,
    wing: [metal, shade], under: white, tailplane: metal, fin: metal, rudder: [shade],
  },
  fit: (b) => {
    b.strut(V(0, 0.5, 1.5), V(0, 0.95, 1.2), 0.1, metal, 3);
    b.blob(0.42, 0.42, 0.7, dark, 0, 0.7, POST + 0.2); // the co-pilot turns round to aim these
    for (const s of [-1, 1] as const) {
      b.rod(0.045, 1.2, 'gun', 'z', s * 0.18, 0.7, POST + 1.1);
      b.fairing([oval(20.2, 0.06, 0.1, -0.5), oval(21, 0.34, 0.15, -0.6), oval(22.2, 0.3, 0.1, -0.55)], shade, s * 1.05); // rocket bottles
      for (const y of [-0.05, -0.38]) b.rod(0.12, 0.3, 'gun', 'z', s * 1.22, y, 22.3, 0.08);
      b.on(s);
      const pod = (x: number, y: number, z: number): void => {
        b.fairing([ring(z, 0.46, y), ring(z + 0.5, 0.6, y), ring(z + 2.4, 0.62, y), ring(z + 4.4, 0.42, y)], metal, x);
        b.rod(0.43, 0.03, 'inside', 'z', x, y, z - 0.01); b.blob(0.16, 0.16, 0.26, 'alu', x, y, z);
        b.rod(0.54, 0.14, RED_LIP, 'z', x, y, z + 0.1, 0.49);
        b.rod(0.31, 0.4, 0x5d5a57, 'z', x, y, z + 4.5, 0.38); b.flame(x, y, z + 4.7, 1.8, 0.23);
      };
      const wy = Y + droop(IN), y = wy - 1.5, z = lead(IN) - 2.9;
      b.box(0.24, 1.2, 2.8, metal, s * IN, wy - 0.7, z + 3.3); b.box(1.1, 0.6, 2.4, metal, s * IN, y, z + 2.2);
      pod(s * IN - 0.78, y, z); pod(s * IN + 0.78, y, z);
      pod(s * OUT, Y + droop(OUT) - 0.72, lead(OUT) - 1.6);
      b.box(0.2, 0.5, 2.4, metal, s * OUT, Y + droop(OUT) - 0.3, lead(OUT) + 1.1);
      const at = 10.4, t = Y + droop(at) - 1.15, q = lead(at) - 0.6; // drop tank
      b.fairing([ring(q - 2.4, 0.04, t), ring(q - 1.0, 0.48, t), ring(q + 1.6, 0.58, t), ring(q + 4.2, 0.36, t), ring(q + 5.6, 0.04, t)], white, s * at);
      b.box(0.16, 0.8, 2.0, white, s * at, t + 0.7, q + 1.8);
      b.on(0);
    }
  },
};
const RED_LIP = 0xb8291f;
