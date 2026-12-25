import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, nozzle, sharp } from './parts';

/**
 * Lockheed F-104 Starfighter (1958): 6.63 m span, 16.7 m long. A long bare
 * tube with a J79 in it, a wing hardly bigger than a dining table and sharp
 * enough to cut, and the whole tailplane perched on top of the fin.
 */
const POST = 14.6, IN = 0.74;
const BARE = { c: '#b4babd', r: 0.34, m: 0.65 }, WHITE = '#e6e6e0', INK = '#1d1e20', NAVY = '#24406f', RED = '#a8301f';
const bare = 0xbac0c3, shade = 0xa7adb1, white = 0xe6e6e0, dark = 0x565d62;
const body = sections([
  { z: 0, w: 0.03, top: 0.03, mid: 0, bot: -0.03, kt: 2, kb: 2 },
  { z: 1.2, w: 0.27, top: 0.25, mid: 0, bot: -0.28, kt: 2, kb: 2 },
  { z: 2.6, w: 0.46, top: 0.44, mid: 0, bot: -0.5, kt: 2, kb: 2 },
  { z: 4.2, w: 0.56, top: 0.64, mid: 0, bot: -0.62, kt: 2, kb: 2 },
  { z: 6.0, w: 0.64, top: 0.82, mid: 0, bot: -0.66, kt: 2, kb: 2.2 },
  { z: 8.4, w: 0.76, top: 0.84, mid: 0, bot: -0.72, kt: 2, kb: 2.3 },
  { z: 11.0, w: 0.76, top: 0.78, mid: 0, bot: -0.72, kt: 2, kb: 2.2 },
  { z: 13.0, w: 0.64, top: 0.66, mid: 0, bot: -0.62, kt: 2, kb: 2 },
  { z: POST, w: 0.52, top: 0.54, mid: 0, bot: -0.52, kt: 2, kb: 2 },
]);
const duct = sections([
  { z: 5.75, w: 0.26, top: 0.42, mid: 0.02, bot: -0.4, kt: 2.2, kb: 2.2 },
  { z: 6.4, w: 0.31, top: 0.46, mid: 0.02, bot: -0.45, kt: 2.2, kb: 2.2 },
  { z: 8.6, w: 0.28, top: 0.46, mid: 0, bot: -0.46, kt: 2, kb: 2 },
  { z: 11.6, w: 0.05, top: 0.24, mid: 0, bot: -0.24, kt: 2, kb: 2 },
]);
const TIP = 3.05;
const W = cranked([[0.6, 7.6], [TIP - 0.12, 8.72], [TIP, 8.8]], [[0.6, 11.1], [TIP - 0.12, 10.42], [TIP, 10.36]], 0.42);

