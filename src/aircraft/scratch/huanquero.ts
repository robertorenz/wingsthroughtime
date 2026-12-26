import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, radialPod, seams, sharp, tipLight } from './parts';

/**
 * FMA I.A. 35 Huanquero (1953): 19.6 m span, 13.98 m long. Kurt Tank's team again, with a
 * plain honest twin that did every job: a glass nose for bomb-aimers in training, a
 * tailplane held high with a fin at each end, bare metal above and blue below.
 */
const POST = 12.9, ENG = 2.75, Y = -0.45, RISE = 0.075, TIP = 9.8, FIN = 2.55, podY = Y + ENG * RISE + 0.1, podZ = 2.2;
const BARE = { c: '#c3cacd', r: 0.28, m: 0.55 }, BLUE = '#5d8fb5', INK = '#23272b';
const bare = 0xc3cacd, dull = 0xacb5b9, blue = 0x5d8fb5, WINDOW = 0x91b1bf, DARK = 0x2a363d;
const body = sections([
  oval(0, 0.2, 0.05, -0.36), oval(0.35, 0.52, 0.3, -0.62, -0.16), oval(1.4, 0.7, 0.52, -0.8, -0.1, 2.1, 2.4), oval(2.4, 0.76, 0.66, -0.88, -0.06, 2.3, 2.8), oval(3.2, 0.78, 1.16, -0.9, 0, 2.5, 3), oval(4.6, 0.78, 1.2, -0.9, 0.02, 2.6, 3), oval(8.2, 0.76, 1.16, -0.82, 0.04, 2.6, 3), oval(10.6, 0.46, 1.0, -0.2, 0.36, 2.3, 2.4), oval(POST, 0.12, 0.86, 0.42, 0.66),
]);
const W = cranked([[0, 3.85], [ENG, 3.95], [9.3, 4.75], [TIP, 5.2]], [[0, 6.75], [ENG, 6.65], [9.3, 6.1], [TIP, 5.95]], 0.6);

