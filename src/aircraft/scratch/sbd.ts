import { belly, panels, type Airframe, type WingSpec } from './assemble';
import { V, ribsAt, sections } from './kit';
import type { Region } from './paint';
import { tapered } from './parts';

/**
 * Douglas SBD-3 Dauntless (1941): 12.66 m span, 10.1 m long. The dive bomber
 * of Midway: a long greenhouse for pilot and gunner, a bomb on a swinging
 * cradle, and dive brakes drilled full of holes like a cheese.
 */
const POST = 9.1;
const BLUE = '#4f6a7c', GREY = '#b3b8b4', INK = '#1d1e20';
const blue = 0x557183, shade = 0x4b6576, grey = 0xb8bdb9;
const body = sections([
  { z: 1.05, w: 0.68, top: 0.68, mid: 0, bot: -0.7, kt: 2, kb: 2 },
  { z: 1.9, w: 0.68, top: 0.74, mid: 0, bot: -0.8, kt: 2, kb: 2.2 },
  { z: 3.0, w: 0.6, top: 0.76, mid: 0, bot: -0.84, kt: 2, kb: 2.4 },
  { z: 4.8, w: 0.54, top: 0.76, mid: 0, bot: -0.74, kt: 2, kb: 2.3 },
  { z: 6.2, w: 0.4, top: 0.66, mid: 0.06, bot: -0.48, kt: 2, kb: 2.2 },
  { z: 7.8, w: 0.2, top: 0.5, mid: 0.13, bot: -0.2, kt: 2, kb: 2 },
  { z: POST, w: 0.05, top: 0.38, mid: 0.18, bot: 0, kt: 2, kb: 2 },
]);
const W = tapered({ root: 2.9, tipChord: 1.3, tip: 6.33, last: 5.4, sweep: 0.07, round: 0.44 });

