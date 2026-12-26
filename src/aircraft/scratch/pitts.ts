import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import type { Region } from './paint';
import { oval, spat, spinner, straight } from './parts';

/**
 * Pitts S-1S Special (1944): 5.3 m span, 4.7 m long. The smallest biplane that
 * does everything: a big engine, short wings, and a sunburst so the judges can
 * tell which way up it is.
 */
const POST = 4.05;
const WHITE = '#f1eee6', white = 0xf1eee6, bone = 0xdfdbd0, RED = '#bf2a22', red = 0xbf2a22, NAVY = '#1f3157';
const body = sections([
  oval(0.08, 0.2, 0.16, -0.22, -0.02), oval(0.2, 0.38, 0.27, -0.32, -0.02, 2.4, 2.4), oval(0.9, 0.36, 0.32, -0.36, 0, 2.4, 2.6), oval(1.7, 0.31, 0.36, -0.38, 0.02, 2.3, 3), oval(2.5, 0.29, 0.42, -0.34, 0.04, 2, 3), oval(3.2, 0.18, 0.34, -0.2, 0.06, 2, 2.8), oval(POST, 0.03, 0.2, -0.02, 0.09),
]);
const rig = { thick: 0.12, camber: 0.004, spars: [0.2, 0.7], sheet: 2048 };
const swept = (() => { const w = straight(0.92, 2.35, 2.64, 0.3, 0.3); return { ...w, lead: (x: number) => w.lead(x) + x * 0.11, trail: (x: number) => w.trail(x) + x * 0.11 }; })();
/** Rays fanning out along the wing. */
const burst = (r: Region): void => {
  r.base({ c: WHITE, r: 0.3 });
  for (let i = 0; i < 6; i++) { const a = -0.08 + i * 0.27; r.fill((c) => { c.moveTo(0, -1.05); for (const q of [a, a + 0.13]) c.lineTo(4 * Math.cos(q), -1.05 + 4 * Math.sin(q)); }, { c: RED, r: 0.3 }); }
};