export const HUANQUERO: Airframe = {
  key: 'huanquero', insignia: 'argentina', scale: 0.72, offset: V(0, 1.2, -4.6), body, post: POST, metal: [0, 1.2], girth: 1.95, flex: true, sealed: true,
  wings: [{ ...W, y: Y, rise: RISE, thick: 0.15, camber: 0.012, spars: [0.26, 0.7], taut: true, cuts: [...W.cuts, 5.6], aileron: { x0: 6.0, x1: 9.1, chord: 0.42 }, top: { x: 7.3, f: 0.47, r: 0.58 }, under: { x: 7.3, f: 0.47, r: 0.58 }, sheet: 2048 }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 13.1, y: 0.92, rudderY: 0.92, post: 13.15, twin: FIN, thick: 0.11,
    stab: sharp([0.03, 11.7], [FIN, 11.95], [FIN, 13.08], [0.03, 13.08]),
    elev: sharp([0.08, 13.12], [FIN - 0.12, 13.12], [FIN - 0.12, 13.55], [0.08, 13.65]),
    fin: [[11.75, 0.35, 1], [11.7, 1.2], [12.2, 2.1], [12.7, 2.35], [13.13, 2.4, 1], [13.13, 0.1, 1], [12.3, 0.1]],
    rudder: [[13.17, 0.1, 1], [13.17, 2.4, 1], [13.55, 2.26], [13.88, 1.75], [13.95, 1.05], [13.7, 0.3]],
  },
  side: { z: 8.6, y: 0.1, r: 0.42 },
  retract: { x: ENG, y: -1.75, z: 5.3, r: 0.4, top: -0.5, door: blue, leg: 0.09, third: { y: -1.78, z: 1.8, r: 0.32, top: -0.6 } },
  muzzles: [V(-0.36, -0.5, 0.3), V(0.36, -0.5, 0.3)],
  prop: { radius: 1.45, z: podZ - 0.26, x: ENG, y: podY, blades: 3, tip: 0xd9ae35 },
  paint: {
    seed: 316, tape: ['#c3cacd', '#b7bfc3'],
    top: (r) => { r.base(BARE); seams(r, [1.6, 4.4, 6.6], []); r.rect(8.7, -9, 10, 2, { c: '#d9a52a', r: 0.45 }); }, under: (r) => r.base({ c: BLUE, r: 0.45 }),
    flank: (r) => { r.base(BARE); r.rect(0, -4, 14, -0.42, { c: BLUE, r: 0.45 }); panels(r, [2.4, 4.4, 6.2, 8.0, 9.8, 11.4], [0.1]); r.text('FUERZA AEREA ARGENTINA', 5.7, 0.36, 0.26, INK); r.text('A-316', 10.15, 0.22, 0.42, INK); },
    metal: (r) => { r.base({ c: '#86a8b6', r: 0.12, m: 0.2 }); for (const v of [-0.7, -0.25, 0.25, 0.65]) r.line((c) => { c.moveTo(0, v * 0.4); c.lineTo(1.2, v); }, 0.05, { c: '#aeb6ba' }); for (const u of [0.35, 0.8]) r.rect(u, -3, u + 0.06, 3, { c: '#aeb6ba' }); r.rect(1.12, -3, 2, 3, BARE); r.rect(-1, -3, 2, -0.5, { c: BLUE, r: 0.45 }); },
    vert: (r) => { r.base(BARE); ['#74acd6', '#f0ede2', '#74acd6'].forEach((c, i) => r.rect(12.3, 1.72 - i * 0.16, 13.1, 1.88 - i * 0.16, { c })); r.text('A-316', 12.6, 0.95, 0.26, INK); },
    horiz: (r) => r.base(BARE),
  },
  low: { hull: [[0, WINDOW], [0.8, WINDOW], [1.4, bare], [2.4, dull], [3.2, bare], [4.6, dull], [8.2, bare], [10.6, dull]], belly: blue, wing: [bare, dull], under: blue, tailplane: bare, fin: bare, rudder: [dull] },
  fit: (b) => {
    b.facets([...pane(body, 2.5, 3.1, 0.04, 0.5), ...pane(body, 2.55, 3.15, 0.58, 1.0), ...pane(body, 3.25, 3.85, 0.86, 1.2), ...[0, 1, 2, 3].flatMap((i) => pane(body, 4.5 + i * 0.95, 5.0 + i * 0.95, 0.98, 1.22))], DARK);
    for (const p of b.props) b.turned([[0.02, -0.34], [0.1, -0.3], [0.16, -0.14], [0.17, 0.1]], 'steel', 0, p);
    b.blob(0.22, 0.16, 0.3, 'gun', 0, 1.26, 5.6); b.strut(V(0, 1.18, 4.2), V(0, 1.75, 4.3), 0.02, bare, 2.2); b.wire(V(0, 1.74, 4.3), V(0, 0.95, 12.8));
    for (const s of [-1, 1] as const) {
      b.rod(0.03, 0.7, 'gun', 'z', s * 0.42, -0.5, 0.5);
      b.on(s);
      radialPod(b, s * ENG, podY, podZ, 0.88, bare);
      b.fairing([oval(podZ + 1.0, 0.34, podY - 0.3, podY - 0.74), oval(podZ + 2.3, 0.46, podY, podY - 0.8), oval(podZ + 3.9, 0.34, podY, podY - 0.6), oval(podZ + 5.4, 0.05, podY, podY - 0.1)], blue, s * ENG);
      for (const q of [-1, 1]) { b.box(0.06, 0.34, 0.3, 0x4a3c32, s * ENG + q * 0.63, podY, podZ + 1.15); b.flame(s * ENG + q * 0.65, podY, podZ + 1.36, 0.5, 0.06); }
      for (const x of [4.6, 5.1, 5.6]) { const p = b.at(0, s, x, 0.3, false); b.blob(0.12, 0.12, 0.55, 0x4b5648, p.x, p.y - 0.24, p.z); b.box(0.05, 0.14, 0.3, blue, p.x, p.y - 0.06, p.z); b.box(0.28, 0.015, 0.16, 0x4b5648, p.x, p.y - 0.24, p.z + 0.48); }
      b.on(0); tipLight(b, s, 9.6, 0.25, 1.4);
    }
  },
};