export const SBD: Airframe = {
  key: 'sbd', insignia: 'star42', scale: 1.0, offset: V(0, 1.35, -3.7), body, post: POST, metal: [1.05, 1.5], girth: 1.4, flex: true,
  wings: [{
    ...W, y: -0.42, le: 2.0, rise: 0.085, thick: 0.135, camber: 0.012, spars: [0.28, 0.66], ribs: ribsAt(0, 5.4, 0.45), taut: true, split: true,
    aileron: { x0: 3.7, x1: 5.35, chord: 0.38 }, top: { x: 4.6, f: 0.45, r: 0.6 }, under: { x: 4.6, f: 0.45, r: 0.6 }, sheet: 2048,
  }],
  cockpit: { z: 3.2, half: 0.44, width: 0.3, depth: 0.8 },
  crew: [{ z: 5.0, half: 0.44, width: 0.3, depth: 0.8 }],
  canopy: {
    frame: blue, frames: [2.72, 2.95, 3.6, 4.05, 4.5, 4.95],
    keys: [
      { z: 2.4, w: 0.22, top: 0.74, mid: 0.6, bot: 0.55, kt: 2.8, kb: 2 }, { z: 2.78, w: 0.34, top: 1.12, mid: 0.6, bot: 0.54, kt: 2.7, kb: 2 },
      { z: 3.25, w: 0.37, top: 1.22, mid: 0.58, bot: 0.52, kt: 2.4, kb: 2 }, { z: 4.5, w: 0.36, top: 1.19, mid: 0.58, bot: 0.52, kt: 2.3, kb: 2 }, { z: 5.15, w: 0.34, top: 1.08, mid: 0.58, bot: 0.5, kt: 2.2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 8.55, y: 0.36, rudderY: 0.2,
    stab: [[0.03, 7.35, 1], [1.2, 7.5], [2.0, 7.85], [2.25, 8.1], [2.3, 8.538, 1], [0.03, 8.538, 1]],
    elev: [[0.05, 8.562, 1], [2.3, 8.562, 1], [2.15, 8.95], [1.6, 9.15], [0.7, 9.2], [0.2, 9.05, 1]],
    fin: [[6.5, 0.6, 1], [7.5, 0.78], [8.1, 1.25], [8.55, 1.72], [8.85, 1.84], [POST - 0.012, 1.86, 1], [POST - 0.012, 0.08, 1]],
    rudder: [[POST + 0.012, 0, 1], [POST + 0.012, 1.86, 1], [POST + 0.35, 1.74], [POST + 0.7, 1.3], [POST + 0.82, 0.75], [POST + 0.7, 0.25], [POST + 0.35, 0]],
  },
  retract: { x: 1.3, y: -1.6, z: 2.3, r: 0.38, top: -0.45, door: grey, third: { y: -0.42, z: 8.5, r: 0.13, top: 0.1 } },
  muzzles: [V(-0.17, 0.78, 1.5), V(0.17, 0.78, 1.5)],
  prop: { radius: 1.62, z: 0.1, blades: 3, tip: 0xc9a227 },
  side: { z: 6.6, y: 0.1, r: 0.36 },
  paint: {
    seed: 1942, tape: [BLUE, GREY],
    top: (r, w) => { r.base({ c: BLUE, r: 0.66 }); brakes(r, w); }, under: (r, w) => { r.base({ c: GREY, r: 0.66 }); brakes(r, w); },
    flank: (r) => {
      r.base({ c: BLUE, r: 0.66 });
      belly(r, body, GREY, 0.36);
      panels(r, [2.0, 2.7, 4.0, 5.4, 7.2, 8.2], [-0.3, 0.3]);
      r.text('B-1', 5.65, -0.12, 0.38, INK);
      r.text('U.S. NAVY', 7.9, 0.03, 0.12, INK);
      r.stain(1.6, -0.5, 2.6, -0.15, 0.2, '30,26,20', 0.45);
    },
    metal: (r) => { r.base({ c: BLUE, r: 0.55 }); belly(r, body, GREY, 0.36); panels(r, [1.1, 1.46], []); },
    vert: (r) => { r.base({ c: BLUE, r: 0.66 }); r.text('B-1', 8.65, 1.12, 0.24, INK); r.text('4687', 8.75, 0.72, 0.13, INK); },
    horiz: (r) => r.base({ c: BLUE, r: 0.66 }),
  },
  low: {
    hull: [[1.05, shade], [1.9, blue], [3.0, shade], [4.8, blue], [6.2, shade], [7.1, blue]], belly: grey,
    wing: [blue, shade], under: grey, tailplane: blue, fin: blue, rudder: [shade],
  },
  fit: (b) => {
    b.radial(0.6, 9, 0.6);
    b.turned([[0.47, 0.42], [0.5, 0.33], [0.57, 0.3], [0.65, 0.35], [0.695, 0.5], [0.705, 0.82], [0.66, 1.1]], blue);
    b.rod(0.62, 0.01, 'inside', 'z', 0, 0, 0.95);
    b.rod(0.15, 0.45, 'steel', 'z', 0, 0, 0.32);
    b.turned([[0.02, -0.28], [0.08, -0.24], [0.12, -0.14], [0.13, 0.1]], 'steel', 0, b.props[0]);
    b.box(0.34, 0.12, 0.3, blue, 0, 0.7, 0.72); // carburettor scoop on the cowling
    b.box(0.28, 0.08, 0.02, 'inside', 0, 0.7, 0.56);
    b.rod(0.05, 0.5, 'gun', 'z', 0, 0.98, 2.4); // sighting telescope
    // ---- twin thirties on the gunner's ring
    b.rod(0.36, 0.05, 'steel', 'y', 0, 0.79, 5.25);
    for (const x of [-0.07, 0.07]) b.strut(V(x, 0.98, 5.35), V(x, 1.18, 6.35), 0.026, 'gun');
    b.strut(V(0, 0.78, 5.45), V(0, 1.02, 5.55), 0.03, 'steel');
    // ---- the big bomb and the cradle that swings it clear of the propeller
    b.blob(0.22, 0.22, 0.62, 0x4d5a48, 0, -1.06, 2.95);
    b.rod(0.09, 0.4, 0x4d5a48, 'z', 0, -1.06, 3.65, 0.16);
    b.box(0.42, 0.02, 0.26, 0x4d5a48, 0, -1.06, 3.8); b.box(0.02, 0.42, 0.26, 0x4d5a48, 0, -1.06, 3.8);
    b.strut(V(0, 0.74, 2.45), V(0, 1.45, 2.5), 0.02, blue, 1.8);
    b.wire(V(0, 1.43, 2.5), V(0, 1.8, 8.9));
    b.strut(V(0, -0.24, 7.3), V(0, -0.36, 8.3), 0.022, 'steel'); // arrester hook
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 0.24, -0.76, 3.4), V(s * 0.23, -1.05, 2.9), 0.018, 'steel');
      b.rod(0.05, 0.35, 0x4a3c32, 'z', s * 0.66, -0.4, 1.35);
      b.flame(s * 0.68, -0.4, 1.55, 0.4, 0.05);
      b.on(s);
      const p = b.at(0, s, 2.7, 0.35, false); // a small bomb under each wing
      b.box(0.05, 0.14, 0.4, grey, p.x, p.y - 0.06, p.z);
      b.blob(0.12, 0.12, 0.42, 0x4d5a48, p.x, p.y - 0.22, p.z);
      b.box(0.24, 0.24, 0.02, 0x4d5a48, p.x, p.y - 0.22, p.z + 0.42);
      b.on(0);
    }
  },
};

/** Split flaps drilled with rows of holes, which stopped the tail shaking in the dive. */
function brakes(r: Region, w: WingSpec): void {
  const back = (x: number, up: number): number => -w.trail(x) + up;
  r.line((c) => { c.moveTo(0.75, back(0.75, 0.62)); c.lineTo(3.6, back(3.6, 0.56)); }, 0.022, { c: 'rgba(15,16,14,0.6)', h: 0.36 });
  r.fill((c) => {
    for (let x = 0.85; x < 3.55; x += 0.15) for (const u of [0.1, 0.23, 0.36, 0.49]) { const v = back(x, u + 0.02); c.moveTo(x + 0.04, v); c.arc(x, v, 0.04, 0, 7); }
  }, { c: '#8f2b22', r: 0.8 });
}
