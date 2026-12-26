import { type Airframe } from './assemble';
import { V, sections } from './kit';
import type { Region } from './paint';
import { cranked, fanPod, oval, pane, seams, sharp } from './parts';

/**
 * Airbus BelugaXL (2020): 60.3 m span, 63.1 m long. An airliner with a hall on
 * its back, wide enough for two wings of an A350 side by side. The workers voted
 * for the paint: the eyes and the smile of a white whale.
 */
const POST = 60.6, Y = -1.7, RISE = 0.1, ENG = 9.4, LE = 21.6, SLOPE = 0.62, TIP = 30.15;
const WHITE = '#f3f5f4', BLUE = '#1f5f9e', DEEP = '#153f6e', SKY = '#6fa8cf', BARE = '#bcc3c7', INK = '#1d2830';
const white = 0xf3f5f4, shade = 0xe2e7e8, blue = 0x1f5f9e, deep = 0x153f6e, bare = 0xbcc3c7, WINDOW = 0x1f2930;
const body = sections([
  oval(0, 0.25, -0.75, -1.3, -1.05), oval(1.1, 1.35, 0.1, -2.05, -0.95), oval(3.0, 2.25, 1.15, -2.65, -0.6), oval(5.2, 2.72, 2.1, -2.8, -0.2), oval(7.0, 3.15, 4.5, -2.82, 0.5), oval(9.4, 3.95, 6.5, -2.82, 1.5), oval(13, 4.4, 7.3, -2.82, 2.1, 2, 2.1),
  oval(37, 4.4, 7.3, -2.82, 2.1, 2, 2.1), oval(45, 3.5, 6.9, -1.5, 2.4), oval(53, 1.9, 5.7, 0.5, 2.9), oval(POST, 0.35, 4.3, 2.4, 3.3),
]);
const lead = (x: number): number => LE + x * SLOPE;
const W = cranked([[0, LE], [28.8, lead(28.8)], [TIP, lead(TIP) + 1.0]], [[0, 33.6], [9.6, 34.2], [28.8, 41.8], [TIP, 42.3]], 1.8);
/** Where the blue of the back meets the white. */
const wave = (z: number): number => 4.6 + 0.9 * Math.sin((z - 12) / 7) - Math.max(0, (z - 40) / 20) * 2.6;
const face = (r: Region): void => {
  r.line((c) => { c.moveTo(1.5, -1.15); c.quadraticCurveTo(4.2, -2.1, 6.6, -1.35); c.quadraticCurveTo(7.8, -0.9, 8.3, 0.1); }, 0.22, { c: INK, r: 0.35 }); // the smile
  r.line((c) => { c.moveTo(7.75, 0.0); c.quadraticCurveTo(8.3, 0.3, 8.85, 0.0); }, 0.16, { c: INK, r: 0.35 });
  r.fill((c) => c.ellipse(8.4, 1.75, 0.62, 0.72, 0, 0, 7), { c: INK, r: 0.25 });
  r.fill((c) => c.ellipse(8.22, 2.02, 0.2, 0.22, 0, 0, 7), { c: WHITE, r: 0.25 });
  r.line((c) => { c.moveTo(7.6, 2.75); c.quadraticCurveTo(8.4, 3.15, 9.2, 2.65); }, 0.14, { c: INK, r: 0.35 });
};

