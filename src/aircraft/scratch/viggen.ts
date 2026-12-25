import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import type { Region } from './paint';
import { cranked, missile, sharp } from './parts';

/**
 * Saab AJ 37 Viggen (1971): 10.6 m span, 15.6 m long. Big canards ahead of a
 * kinked delta, one huge turbofan with a thrust reverser, tandem wheels for
 * landing on roads, and the finest camouflage any jet ever wore.
 */
const POST = 13.6, IN = 0.98;
const COLORS = ['#2f3a30', '#4d6640', '#7f8c5c', '#8d7350'], BLUE = '#93a3ad', INK = '#1d1e20', RED = '#c2452c', YELLOW = '#e2b93b';
const dark = 0x36423a, green = 0x526d45, light = 0x84915f, tan = 0x92784f, blue = 0x98a8b2, grey = 0x5d6466;
const body = sections([
  { z: 0, w: 0.03, top: 0.03, mid: 0, bot: -0.03, kt: 2, kb: 2 },
  { z: 0.9, w: 0.32, top: 0.3, mid: 0, bot: -0.33, kt: 2, kb: 2 },
  { z: 2.2, w: 0.56, top: 0.54, mid: 0, bot: -0.6, kt: 2, kb: 2 },
  { z: 3.7, w: 0.68, top: 0.86, mid: 0, bot: -0.76, kt: 1.9, kb: 2.1 },
  { z: 5.4, w: 0.84, top: 1.12, mid: 0, bot: -0.84, kt: 1.8, kb: 2.4 },
  { z: 7.6, w: 1.0, top: 1.18, mid: 0, bot: -0.86, kt: 1.8, kb: 2.6 },
  { z: 10.4, w: 0.98, top: 1.04, mid: 0, bot: -0.84, kt: 1.8, kb: 2.5 },
  { z: 12.4, w: 0.84, top: 0.88, mid: 0, bot: -0.76, kt: 2, kb: 2.1 },
  { z: POST, w: 0.72, top: 0.74, mid: 0, bot: -0.7, kt: 2, kb: 2 },
]);
const duct = sections([
  { z: 3.95, w: 0.33, top: 0.5, mid: 0, bot: -0.58, kt: 3.4, kb: 3.4 },
  { z: 4.6, w: 0.39, top: 0.58, mid: 0, bot: -0.62, kt: 3, kb: 3 },
  { z: 7.4, w: 0.36, top: 0.6, mid: 0, bot: -0.6, kt: 2.6, kb: 2.6 },
  { z: 11.4, w: 0.05, top: 0.3, mid: 0, bot: -0.36, kt: 2, kb: 2 },
]);
const W = cranked([[0.8, 6.6], [2.9, 8.95], [5.14, 12.1], [5.3, 12.35]], [[0.8, 13.0], [5.14, 13.35], [5.3, 13.3]], 0.42);
const C = cranked([[0.8, 4.35], [2.55, 6.35], [2.72, 6.6]], [[0.8, 6.9], [2.55, 7.15], [2.72, 7.12]], 0.36);

