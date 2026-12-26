import { type Airframe } from './assemble';
import { V, sections } from './kit';
import type { Region } from './paint';
import { cranked, oval, spat, spinner } from './parts';

/**
 * Extra 300 (1988): 8.0 m span, 7.12 m long. Built by a champion for champions: a wing the
 * same above as below, so that upside down is as good as right way up, 300 horsepower,
 * and strength for ten times its own weight either way.
 */
const POST = 6.15, Y = -0.02, TIP = 4.0;
const YELLOW = '#efb921', BLACK = '#1c1e20', WHITE = '#f3f1ea', RED = '#c22c22';
const yellow = 0xefb921, amber = 0xd9a51a, black = 0x232527, white = 0xf3f1ea, red = 0xc22c22;
const body = sections([
  oval(0.1, 0.3, 0.2, -0.26, -0.02, 2.4), oval(0.35, 0.46, 0.3, -0.38, -0.03, 2.8), oval(1.2, 0.46, 0.38, -0.46, -0.02, 2.7), oval(2.0, 0.42, 0.44, -0.48, 0, 2.3, 2.7), oval(3.6, 0.38, 0.5, -0.4, 0.03, 2.1, 2.5), oval(4.8, 0.22, 0.42, -0.2, 0.09), oval(POST, 0.04, 0.3, 0.02, 0.16),
]);
const W = cranked([[0.2, 1.52], [3.94, 1.92], [TIP, 1.98]], [[0.2, 3.3], [3.94, 2.78], [TIP, 2.76]], 0.34);
/** Black rays from the wing root over yellow. */
const burst = (r: Region): void => {
  r.base({ c: YELLOW, r: 0.24 });
  for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.24; r.fill((c) => { c.moveTo(0, -0.95); for (const q of [a, a + 0.11]) c.lineTo(5 * Math.cos(q), -0.95 + 5 * Math.sin(q)); }, { c: BLACK, r: 0.24 }); }
};

