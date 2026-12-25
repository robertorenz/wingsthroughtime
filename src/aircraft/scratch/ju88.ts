import { belly, camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { seams, spinner, tapered } from './parts';

/**
 * Junkers Ju 88A-4 (1940): 20 m span, 14.4 m long. The four crew sit in a huddle
 * behind an insect's eye of flat panes; two Jumos in round cowls reach as far
 * forward as the nose, and a gondola hangs off-centre beneath it.
 */
const POST = 13.3, ENG = 2.8, Y = -0.18, RISE = 0.062, LE = 3.75, NOSE = 1.45;
const DARK = '#3f4d42', GREEN = '#52634c', SKY = '#9db6bf', WHITE = '#e6e4da';
const dark = 0x45544a, green = 0x5a6c53, sky = 0xa3bcc5, white = 0xe6e4da;
const body = sections([
  { z: 0, w: 0.16, top: 0, mid: -0.14, bot: -0.3, kt: 2, kb: 2 },
  { z: 0.3, w: 0.44, top: 0.24, mid: -0.14, bot: -0.56, kt: 2, kb: 2 },
  { z: 1.1, w: 0.62, top: 0.52, mid: -0.06, bot: -0.76, kt: 2, kb: 2 },
  { z: 2.3, w: 0.69, top: 0.74, mid: 0, bot: -0.84, kt: 2, kb: 2.1 },
  { z: 4.2, w: 0.68, top: 0.84, mid: 0, bot: -0.82, kt: 2, kb: 2.2 },
  { z: 6.8, w: 0.58, top: 0.78, mid: 0.03, bot: -0.66, kt: 2, kb: 2.1 },
  { z: 9.8, w: 0.38, top: 0.64, mid: 0.1, bot: -0.36, kt: 2, kb: 2 },
  { z: POST, w: 0.1, top: 0.46, mid: 0.22, bot: 0, kt: 2, kb: 2 },
]);
const W = tapered({ root: 4.4, tipChord: 1.6, tip: 10.0, last: 8.9, sweep: 0.1, round: 0.4 });
const wingY = (x: number): number => Y + x * RISE;

export const JU88: Airframe = {
  key: 'ju88', insignia: 'balken', scale: 0.7, offset: V(0, 1.32, -4.35), body, post: POST, metal: [0, 1.1], girth: 1.5, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.15, camber: 0.012, spars: [0.27, 0.66], ribs: ribsAt(0, 8.9, 0.6), taut: true,
    aileron: { x0: 5.4, x1: 8.8, chord: 0.5 }, top: { x: 7.1, f: 0.46, r: 0.7 }, under: { x: 7.1, f: 0.46, r: 0.8 }, sheet: 2048,
  }],
  cockpit: { z: 2.25, half: 0.42, width: 0.44, depth: 0.8, abreast: 0.24 },
  crew: [{ z: 3.3, half: 0.4, width: 0.4, depth: 0.8 }],
  canopy: {
    frame: dark, frames: [1.5, 1.75, 2.2, 2.65, 3.1, 3.55, 3.95],
    keys: [
      { z: 1.05, w: 0.36, top: 0.54, mid: 0.34, bot: 0.28, kt: 3, kb: 2 }, { z: 1.5, w: 0.52, top: 1.02, mid: 0.38, bot: 0.32, kt: 3, kb: 2 },
      { z: 2.1, w: 0.58, top: 1.2, mid: 0.42, bot: 0.34, kt: 2.8, kb: 2 }, { z: 3.3, w: 0.56, top: 1.24, mid: 0.48, bot: 0.4, kt: 2.6, kb: 2 }, { z: 3.95, w: 0.42, top: 1.08, mid: 0.54, bot: 0.46, kt: 2.3, kb: 2 }, { z: 4.35, w: 0.24, top: 0.86, mid: 0.6, bot: 0.52, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 12.75, y: 0.44, rudderY: 0.35, post: 13.0, thick: 0.12,
    stab: [[0.05, 11.1, 1], [2.2, 11.5], [3.5, 11.9], [3.92, 12.25], [4.0, 12.735, 1], [0.05, 12.735, 1]],
    elev: [[0.1, 12.765, 1], [4.0, 12.765, 1], [3.8, 13.2], [2.8, 13.45], [1.0, 13.55], [0.3, 13.4, 1]],
    fin: [[10.6, 0.6, 1], [11.6, 1.1], [12.05, 1.9], [12.4, 2.5], [12.7, 2.68], [12.985, 2.7, 1], [12.985, 0.2, 1]],
    rudder: [[13.015, 0.1, 1], [13.015, 2.7, 1], [13.5, 2.56], [14.05, 2.0], [14.3, 1.2], [14.2, 0.5], [13.8, 0.1]],
  },
  side: { z: 8.55, y: 0.12, r: 0.44 },
  retract: { x: ENG, y: -1.95, z: 4.7, r: 0.56, top: -0.5, door: sky, leg: 0.09, third: { y: -0.75, z: 11.6, r: 0.22, top: 0 } },
  muzzles: [V(0.3, 0.55, 0.6), V(-0.3, -0.6, 0.6)],
  prop: { radius: 1.75, z: NOSE - 0.15, x: ENG, y: wingY(ENG), blades: 3, tip: 0xd9b13a },
  paint: {
    seed: 88, tape: [DARK, SKY],
    top: (r) => camo(r, [DARK, GREEN], 2.2, 0.9, 1), under: (r) => { r.base({ c: SKY, r: 0.6 }); r.rect(8.8, -9, 11, 2, { c: WHITE }); },
    flank: (r) => {
      camo(r, [DARK, GREEN], 2.2, 0.9, 1);
      belly(r, body, SKY, 0.34);
      r.rect(10.3, -2, 11.0, 2, { c: WHITE });
      seams(r, [4.6, 6.2, 7.8, 9.6, 11.6], [0.42]);
      r.text('4D', 7.15, 0.1, 0.56, '#cfd2c8'); r.text('A', 9.35, 0.08, 0.52, '#c9372c'); r.text('R', 9.9, 0.08, 0.5, '#cfd2c8');
    },
    metal: (r) => { // the many small flat panes of the nose
      r.base({ c: '#86a8b6', r: 0.12, m: 0.2 });
      const bar = { c: DARK, r: 0.6 };
      for (const v of [-0.95, -0.62, -0.3, 0, 0.3, 0.6]) r.line((c) => { c.moveTo(0, v * 0.45); c.lineTo(0.55, v); c.lineTo(1.2, v * 1.1); }, 0.04, bar);
      for (const u of [0.2, 0.48, 0.78]) r.line((c) => { c.moveTo(u, -3); c.lineTo(u, 3); }, 0.04, bar);
      r.rect(1.04, -3, 1.4, 3, bar);
      r.rect(0.82, -3, 1.4, -0.62, { c: SKY, r: 0.6 });
    },
    vert: (r) => { camo(r, [DARK, GREEN], 1.6, 0.6, 1); r.text('4D+AR', 12.2, 0.95, 0.26, '#d6d8cf'); },
    horiz: (r) => camo(r, [DARK, GREEN], 1.6, 0.6, 1),
  },
  low: {
    hull: [[0, 0x93b3c0], [0.6, 0x86a8b6], [1.1, dark], [2.3, green], [4.2, dark], [6.8, green], [9.0, dark], [10.3, white], [11.0, green]], belly: sky,
    wing: [dark, green], under: sky, tailplane: green, fin: dark, rudder: [green],
  },
  fit: (b) => {
    b.fairing([ // the gondola for bomb-aimer and lower gunner, to starboard of the middle
      { z: 0.7, w: 0.1, top: -0.45, mid: -0.62, bot: -0.76, kt: 2, kb: 2 }, { z: 1.2, w: 0.34, top: -0.4, mid: -0.72, bot: -1.08, kt: 2.4, kb: 2.4 },
      { z: 3.0, w: 0.34, top: -0.4, mid: -0.76, bot: -1.16, kt: 2.4, kb: 2.4 }, { z: 3.9, w: 0.12, top: -0.5, mid: -0.74, bot: -0.92, kt: 2, kb: 2 },
    ], sky, 0.2);
    b.box(0.4, 0.26, 0.1, 'glass', 0.2, -0.86, 1.06, -0.4);
    b.strut(V(0.2, -0.85, 3.6), V(0.2, -1.0, 4.6), 0.03, 'gun');
    b.rod(0.03, 0.8, 'gun', 'z', 0.3, 0.66, 0.95);
    for (const s of [-1, 1]) b.strut(V(s * 0.2, 0.95, 4.1), V(s * 0.26, 1.12, 5.1), 0.028, 'gun'); // the pair that fire aft
    b.strut(V(0, 0.8, 5.0), V(0, 1.5, 5.1), 0.025, dark, 2);
    b.wire(V(0, 1.48, 5.1), V(0, 2.66, 12.8));
    for (const p of b.props) b.turned(spinner(0.38, 0.72, 0.22), dark, 0, p);
    for (const s of [-1, 1] as const) {
      const x = s * ENG, y = wingY(ENG);
      b.on(s);
      const n = (z: number, w: number, up = w, down = w) => ({ z, w, top: y + up, mid: y, bot: y - down, kt: 2, kb: 2 });
      b.fairing([n(NOSE, 0.5), n(NOSE + 0.22, 0.58), n(NOSE + 1.2, 0.61), n(NOSE + 2.4, 0.58, 0.48, 0.66), n(5.6, 0.5, 0.3, 0.68), n(7.2, 0.3, 0.1, 0.5), n(8.6, 0.05, -0.04, 0.2)], green, x);
      b.rod(0.47, 0.03, 'inside', 'z', x, y, NOSE - 0.005);
      for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; b.strut(V(x + 0.36 * Math.cos(a), y + 0.36 * Math.sin(a), NOSE - 0.02), V(x + 0.47 * Math.cos(a), y + 0.47 * Math.sin(a), NOSE - 0.02), 0.014, 'steel'); } // ring radiator
      for (const q of [-1, 1]) {
        for (let i = 0; i < 6; i++) b.strut(V(x + q * 0.56, y - 0.12, 2.3 + i * 0.2), V(x + q * 0.67, y - 0.14, 2.43 + i * 0.2), 0.036, 0x4a3c32, 1.4);
        b.flame(x + q * 0.7, y - 0.14, 3.6, 0.5, 0.055);
      }
      for (const X of [1.2, 1.75]) { // bombs between body and engine
        const p = b.at(0, s, X, 0.3, false);
        b.box(0.07, 0.2, 0.7, sky, p.x, p.y - 0.08, p.z);
        b.blob(0.2, 0.2, 0.75, 0x4b5648, p.x, p.y - 0.36, p.z);
        for (const [w, h] of [[0.42, 0.02], [0.02, 0.42]]) b.box(w, h, 0.3, 0x4b5648, p.x, p.y - 0.36, p.z + 0.78);
      }
      const d = b.at(0, s, 4.6, 0.26, false); // slatted dive brake, folded
      for (const dz of [0, 0.12, 0.24]) b.box(1.7, 0.03, 0.05, dark, d.x, d.y - 0.05, d.z + dz);
      b.on(0);
    }
  },
};
