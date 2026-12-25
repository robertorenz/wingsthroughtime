import { belly, type Airframe } from './assemble';
import { V, ribsAt, sections, tipCurve } from './kit';

/**
 * Nieuport 17 (1916): 8.16 m span, 5.8 m long. A sesquiplane: a broad upper
 * wing over a lower one half as wide, joined by V struts to its single spar.
 * Aluminium dope, a comma-shaped rudder with no fin, and the black heart that
 * Charles Nungesser carried.
 */
const POST = 5.0, STRUT = 2.55, SWEEP = 0.055;
const SILVER = '#b7bbb6', ECRU = '#cfc7ab';
const silver = 0xbdc1bc, shade = 0xa9aeaa;
const body = sections([
  { z: 0.42, w: 0.465, top: 0.465, mid: 0, bot: -0.465, kt: 2, kb: 2 },
  { z: 0.95, w: 0.44, top: 0.5, mid: 0.03, bot: -0.48, kt: 2.2, kb: 3.6 },
  { z: 1.7, w: 0.39, top: 0.52, mid: 0.07, bot: -0.45, kt: 2.2, kb: 7 },
  { z: 2.5, w: 0.33, top: 0.54, mid: 0.09, bot: -0.37, kt: 1.9, kb: 9 },
  { z: 3.3, w: 0.235, top: 0.36, mid: 0.1, bot: -0.26, kt: 2.1, kb: 9 },
  { z: 4.2, w: 0.125, top: 0.25, mid: 0.1, bot: -0.11, kt: 2.4, kb: 8 },
  { z: POST, w: 0.025, top: 0.17, mid: 0.08, bot: 0, kt: 3, kb: 7 },
]);
const edges = (chord: number, last: number, tip: number, front: number, back: number, flare: number) => ({
  lead: (x: number) => SWEEP * x + chord * front * tipCurve(x, last, tip),
  trail: (x: number) => SWEEP * x + chord + flare * x - chord * back * tipCurve(x, last, tip),
});
const upper = edges(1.23, 3.8, 4.08, 0.5, 0.16, 0.012), lower = edges(0.73, 3.6, 3.9, 0.42, 0.3, 0);
/** A heart about 2k wide, its point at the bottom. */
const heart = (c: CanvasRenderingContext2D, u: number, v: number, k: number): void => {
  for (let i = 0; i < 40; i++) {
    const t = (i * Math.PI) / 20;
    c.lineTo(u + k * Math.sin(t) ** 3, v + k * (0.81 * Math.cos(t) - 0.31 * Math.cos(2 * t) - 0.125 * Math.cos(3 * t) - 0.06 * Math.cos(4 * t)));
  }
  c.closePath();
};

