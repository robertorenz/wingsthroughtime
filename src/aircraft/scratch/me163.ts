import { belly, panels, speckle, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { nozzle } from './parts';

/**
 * Messerschmitt Me 163B Komet (1944): 9.33 m span, 5.85 m long. The only
 * rocket fighter ever to see service: no tailplane, a windmill on the nose for
 * the electrics, and wheels that stay behind on the runway.
 */
const POST = 4.9;
const GREEN = '#5a6650', VIOLET = '#656b68', PALE = '#9fb0b2', INK = '#1b1a1c';
const green = 0x5f6b55, grey = 0x6b716e, pale = 0xa5b5b7;
const body = sections([
  { z: 0, w: 0.05, top: 0.05, mid: 0, bot: -0.05, kt: 2, kb: 2 },
  { z: 0.3, w: 0.29, top: 0.27, mid: 0, bot: -0.32, kt: 2, kb: 2 },
  { z: 1.0, w: 0.5, top: 0.5, mid: 0, bot: -0.62, kt: 2, kb: 2.2 },
  { z: 1.9, w: 0.56, top: 0.64, mid: 0, bot: -0.76, kt: 2, kb: 2.3 },
  { z: 2.9, w: 0.54, top: 0.68, mid: 0, bot: -0.72, kt: 2, kb: 2.2 },
  { z: 4.0, w: 0.42, top: 0.52, mid: 0, bot: -0.52, kt: 2, kb: 2 },
  { z: POST, w: 0.28, top: 0.32, mid: 0, bot: -0.3, kt: 2, kb: 2 },
]);
/** Swept back a little on the leading edge, and more on the trailing edge. */
const lead = (x: number) => x * 0.47 + Math.max(0, x - 4.25) ** 2 * 1.6, trail = (x: number) => 2.05 + x * 0.27 - Math.max(0, x - 4.25) ** 2 * 1.4;

export const ME163: Airframe = {
  key: 'me163', insignia: 'balken', scale: 1.2, offset: V(0, 1.15, -2.7), body, post: POST, metal: [0, 0.62], girth: 1.25, flex: true,
  wings: [{
    chord: 2.05, tip: 4.665, lead, trail, y: 0.02, le: 1.35, rise: 0.02, thick: 0.13, camber: 0.004, spars: [0.25, 0.7], ribs: ribsAt(0, 4.25, 0.35), taut: true, split: true,
    aileron: { x0: 2.3, x1: 4.2, chord: 0.36 }, top: { x: 3.3, f: 0.45, r: 0.44 }, under: { x: 3.3, f: 0.45, r: 0.44 }, sheet: 2048,
  }],
  cockpit: { z: 1.75, half: 0.42, width: 0.3, depth: 0.8 },
  canopy: {
    frame: green, blown: true, frames: [1.3],
    keys: [
      { z: 1.0, w: 0.17, top: 0.5, mid: 0.38, bot: 0.3, kt: 2.2, kb: 2 }, { z: 1.35, w: 0.35, top: 0.9, mid: 0.42, bot: 0.34, kt: 2.1, kb: 2 },
      { z: 1.8, w: 0.4, top: 1.08, mid: 0.48, bot: 0.4, kt: 2, kb: 2 }, { z: 2.3, w: 0.36, top: 1.0, mid: 0.52, bot: 0.44, kt: 2, kb: 2 }, { z: 2.75, w: 0.2, top: 0.74, mid: 0.58, bot: 0.5, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 4.8, y: 0.1, rudderY: 0.6, post: 4.86, rake: 0.06, thick: 0.1,
    fin: [[2.5, 0.6, 1], [3.3, 0.86], [3.95, 1.4], [4.35, 1.78], [4.9, 1.84, 1], [4.85, 0.3, 1]],
    rudder: [[4.88, 0.42, 1], [4.93, 1.84, 1], [5.3, 1.78], [5.55, 1.4], [5.56, 0.8], [5.42, 0.44, 1]],
  },
  retract: { x: 0.62, y: -1.3, z: 2.35, r: 0.33, top: -0.6, door: 0x5d6466, leg: 0.05, third: { y: -0.72, z: 4.45, r: 0.14, top: -0.2 } },
  muzzles: [V(-0.78, 0.02, 1.4), V(0.78, 0.02, 1.4)],
  side: { z: 3.75, y: 0.02, r: 0.24 },
  paint: {
    seed: 163, tape: [GREEN, PALE],
    top: (r) => splinter(r, [GREEN, VIOLET]), under: (r) => r.base({ c: PALE, r: 0.6 }),
    flank: (r) => {
      r.base({ c: PALE, r: 0.6 });
      speckle(r, [GREEN, VIOLET], 110, 0.09, -0.4, 0.5);
      r.rect(0, 0.42, 6, 2, { c: GREEN, r: 0.6 });
      belly(r, body, PALE, 0.2);
      panels(r, [0.95, 2.55, 3.3, 4.3], []);
      r.text('54', 0.98, -0.12, 0.34, '#e9e4d6');
      r.text('T', 2.58, 0.34, 0.13, '#e9e4d6'); r.text('C', 3.42, 0.38, 0.13, '#d0a63a'); // which fuel goes in which hole
    },
    metal: (r) => { r.base({ c: GREEN, r: 0.55 }); belly(r, body, PALE, 0.2); panels(r, [0.58], []); },
    vert: (r) => {
      r.base({ c: PALE, r: 0.6 }); speckle(r, [GREEN, VIOLET], 60, 0.09, 0.3, 1.9);
      r.text('191454', 4.3, 1.1, 0.14, INK);
    },
    horiz: (r) => r.base({ c: GREEN }),
  },
  low: {
    hull: [[0, 0xa8301f], [0.3, green], [1.0, grey], [1.9, green], [2.9, grey], [4.0, green]], belly: pale,
    wing: [green, grey], under: pale, tailplane: green, fin: grey, rudder: [green],
  },
  fit: (b) => {
    // ---- the little propeller that turned the generator
    b.rod(0.07, 0.16, 'alu', 'z', 0, 0, -0.02);
    b.blob(0.06, 0.06, 0.1, 0xa8301f, 0, 0, -0.1);
    for (let i = 0; i < 2; i++) { const a = 0.6 + i * Math.PI; b.strut(V(0, 0, -0.06), V(0.27 * Math.cos(a), 0.27 * Math.sin(a), -0.05), 0.012, 'gun', 3); }
    // ---- landing skid
    b.fairing([
      { z: 0.75, w: 0.05, top: -0.58, mid: -0.66, bot: -0.72, kt: 3, kb: 3 }, { z: 1.2, w: 0.14, top: -0.62, mid: -0.78, bot: -0.86, kt: 3, kb: 3 },
      { z: 3.0, w: 0.14, top: -0.6, mid: -0.78, bot: -0.85, kt: 3, kb: 3 }, { z: 3.5, w: 0.05, top: -0.55, mid: -0.65, bot: -0.7, kt: 3, kb: 3 },
    ], 0x5d6466);
    b.fairing([ // spine from the canopy to the fin
      { z: 2.5, w: 0.13, top: 0.84, mid: 0.66, bot: 0.5, kt: 2, kb: 2 }, { z: 3.3, w: 0.12, top: 0.8, mid: 0.6, bot: 0.45, kt: 2, kb: 2 }, { z: 4.5, w: 0.05, top: 0.56, mid: 0.44, bot: 0.34, kt: 2, kb: 2 },
    ], green);
    nozzle(b, 0, -0.02, POST, 0.32, 0.25, 0.17, 3.4);
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 0.5, -0.36, 4.1), V(s * 0.1, -0.5, 4.6), 0.012, pale);
      b.on(s);
      b.rod(0.034, 0.5, 'gun', 'z', s * 0.78, 0.02, 1.62);
      const p = b.at(0, s, 3.3, 0.02, true); // the fixed slot along the outer leading edge
      const q = b.at(0, s, 4.05, 0.11, true), o = b.at(0, s, 2.35, 0.11, true);
      b.strut(o, q, 0.008, 'inside', 5);
      if (s < 0) b.rod(0.014, 0.6, 'steel', 'z', p.x - 0.7, p.y, p.z + 0.05);
      b.on(0);
    }
  },
};

/** Straight-edged splinter camouflage. */
function splinter(r: import('./paint').Region, [a, z]: string[]): void {
  r.base({ c: a, r: 0.6 });
  const { u0, u1, v0, v1 } = r.m, lo = Math.min(v0, v1), hi = Math.max(v0, v1);
  for (let i = 0, u = Math.min(u0, u1) + 0.5; u < Math.max(u0, u1); i++, u += 1.7) {
    const k = i % 2 ? 0.5 : -0.4;
    r.fill((c) => { c.moveTo(u, hi); c.lineTo(u + 0.95, hi); c.lineTo(u + 0.7 + k, (lo + hi) / 2); c.lineTo(u + 1.1, lo); c.lineTo(u + 0.2, lo); c.lineTo(u - 0.2 + k, (lo + hi) / 2); }, { c: z, r: 0.6 });
  }
}
