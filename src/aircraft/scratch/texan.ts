import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, ring, tapered } from './parts';

/**
 * North American T-6 Texan (1937): 12.8 m span, 8.8 m long. Trainer yellow, a
 * greenhouse over two seats, and propeller tips that go supersonic and rasp.
 * The British called it the Harvard, the US Navy the SNJ.
 */
const POST = 8.05;
const YELLOW = '#e9ab1f', yellow = 0xe9ab1f, amber = 0xd79a17, INK = '#1d1d1f';
const body = sections([
  ring(0.9, 0.62), oval(1.7, 0.6, 0.62, -0.66, 0, 2, 2.1), oval(2.6, 0.54, 0.66, -0.7, 0, 2, 2.3), oval(4.6, 0.5, 0.68, -0.62, 0, 2, 2.3), oval(6.0, 0.34, 0.56, -0.4, 0.06, 2, 2.2), oval(7.2, 0.17, 0.44, -0.16, 0.12), oval(POST, 0.05, 0.36, 0, 0.18),
]);
const W = tapered({ root: 2.75, tipChord: 1.25, tip: 6.4, last: 5.75, sweep: 0.195, round: 0.4 });

export const TEXAN: Airframe = {
  key: 'texan', insignia: 'star43', scale: 0.92, offset: V(0, 1.2, -3.2), body, post: POST, metal: [0.9, 1.75], girth: 1.35, flex: true,
  wings: [{
    ...W, y: -0.44, le: 1.65, rise: 0.09, thick: 0.13, camber: 0.012, spars: [0.28, 0.68], ribs: ribsAt(0, 5.75, 0.45), taut: true, split: true,
    aileron: { x0: 3.4, x1: 5.65, chord: 0.36 }, top: { x: 4.75, f: 0.5, r: 0.55 }, under: { x: 4.75, f: 0.5, r: 0.55 }, sheet: 2048,
  }],
  cockpit: { z: 2.95, half: 0.44, width: 0.3, depth: 0.8 }, crew: [{ z: 4.4, half: 0.44, width: 0.3, depth: 0.8 }],
  canopy: {
    frame: yellow, frames: [2.42, 2.75, 3.35, 3.85, 4.4, 4.95],
    keys: [oval(2.05, 0.2, 0.66, 0.5, 0.54, 2.8, 2), oval(2.45, 0.34, 1.06, 0.48, 0.54, 2.8, 2), oval(2.95, 0.37, 1.18, 0.48, 0.54, 2.5, 2), oval(4.5, 0.36, 1.16, 0.48, 0.54, 2.4, 2), oval(5.05, 0.33, 1.02, 0.48, 0.54, 2.3, 2), oval(5.55, 0.14, 0.68, 0.48, 0.54)],
  },
  tail: {
    hingeZ: 7.55, y: 0.34, rudderY: 0.22,
    stab: [[0.03, 6.45, 1], [1.1, 6.65], [1.9, 7.0], [2.05, 7.3], [2.06, 7.538, 1], [0.03, 7.538, 1]],
    elev: [[0.05, 7.562, 1], [2.06, 7.562, 1], [1.95, 7.9], [1.4, 8.1], [0.6, 8.12], [0.16, 7.95, 1]],
    fin: [[6.3, 0.5, 1], [7.0, 0.95], [7.4, 1.5], [7.75, 1.68], [POST - 0.012, 1.7, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, 0, 1], [POST + 0.012, 1.7, 1], [POST + 0.42, 1.68, 1], [POST + 0.7, 1.05], [POST + 0.76, 0.5], [POST + 0.6, 0.1, 1]], // three-cornered
  },
  retract: { x: 1.3, y: -1.5, z: 2.2, r: 0.36, top: -0.5, door: yellow, third: { y: -0.4, z: 7.5, r: 0.15, top: 0.05 } },
  muzzles: [V(-0.2, 0.68, 1.3), V(0.2, 0.68, 1.3)],
  prop: { radius: 1.37, z: 0.12, blades: 2, tip: 0xb3281f },
  side: { z: 5.85, y: 0.08, r: 0.32 },
  paint: {
    seed: 6, tape: [YELLOW, YELLOW],
    top: (r, _, side) => { r.base({ c: YELLOW, r: 0.45 }); if (side > 0) r.text('NAVY', 4.3, -1.5, 0.7, INK); }, under: (r, _, side) => { r.base({ c: YELLOW, r: 0.45 }); if (side < 0) r.text('SNJ', 4.5, -1.5, 0.7, INK); },
    flank: (r) => { r.base({ c: YELLOW, r: 0.45 }); panels(r, [2.4, 3.6, 4.8, 6.4, 7.3], [-0.3, 0.3]); r.text('26', 4.8, -0.14, 0.4, INK); r.text('NAVY', 6.85, 0.0, 0.2, INK); r.stain(1.9, -0.35, 2.4, -0.05, 0.14, '40,30,18', 0.4); },
    metal: (r) => { r.base({ c: YELLOW, r: 0.4 }); panels(r, [1.0, 1.68], [0]); },
    vert: (r) => { r.base({ c: YELLOW, r: 0.45 }); r.text('26', 7.72, 1.08, 0.3, INK); r.text('SNJ-5', 7.65, 0.78, 0.13, INK); panels(r, [], [0.7]); }, horiz: (r) => r.base({ c: YELLOW, r: 0.45 }),
  },
  low: { hull: [[0.9, amber], [1.7, yellow], [2.6, amber], [4.6, yellow], [6.6, amber]], wing: [yellow, amber], under: amber, tailplane: yellow, fin: yellow, rudder: [amber] },
  fit: (b) => {
    b.radial(0.52, 9, 0.6);
    b.turned([[0.46, 0.5], [0.48, 0.38], [0.55, 0.33], [0.62, 0.4], [0.655, 0.58], [0.655, 0.9], [0.62, 1.12]], yellow);
    b.rod(0.58, 0.02, 'inside', 'z', 0, 0, 0.9);
    b.turned([[0.02, -0.2], [0.09, -0.16], [0.13, -0.06], [0.14, 0.1]], 'steel', 0, b.props[0]);
    b.rod(0.075, 0.7, 0x4a3c32, 'z', 0.56, -0.28, 1.6); b.flame(0.57, -0.28, 1.96, 0.4, 0.055); // one long exhaust to starboard
    b.box(0.2, 0.16, 0.4, yellow, -0.5, -0.42, 1.35);
    b.rod(0.025, 0.6, 'gun', 'z', 0.2, 0.62, 1.35);
    b.strut(V(0, 0.6, 5.7), V(0, 1.2, 5.75), 0.014, 'steel'); b.wire(V(0, 1.2, 5.75), V(0, 1.68, 7.9));
    b.strut(V(-1.05, -0.4, 1.78), V(1.05, -0.4, 1.78), 0.14, yellow, 1);
    for (const s of [-1, 1] as const) { b.on(s); const p = b.at(0, s, 6.2, 0.35, true); b.blob(0.04, 0.04, 0.09, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z); b.on(0); }
  },
};
