import { belly, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, sharp } from './parts';

/**
 * Eurofighter Typhoon (2003): 10.95 m span, 15.96 m long. A cropped delta
 * steered by canards far forward, two EJ200s breathing through one smiling
 * intake under the chin, and a single tall fin.
 */
const POST = 14.1, PIPE = 0.47;
const TOP = '#8b959b', PALE = '#a3adb2', DARK = '#6d777e', INK = '#2f373c';
const top = 0x909aa0, dark = 0x838d93, pale = 0xa8b2b7, deep = 0x6d777e;
const body = sections([
  { z: 0, w: 0.03, top: 0.03, mid: 0, bot: -0.03, kt: 2, kb: 2 },
  { z: 0.9, w: 0.28, top: 0.24, mid: 0, bot: -0.28, kt: 2, kb: 2 },
  { z: 2.3, w: 0.5, top: 0.48, mid: 0, bot: -0.5, kt: 2, kb: 2 },
  { z: 3.9, w: 0.64, top: 0.8, mid: 0, bot: -0.62, kt: 1.9, kb: 2.2 },
  { z: 5.6, w: 0.78, top: 1.02, mid: 0, bot: -0.7, kt: 1.8, kb: 2.8 },
  { z: 7.6, w: 0.98, top: 0.98, mid: 0, bot: -0.82, kt: 1.8, kb: 3.4 },
  { z: 10.6, w: 1.08, top: 0.82, mid: 0, bot: -0.78, kt: 1.9, kb: 3.2 },
  { z: 12.8, w: 1.0, top: 0.62, mid: 0, bot: -0.6, kt: 2.3, kb: 2.8 },
  { z: POST, w: 0.94, top: 0.48, mid: 0, bot: -0.48, kt: 2.8, kb: 2.8 },
]);
const W = cranked([[0.8, 5.9], [5.15, 11.7], [5.47, 12.3]], [[0.8, 13.0], [5.15, 13.15], [5.47, 13.05]], 0.42);
const C = cranked([[0.45, 2.95], [1.75, 4.6], [1.95, 4.95]], [[0.45, 4.35], [1.75, 5.1], [1.95, 5.15]], 0.3);