export const VIGGEN: Airframe = {
  key: 'viggen', insignia: 'sweden', scale: 0.86, offset: V(0, 1.25, -7.0), body, post: POST, metal: [0, 1.7], girth: 1.95, flex: true, modern: true,
  wings: [
    { ...W, y: -0.42, rise: -0.02, thick: 0.045, camber: 0.003, spars: [0.14, 0.78], taut: true,
      aileron: { x0: 1.6, x1: 4.9, chord: 0.72 }, top: { x: 3.6, f: 0.6, r: 0.5 }, under: { x: 3.6, f: 0.6, r: 0.5 }, sheet: 2048 },
    { ...C, y: 0.5, rise: 0.0, thick: 0.05, camber: 0.003, spars: [0.7], taut: true, sheet: 1024 },
  ],
  pod: { at: duct, z0: 3.95, z1: 11.4, x: IN, girth: 1.15 },
  cockpit: { z: 3.35, half: 0.58, width: 0.36, depth: 0.8 },
  canopy: {
    frame: dark, frames: [2.75, 4.0],
    keys: [
      { z: 2.05, w: 0.18, top: 0.54, mid: 0.4, bot: 0.34, kt: 2.4, kb: 2 }, { z: 2.75, w: 0.39, top: 1.04, mid: 0.44, bot: 0.38, kt: 2.3, kb: 2 },
      { z: 3.4, w: 0.45, top: 1.26, mid: 0.5, bot: 0.42, kt: 2.1, kb: 2 }, { z: 4.05, w: 0.43, top: 1.28, mid: 0.6, bot: 0.5, kt: 2, kb: 2 }, { z: 5.0, w: 0.28, top: 1.16, mid: 0.8, bot: 0.7, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 13, y: 0, rudderY: 1.1, post: 13.15, rake: 0.22, thick: 0.12,
    fin: sharp([8.6, 0.95], [10.1, 1.35], [12.35, 3.85], [14.78, 3.85], [14.57, 3.22], [13.86, 3.22], [13.2, 1.05], [13.2, 0.6]),
    rudder: sharp([13.18, 1.08], [13.82, 3.2], [14.55, 3.2], [14.35, 1.08]),
  },
  retract: { x: 1.9, y: -1.9, z: 8.6, r: 0.29, top: -0.5, door: blue, leg: 0.06, third: { y: -1.9, z: 3.9, r: 0.24, top: -0.6 }, more: [{ x: 1.9, y: -1.9, z: 9.25, r: 0.29, top: -0.5 }] },
  muzzles: [V(-0.55, -0.95, 4.6), V(0.55, -0.95, 4.6)],
  side: { z: 2.95, y: 0.02, r: 0.27 },
  paint: {
    seed: 37, tape: [COLORS[1], BLUE],
    top: (r) => splinter(r, 1), under: (r) => r.base({ c: BLUE, r: 0.56 }),
    flank: (r) => {
      splinter(r, 5);
      r.rect(0, -4, 20, -0.95, { c: BLUE, r: 0.56 });
      panels(r, [2.5, 4.4, 7.8, 9.4, 11.0, 12.6], [-0.4, 0.55]);
      r.stain(12.4, 0, 1.2, 0, 0.7, '34,30,26', 0.4);
    },
    metal: (r) => { splinter(r, 5); r.rect(-1, -3, 0.5, 3, { c: INK, r: 0.5 }); r.rect(0, -3, 3, -0.55, { c: BLUE, r: 0.56 }); panels(r, [1.68], []); },
    pod: (r) => {
      splinter(r, 9);
      r.rect(3, -2, 4.14, 2, { c: '#2c302f', r: 0.5 });
      panels(r, [4.2, 6.2, 8.4], []);
      r.fill((c) => { c.moveTo(4.4, 0.05); c.lineTo(4.85, -0.2); c.lineTo(4.85, 0.3); }, { c: RED });
      r.text('15', 7.35, -0.2, 0.55, YELLOW);
    },
    vert: (r) => { splinter(r, 3); r.text('37', 12.55, 2.1, 0.9, RED); },
    horiz: (r) => splinter(r, 7),
  },
  low: {
    pod: [[3.95, dark], [4.6, green], [7.4, tan]],
    hull: [[0, 0x2b2f2d], [0.5, green], [1.7, dark], [3.0, tan], [4.4, light], [5.8, green], [7.4, dark], [9.0, tan], [10.6, green], [12.2, dark]], belly: blue,
    wing: [green, tan, dark, light, green, dark, light, tan], under: blue, tailplane: green, fin: green, rudder: [dark],
  },
  fit: (b) => {
    b.rod(0.018, 0.9, 'steel', 'z', 0, 0, -0.4);
    b.fairing([ // spine
      { z: 4.7, w: 0.27, top: 1.24, mid: 0.98, bot: 0.7, kt: 2, kb: 2 }, { z: 7.0, w: 0.3, top: 1.38, mid: 1.05, bot: 0.8, kt: 2, kb: 2 }, { z: 11.8, w: 0.16, top: 1.14, mid: 0.85, bot: 0.6, kt: 2, kb: 2 },
    ], green);
    // ---- the shrouded jet pipe, with the slots its reverser blows through
    b.rod(0.68, 0.9, 0x5d5a57, 'z', 0, 0, POST + 0.45, 0.71);
    for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + (i * Math.PI * 2) / 3; b.box(0.5, 0.05, 0.34, 'inside', 0.7 * Math.cos(a), 0.7 * Math.sin(a), POST + 0.2, 0); }
    b.rod(0.6, 0.02, 'inside', 'z', 0, 0, POST + 0.905);
    b.rod(0.5, 0.05, 'gun', 'z', 0, 0, POST + 0.9, 0.44);
    b.glow(0, 0, POST + 0.935, 0.4);
    b.flame(0, 0, POST + 0.9, 3.8, 0.36);
    b.strut(V(0, -0.75, 10.8), V(0, -1.12, 12.7), 0.06, blue, 5); // ventral fin
    b.fairing([ // drop tank on the centre line
      { z: 5.6, w: 0.02, top: -1.12, mid: -1.14, bot: -1.16, kt: 2, kb: 2 }, { z: 6.6, w: 0.26, top: -0.88, mid: -1.14, bot: -1.4, kt: 2, kb: 2 }, { z: 9.4, w: 0.26, top: -0.88, mid: -1.14, bot: -1.4, kt: 2, kb: 2 }, { z: 11.2, w: 0.03, top: -1.11, mid: -1.14, bot: -1.17, kt: 2, kb: 2 },
    ], blue);
    for (const s of [-1, 1] as const) {
      const x = s * IN;
      b.box(0.5, 0.9, 0.03, 'inside', x, -0.03, 3.945);
      b.strut(V(s * 0.64, 0.5, 4.1), V(s * 0.64, -0.56, 4.1), 0.03, grey, 5);
      b.on(s);
      const c = b.at(1, s, 0.9, 0.7, true), o = b.at(1, s, 2.5, 0.72, true); // hinge line of the canard's flap
      b.strut(c, o, 0.02, 'inside', 2);
      for (const [q, len, r] of [[2.35, 3.6, 0.15], [4.1, 2.4, 0.065]] as const) {
        const p = b.at(0, s, q, 0.32, false);
        b.box(0.1, 0.3, 1.5, blue, p.x, p.y - 0.1, p.z + 0.3);
        missile(b, p.x, p.y - 0.34, p.z - len * 0.4, len, r, q < 3 ? 0xc9cdc9 : undefined);
      }
      b.on(0);
    }
  },
};

/** The Swedish "fields and meadows" scheme: straight-edged splinters of four colours, never two alike side by side. */
function splinter(r: Region, seed: number): void {
  const { u0, u1, v0, v1 } = r.m, a = Math.min(u0, u1), z = Math.max(u0, u1), lo = Math.min(v0, v1), hi = Math.max(v0, v1);
  const S = 1.25, H = 1.05, noise = (i: number, j: number) => { const q = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453; return q - Math.floor(q); };
  r.base({ c: COLORS[1], r: 0.62 });
  // Corners of a jittered grid, each cell cut along one diagonal.
  const at = (i: number, j: number): [number, number] => [a + (i + (noise(i, j) - 0.5) * 0.85 + (j % 2) * 0.4) * S, lo + (j + (noise(j + 50, i) - 0.5) * 0.7) * H];
  for (let i = -2; i * S < z - a + S; i++) for (let j = -1; j * H < hi - lo + H; j++) {
    const A = at(i, j), B = at(i + 1, j), C = at(i + 1, j + 1), D = at(i, j + 1), flip = noise(i + 9, j + 3) > 0.5;
    const pick = (((i + 2 * j) % 4) + 4) % 4, other = (pick + 1 + (noise(i, j + 20) > 0.6 ? 1 : 0)) % 4;
    [[flip ? [A, B, C] : [A, B, D], pick], [flip ? [A, C, D] : [B, C, D], other]].forEach(([tri, k]) => {
      r.fill((c) => { (tri as [number, number][]).forEach(([u, v], n) => (n ? c.lineTo(u, v) : c.moveTo(u, v))); c.closePath(); }, { c: COLORS[k as number], r: 0.62 });
    });
  }
}
