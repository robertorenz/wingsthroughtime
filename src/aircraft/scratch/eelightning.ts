import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, sharp } from './parts';

/**
 * English Electric Lightning F.6 (1959): 10.6 m span, 16.8 m long. Two engines,
 * one above the other, behind a single round mouth; wings swept 60 degrees and
 * cut off square, with fuel tanks on top of them because there was no room below.
 */
const POST = 14.8;
const BARE = { c: '#bcc2c5', r: 0.34, m: 0.62 }, RED = { c: '#b3282a', r: 0.42, m: 0 }, WHITE = '#ecebe4', INK = '#1d1e20';
const bare = 0xc0c6c9, shade = 0xadb4b8, red = 0xb3282a, dark = 0x565d62;
const body = sections([
  { z: 0, w: 0.5, top: 0.48, mid: 0, bot: -0.5, kt: 2, kb: 2 },
  { z: 0.9, w: 0.6, top: 0.62, mid: 0, bot: -0.68, kt: 2, kb: 2 },
  { z: 2.8, w: 0.68, top: 0.92, mid: 0, bot: -0.98, kt: 2.1, kb: 2.3 },
  { z: 5.4, w: 0.74, top: 1.22, mid: 0.04, bot: -1.12, kt: 2.4, kb: 2.6 },
  { z: 8.6, w: 0.76, top: 1.28, mid: 0.08, bot: -1.12, kt: 2.5, kb: 2.6 },
  { z: 11.6, w: 0.72, top: 1.24, mid: 0.12, bot: -0.98, kt: 2.5, kb: 2.5 },
  { z: 13.6, w: 0.62, top: 1.14, mid: 0.16, bot: -0.82, kt: 2.4, kb: 2.4 },
  { z: POST, w: 0.54, top: 1.06, mid: 0.17, bot: -0.72, kt: 2.3, kb: 2.3 },
]);
const W = cranked([[0.5, 4.5], [5.0, 12.1], [5.31, 12.75]], [[0.5, 10.1], [3.7, 13.15], [5.0, 13.6], [5.31, 13.65]], 0.42);