export const BELUGA: Airframe = {
  key: 'beluga', insignia: 'star43', scale: 0.235, offset: V(0, 0.4, -7.2), body, post: POST, metal: [0, 1.2], girth: 8, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: Y, rise: RISE, thick: 0.1, camber: 0.008, spars: [0.2, 0.7], taut: true, split: true, cuts: [3.3, ...W.cuts, 20],
    aileron: { x0: 21, x1: 28.2, chord: 1.0 }, sheet: 2048,
  }],
  cockpit: { z: 5, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 57.4, y: 3.5, rudderY: 6.0, post: 57.6, rake: 0.26, thick: 0.5,
    elev: sharp([0.5, 52.6], [9.6, 58.0], [9.9, 59.6], [9.5, 60.0], [0.5, 57.4]),
    fin: sharp([43.5, 6.0], [47.6, 7.2], [55.2, 14.0], [61.95, 14.0], [61.9, 13.92], [59.66, 13.92], [57.55, 5.9], [56.4, 4.2]),
    rudder: sharp([57.66, 6.0], [59.7, 13.9], [61.9, 13.9], [60.4, 6.0]),
  },
  retract: {
    x: 5.3, y: -5.0, z: 31.2, r: 0.7, top: -1.8, door: bare, leg: 0.28, third: { y: -5.0, z: 6.6, r: 0.52, top: -2.5 },
    more: [{ x: 5.3, y: -5.0, z: 33.0, r: 0.7, top: -1.8 }],
  },
  muzzles: [V(-4.6, -1.8, 20), V(4.6, -1.8, 20)],
  paint: {
    seed: 330, tape: [BARE, BARE],
    top: (r, w) => {
      r.base({ c: '#c8ced1', r: 0.36, m: 0.3 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const [f, d] of [[0.1, 0.06], [0.72, 0.08]] as const) r.line((c) => { for (const x of [4.6, 9.6, 28.6]) c.lineTo(x, at(x, f)); }, d, { c: 'rgba(20,24,28,0.42)' });
      r.line((c) => { for (const x of [4.6, 28.8]) c.lineTo(x, at(x, 0.015)); }, 0.3, { c: '#e8ebec', m: 0.7, r: 0.22 });
    },
    under: (r) => r.base({ c: '#c1c7ca', r: 0.4, m: 0.3 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.3 });
      r.fill((c) => { c.moveTo(16, 12); for (let z = 16; z <= 62; z += 0.5) c.lineTo(z, z < 22 ? 9.6 - ((z - 16) / 6) * (9.6 - wave(22)) : wave(z)); c.lineTo(62, 12); }, { c: SKY, r: 0.32 });
      r.fill((c) => { c.moveTo(19, 12); for (let z = 19; z <= 62; z += 0.5) c.lineTo(z, z < 26 ? 10 - ((z - 19) / 7) * (10 - wave(26) - 0.9) : wave(z) + 0.9); c.lineTo(62, 12); }, { c: BLUE, r: 0.32 });
      seams(r, [12.6, 18, 24, 30, 36, 42, 48], [-1.9]);
      r.line((c) => { c.moveTo(6.4, 2.6); c.lineTo(9.6, 2.9); c.lineTo(12.6, 2.0); c.lineTo(12.6, 9); }, 0.08, { c: 'rgba(20,24,28,0.4)' }); // the great front door
      r.text('WINGS THROUGH TIME', 24.4, 1.7, 1.5, DEEP);
      face(r);
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.3 }); },
    vert: (r) => {
      r.base({ c: BLUE, r: 0.33 });
      r.fill((c) => { c.moveTo(42, 8); c.quadraticCurveTo(53, 8.6, 63, 13); c.lineTo(63, 11.2); c.quadraticCurveTo(54, 7.4, 42, 6.6); }, { c: SKY, r: 0.35 });
      r.fill((c) => { c.moveTo(42, 6.4); c.quadraticCurveTo(54, 7.2, 63, 10.8); c.lineTo(63, 10.2); c.quadraticCurveTo(54, 6.6, 42, 6.0); }, { c: WHITE, r: 0.35 });
    },
    horiz: (r) => { r.base({ c: '#c8ced1', r: 0.36, m: 0.3 }); r.line((c) => { c.moveTo(0.8, -56.4); c.lineTo(9.4, -59.0); }, 0.08, { c: 'rgba(20,24,28,0.42)' }); },
  },
  low: {
    hull: [[0, white], [1.1, white], [3.0, white], [5.2, shade], [7.0, white], [9.4, shade], [13, white], [20, shade], [26, white], [32, shade], [37, white], [45, shade], [53, white]],
    art: [
      { z: [7.0, 9.4], pts: [[7.8, 1.2], [8.8, 1.2], [8.95, 1.75], [8.75, 2.4], [7.9, 2.4], [7.7, 1.75]], color: 0x1d2830 },
      { z: [3.0, 5.2], pts: [[3.05, -1.75], [5.18, -1.75], [5.18, -1.45], [3.05, -1.4]], color: 0x1d2830 }, { z: [5.2, 7.0], pts: [[5.22, -1.75], [6.98, -1.2], [6.98, -0.85], [5.22, -1.45]], color: 0x1d2830 }, { z: [7.0, 9.4], pts: [[7.02, -1.2], [8.3, 0], [8.0, 0.1], [7.02, -0.85]], color: 0x1d2830 },
      ...([[20, 26], [26, 32], [32, 37], [37, 45], [45, 53]] as [number, number][]).map((z) => ({ z, pts: [[z[0], wave(z[0])], [z[1], wave(z[1])], [z[1], wave(z[1]) + 1.1], [z[0], wave(z[0]) + 1.1]] as [number, number][], color: blue })),
    ],
    wing: [0xc9cfd2, 0xbbc2c6], under: bare, tailplane: 0xc9cfd2, fin: blue, rudder: [deep],
  },
  fit: (b) => {
    b.facets([...pane(body, 2.6, 3.8, 0.04, 0.44), ...pane(body, 2.75, 4.0, 0.52, 0.92), ...pane(body, 3.3, 4.4, 1.0, 1.24)], WINDOW);
    b.fairing([oval(19.4, 1.0, -1.9, -2.84, -2.5), oval(23, 3.6, -1.1, -3.3, -2.2), oval(33.6, 3.6, -1.1, -3.3, -2.2), oval(39.4, 1.0, -1.7, -2.5, -2.2)], bare);
    b.fairing([oval(POST - 0.6, 0.3, 4.3, 2.6, 3.4), oval(62.4, 0.08, 3.7, 3.3, 3.5)], shade);
    for (const s of [-1, 1] as const) {
      b.on(s);
      const wy = Y + RISE * ENG;
      fanPod(b, s * ENG, wy - 2.0, lead(ENG) - 5.0, 1.06, wy, blue, bare, shade);
      const tx = s * 8.7; // extra fins on the tailplane
      b.facets([-0.09, 0.09].map((o) => { const q = ([[56.4, 3.3], [58.0, 6.6], [59.7, 6.6], [60.1, 3.3], [59.4, 1.7], [57.6, 1.7]] as const).map(([z, y]) => V(tx + o, y, z)); return o > 0 ? q.reverse() : q; }), blue);
      for (const x of [6.8, 13, 18.6]) { const p = b.at(0, s, x, 0.9, false); b.blob(0.22, 0.32, 1.8, 0xbbc2c6, p.x, p.y - 0.24, p.z); }
      const w = b.at(0, s, 29.6, 0.1, true); // winglet
      b.facets([[V(w.x, w.y, w.z), V(w.x + s * 0.5, w.y + 1.7, w.z + 1.7), V(w.x + s * 0.5, w.y + 1.7, w.z + 2.5), V(w.x, w.y, w.z + 1.9)], [V(w.x, w.y, w.z + 1.9), V(w.x + s * 0.5, w.y + 1.7, w.z + 2.5), V(w.x + s * 0.5, w.y + 1.7, w.z + 1.7), V(w.x, w.y, w.z)]], blue);
      b.blob(0.18, 0.14, 0.34, s < 0 ? 0xb0202a : 0x2f8f56, w.x, w.y, w.z + 0.2);
      b.on(0);
    }
  },
};
