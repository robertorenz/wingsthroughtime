import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, spinner, tapered } from './parts';

/**
 * de Havilland DH.88 Comet (1934): 13.4 m span, 8.8 m long. Grosvenor House,
 * the red racer that won the race from England to Australia: petrol in the
 * nose, two people at the back, and hardly any wing in between.
 */
const POST = 8.35, ENG = 1.92, Y = -0.22, RISE = 0.075, LE = 2.15;
const RED = '#b3221e', red = 0xb3221e, deep = 0x9c1c19, WHITE = '#f0ece1', white = 0xf0ece1, SKIN = { c: RED, r: 0.22 };
const body = sections([
  oval(0, 0.05, 0.04, -0.06, 0), oval(0.3, 0.2, 0.17, -0.22, 0), oval(1.2, 0.36, 0.34, -0.42, 0, 2.2, 2.2), oval(2.6, 0.42, 0.44, -0.52, 0, 2.3, 2.4), oval(4.2, 0.4, 0.48, -0.5, 0, 2.2, 2.3), oval(5.4, 0.32, 0.46, -0.38, 0.03), oval(7, 0.17, 0.38, -0.14, 0.1), oval(POST, 0.04, 0.28, 0.06, 0.16),
]);
const W = tapered({ root: 2.35, tipChord: 0.85, tip: 6.7, last: 6.1, sweep: 0.085, round: 0.45 });

export const DH88: Airframe = {
  key: 'dh88', insignia: 'rafA', scale: 0.94, offset: V(0, 1.02, -3.1), body, post: POST, metal: [0, 0.6], girth: 0.95, flex: true, civil: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.12, camber: 0.012, spars: [0.26, 0.68], ribs: ribsAt(0, 6.1, 0.45), taut: true, split: true,
    aileron: { x0: 3.7, x1: 6.0, chord: 0.26 }, sheet: 2048,
  }],
  cockpit: { z: 4.72, half: 0.36, width: 0.22, depth: 0.7 }, crew: [{ z: 5.5, half: 0.34, width: 0.2, depth: 0.7 }],
  canopy: {
    frame: red, frames: [4.3, 4.72, 5.12, 5.52],
    keys: [oval(3.95, 0.12, 0.44, 0.36, 0.4), oval(4.32, 0.24, 0.72, 0.34, 0.4, 2.2, 2), oval(4.8, 0.26, 0.82, 0.32, 0.38, 2.1, 2), oval(5.6, 0.22, 0.78, 0.3, 0.36), oval(6.1, 0.12, 0.66, 0.3, 0.38)],
  },
  tail: {
    hingeZ: 7.8, y: 0.22, rudderY: 0.18,
    stab: [[0.03, 6.95, 1], [0.8, 7.1], [1.45, 7.4], [1.6, 7.788, 1], [0.03, 7.788, 1]],
    elev: [[0.05, 7.812, 1], [1.6, 7.812, 1], [1.5, 8.05], [1.1, 8.25], [0.4, 8.3], [0.12, 8.2, 1]],
    fin: [[6.6, 0.4, 1], [7.4, 0.85], [7.9, 1.3], [POST - 0.012, 1.42, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, 0.02, 1], [POST + 0.012, 1.42, 1], [POST + 0.2, 1.36], [POST + 0.42, 0.95], [POST + 0.46, 0.5], [POST + 0.34, 0.12], [POST + 0.15, 0]],
  },
  retract: { x: ENG, y: -1.2, z: 2.75, r: 0.34, top: -0.2, door: red, leg: 0.06 },
  muzzles: [V(-0.4, 0, 1), V(0.4, 0, 1)],
  prop: { radius: 1.0, z: 0.98, x: ENG, y: Y + ENG * RISE, blades: 2 },
  paint: {
    seed: 34, tape: [RED, RED],
    top: (r, _, side) => { r.base(SKIN); if (side > 0) r.text('G-ACSS', 4.1, -1.05, 0.62, WHITE); }, under: (r, _, side) => { r.base(SKIN); if (side < 0) r.text('G-ACSS', 4.1, -1.05, 0.62, WHITE); },
    flank: (r) => {
      r.base(SKIN);
      r.rect(0.6, -0.035, 8, 0.0, { c: WHITE, r: 0.3 });
      r.text('GROSVENOR HOUSE', 2.5, 0.12, 0.15, WHITE);
      r.text('G-ACSS', 6.35, 0.05, 0.27, WHITE);
      r.fill((c) => c.arc(5.35, 0.02, 0.24, 0, 7), { c: WHITE }); r.text('34', 5.35, 0.01, 0.27, '#1c1b1b');
    },
    metal: (r) => { r.base(SKIN); r.fill((c) => c.ellipse(0.4, 0.05, 0.12, 0.07, 0, 0, 7), { c: '#d9e2e6', r: 0.12 }); },
    vert: (r) => { r.base(SKIN); r.fill((c) => c.arc(8.05, 0.82, 0.25, 0, 7), { c: WHITE }); r.text('34', 8.05, 0.81, 0.27, '#1c1b1b'); }, horiz: (r) => r.base(SKIN),
  },
  low: {
    hull: [[0, deep], [0.3, red], [1.2, deep], [2.6, red], [4.2, deep], [5.4, red], [6.6, deep]],
    art: [{ z: [5.4, 6.6], pts: [[5.55, 0.02], [6.4, 0.06], [6.4, 0.2], [5.55, 0.2]], color: white }], wing: [red, deep], under: deep, tailplane: red, fin: red, rudder: [deep],
  },
  fit: (b) => {
    for (const p of b.props) b.turned(spinner(0.17, 0.32, 0.14), red, 0, p);
    b.fairing([oval(5.7, 0.2, 0.74, 0.3), oval(6.1, 0.15, 0.7, 0.3), oval(7.2, 0.04, 0.56, 0.3)], red); // canopy fairs straight into the fin
    b.strut(V(0, 0, 7.6), V(0, -0.35, 7.95), 0.03, 'steel');
    for (const s of [-1, 1] as const) {
      b.on(s);
      const x = s * ENG, y = Y + ENG * RISE;
      b.fairing([
        oval(1.0, 0.16, y + 0.14, y - 0.18), oval(1.12, 0.23, y + 0.18, y - 0.27, y - 0.02, 2.4, 2.4), oval(1.9, 0.26, y + 0.24, y - 0.34, y - 0.02, 2.4, 2.4), oval(3.0, 0.27, y + 0.22, y - 0.4, y - 0.05), oval(4.0, 0.2, y + 0.14, y - 0.3, y - 0.06), oval(5.0, 0.03, y, y - 0.1),
      ], red, x);
      b.box(0.2, 0.1, 0.03, 'inside', x, y - 0.2, 1.11); // the slot that cools six cylinders in line
      b.rod(0.045, 0.5, 0x4a3c32, 'z', x + s * 0.2, y - 0.33, 2.2); b.flame(x + s * 0.2, y - 0.33, 2.46, 0.45, 0.05);
      const p = b.at(0, s, 6.5, 0.35, true); b.blob(0.03, 0.03, 0.08, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