export const NIEUPORT17: Airframe = {
  key: 'nieuport17', insignia: 'french', scale: 1.13, offset: V(0, 1.12, -2.25), body, post: POST, metal: [0.42, 1.0],
  wings: [
    { ...upper, y: 0.95, le: 0.5, chord: 1.23, tip: 4.08, ribs: ribsAt(0, 3.8, 0.3), cuts: [0.2, 0.42],
      trail: (x) => upper.trail(x) - 0.2 * Math.sqrt(Math.max(0, 1 - (x / 0.42) ** 2)),
      thick: 0.06, camber: 0.045, spars: [0.14, 0.64], aileron: { x0: 2.3, x1: 3.8, chord: 0.34 }, top: { x: 3.15, f: 0.5, r: 0.5 }, sheet: 2048 },
    { ...lower, y: -0.4, le: 1.1, chord: 0.73, tip: 3.9, ribs: ribsAt(0, 3.6, 0.3), rise: 0.03,
      thick: 0.06, camber: 0.045, spars: [0.3], under: { x: 3.1, f: 0.5, r: 0.31 }, sheet: 1024 },
  ],
  cockpit: { z: 2.02, half: 0.34, width: 0.27 },
  tail: {
    hingeZ: 4.55, y: 0.12, rudderY: 0.1,
    stab: [[0.03, 3.85, 1], [0.5, 3.9], [1.05, 4.18], [1.32, 4.42], [1.35, 4.538, 1], [0.03, 4.538, 1]],
    elev: [[0.05, 4.562, 1], [1.35, 4.562, 1], [1.3, 4.85], [1.05, 5.03], [0.5, 5.04], [0.12, 4.85, 1]],
    rudder: [[POST - 0.26, 0.24, 1], [POST - 0.3, 0.45], [POST - 0.16, 0.72], [POST + 0.15, 0.85], [POST + 0.5, 0.72], [POST + 0.68, 0.38], [POST + 0.6, 0], [POST + 0.34, -0.22], [POST + 0.02, -0.18, 1], [POST + 0.02, 0.24, 1]],
  },
  gear: { y: -1.13, z: 0.85, track: 0.78, r: 0.34, legs: [V(0.34, -0.42, 0.68), V(0.35, -0.44, 1.4)], leg: 'alu', cover: silver },
  guns: { x: 0, y: 0.6, z: 0.7 },
  prop: { radius: 1.22, z: 0.22, rotary: 0.42 },
  paint: {
    seed: 1917, tape: ['#c9ccc6', '#c3c6c0'],
    top: (r) => r.base({ c: SILVER, r: 0.48, m: 0.25 }), under: (r) => r.base({ c: '#b0b4af', r: 0.52, m: 0.2 }),
    flank: (r) => {
      r.base({ c: SILVER, r: 0.48, m: 0.25 });
      belly(r, body, ECRU);
      for (const z of [2.6, 3.0, 3.45, 3.95, 4.45]) r.rect(z - 0.01, -0.8, z + 0.01, 0.8, { c: '#e0e2dc', a: 0.35, h: 0.58 });
      r.fill((c) => heart(c, 3.12, -0.1, 0.225), { c: '#eeeade' });
      r.fill((c) => heart(c, 3.12, -0.095, 0.195), { c: '#1b1a1c' });
      r.fill((c) => c.ellipse(3.12, -0.06, 0.06, 0.068, 0, 0, 7), { c: '#eeeade' }); // the skull
      r.rect(3.085, -0.155, 3.155, -0.1, { c: '#eeeade' });
      for (const s of [-1, 1]) r.fill((c) => c.arc(3.12 + s * 0.024, -0.06, 0.015, 0, 7), { c: '#1b1a1c' });
      r.text('N1895', 3.85, -0.03, 0.09, '#26282a');
    },
    metal: (r) => { r.base({ c: '#b9bdbd', r: 0.36, m: 0.75 }); r.seam((c) => { c.moveTo(0.94, -1.1); c.lineTo(0.94, 1.1); }); r.screws(0.9, -1, 0.9, 1, 0.07); },
    vert: (r) => ['#2f4f86', '#e9e4d6', '#a8301f'].forEach((c, i) => r.rect(i ? POST - 0.3 + i * 0.33 : POST - 1, -0.4, POST + 0.05 + i * 0.33, 1.1, { c, r: 0.66 })),
    horiz: (r) => r.base({ c: SILVER, r: 0.48, m: 0.25 }),
  },
  low: {
    hull: [[0.42, 0xb4bcc2], [1.0, silver], [1.9, shade], [2.7, silver], [3.6, shade]], belly: 0xcfc7ab,
    art: [{ z: [2.7, 3.6], pts: [[3.12, -0.24], [3.3, -0.02], [3.22, 0.1], [3.12, 0.04], [3.02, 0.1], [2.94, -0.02]], color: 0x1b1a1c }],
    wing: [silver, shade], under: 0xb7bbb5, tailplane: silver, fin: silver, rudder: [0x2f4f86, 0xe9e4d6, 0xb0372a],
  },
  fit: (b) => {
    b.turned([[0.31, 0.14], [0.32, 0.06], [0.36, 0.02], [0.43, 0.05], [0.475, 0.16], [0.485, 0.32], [0.48, 0.56]], 'metal');
    b.rod(0.44, 0.01, 'inside', 'z', 0, 0, 0.44);
    for (const s of [-1, 1] as const) {
      const foot = b.at(1, s, STRUT, 0.32, true);
      for (const f of [0.14, 0.64]) {
        const up = b.at(0, s, STRUT, f, false), cab = b.at(0, s, 0.42, f, false);
        b.strut(foot, up, 0.02, 'ash', 2.3);
        b.strut(V(s * 0.36, 0.3, f < 0.5 ? 0.82 : 1.42), cab, 0.017, 'alu', 2);
        b.wire(V(s * 0.38, -0.36, 0.7 + f), up);
        b.wire(cab, foot);
      }
      b.wire(V(s * 0.75, 0.13, 4.3), V(0, 0.55, POST));
    }
    // Headrest faired into the decking.
    b.fairing([
      { z: 2.36, w: 0.13, top: 0.68, mid: 0.5, bot: 0.4, kt: 2, kb: 2 }, { z: 2.6, w: 0.12, top: 0.66, mid: 0.48, bot: 0.38, kt: 2, kb: 2 }, { z: 3.4, w: 0.03, top: 0.36, mid: 0.3, bot: 0.25, kt: 2, kb: 2 },
    ], silver);
    b.box(1.35, 0.05, 0.14, 'alu', 0, -1.13, 0.85);
    b.strut(V(0, -0.08, 4.35), V(0, -0.42, 4.75), 0.02, 'ash', 1.4);
  },
};
