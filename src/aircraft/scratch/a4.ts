import { belly, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, sharp } from './parts';

/**
 * Douglas A-4F Skyhawk (1956): 8.4 m span, 12.2 m long. The "Scooter": a small
 * cropped delta that needs no folding, standing on long thin legs, with a
 * refuelling probe down one side and a hump full of electronics.
 */
const POST = 11.0, IN = 0.6;
const GULL = '#a9afb0', WHITE = '#eceae2', INK = '#22262b', RED = '#b5322a', BLUE = '#24477c';
const gull = 0xafb5b6, shade = 0x9ea5a7, white = 0xeceae2;
const body = sections([
  { z: 0, w: 0.04, top: 0.02, mid: -0.03, bot: -0.08, kt: 2, kb: 2 },
  { z: 0.8, w: 0.29, top: 0.26, mid: -0.03, bot: -0.34, kt: 2, kb: 2 },
  { z: 2.1, w: 0.48, top: 0.5, mid: 0, bot: -0.6, kt: 2, kb: 2.1 },
  { z: 3.6, w: 0.58, top: 0.76, mid: 0, bot: -0.74, kt: 1.9, kb: 2.3 },
  { z: 5.2, w: 0.64, top: 0.84, mid: 0, bot: -0.76, kt: 1.9, kb: 2.5 },
  { z: 7.2, w: 0.65, top: 0.82, mid: 0, bot: -0.7, kt: 2, kb: 2.5 },
  { z: 9.0, w: 0.56, top: 0.72, mid: 0.02, bot: -0.52, kt: 2, kb: 2.2 },
  { z: POST, w: 0.38, top: 0.5, mid: 0.08, bot: -0.32, kt: 2, kb: 2 },
]);
const duct = sections([
  { z: 4.15, w: 0.24, top: 0.52, mid: 0.16, bot: -0.2, kt: 2.3, kb: 2.3 },
  { z: 4.7, w: 0.29, top: 0.57, mid: 0.16, bot: -0.26, kt: 2.2, kb: 2.2 },
  { z: 6.4, w: 0.24, top: 0.52, mid: 0.12, bot: -0.3, kt: 2, kb: 2 },
  { z: 8.4, w: 0.03, top: 0.24, mid: 0.06, bot: -0.12, kt: 2, kb: 2 },
]);
const W = cranked([[0.4, 4.15], [3.95, 7.4], [4.19, 7.85]], [[0.4, 8.75], [3.95, 8.72], [4.19, 8.6]], 0.42);

