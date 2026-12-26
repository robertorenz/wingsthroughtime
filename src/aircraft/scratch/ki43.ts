import { panels, speckle, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, tapered } from './parts';

/**
 * Nakajima Ki-43-II Hayabusa (1942): 10.84 m span, 8.92 m long. The Army's Zero:
 * light, slim and bare metal under a jungle of green mottle, with a telescope
 * for a gun sight and butterfly flaps that let it turn inside anything.
 */
const POST = 7.95, LE = 1.85, Y = -0.42, RISE = 0.075;
const METAL = { c: '#b9bfbd', r: 0.38, m: 0.5 }, GREEN = '#3f5a3c', YELLOW = '#d9a52a', WHITE = '#ece9df', INK = '#23252a';
const silver = 0xb9bfbd, green = 0x4f6b4a, yellow = 0xd9a52a, white = 0xece9df, dark = 0x2a2d30;
const body = sections([
  oval(1.05, 0.57, 0.57, -0.57), oval(1.6, 0.54, 0.58, -0.6), oval(2.8, 0.46, 0.56, -0.58), oval(3.9, 0.42, 0.6, -0.5, 0.04), oval(5.0, 0.34, 0.62, -0.36, 0.1), oval(6.6, 0.18, 0.5, -0.1, 0.18), oval(POST, 0.04, 0.4, 0.1, 0.25),
]);
const W = tapered({ root: 2.6, tipChord: 1.15, tip: 5.42, last: 4.75, sweep: 0.012, round: 0.44 });
const mottle = (r: Parameters<typeof speckle>[0], n: number, v0: number, v1: number): void => { r.base(METAL); for (const q of [0.2, 0.15, 0.11]) speckle(r, [GREEN], n, q, v0, v1); };

