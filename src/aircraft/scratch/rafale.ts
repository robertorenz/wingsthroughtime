import { belly, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, sharp } from './parts';

/**
 * Dassault Rafale C (2001): 10.9 m span, 15.3 m long. Everything flows: rounded
 * intakes tucked under the shoulders, a delta wing with small foreplanes right
 * above its roots, one tall fin, and a refuelling probe that never folds away.
 */
const POST = 13.8, PIPE = 0.46, IN = 0.74;
const TOP = '#75818a', PALE = '#8f9aa1', DARK = '#57636b', INK = '#2b3238', RED = '#a8413a';
const top = 0x7a868f, dark = 0x6c7881, pale = 0x949fa6, deep = 0x57636b;
const body = sections([
  { z: 0, w: 0.03, top: -0.09, mid: -0.12, bot: -0.15, kt: 2, kb: 2 },
  { z: 0.9, w: 0.29, top: 0.16, mid: -0.1, bot: -0.37, kt: 2, kb: 2 },
  { z: 2.3, w: 0.5, top: 0.46, mid: -0.04, bot: -0.56, kt: 2, kb: 2 },
  { z: 3.9, w: 0.62, top: 0.82, mid: 0, bot: -0.62, kt: 1.9, kb: 2.3 },
  { z: 5.6, w: 0.74, top: 1.04, mid: 0, bot: -0.66, kt: 1.8, kb: 2.8 },
  { z: 7.8, w: 0.92, top: 0.98, mid: 0, bot: -0.7, kt: 1.8, kb: 3.4 },
  { z: 10.6, w: 1.02, top: 0.8, mid: 0, bot: -0.66, kt: 1.9, kb: 3.2 },
  { z: 12.6, w: 0.98, top: 0.6, mid: 0, bot: -0.54, kt: 2.3, kb: 2.8 },
  { z: POST, w: 0.92, top: 0.47, mid: 0, bot: -0.46, kt: 2.8, kb: 2.8 },
]);
const duct = sections([
  { z: 5.15, w: 0.33, top: 0.06, mid: -0.42, bot: -0.92, kt: 3.4, kb: 2.2 },
  { z: 5.8, w: 0.4, top: 0.12, mid: -0.42, bot: -0.98, kt: 3.4, kb: 2.3 },
  { z: 8.0, w: 0.42, top: 0.12, mid: -0.38, bot: -0.92, kt: 3, kb: 2.5 },
  { z: 11.0, w: 0.3, top: 0.1, mid: -0.24, bot: -0.7, kt: 2.4, kb: 2.4 },
  { z: 13.0, w: 0.05, top: 0.05, mid: -0.12, bot: -0.4, kt: 2, kb: 2 },
]);
const W = cranked([[0.75, 5.7], [1.35, 6.9], [4.95, 11.2], [5.3, 11.95]], [[0.75, 12.95], [4.95, 12.85], [5.3, 12.75]], 0.42);
const C = cranked([[0.55, 4.55], [1.95, 6.05], [2.12, 6.4]], [[0.55, 6.15], [1.95, 6.75], [2.12, 6.7]], 0.3);

