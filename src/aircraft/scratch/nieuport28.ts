import { belly, camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { bays, oval, ring, straight } from './parts';

/**
 * Nieuport 28 (1918): 8.2 m span, 6.4 m long. A slim round body, two whole wings
 * instead of one and a half, and both guns to the left of the pilot. The hat
 * thrown into the ring is the badge of the American 94th Aero Squadron.
 */
const POST = 5.45, BAY = 2.75;
const COLOURS = ['#6d6a48', '#4d5a3e', '#8d7650', '#3c3a33'], CREAM = '#d9cfae', WHITE = '#e9e4d6', RED = '#a8301f', BLUE = '#2b4a86';
const olive = 0x6d6a48, green = 0x4d5a3e, tan = 0x8d7650, cream = 0xd9cfae;
const body = sections([
  ring(0.42, 0.47), ring(1.1, 0.47), oval(1.7, 0.43, 0.48, -0.45, 0.02), oval(2.4, 0.38, 0.48, -0.41, 0.03), oval(3.3, 0.29, 0.36, -0.3, 0.04), oval(4.5, 0.15, 0.22, -0.13, 0.05), oval(POST, 0.03, 0.13, 0.01, 0.07, 3),
]);
const plan = (chord: number) => ({ ...straight(chord, 3.75, 4.08, 0.5, 0.35), thick: 0.06, camber: 0.045, spars: [0.13, 0.64], sheet: 2048 });

/** The hat in the ring, `k` across. */
const hat = (r: Parameters<Airframe['paint']['flank']>[0], u: number, v: number, k: number): void => {
  r.fill((c) => c.ellipse(u, v, k, k, 0, 0, 7), { c: RED }); r.fill((c) => c.ellipse(u, v, k * 0.84, k * 0.84, 0, 0, 7), { c: CREAM });
  r.fill((c) => { c.moveTo(u - k * 0.5, v + k * 0.62); c.lineTo(u + k * 0.5, v + k * 0.62); c.lineTo(u + k * 0.36, v - k * 0.25); c.lineTo(u - k * 0.36, v - k * 0.25); }, { c: WHITE });
  for (const q of [-0.3, 0, 0.3]) r.rect(u + (q - 0.07) * k, v + k * 0.05, u + (q + 0.07) * k, v + k * 0.62, { c: RED });
  r.rect(u - k * 0.4, v - k * 0.25, u + k * 0.4, v + k * 0.05, { c: BLUE });
  r.fill((c) => c.ellipse(u, v - k * 0.3, k * 0.66, k * 0.12, 0, 0, 7), { c: BLUE });
};

export const NIEUPORT28: Airframe = {
  key: 'nieuport28', insignia: 'imperial', scale: 1.12, offset: V(0, 1.2, -2.45), body, post: POST, metal: [0.42, 1.3], // America's roundel had Russia's colours
  wings: [
    { ...plan(1.3), y: 0.86, le: 0.62, ribs: ribsAt(0, 3.75, 0.3), top: { x: 3.1, f: 0.5, r: 0.52 } },
    { ...plan(1.0), y: -0.42, le: 1.2, ribs: ribsAt(0, 3.75, 0.3), rise: 0.03, aileron: { x0: 2.2, x1: 3.75, chord: 0.3 }, under: { x: 3.1, f: 0.5, r: 0.42 } },
  ],
  cockpit: { z: 2.45, half: 0.35, width: 0.26 },
  tail: {
    hingeZ: 4.95, y: 0.1, rudderY: 0.08,
    stab: [[0.03, 4.2, 1], [0.7, 4.3], [1.25, 4.6], [1.42, 4.93, 1], [0.03, 4.93, 1]],
    elev: [[0.05, 4.96, 1], [1.42, 4.96, 1], [1.38, 5.2], [1.05, 5.42], [0.4, 5.42], [0.12, 5.22, 1]],
    fin: [[4.55, 0.18, 1], [5.0, 0.5], [POST - 0.012, 0.66, 1], [POST - 0.012, 0.08, 1]],
    rudder: [[POST + 0.012, -0.2, 1], [POST + 0.012, 0.68, 1], [POST + 0.3, 0.74], [POST + 0.66, 0.52], [POST + 0.78, 0.18], [POST + 0.6, -0.14], [POST + 0.3, -0.26]],
  },
  gear: { y: -1.2, z: 1.0, track: 0.78, r: 0.34, legs: [V(0.32, -0.4, 0.75), V(0.33, -0.42, 1.65)], leg: 'spruce', cover: olive },
  muzzles: [V(-0.1, 0.56, 0.75), V(-0.42, 0.4, 0.75)],
  prop: { radius: 1.25, z: 0.2, rotary: 0.42 },
  paint: {
    seed: 94, tape: ['#7d7a58', '#e6dcbd'],
    top: (r) => camo(r, COLOURS, 0.95, 0.6, 1.1), under: (r) => r.base({ c: CREAM, r: 0.74 }),
    flank: (r) => {
      camo(r, COLOURS, 0.95, 0.6, 1.1); belly(r, body, CREAM);
      for (const z of [2.9, 3.4, 3.9, 4.4, 4.9]) r.rect(z - 0.01, -0.8, z + 0.01, 0.8, { c: '#a9a37c', a: 0.3, h: 0.58 });
      hat(r, 3.12, 0.02, 0.25);
      r.text('12', 3.74, 0.03, 0.3, WHITE);
    },
    metal: (r) => {
      camo(r, COLOURS, 0.95, 0.6, 1.1); r.screws(1.26, -1, 1.26, 1, 0.07);
      for (const v of [-0.62, -0.48, -0.34, -0.2, 0.2, 0.34]) r.fill((c) => c.ellipse(1.05, v, 0.09, 0.035, 0, 0, 7), { c: '#26282a' }); // cooling holes
    },
    vert: (r) => ['#2b4a86', WHITE, RED].forEach((c, i) => r.rect(i ? POST - 0.02 + i * 0.27 : POST - 1.2, -0.5, POST + 0.27 + i * 0.27, 1.1, { c, r: 0.66 })),
    horiz: (r) => camo(r, COLOURS, 0.95, 0.6, 1.1),
  },
  low: {
    hull: [[0.42, tan], [1.1, olive], [1.9, green], [2.8, tan], [3.6, olive], [4.4, green]], belly: cream,
    wing: [olive, green, tan], under: cream, tailplane: olive, fin: 0x2b4a86, rudder: [0x2b4a86, 0xe9e4d6, 0xa8301f],
  },
  fit: (b) => {
    b.turned([[0.29, 0.13], [0.31, 0.05], [0.38, 0.02], [0.45, 0.06], [0.485, 0.18], [0.49, 0.45], [0.48, 0.75]], 'metal');
    b.rod(0.44, 0.01, 'inside', 'z', 0, 0, 0.45);
    for (const [x, y] of [[-0.1, 0.55], [-0.44, 0.38]]) { b.rod(0.045, 0.85, 'gun', 'z', x, y, 1.45); b.rod(0.022, 0.3, 'gun', 'z', x, y, 0.9); }
    b.box(0.3, 0.2, 0.02, 'glass', 0.05, 0.58, 1.98, 0.5);
    for (const s of [-1, 1] as const) {
      bays(b, s, [BAY], 0.022, 'spruce', [0.13, 0.64], 0.42);
      for (const f of [0.13, 0.64]) b.strut(V(s * 0.38, 0.32, 1.05 + f * 1.0), b.at(0, s, 0.46, f, false), 0.02, 'spruce', 2.2);
      b.wire(V(s * 0.85, 0.12, 4.8), V(0, 0.58, POST - 0.05));
    }
    b.box(1.35, 0.05, 0.14, 'spruce', 0, -1.2, 1.0);
    b.strut(V(0, -0.1, 4.75), V(0, -0.48, 5.2), 0.021, 'ash', 1.4);
  },
};