export const KI43: Airframe = {
  key: 'ki43', insignia: 'hinomaru', scale: 1.0, offset: V(0, 1.18, -3.1), body, post: POST, metal: [1.05, 1.6], girth: 1.15, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.13, camber: 0.014, spars: [0.26, 0.66], ribs: ribsAt(0, 4.75, 0.38), taut: true,
    aileron: { x0: 2.9, x1: 4.7, chord: 0.34 }, top: { x: 3.75, f: 0.5, r: 0.5 }, under: { x: 3.75, f: 0.5, r: 0.5 }, sheet: 2048,
  }],
  cockpit: { z: 3.75, half: 0.44, width: 0.29, depth: 0.78 },
  canopy: {
    frame: green, frames: [3.22, 3.42, 4.0],
    keys: [
      oval(2.85, 0.17, 0.6, 0.4, 0.46, 2.8, 2), oval(3.22, 0.29, 0.96, 0.4, 0.48, 2.6, 2), oval(3.7, 0.33, 1.1, 0.42, 0.52, 2.2, 2), oval(4.2, 0.31, 1.05, 0.46, 0.55, 2, 2), oval(4.9, 0.17, 0.8, 0.52, 0.58, 2, 2), oval(5.3, 0.05, 0.64, 0.54, 0.58, 2, 2),
    ],
  },
  tail: {
    hingeZ: 7.4, y: 0.4, rudderY: 0.28,
    stab: [[0.03, 6.5, 1], [0.8, 6.62], [1.4, 6.84], [1.68, 7.1], [1.72, 7.388, 1], [0.03, 7.388, 1]],
    elev: [[0.05, 7.412, 1], [1.72, 7.412, 1], [1.6, 7.7], [1.15, 7.84], [0.5, 7.88], [0.14, 7.74, 1]],
    fin: [[6.2, 0.5, 1], [6.9, 0.84], [7.3, 1.36], [7.65, 1.62], [POST - 0.012, 1.68, 1], [POST - 0.012, 0.2, 1]],
    rudder: [[POST + 0.012, 0.08, 1], [POST + 0.012, 1.68, 1], [POST + 0.25, 1.58], [POST + 0.46, 1.2], [POST + 0.54, 0.74], [POST + 0.46, 0.32], [POST + 0.24, 0.1]],
  },
  retract: { x: 1.45, y: -1.32, z: 2.2, r: 0.33, top: -0.4, door: silver, third: { y: -0.32, z: 7.1, r: 0.13, top: 0.05 } },
  muzzles: [V(-0.2, 0.62, 0.55), V(0.2, 0.62, 0.55)],
  prop: { radius: 1.45, z: 0.12, blades: 3, tip: yellow },
  side: { z: 5.9, y: 0.02, r: 0.3 },
  paint: {
    seed: 43, tape: ['#b9bfbd', '#b9bfbd'],
    top: (r, w) => {
      mottle(r, 260, -2.7, 0.1);
      r.line((c) => { for (const x of [0.7, 2.6]) c.lineTo(x, -w.lead(x) - 0.03); }, 0.13, { c: YELLOW }); // yellow leading edges told friend from foe
    },
    under: (r, w) => { r.base(METAL); r.line((c) => { for (const x of [0.7, 2.6]) c.lineTo(x, -w.lead(x) - 0.03); }, 0.13, { c: YELLOW }); },
    flank: (r) => {
      mottle(r, 210, -0.25, 0.75); panels(r, [2.4, 3.1, 4.7, 5.4], [0.1]);
      r.rect(5.32, -2, 5.52, 2, { c: WHITE, r: 0.6 });
      r.stain(1.8, -0.2, 1.5, 0, 0.14, '26,22,16', 0.5);
    },
    metal: (r) => { mottle(r, 60, -0.2, 0.7); panels(r, [1.56], [0.1]); },
    vert: (r) => {
      mottle(r, 90, 0.2, 1.7);
      r.fill((c) => { c.moveTo(6.5, 0.86); c.lineTo(8.7, 1.26); c.lineTo(8.7, 1.42); c.lineTo(7.1, 1.14); }, { c: '#b3261e' }); r.fill((c) => { c.moveTo(6.4, 0.66); c.lineTo(8.7, 1.04); c.lineTo(8.7, 1.16); c.lineTo(6.6, 0.8); }, { c: WHITE });
      r.text('24', 8.17, 0.62, 0.26, INK);
    },
    horiz: (r) => mottle(r, 100, -7.9, -6.4),
  },
  low: {
    hull: [[1.05, green], [1.6, silver], [2.8, green], [3.9, silver], [5.0, green], [5.32, white], [5.52, silver], [6.6, green]], belly: silver,
    wing: [green, silver], under: silver, tailplane: green, fin: silver, rudder: [green],
  },
  fit: (b) => {
    b.radial(0.54, 14, 0.66);
    b.turned([[0.4, 0.42], [0.46, 0.32], [0.53, 0.29], [0.6, 0.37], [0.64, 0.56], [0.64, 1.0], [0.59, 1.2]], green);
    b.rod(0.5, 0.01, 'inside', 'z', 0, 0, 0.86);
    b.turned([[0.01, -0.32], [0.09, -0.26], [0.16, -0.1], [0.19, 0.1], [0.19, 0.22]], dark, 0, b.props[0]);
    b.fairing([oval(0.34, 0.14, 0.72, 0.5), oval(0.7, 0.15, 0.76, 0.5), oval(1.5, 0.1, 0.68, 0.5), oval(2.2, 0.02, 0.58, 0.5)], green); // the Mark II took its air in on top
    b.box(0.2, 0.13, 0.02, 'inside', 0, 0.62, 0.33);
    b.rod(0.035, 0.8, 'gun', 'z', 0, 0.78, 2.75); // telescope sight, through the windscreen
    b.fairing([oval(1.1, 0.1, -0.5, -0.76), oval(1.5, 0.18, -0.48, -0.84), oval(2.5, 0.04, -0.5, -0.66)], silver); // oil cooler
    b.strut(V(0.12, 0.6, 5.0), V(0.12, 1.2, 5.05), 0.014, 'steel'); b.wire(V(0.12, 1.18, 5.05), V(0, 1.64, 7.8));
    for (const s of [-1, 1] as const) {
      for (let i = 0; i < 3; i++) b.strut(V(s * 0.56, -0.26 - i * 0.1, 1.2), V(s * 0.66, -0.28 - i * 0.1, 1.5), 0.035, 0x4a3c32);
      b.flame(s * 0.68, -0.36, 1.56, 0.4, 0.055);
      b.rod(0.03, 0.5, 'gun', 'z', s * 0.2, 0.6, 0.85);
      b.on(s);
      const p = b.at(0, s, 5.1, 0.25, true); b.blob(0.05, 0.035, 0.08, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