export const RAFALE: Airframe = {
  key: 'rafale', insignia: 'french', scale: 0.9, offset: V(0, 1.42, -6.4), body, post: POST, metal: [0, 1.4], girth: 1.75, flex: true, modern: true,
  wings: [
    { ...W, chord: 6.4, y: -0.02, rise: -0.03, thick: 0.045, camber: 0.003, spars: [0.14, 0.76], taut: true,
      aileron: { x0: 1.7, x1: 4.8, chord: 0.7 }, top: { x: 3.4, f: 0.58, r: 0.4 }, under: { x: 3.4, f: 0.58, r: 0.4 }, sheet: 2048 },
    { ...C, y: 0.5, rise: -0.02, thick: 0.05, camber: 0, spars: [], taut: true, sheet: 512 }, // foreplanes
  ],
  pod: { at: duct, z0: 5.15, z1: 13.0, x: IN, girth: 1.1 },
  cockpit: { z: 3.4, half: 0.58, width: 0.35, depth: 0.8 },
  canopy: {
    frame: deep, blown: true, frames: [2.72, 2.9],
    keys: [
      { z: 1.95, w: 0.15, top: 0.44, mid: 0.3, bot: 0.24, kt: 2.2, kb: 2 }, { z: 2.7, w: 0.36, top: 0.98, mid: 0.36, bot: 0.3, kt: 2.1, kb: 2 },
      { z: 3.45, w: 0.43, top: 1.28, mid: 0.44, bot: 0.36, kt: 2, kb: 2 }, { z: 4.2, w: 0.41, top: 1.27, mid: 0.56, bot: 0.46, kt: 2, kb: 2 }, { z: 5.2, w: 0.26, top: 1.08, mid: 0.72, bot: 0.62, kt: 1.9, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 13, y: 0, rudderY: 0.85, post: 13.0, rake: 0.17, thick: 0.1,
    fin: sharp([8.0, 0.78], [9.2, 1.15], [12.1, 3.75], [13.55, 3.75], [13.0, 0.8], [13.0, 0.4], [8.0, 0.4]),
    rudder: sharp([13.02, 0.84], [13.43, 3.2], [14.15, 3.2], [13.85, 0.84]),
  },
  retract: { x: 1.3, y: -1.72, z: 8.9, r: 0.38, top: -0.6, door: pale, leg: 0.06, third: { y: -1.75, z: 4.3, r: 0.26, top: -0.5 } },
  muzzles: [V(0.98, -0.02, 5.6)],
  side: { z: 4.55, y: 0.12, r: 0.24 },
  paint: {
    seed: 2001, tape: [TOP, PALE],
    top: (r, w) => {
      r.base({ c: TOP, r: 0.58 });
      if (w.tip < 3) return;
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.line((c) => { for (const x of [1.4, 4.95]) c.lineTo(x, at(x, 0.02)); }, 0.13, { c: DARK });
      r.line((c) => { c.moveTo(3.2, at(3.2, 0.9)); c.lineTo(3.2, at(3.2, 1)); }, 0.03, { c: INK });
    },
    under: (r) => r.base({ c: PALE, r: 0.58 }),
    flank: (r) => {
      r.base({ c: TOP, r: 0.58 });
      belly(r, body, PALE, 0.22);
      panels(r, [2.3, 4.95, 7.4, 9.0, 10.6, 12.2], [-0.35, 0.5]);
      r.text('4-GA', 9.7, 0.34, 0.34, INK);
      r.fill((c) => { c.moveTo(2.05, -0.3); c.lineTo(2.2, -0.18); c.lineTo(2.05, -0.06); }, { c: RED });
      r.stain(12.2, 0, 1.6, 0, 0.6, '34,30,26', 0.4);
    },
    metal: (r) => { r.base({ c: '#66727a', r: 0.5 }); r.rect(1.32, -2, 3, 2, { c: DARK }); },
    pod: (r) => {
      r.base({ c: TOP, r: 0.58 });
      belly(r, duct, PALE, 0.42);
      r.rect(5.1, -2, 5.24, 2, { c: DARK });
      r.fill((c) => { c.moveTo(5.5, -0.02); c.lineTo(5.85, -0.18); c.lineTo(5.85, 0.14); }, { c: RED });
      panels(r, [6.1, 7.4, 8.8, 10.2], []);
    },
    vert: (r) => {
      r.base({ c: TOP, r: 0.58 });
      ['#33507f', '#d9d6cc', RED].forEach((c, i) => r.fill((k) => { const z = 13.02 + i * 0.27; k.moveTo(z, 0.8); k.lineTo(z + 0.42, 3.25); k.lineTo(z + 0.7, 3.25); k.lineTo(z + 0.28, 0.8); }, { c, r: 0.6 })); // rudder in the national colours, muted
      r.fill((c) => { c.moveTo(11.8, 2.75); c.lineTo(12.15, 2.3); c.lineTo(12.5, 2.75); c.lineTo(12.15, 3.2); }, { c: '#c9a43c', r: 0.6 });
      r.text('113', 11.6, 1.45, 0.34, INK);
      r.rect(8, 3.5, 15, 4, { c: DARK });
    },
    horiz: (r) => r.base({ c: TOP }),
  },
  low: {
    hull: [[0, deep], [1.4, top], [2.8, dark], [4.4, top], [6.2, dark], [8.4, top], [10.6, dark], [12.6, deep]], belly: pale,
    pod: [[5.15, deep], [5.35, top], [8.0, dark]],
    wing: [top, dark], under: pale, tailplane: top, fin: top, rudder: [0x33507f, 0xd9d6cc, 0xa8413a],
  },
  fit: (b) => {
    b.rod(0.014, 0.8, 'steel', 'z', 0, -0.12, -0.38);
    b.strut(V(0.32, 0.36, 2.3), V(0.42, 0.62, 1.75), 0.05, top); // refuelling probe, fixed for good
    b.strut(V(0.42, 0.62, 1.75), V(0.42, 0.66, 0.7), 0.042, top);
    b.blob(0.05, 0.05, 0.14, 'steel', 0.42, 0.66, 0.62);
    for (const x of [-0.17, 0.02]) b.blob(0.1, 0.1, 0.16, 'glass', x, 0.48, 1.95); // the two eyes of the infra-red and television sight
    b.fairing([ // spine
      { z: 4.7, w: 0.26, top: 1.14, mid: 0.9, bot: 0.7, kt: 2, kb: 2 }, { z: 7.0, w: 0.26, top: 1.16, mid: 0.9, bot: 0.7, kt: 2, kb: 2 }, { z: 12.4, w: 0.12, top: 0.86, mid: 0.66, bot: 0.5, kt: 2, kb: 2 },
    ], top);
    b.fairing([ // warning gear at the top of the fin
      { z: 11.7, w: 0.03, top: 3.62, mid: 3.58, bot: 3.54, kt: 2, kb: 2 }, { z: 12.4, w: 0.11, top: 3.7, mid: 3.58, bot: 3.46, kt: 2, kb: 2 }, { z: 13.9, w: 0.1, top: 3.69, mid: 3.58, bot: 3.47, kt: 2, kb: 2 },
    ], dark);
    const t = (z: number, r: number, y: number) => ({ z, w: r, top: y + r, mid: y, bot: y - r, kt: 2, kb: 2 });
    b.box(0.1, 0.24, 1.6, pale, 0, -0.78, 8.0);
    b.fairing([t(5.4, 0.02, -1.14), t(6.4, 0.24, -1.14), t(8.4, 0.3, -1.14), t(10.2, 0.2, -1.14), t(11.2, 0.03, -1.14)], pale);
    for (const s of [-1, 1] as const) {
      nozzle(b, s * PIPE, 0, POST, 0.7, 0.42, 0.33, 2.6);
      b.blob(0.26, 0.4, 0.02, 'inside', s * (IN + 0.02), -0.42, 5.14);
      b.box(0.05, 0.8, 0.5, top, s * 0.5, -0.36, 5.05); // splitter
      b.on(s);
      for (const [x, len, r] of [[2.5, 3.4, 0.09], [3.8, 3.1, 0.08]] as const) {
        const p = b.at(0, s, x, 0.4, false);
        b.box(0.08, 0.28, 1.4, pale, p.x, p.y - 0.1, p.z + 0.1);
        missile(b, p.x, p.y - 0.3, p.z - len * 0.52, len, r);
      }
      const e = b.at(0, s, 5.28, 0.5, true); // MICA on the wingtip rail
      b.box(0.08, 0.08, 1.9, dark, e.x + s * 0.03, e.y, e.z);
      missile(b, e.x + s * 0.15, e.y, e.z - 1.9, 3.1, 0.08);
      b.on(0);
    }
  },
};