export const EELIGHTNING: Airframe = {
  key: 'eelightning', insignia: 'rafA', scale: 0.86, offset: V(0, 1.55, -7.0), body, post: POST, metal: [0, 1.6], girth: 2.0, flex: true, modern: true,
  wings: [{
    ...W, chord: 5, y: 0.3, rise: -0.05, thick: 0.05, camber: 0.003, spars: [0.24, 0.72], taut: true,
    aileron: { x0: 3.8, x1: 4.95, chord: 0.5 }, top: { x: 3.55, f: 0.52, r: 0.46 }, under: { x: 3.3, f: 0.52, r: 0.46 }, sheet: 2048,
  }],
  cockpit: { z: 3.05, half: 0.55, width: 0.34, depth: 0.85 },
  canopy: {
    frame: dark, frames: [2.42, 2.62, 3.7],
    keys: [
      { z: 1.75, w: 0.18, top: 0.78, mid: 0.62, bot: 0.55, kt: 2.6, kb: 2 }, { z: 2.42, w: 0.36, top: 1.3, mid: 0.66, bot: 0.58, kt: 2.4, kb: 2 },
      { z: 3.05, w: 0.42, top: 1.48, mid: 0.72, bot: 0.62, kt: 2.1, kb: 2 }, { z: 3.8, w: 0.4, top: 1.47, mid: 0.8, bot: 0.7, kt: 2, kb: 2 }, { z: 4.9, w: 0.3, top: 1.32, mid: 0.96, bot: 0.86, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 14.4, y: -0.28, rudderY: 1.4, post: 14.6, rake: 0.21, thick: 0.1,
    elev: sharp([0.5, 12.3], [2.15, 15.1], [2.2, 16.0], [1.3, 15.85], [0.5, 15.0]),
    fin: sharp([9.3, 1.12], [10.5, 1.5], [12.9, 3.85], [15.2, 3.85], [14.6, 1.35], [14.6, 0.9], [9.3, 0.9]),
    rudder: sharp([14.62, 1.38], [15.09, 3.4], [15.75, 3.4], [15.45, 1.38]),
  },
  retract: { x: 1.7, y: -1.95, z: 8.9, r: 0.39, top: 0.1, door: bare, leg: 0.05, third: { y: -2.02, z: 4.2, r: 0.28, top: -0.8 } },
  muzzles: [V(-0.45, -1.2, 5.0), V(0.45, -1.2, 5.0)],
  side: { z: 2.05, y: -0.12, r: 0.4 },
  paint: {
    seed: 1959, tape: ['#bcc2c5', '#bcc2c5'],
    top: (r, w) => {
      r.base(BARE);
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.line((c) => { for (const x of [0.5, 5.0]) c.lineTo(x, at(x, 0.02)); }, 0.34, RED);
    },
    under: (r) => r.base({ c: '#aeb5b9', r: 0.4, m: 0.5 }),
    flank: (r) => {
      r.base(BARE);
      panels(r, [2.9, 4.4, 6.2, 7.8, 9.6, 11.2, 12.8, 13.9], [-0.55, 0.1, 0.62]);
      r.fill((c) => { for (const [z, v] of [[4.3, 1.02], [6, 0.98], [15, 0.8]]) c.lineTo(z, v); c.lineTo(15, 4); c.lineTo(4.3, 4); }, RED); // red spine
      r.fill((c) => { c.moveTo(1.5, 0.55); c.lineTo(2.9, 0.72); c.lineTo(2.9, 4); c.lineTo(1.5, 4); }, { c: '#2b2f33', r: 0.8, m: 0 });
      r.text('ROYAL AIR FORCE', 10.1, 0.36, 0.3, INK);
      r.text('XS897', 12.9, -0.12, 0.34, INK);
      r.stain(12.8, 0, 1.8, 0, 0.8, '60,48,40', 0.5);
    },
    metal: (r) => { r.base(BARE); r.rect(0, -3, 0.2, 3, { c: '#8f979c', r: 0.3, m: 0.7 }); r.fill((c) => { c.moveTo(0.4, 0.4); c.lineTo(1.8, 0.58); c.lineTo(1.8, 4); c.lineTo(0.4, 4); }, { c: '#2b2f33', r: 0.8, m: 0 }); panels(r, [1.3], []); },
    vert: (r) => {
      r.base(RED);
      for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) if ((i + k) % 2) r.rect(12 + i * 0.42, 3.05 + k * 0.32, 12.42 + i * 0.42, 3.37 + k * 0.32, { c: WHITE, r: 0.45 }); // checks
      ['#b3282a', WHITE, '#24407c'].forEach((c, i) => r.rect(12.9 + i * 0.24, 1.75, 13.14 + i * 0.24, 2.35, { c, r: 0.45 }));
      r.rect(12.82, 1.69, 12.88, 2.41, { c: WHITE }); r.rect(13.62, 1.69, 13.68, 2.41, { c: WHITE });
    },
    horiz: (r) => r.base(BARE),
  },
  low: {
    hull: [[0, 0x8f979c], [0.25, bare], [0.9, shade], [2.8, bare], [5.4, shade], [8.6, bare], [11.6, shade], [13.6, dark]],
    wing: [bare, shade], under: shade, tailplane: bare, fin: red, rudder: [red],
  },
  fit: (b) => {
    b.rod(0.45, 0.02, 'inside', 'z', 0, 0, 0.005);
    b.fairing([ // radar in the shock cone
      { z: -0.62, w: 0.02, top: 0.02, mid: 0, bot: -0.02, kt: 2, kb: 2 }, { z: 0.0, w: 0.21, top: 0.21, mid: 0, bot: -0.21, kt: 2, kb: 2 }, { z: 0.6, w: 0.3, top: 0.3, mid: 0, bot: -0.3, kt: 2, kb: 2 },
    ], 0x3f4a44);
    b.rod(0.022, 1.7, 'steel', 'z', 0, -0.56, -0.55);
    b.fairing([ // fuel tank under the belly, with the cannon in front
      { z: 3.6, w: 0.12, top: -0.8, mid: -0.98, bot: -1.08, kt: 2, kb: 2 }, { z: 5.0, w: 0.56, top: -0.7, mid: -1.02, bot: -1.44, kt: 2.4, kb: 2.4 }, { z: 9.6, w: 0.58, top: -0.7, mid: -1.02, bot: -1.5, kt: 2.4, kb: 2.4 }, { z: 12.6, w: 0.12, top: -0.7, mid: -0.88, bot: -1.0, kt: 2, kb: 2 },
    ], bare);
    b.fairing([ // spine
      { z: 4.6, w: 0.3, top: 1.38, mid: 1.05, bot: 0.8, kt: 2, kb: 2 }, { z: 6.5, w: 0.3, top: 1.46, mid: 1.05, bot: 0.8, kt: 2, kb: 2 }, { z: 12.4, w: 0.16, top: 1.34, mid: 1.05, bot: 0.8, kt: 2, kb: 2 },
    ], red);
    nozzle(b, 0, 0.58, POST - 0.05, 0.6, 0.43, 0.36, 2.6); // one engine on top of the other
    nozzle(b, 0, -0.28, POST - 0.05, 0.6, 0.43, 0.36, 2.6);
    for (const s of [-1, 1] as const) {
      b.box(0.3, 0.12, 1.1, bare, s * 0.76, -0.5, 4.4);
      missile(b, s * 0.98, -0.52, 2.9, 3.1, 0.12, 0xe6e6e0); // Red Tops on the cheeks
      b.strut(V(s * 0.4, -0.8, 12.6), V(s * 0.72, -1.25, 13.6), 0.045, bare, 5); // ventral fins
      b.on(s);
      const p = b.at(0, s, 2.55, 0.42, true), y = p.y + 0.52; // tanks above the wing
      b.box(0.09, 0.5, 1.7, bare, p.x, p.y + 0.2, p.z + 0.2);
      const t = (dz: number, r: number) => ({ z: p.z + dz, w: r, top: y + r, mid: y, bot: y - r, kt: 2, kb: 2 });
      b.fairing([t(-2.3, 0.02), t(-1.4, 0.22), t(0.2, 0.31), t(1.9, 0.24), t(3.0, 0.03)], bare, p.x);
      for (const [w, h] of [[0.7, 0.02], [0.02, 0.6]]) b.box(w, h, 0.5, bare, p.x, y, p.z + 2.6);
      const q = b.at(0, s, 5.1, 0.05, true);
      b.rod(0.015, 0.8, 'steel', 'z', q.x, q.y, q.z - 0.3);
      b.on(0);
    }
  },
};
