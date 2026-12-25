import { belly, camo, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, spinner, tapered } from './parts';

/**
 * Hawker Typhoon Mk IB (1941, as in 1944): 12.7 m span, 9.7 m long. All chin:
 * a 24-cylinder Sabre with its radiator hung underneath, a thick wing with four
 * long cannon, eight rockets, a clear bubble hood and invasion stripes.
 */
const POST = 9.0, LE = 2.05, Y = -0.48;
const GREY = '#78828a', GREEN = '#56654c', PALE = '#a7afb2', SKY = '#b7c6b4', BLACK = '#1f2023', WHITE = '#e8e6dd', CODE = '#c5d2c4';
const grey = 0x7e8890, green = 0x5b6a50, pale = 0xacb4b7, sky = 0xb7c6b4;
const body = sections([
  { z: 0, w: 0.42, top: 0.42, mid: 0, bot: -0.46, kt: 2, kb: 2 },
  { z: 0.9, w: 0.52, top: 0.54, mid: 0, bot: -0.68, kt: 2.2, kb: 2.2 },
  { z: 2.2, w: 0.56, top: 0.64, mid: 0, bot: -0.76, kt: 2.2, kb: 2.4 },
  { z: 3.3, w: 0.56, top: 0.75, mid: 0, bot: -0.74, kt: 2.1, kb: 2.4 },
  { z: 4.5, w: 0.5, top: 0.8, mid: 0.02, bot: -0.65, kt: 2, kb: 2.3 },
  { z: 5.7, w: 0.4, top: 0.7, mid: 0.05, bot: -0.48, kt: 2, kb: 2.1 },
  { z: 7.3, w: 0.23, top: 0.52, mid: 0.11, bot: -0.24, kt: 2, kb: 2 },
  { z: POST, w: 0.05, top: 0.4, mid: 0.2, bot: 0.04, kt: 2, kb: 2 },
]);
const W = tapered({ root: 3.0, tipChord: 1.55, tip: 6.34, last: 5.6, sweep: 0.05, round: 0.42 });
/** Flat, even drooping a little, out to the wheels; then up. */
const bend = (x: number): number => 0.052 * (x - 2.1 + Math.sqrt((x - 2.1) ** 2 + 0.04)) - 0.02 * x;
const wingY = (x: number): number => Y + bend(x);
const bars = (r: Parameters<typeof panels>[0], at: number, w: number, v0: number, v1: number): void => {
  for (let i = 0; i < 5; i++) r.rect(at + i * w, v0, at + (i + 1) * w, v1, { c: i % 2 ? BLACK : WHITE });
};