export const PITTS: Airframe = {
  key: 'pitts', insignia: 'star30', scale: 1.72, offset: V(0, 1.45, -1.9), body, post: POST, metal: [0.08, 0.98], girth: 0.75, civil: true,
  wings: [
    { ...swept, ...rig, ribs: ribsAt(0, 2.35, 0.22), y: 0.72, le: 0.72, rise: 0.0, aileron: { x0: 1.1, x1: 2.32, chord: 0.22 } },
    { ...straight(0.92, 2.25, 2.54, 0.3, 0.3), ...rig, ribs: ribsAt(0, 2.25, 0.22), y: -0.32, le: 1.12, rise: 0.045, aileron: { x0: 1.1, x1: 2.22, chord: 0.22 } },
  ],
  cockpit: { z: 2.42, half: 0.33, width: 0.22, depth: 0.55 },
  canopy: {
    frame: red, clear: true, blown: true, frames: [2.12, 2.75],
    keys: [oval(1.85, 0.12, 0.4, 0.3, 0.34), oval(2.12, 0.21, 0.62, 0.28, 0.34, 2.2, 2), oval(2.45, 0.24, 0.73, 0.28, 0.34, 2.1, 2), oval(2.75, 0.22, 0.68, 0.28, 0.34, 2, 2), oval(3.2, 0.08, 0.4, 0.28, 0.33)],
  },
  tail: {
    hingeZ: 3.88, y: 0.16, rudderY: 0.12,
    stab: [[0.02, 3.35, 1], [0.35, 3.42], [0.8, 3.66], [0.92, 3.868, 1], [0.02, 3.868, 1]],
    elev: [[0.04, 3.892, 1], [0.92, 3.892, 1], [0.9, 4.1], [0.65, 4.25], [0.1, 4.16, 1]],
    fin: [[3.3, 0.3, 1], [3.7, 0.52], [3.92, 0.72], [POST - 0.01, 0.76, 1], [POST - 0.01, 0.1, 1]],
    rudder: [[POST + 0.01, -0.14, 1], [POST + 0.01, 0.76, 1], [POST + 0.2, 0.74], [POST + 0.46, 0.52], [POST + 0.52, 0.2], [POST + 0.4, -0.1], [POST + 0.2, -0.17]],
  },
  muzzles: [V(-0.6, -0.25, 1.0), V(0.6, -0.25, 1.0)],
  prop: { radius: 0.93, z: -0.1, blades: 2 },
  paint: {
    seed: 1944, tape: ['#f7f4ec', '#f7f4ec'],
    top: burst, under: (r) => { r.base({ c: WHITE, r: 0.3 }); for (let i = 0; i < 6; i++) r.rect(0.35 + i * 0.42, -2, 0.56 + i * 0.42, 1, { c: NAVY, r: 0.3 }); }, // checks below, to tell which way is up
    flank: (r) => {
      r.base({ c: WHITE, r: 0.3 });
      for (const [a, k] of [[0.34, 0.16], [0.05, 0.12], [-0.22, 0.13]]) r.fill((c) => { c.moveTo(0.9, a - 0.02); c.lineTo(4.2, 0.12); c.lineTo(0.9, a - k); }, { c: RED, r: 0.3 });
      r.text('N1944', 3.05, 0.2, 0.11, NAVY);
    },
    metal: (r) => { r.base({ c: RED, r: 0.26 }); r.screws(0.92, -0.7, 0.92, 0.7); },
    vert: (r) => { r.base({ c: WHITE, r: 0.3 }); for (let i = 0; i < 4; i++) r.fill((c) => { c.moveTo(3.2, 0.1); c.lineTo(4.8, -0.05 + i * 0.28); c.lineTo(4.8, 0.09 + i * 0.28); }, { c: RED, r: 0.3 }); },
    horiz: burst,
  },
  low: {
    hull: [[0.08, red], [0.98, white], [1.7, bone], [2.5, white], [3.2, bone]], art: [{ z: [0.98, 1.7], pts: [[1.0, 0.2], [1.68, 0.12], [1.68, -0.02], [1.0, -0.04]], color: red }, { z: [1.7, 2.5], pts: [[1.72, 0.12], [2.48, 0.1], [2.48, 0.01], [1.72, -0.02]], color: red }],
    wing: [red, white], under: 0x33456b, tailplane: white, fin: white, rudder: [red],
  },
  fit: (b) => {
    b.turned(spinner(0.17, 0.3, 0.14), white, 0, b.props[0]);
    b.box(0.5, 0.12, 0.02, 'inside', 0, 0.04, 0.17);
    for (const s of [-1, 1] as const) {
      const lo = (x: number, f: number) => b.at(1, s, x, f, true), hi = (x: number, f: number) => b.at(0, s, x, f, false);
      b.strut(lo(1.85, 0.42), hi(1.85, 0.42), 0.026, white, 6); // I-strut
      for (const f of [0.2, 0.7]) {
        b.strut(V(s * 0.27, 0.28, 0.95 + f * 0.62), hi(0.36, f), 0.016, white, 2.2);
        b.wire(V(s * 0.3, -0.3, 1.12 + 0.92 * f), hi(1.85, f)); b.wire(hi(0.36, f), lo(1.85, f));
      }
      b.strut(V(s * 0.24, -0.32, 0.85), V(s * 0.72, -0.86, 0.72), 0.026, red, 3.2);
      b.wheel(s * 0.76, -0.94, 0.74, 0.17, white);
      spat(b, s * 0.76, -0.92, 0.74, 0.17, red);
      b.rod(0.03, 0.3, 'steel', 'z', s * 0.14, -0.38, 0.75); b.flame(s * 0.14, -0.38, 0.92, 0.22, 0.028);
      b.wire(V(s * 0.6, 0.18, 3.8), V(0, 0.68, 3.95)); b.wire(V(s * 0.6, 0.14, 3.8), V(0, -0.02, 3.9));
    }
    b.strut(V(0, -0.06, 3.75), V(0, -0.24, 4.15), 0.016, 'steel', 2); b.wheel(0, -0.28, 4.18, 0.06, white);
  },
};