export const EXTRA300: Airframe = {
  key: 'extra300', insignia: 'star30', scale: 1.24, offset: V(0, 1.3, -2.75), body, post: POST, metal: [0.1, 1.15], girth: 0.95, civil: true, flex: true,
  wings: [{ ...W, y: Y, rise: 0, thick: 0.14, camber: 0, spars: [0.3, 0.7], taut: true, aileron: { x0: 1.0, x1: 3.85, chord: 0.42 }, sheet: 2048 }],
  cockpit: { z: 3.35, half: 0.4, width: 0.28, depth: 0.7 },
  crew: [{ z: 2.35, half: 0.36, width: 0.28, depth: 0.7 }],
  canopy: {
    frame: black, clear: true, blown: true, frames: [1.98, 3.9],
    keys: [oval(1.6, 0.14, 0.44, 0.36, 0.39), oval(1.98, 0.29, 0.72, 0.34, 0.42, 2.3, 2), oval(2.6, 0.33, 0.94, 0.38, 0.5, 2.1, 2), oval(3.3, 0.33, 1.0, 0.4, 0.52, 2.1, 2), oval(3.9, 0.28, 0.86, 0.4, 0.5, 2, 2), oval(4.7, 0.1, 0.5, 0.36, 0.42)],
  },
  tail: {
    hingeZ: 5.85, y: 0.2, rudderY: 0.18,
    stab: [[0.02, 5.2, 1], [1.45, 5.42, 1], [1.5, 5.838, 1], [0.02, 5.838, 1]],
    elev: [[0.05, 5.862, 1], [1.5, 5.862, 1], [1.5, 6.2, 1], [0.1, 6.45, 1]],
    fin: [[5.2, 0.34, 1], [5.75, 0.95], [5.95, 1.14], [POST - 0.01, 1.18, 1], [POST - 0.01, 0.12, 1]],
    rudder: [[POST + 0.01, -0.16, 1], [POST + 0.01, 1.18, 1], [POST + 0.35, 1.16], [POST + 0.62, 0.9], [POST + 0.78, 0.2], [POST + 0.6, -0.14]],
  },
  muzzles: [V(-1.1, 0, 1.5), V(1.1, 0, 1.5)],
  prop: { radius: 1.0, z: -0.02, blades: 3, tip: 0xf3f1ea },
  paint: {
    seed: 300, tape: [YELLOW, WHITE],
    top: burst,
    under: (r) => { r.base({ c: WHITE, r: 0.24 }); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) r.rect(0.3 + i * 0.42, -2.1 + j * 0.42, 0.72 + i * 0.42, -1.68 + j * 0.42, { c: BLACK, r: 0.24 }); }, // chequers below, so the judges know which side they see
    flank: (r) => {
      r.base({ c: YELLOW, r: 0.24 });
      r.fill((c) => { c.moveTo(1.1, -0.04); c.bezierCurveTo(2.4, 0.02, 3.6, 0.3, 6.3, 0.16); c.lineTo(6.3, -1); c.lineTo(1.1, -1); }, { c: BLACK, r: 0.24 });
      r.line((c) => { c.moveTo(1.1, -0.01); c.bezierCurveTo(2.4, 0.05, 3.6, 0.33, 6.3, 0.19); }, 0.05, { c: RED, r: 0.24 });
      r.text('EXTRA 300', 4.0, 0.0, 0.2, WHITE);
    },
    metal: (r) => { r.base({ c: YELLOW, r: 0.22 }); r.rect(-1, -2, 2, -0.04, { c: BLACK, r: 0.22 }); r.rect(-1, -0.04, 2, 0.02, { c: RED, r: 0.22 }); r.screws(1.1, -0.8, 1.1, 0.8); },
    vert: (r) => { r.base({ c: YELLOW, r: 0.24 }); for (let i = 0; i < 4; i++) r.fill((c) => { c.moveTo(5.1, 0.1); c.lineTo(7.2, -0.1 + i * 0.4); c.lineTo(7.2, 0.1 + i * 0.4); }, { c: BLACK, r: 0.24 }); },
    horiz: (r) => { r.base({ c: YELLOW, r: 0.24 }); r.rect(1.15, -7, 2, -5, { c: BLACK, r: 0.24 }); },
  },
  low: {
    hull: [[0.1, black], [0.35, yellow], [1.2, amber], [2.0, yellow], [3.6, amber]], belly: black, art: [{ z: [0.35, 1.2], pts: [[0.37, 0.02], [1.18, 0.02], [1.18, -0.05], [0.37, -0.05]], color: red }, { z: [1.2, 2.0], pts: [[1.22, 0.02], [1.98, 0.08], [1.98, 0.01], [1.22, -0.05]], color: red }],
    wing: [yellow, black], under: white, tailplane: yellow, fin: yellow, rudder: [black],
  },
  fit: (b) => {
    b.turned(spinner(0.24, 0.42, 0.14), red, 0, b.props[0]);
    for (const s of [-1, 1] as const) {
      b.blob(0.1, 0.08, 0.02, 'inside', s * 0.26, 0.02, 0.17);
      b.strut(V(s * 0.3, -0.42, 1.5), V(s * 0.86, -1.02, 1.42), 0.03, yellow, 3.6); // sprung legs of carbon and glass
      b.wheel(s * 0.9, -1.1, 1.42, 0.19, white); spat(b, s * 0.9, -1.07, 1.42, 0.19, yellow);
      b.rod(0.035, 0.4, 'steel', 'z', s * 0.16, -0.5, 1.2); b.flame(s * 0.16, -0.5, 1.42, 0.24, 0.03);
      b.on(s);
      const t = b.at(0, s, 3.96, 0.45, true); // sighting frame on the wingtip, to measure angles against the sky
      const o = V(t.x + s * 0.03, Y, t.z), p = [V(o.x + s * 0.42, Y + 0.4, o.z), V(o.x + s * 0.42, Y - 0.4, o.z), V(o.x + s * 0.42, Y, o.z - 0.42), V(o.x + s * 0.42, Y, o.z + 0.42)];
      for (const q of p) b.strut(o, q, 0.01, 'steel'); b.strut(p[0], p[2], 0.01, 'steel'); b.strut(p[2], p[1], 0.01, 'steel'); b.strut(p[1], p[3], 0.01, 'steel'); b.strut(p[3], p[0], 0.01, 'steel');
      b.on(0);
    }
    b.strut(V(0, -0.02, 5.9), V(0, -0.3, 6.35), 0.018, 'steel', 2.4); b.wheel(0, -0.36, 6.42, 0.08, black);
  },
};