export const TIFFY: Airframe = {
  key: 'tiffy', insignia: 'rafB', scale: 0.93, offset: V(0, 1.34, -3.75), body, post: POST, metal: [0, 0.06], girth: 1.35, flex: true,
  wings: [{
    ...W, y: Y, le: LE, bend, thick: 0.17, camber: 0.012, spars: [0.27, 0.68], ribs: ribsAt(0, 5.6, 0.42), taut: true, cuts: [1.2, 2.1, 2.9],
    aileron: { x0: 3.7, x1: 5.5, chord: 0.42 }, top: { x: 4.9, f: 0.5, r: 0.6 }, under: { x: 4.9, f: 0.5, r: 0.56, kind: 'rafA' }, sheet: 2048,
  }],
  cockpit: { z: 3.95, half: 0.46, width: 0.31, depth: 0.85 },
  canopy: {
    frame: green, frames: [3.42, 3.6], blown: true,
    keys: [
      { z: 2.98, w: 0.2, top: 0.76, mid: 0.6, bot: 0.54, kt: 2.8, kb: 2 }, { z: 3.45, w: 0.34, top: 1.2, mid: 0.6, bot: 0.54, kt: 2.5, kb: 2 },
      { z: 4.0, w: 0.38, top: 1.35, mid: 0.62, bot: 0.56, kt: 2.1, kb: 2 }, { z: 4.7, w: 0.34, top: 1.26, mid: 0.64, bot: 0.56, kt: 2, kb: 2 }, { z: 5.6, w: 0.12, top: 0.82, mid: 0.64, bot: 0.56, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 8.35, y: 0.36, rudderY: 0.24, post: 8.7,
    stab: [[0.03, 7.25, 1], [1.1, 7.4], [1.85, 7.68], [2.02, 7.95], [2.05, 8.338, 1], [0.03, 8.338, 1]],
    elev: [[0.05, 8.362, 1], [2.05, 8.362, 1], [1.96, 8.7], [1.4, 8.9], [0.6, 8.96], [0.16, 8.82, 1]],
    fin: [[6.9, 0.52, 1], [7.6, 0.82], [8.0, 1.4], [8.3, 1.86], [8.5, 1.98], [8.688, 2.0, 1], [8.688, 0.15, 1]],
    rudder: [[8.712, 0.02, 1], [8.712, 2.0, 1], [9.05, 1.92], [9.42, 1.5], [9.56, 0.9], [9.46, 0.36], [9.2, 0.04]],
  },
  retract: { x: 2.1, y: -1.5, z: 2.5, r: 0.4, top: -0.55, door: pale, leg: 0.06, third: { y: -0.5, z: 8.0, r: 0.16, top: 0 } },
  muzzles: [2.35, 2.75].flatMap((x) => [V(-x, wingY(x), 0.75), V(x, wingY(x), 0.75)]),
  prop: { radius: 2.0, z: -0.2, blades: 4, tip: 0xc9a227 },
  side: { z: 6.05, y: 0.08, r: 0.4, kind: 'rafA1' },
  paint: {
    seed: 1944, tape: [GREEN, PALE],
    top: (r, w) => {
      camo(r, [GREY, GREEN], 1.6, 0.7, 1); bars(r, 3.05, 0.2, -9, 1);
      r.line((c) => { for (const x of [4.2, 5.7]) c.lineTo(x, -w.lead(x) - 0.02); }, 0.1, { c: '#d3a92f' }); // yellow leading edge
      r.rect(0.6, -2.7, 0.95, -0.35, { c: '#2c3033', r: 0.8 });
    },
    under: (r) => { r.base({ c: PALE, r: 0.6 }); bars(r, 3.05, 0.2, -9, 1); },
    flank: (r) => {
      camo(r, [GREY, GREEN], 1.6, 0.7, 1);
      belly(r, body, PALE, 0.3);
      r.rect(7.45, -2, 7.85, 2, { c: SKY });
      bars(r, 6.6, 0.16, -2, 0.02);
      panels(r, [0.8, 1.9, 2.8, 4.7, 5.5, 7.0], [-0.2, 0.3]);
      r.text('MR', 4.95, 0.0, 0.52, CODE); r.text('U', 6.85, 0.24, 0.4, CODE);
      r.stain(1.7, 0.16, 2.3, -0.06, 0.16, '24,22,18', 0.55);
    },
    metal: (r) => r.base({ c: '#1f2023', r: 0.4 }),
    vert: (r) => { camo(r, [GREY, GREEN], 1.3, 0.5, 1); ['#9c3226', '#e9e4d6', '#24365f'].forEach((c, i) => r.rect(7.95 + i * 0.2, 0.62, 8.15 + i * 0.2, 1.24, { c })); },
    horiz: (r) => camo(r, [GREY, GREEN], 1.3, 0.5, 1),
  },
  low: {
    hull: [[0, green], [0.9, grey], [2.2, green], [3.3, grey], [4.5, green], [5.7, grey], [7.3, sky], [7.75, green]], belly: pale,
    wing: [green, grey], under: pale, tailplane: green, fin: grey, rudder: [green],
  },
  fit: (b) => {
    b.turned(spinner(0.42, 0.74, 0.2), 0x26272a, 0, b.props[0]);
    exhausts(b, 0.62, 6, 0.19, (z) => 0.47 + z * 0.04, 0.2);
    b.fairing([ // the chin: radiator, oil cooler and air intake in one scoop
      { z: 0.12, w: 0.4, top: -0.15, mid: -0.62, bot: -1.08, kt: 2.6, kb: 2.3 }, { z: 0.5, w: 0.47, top: -0.1, mid: -0.62, bot: -1.2, kt: 2.8, kb: 2.4 },
      { z: 1.4, w: 0.49, top: -0.1, mid: -0.6, bot: -1.16, kt: 2.8, kb: 2.5 }, { z: 2.3, w: 0.36, top: -0.2, mid: -0.6, bot: -0.92, kt: 2.6, kb: 2.5 }, { z: 2.9, w: 0.1, top: -0.4, mid: -0.62, bot: -0.76, kt: 2, kb: 2 },
    ], grey);
    b.blob(0.33, 0.38, 0.02, 'inside', 0, -0.65, 0.11);
    b.blob(0.13, 0.13, 0.05, 'steel', 0, -0.65, 0.1);
    b.strut(V(0, 0.68, 5.9), V(0, 1.25, 6.0), 0.016, 'gun', 1.4);
    for (const s of [-1, 1] as const) {
      b.on(s);
      for (const x of [2.35, 2.75]) { // cannon in their fairings
        b.rod(0.034, 0.75, 'gun', 'z', s * x, wingY(x), 1.2);
        b.rod(0.07, 0.8, grey, 'z', s * x, wingY(x), 1.85, 0.045);
      }
      for (let i = 0; i < 4; i++) { // rockets on their rails
        const p = b.at(0, s, 3.45 + i * 0.4, 0.34, false);
        b.box(0.05, 0.12, 1.2, 'steel', p.x, p.y - 0.05, p.z);
        b.rod(0.05, 1.2, 0x55605a, 'z', p.x, p.y - 0.17, p.z - 0.1);
        b.blob(0.085, 0.085, 0.26, 0x3c443c, p.x, p.y - 0.17, p.z - 0.78);
        for (const [w, h] of [[0.28, 0.015], [0.015, 0.28]]) b.box(w, h, 0.2, 0x55605a, p.x, p.y - 0.17, p.z + 0.44);
      }
      b.blob(0.13, 0.08, 0.04, 'glass', s * 3.2, wingY(3.2), LE + 0.2);
      b.on(0);
    }
  },
};