export const F104: Airframe = {
  key: 'f104', insignia: 'star47', scale: 0.9, offset: V(0, 1.2, -7.2), body, post: POST, metal: [0, 2.3], girth: 1.5, flex: true, modern: true,
  wings: [{
    ...W, y: 0.16, rise: -0.176, thick: 0.034, camber: 0.002, spars: [0.2, 0.76], taut: true, split: true,
    aileron: { x0: 1.7, x1: 2.85, chord: 0.45 }, top: { x: 2.05, f: 0.5, r: 0.34 }, under: { x: 2.05, f: 0.5, r: 0.34 }, sheet: 1024,
  }],
  pod: { at: duct, z0: 5.75, z1: 11.6, x: IN, girth: 0.9 },
  cockpit: { z: 4.05, half: 0.58, width: 0.34, depth: 0.8 },
  canopy: {
    frame: dark, frames: [3.45, 4.75],
    keys: [
      { z: 2.8, w: 0.18, top: 0.48, mid: 0.34, bot: 0.28, kt: 2.4, kb: 2 }, { z: 3.45, w: 0.36, top: 0.88, mid: 0.38, bot: 0.32, kt: 2.3, kb: 2 },
      { z: 4.1, w: 0.42, top: 1.06, mid: 0.42, bot: 0.36, kt: 2.1, kb: 2 }, { z: 4.8, w: 0.4, top: 1.03, mid: 0.48, bot: 0.4, kt: 2, kb: 2 }, { z: 5.7, w: 0.26, top: 0.88, mid: 0.6, bot: 0.5, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 14.9, y: 2.86, rudderY: 1.0, post: 14.25, rake: 0.3, thick: 0.11,
    elev: sharp([0.04, 13.75], [1.8, 14.62], [1.82, 15.52], [0.04, 15.75]),
    fin: sharp([10.8, 0.72], [11.9, 0.92], [13.72, 2.8], [15.66, 2.8], [15.52, 2.18], [14.98, 2.18], [14.3, 0.85], [14.3, 0.45]),
    rudder: sharp([14.27, 0.86], [14.95, 2.16], [15.5, 2.16], [15.15, 0.86]),
  },
  retract: { x: 1.0, y: -1.72, z: 8.7, r: 0.33, top: -0.5, door: bare, leg: 0.06, third: { y: -1.75, z: 4.6, r: 0.22, top: -0.5 } },
  muzzles: [V(-0.5, -0.1, 3.0)],
  side: { z: 12.3, y: 0.05, r: 0.27 },
  paint: {
    seed: 104, tape: [WHITE, '#b4babd'],
    top: (r) => r.base({ c: WHITE, r: 0.4 }), under: (r) => r.base({ c: '#a9b0b3', r: 0.42, m: 0.3 }),
    flank: (r) => {
      r.base(BARE);
      r.rect(2.2, 0.36, 3.6, 2, { c: '#3a4438', r: 0.8, m: 0 }); // anti-glare panel
      panels(r, [2.6, 3.4, 5.6, 7.4, 9.4, 11.2, 12.8, 13.9], [-0.42, 0.4]);
      r.text('U.S. AIR FORCE', 7.35, 0.62, 0.3, INK);
      r.text('FG-914', 4.35, -0.18, 0.26, INK);
      r.line((c) => { c.moveTo(13.35, -2); c.lineTo(13.35, 2); }, 0.05, { c: RED, r: 0.5, m: 0 });
      r.stain(13.7, 0, 1.2, 0, 0.7, '60,48,40', 0.5);
    },
    metal: (r) => { r.base({ c: '#c9cbc6', r: 0.45, m: 0 }); r.rect(1.75, -2, 3, 2, BARE); r.rect(1.75, 0.2, 3, 2, { c: '#3a4438', r: 0.8, m: 0 }); panels(r, [1.76], []); },
    pod: (r) => { r.base(BARE); r.rect(5, -2, 5.95, 2, { c: '#3d4347', r: 0.5, m: 0.2 }); panels(r, [6.0, 7.6, 9.4], []); r.fill((c) => { c.moveTo(6.2, -0.05); c.lineTo(6.65, -0.3); c.lineTo(6.65, 0.2); }, { c: RED, r: 0.5, m: 0 }); },
    vert: (r) => {
      r.base(BARE);
      r.fill((c) => { c.moveTo(12.6, 1.9); c.lineTo(16, 1.9); c.lineTo(16, 2.4); c.lineTo(13.1, 2.4); }, { c: NAVY, r: 0.5, m: 0 });
      r.fill((c) => { for (let i = 0; i < 4; i++) { const z = 13.75 + i * 0.36, v = 2.15; for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? 0.055 : 0.14; if (k) c.lineTo(z + q * Math.cos(a), v + q * Math.sin(a)); else c.moveTo(z + q * Math.cos(a), v + q * Math.sin(a)); } c.closePath(); } }, { c: WHITE, r: 0.5, m: 0 });
      r.text('60914', 13.5, 1.32, 0.32, INK);
    },
    horiz: (r) => r.base({ c: WHITE, r: 0.42 }),
  },
  low: {
    hull: [[0, 0xc9cbc6], [1.75, shade], [2.6, bare], [4.2, shade], [6.0, bare], [8.4, shade], [11.0, bare], [13.0, dark]],
    wing: [white, 0xd6d7d2], under: shade, tailplane: white, fin: bare, rudder: [0x24406f],
  },
  fit: (b) => {
    b.rod(0.018, 1.3, 'steel', 'z', 0, 0, -0.6);
    b.fairing([ // spine
      { z: 5.4, w: 0.2, top: 0.96, mid: 0.76, bot: 0.6, kt: 2, kb: 2 }, { z: 6.8, w: 0.2, top: 0.98, mid: 0.74, bot: 0.55, kt: 2, kb: 2 }, { z: 11.6, w: 0.08, top: 0.9, mid: 0.7, bot: 0.5, kt: 2, kb: 2 },
    ], bare);
    b.blob(0.1, 0.075, 0.9, white, 0, 2.86, 14.7); // bullet where the tailplane pivots
    b.strut(V(0, -0.55, 11.3), V(0, -0.98, 13.0), 0.05, bare, 5); // ventral fin
    nozzle(b, 0, 0, POST, 0.75, 0.5, 0.4, 4.2);
    b.box(0.03, 0.09, 0.9, 'gun', -0.5, -0.1, 3.4);
    for (const s of [-1, 1] as const) {
      // ---- inlet with its half-cone shock body
      const x = s * IN;
      b.fairing([{ z: 5.05, w: 0.02, top: 0.03, mid: 0.01, bot: -0.02, kt: 2, kb: 2 }, { z: 5.8, w: 0.17, top: 0.27, mid: 0.01, bot: -0.25, kt: 2, kb: 2 }], dark, x - s * 0.06);
      for (const [y, h] of [[0.32, 0.12], [-0.3, 0.12]]) b.box(0.3, h, 0.02, 'inside', x, y, 5.76);
      b.box(0.08, 0.6, 0.02, 'inside', x + s * 0.18, 0.01, 5.77);
      b.on(s);
      // ---- tip tank
      const p = b.at(0, s, TIP - 0.03, 0.5, true), y = p.y - 0.02, t = (z: number, r: number) => ({ z, w: r, top: y + r, mid: y, bot: y - r, kt: 2, kb: 2 });
      b.fairing([t(6.7, 0.02), t(7.4, 0.17), t(8.3, 0.25), t(10.2, 0.25), t(11.5, 0.15), t(12.4, 0.03)], bare, s * (TIP + 0.2));
      b.rod(0.255, 0.3, 0x24406f, 'z', s * (TIP + 0.2), y, 8.5);
      b.box(0.9, 0.018, 0.55, bare, s * (TIP + 0.2), y, 11.75);
      b.box(0.018, 0.5, 0.5, bare, s * (TIP + 0.2), y, 11.75);
      b.on(0);
    }
  },
};