export const TYPHOON: Airframe = {
  key: 'typhoon', insignia: 'rafPale', scale: 0.88, offset: V(0, 1.2, -6.5), body, post: POST, metal: [0, 1.5], girth: 1.75, flex: true, modern: true,
  wings: [
    { ...W, chord: 7.1, y: -0.28, rise: -0.015, thick: 0.045, camber: 0.003, spars: [0.12, 0.76], taut: true,
      aileron: { x0: 1.6, x1: 4.9, chord: 0.75 }, top: { x: 3.5, f: 0.55, r: 0.46 }, under: { x: 3.5, f: 0.55, r: 0.46 }, sheet: 2048 },
    { ...C, y: 0.2, rise: -0.2, thick: 0.05, camber: 0, spars: [], taut: true, sheet: 512 }, // canards
  ],
  cockpit: { z: 3.45, half: 0.6, width: 0.35, depth: 0.8 },
  canopy: {
    frame: deep, blown: true, frames: [2.75, 4.35],
    keys: [
      { z: 1.95, w: 0.14, top: 0.45, mid: 0.34, bot: 0.28, kt: 2.2, kb: 2 }, { z: 2.7, w: 0.36, top: 0.98, mid: 0.38, bot: 0.32, kt: 2.1, kb: 2 },
      { z: 3.5, w: 0.44, top: 1.3, mid: 0.46, bot: 0.38, kt: 2, kb: 2 }, { z: 4.35, w: 0.42, top: 1.28, mid: 0.56, bot: 0.46, kt: 2, kb: 2 }, { z: 5.3, w: 0.26, top: 1.06, mid: 0.7, bot: 0.6, kt: 1.9, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 13, y: 0, rudderY: 0.85, post: 13.2, rake: 0.2, thick: 0.1,
    fin: sharp([8.6, 0.7], [9.6, 1.1], [12.6, 4.0], [13.95, 4.0], [13.9, 3.55], [13.2, 0.8], [13.2, 0.4], [8.6, 0.4]),
    rudder: sharp([13.18, 0.84], [13.88, 3.56], [14.7, 3.56], [14.35, 0.84]),
  },
  side: { z: 6.6, y: 0.22, r: 0.3 },
  retract: { x: 1.75, y: -2.0, z: 9.2, r: 0.4, top: -0.4, door: pale, leg: 0.06, third: { y: -2.0, z: 4.6, r: 0.27, top: -0.7 } },
  muzzles: [V(0.8, -0.05, 5.0), V(-0.8, -0.05, 5.0)],
  paint: {
    seed: 2003, tape: [TOP, PALE],
    top: (r, w) => {
      r.base({ c: TOP, r: 0.58 });
      if (w.tip < 3) return;
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.line((c) => { for (const x of [0.9, 5.1]) c.lineTo(x, at(x, 0.03)); }, 0.12, { c: DARK });
    },
    under: (r) => r.base({ c: PALE, r: 0.58 }),
    flank: (r) => {
      r.base({ c: TOP, r: 0.58 });
      belly(r, body, PALE, 0.3);
      panels(r, [2.4, 5.2, 7.7, 9.2, 10.8, 12.4], [-0.35, 0.5]);
      r.text('ZK 349', 10.0, 0.02, 0.24, INK);
      r.rect(5.9, 0.42, 7.3, 0.46, { c: DARK, a: 0.6 });
      r.stain(12.4, 0, 1.6, 0, 0.6, '34,30,26', 0.4);
    },
    metal: (r) => { r.base({ c: '#7b858b', r: 0.5 }); r.rect(1.42, -2, 3, 2, { c: DARK }); },
    vert: (r) => {
      r.base({ c: TOP, r: 0.58 });
      r.fill((c) => { c.moveTo(11.0, 2.35); c.lineTo(15, 2.35); c.lineTo(15, 2.95); c.lineTo(11.6, 2.95); }, { c: '#24365f', r: 0.6 });
      r.fill((c) => { for (let i = 0; i < 5; i++) { const z = 12.1 + i * 0.5; c.moveTo(z, 2.4); c.lineTo(z + 0.24, 2.65); c.lineTo(z, 2.9); c.lineTo(z - 0.24, 2.65); c.closePath(); } }, { c: '#d6b04a', r: 0.6 });
      r.text('XI', 12.7, 3.28, 0.5, INK);
      r.rect(11.9, 1.45, 12.2, 1.85, { c: '#a8605a' }); r.rect(12.2, 1.45, 12.5, 1.85, { c: '#5b6f93' });
    },
    horiz: (r) => r.base({ c: TOP }),
  },
  low: {
    hull: [[0, deep], [1.5, top], [2.9, dark], [4.6, top], [6.4, dark], [8.6, top], [10.8, dark], [12.8, deep]], belly: pale,
    wing: [top, dark], under: pale, tailplane: top, fin: top, rudder: [dark],
  },
  fit: (b) => {
    b.rod(0.016, 0.9, 'steel', 'z', 0, 0, -0.4);
    // The chin intake: two square mouths side by side, the lower lip curved like a smile.
    b.fairing([
      { z: 4.75, w: 0.8, top: -0.56, mid: -0.8, bot: -1.24, kt: 8, kb: 3 }, { z: 5.3, w: 0.86, top: -0.45, mid: -0.8, bot: -1.32, kt: 8, kb: 3.2 },
      { z: 7.6, w: 0.92, top: -0.3, mid: -0.7, bot: -1.2, kt: 6, kb: 3.4 }, { z: 10.4, w: 0.9, top: -0.2, mid: -0.5, bot: -0.92, kt: 4, kb: 3 }, { z: 12.6, w: 0.5, top: -0.2, mid: -0.4, bot: -0.62, kt: 3, kb: 3 },
    ], pale);
    b.box(1.36, 0.34, 0.03, 'inside', 0, -0.76, 4.735);
    b.box(1.02, 0.24, 0.03, 'inside', 0, -1.02, 4.735);
    b.box(0.07, 0.62, 0.3, top, 0, -0.88, 4.8);
    b.fairing([ // cooling intake at the foot of the fin
      { z: 8.1, w: 0.13, top: 1.16, mid: 1.02, bot: 0.9, kt: 3, kb: 3 }, { z: 9.0, w: 0.17, top: 1.2, mid: 1.0, bot: 0.8, kt: 2.6, kb: 3 }, { z: 11.6, w: 0.1, top: 0.98, mid: 0.8, bot: 0.6, kt: 2, kb: 2 },
    ], top);
    b.box(0.2, 0.18, 0.02, 'inside', 0, 1.03, 8.09);
    b.blob(0.13, 0.13, 0.2, 'glass', -0.3, 0.52, 2.0); // infra-red search eye beside the windscreen
    for (const s of [-1, 1] as const) {
      nozzle(b, s * PIPE, 0, POST, 0.75, 0.43, 0.34, 2.6);
      missile(b, s * 0.98, -0.95, 7.0, 3.5, 0.09); // half-buried Meteors
      b.on(s);
      for (const [x, len, r] of [[2.4, 3.6, 0.09], [3.9, 2.9, 0.08]] as const) {
        const p = b.at(0, s, x, 0.35, false);
        b.box(0.08, 0.3, 1.5, pale, p.x, p.y - 0.1, p.z + 0.2);
        missile(b, p.x, p.y - 0.3, p.z - len * 0.5, len, r);
      }
      const e = b.at(0, s, 5.42, 0.5, true); // defensive-aids pod on each wingtip
      b.fairing([
        { z: e.z - 1.5, w: 0.02, top: e.y + 0.02, mid: e.y, bot: e.y - 0.02, kt: 2, kb: 2 }, { z: e.z - 0.9, w: 0.11, top: e.y + 0.11, mid: e.y, bot: e.y - 0.11, kt: 2, kb: 2 }, { z: e.z + 0.8, w: 0.11, top: e.y + 0.11, mid: e.y, bot: e.y - 0.11, kt: 2, kb: 2 }, { z: e.z + 1.2, w: 0.05, top: e.y + 0.05, mid: e.y, bot: e.y - 0.05, kt: 2, kb: 2 },
      ], dark, e.x);
      b.on(0);
    }
  },
};