export const A4: Airframe = {
  key: 'a4', insignia: 'star47', scale: 1.0, offset: V(0, 1.5, -5.6), body, post: POST, metal: [0, 1.5], girth: 1.45, flex: true, modern: true,
  wings: [{
    ...W, chord: 4, y: -0.52, rise: 0.046, thick: 0.06, camber: 0.006, spars: [0.22, 0.7], taut: true, split: true,
    aileron: { x0: 2.2, x1: 3.8, chord: 0.46 }, top: { x: 2.75, f: 0.5, r: 0.44 }, under: { x: 2.75, f: 0.5, r: 0.44 }, sheet: 1024,
  }],
  pod: { at: duct, z0: 4.15, z1: 8.4, x: IN, girth: 0.9 },
  cockpit: { z: 2.95, half: 0.5, width: 0.31, depth: 0.8 },
  canopy: {
    frame: white, blown: true, frames: [2.42, 2.6],
    keys: [
      { z: 1.95, w: 0.16, top: 0.52, mid: 0.4, bot: 0.34, kt: 2.6, kb: 2 }, { z: 2.42, w: 0.34, top: 0.98, mid: 0.42, bot: 0.36, kt: 2.4, kb: 2 },
      { z: 3.0, w: 0.39, top: 1.15, mid: 0.46, bot: 0.38, kt: 2.1, kb: 2 }, { z: 3.6, w: 0.37, top: 1.12, mid: 0.52, bot: 0.44, kt: 2, kb: 2 }, { z: 4.3, w: 0.26, top: 0.94, mid: 0.62, bot: 0.54, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 11.0, y: 0.66, rudderY: 1.0, post: 11.2, rake: 0.13, thick: 0.08,
    elev: sharp([0.1, 9.75], [1.68, 10.95], [1.72, 11.65], [0.1, 11.55]),
    fin: sharp([7.4, 0.7], [8.6, 1.05], [10.3, 3.1], [11.5, 3.1], [11.2, 0.95], [11.0, 0.45], [7.4, 0.45]),
    rudder: sharp([11.17, 0.98], [11.43, 2.9], [12.0, 2.9], [11.8, 0.98]),
  },
  retract: { x: 1.15, y: -1.62, z: 6.6, r: 0.3, top: -0.5, door: white, leg: 0.05, third: { y: -1.66, z: 2.5, r: 0.25, top: -0.5 } },
  muzzles: [V(-0.72, -0.42, 3.6), V(0.72, -0.42, 3.6)],
  side: { z: 8.65, y: 0.06, r: 0.26 },
  paint: {
    seed: 1956, tape: [GULL, WHITE],
    top: (r, w) => {
      r.base({ c: GULL, r: 0.5 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.line((c) => { for (const x of [1.0, 3.9]) c.lineTo(x, at(x, 0.05)); }, 0.16, { c: '#c9cecd', m: 0.4, r: 0.35 }); // slats
      r.fill((c) => { for (const [x, f] of [[2.2, 0.78], [3.8, 0.7], [3.8, 1], [2.2, 1]]) c.lineTo(x, at(x, f)); }, { c: WHITE, r: 0.5 });
    },
    under: (r) => r.base({ c: WHITE, r: 0.45 }),
    flank: (r) => {
      r.base({ c: GULL, r: 0.5 });
      belly(r, body, WHITE, 0.62);
      r.fill((c) => { c.moveTo(1.5, 0.3); c.lineTo(2.6, 0.42); c.lineTo(2.6, 3); c.lineTo(1.5, 3); }, { c: '#2b2f33', r: 0.8 }); // anti-glare panel
      panels(r, [2.0, 3.7, 5.4, 7.0, 8.1, 9.4, 10.3], [-0.3, 0.42]);
      r.text('307', 1.95, -0.14, 0.4, INK);
      r.text('NAVY', 9.7, 0.02, 0.3, INK);
      r.rect(3.62, -0.6, 3.72, 0.7, { c: RED });
      r.stain(10.2, 0, 0.9, 0, 0.6, '40,34,28', 0.4);
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.4 }); r.fill((c) => { c.moveTo(0.3, 0.12); c.lineTo(1.7, 0.33); c.lineTo(1.7, 3); c.lineTo(0.3, 3); }, { c: '#2b2f33', r: 0.8 }); panels(r, [1.46], []); },
    pod: (r) => {
      r.base({ c: GULL, r: 0.5 });
      r.rect(4, -2, 4.32, 2, { c: RED, r: 0.45 });
      r.fill((c) => { c.moveTo(4.55, 0.02); c.lineTo(5.0, -0.17); c.lineTo(5.0, 0.21); }, { c: RED, r: 0.45 });
      panels(r, [5.1, 6.4], []);
    },
    vert: (r) => {
      r.base({ c: GULL, r: 0.5 });
      r.rect(7, 2.62, 13, 3.3, { c: BLUE, r: 0.5 });
      r.fill((c) => { c.moveTo(8, 2.35); c.lineTo(13, 2.35); c.lineTo(13, 2.62); c.lineTo(8, 2.62); }, { c: '#e0b43a', r: 0.5 });
      r.text('NP', 10.55, 1.6, 0.62, INK);
      r.text('155003', 10.35, 1.16, 0.17, INK);
    },
    horiz: (r) => r.base({ c: GULL, r: 0.5 }),
  },
  low: {
    hull: [[0, white], [0.8, 0xdedcd4], [1.5, white], [2.1, gull], [3.6, shade], [5.2, gull], [7.2, shade], [9.0, gull]], belly: white,
    pod: [[4.15, 0xb5322a], [4.35, gull], [6.4, shade]],
    wing: [gull, shade], under: white, tailplane: gull, fin: gull, rudder: [0x24477c],
  },
  fit: (b) => {
    b.fairing([ // the hump
      { z: 4.4, w: 0.12, top: 0.9, mid: 0.72, bot: 0.6, kt: 2, kb: 2 }, { z: 5.3, w: 0.33, top: 1.12, mid: 0.74, bot: 0.55, kt: 2.2, kb: 2 }, { z: 7.8, w: 0.33, top: 1.08, mid: 0.68, bot: 0.5, kt: 2.2, kb: 2 }, { z: 9.6, w: 0.08, top: 0.84, mid: 0.62, bot: 0.45, kt: 2, kb: 2 },
    ], gull);
    b.rod(0.36, 0.55, 0x5d5a57, 'z', 0, 0.08, POST + 0.2, 0.38);
    b.rod(0.3, 0.02, 'inside', 'z', 0, 0.08, POST + 0.476);
    b.glow(0, 0.08, POST + 0.49, 0.22);
    b.flame(0, 0.08, POST + 0.5, 1.2, 0.2);
    b.strut(V(0.52, -0.22, 3.9), V(0.6, -0.16, 1.2), 0.035, white); // refuelling probe, bent out from the nose
    b.strut(V(0.6, -0.16, 1.2), V(0.62, -0.06, -0.85), 0.03, white);
    b.blob(0.045, 0.045, 0.14, 'steel', 0.62, -0.055, -0.9);
    b.strut(V(0, -0.5, 9.0), V(0, -0.62, 11.2), 0.03, 'gun'); // arrester hook
    const t = (y: number, z: number, r: number) => ({ z, w: r, top: y + r, mid: y, bot: y - r, kt: 2, kb: 2 });
    b.box(0.09, 0.26, 1.2, white, 0, -0.86, 6.0);
    b.fairing([t(-1.2, 3.7, 0.02), t(-1.2, 4.6, 0.22), t(-1.2, 6.0, 0.28), t(-1.2, 7.4, 0.2), t(-1.2, 8.3, 0.03)], white);
    for (const s of [-1, 1] as const) {
      const x = s * IN;
      b.blob(0.21, 0.32, 0.02, 'inside', x + s * 0.02, 0.16, 4.14);
      b.box(0.04, 0.6, 0.5, white, s * 0.62, 0.16, 4.0); // splitter
      b.rod(0.03, 0.8, 'gun', 'z', s * 0.72, -0.42, 4.05);
      b.on(s);
      const p = b.at(0, s, 1.75, 0.3, false), y = p.y - 0.42; // drop tank
      b.box(0.08, 0.3, 1.1, white, p.x, p.y - 0.1, p.z + 0.2);
      b.fairing([t(y, p.z - 1.9, 0.02), t(y, p.z - 1.0, 0.2), t(y, p.z + 0.4, 0.26), t(y, p.z + 1.7, 0.2), t(y, p.z + 2.6, 0.03)], white, p.x);
      const q = b.at(0, s, 3.0, 0.3, false); // Shrike on the outer pylon
      b.box(0.07, 0.24, 0.9, white, q.x, q.y - 0.08, q.z + 0.1);
      missile(b, q.x, q.y - 0.28, q.z - 1.4, 3.0, 0.1, white);
      for (let i = 0; i < 5; i++) { const v = b.at(0, s, 2.0 + i * 0.4, 0.24, true); b.box(0.012, 0.06, 0.14, white, v.x, v.y + 0.03, v.z); } // vortex generators
      b.on(0);
    }
  },
};
