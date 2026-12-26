import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, ridges, tapered } from './parts';

/**
 * Douglas TBD-1 Devastator (1937): 15.24 m span, 10.67 m long. The Navy's first all-metal
 * monoplane, in the bright colours of peace: yellow wings of ribbed metal, a red tail for
 * the Yorktown, a glasshouse for three, and a torpedo hung nose down.
 */
const POST = 9.75, LE = 2.35, Y = -0.5, TIP = 7.62;
const SILVER = { c: '#c6cbcc', r: 0.42, m: 0.4 }, YELLOW = '#e0a92a', RED = '#b22a22', INK = '#1f2325', WHITE = '#efece2';
const silver = 0xc6cbcc, dull = 0xb1b8ba, yellow = 0xe0a92a, amber = 0xcc961f, red = 0xb22a22;
const body = sections([
  oval(1.0, 0.64, 0.64, -0.68, 0), oval(1.9, 0.68, 0.74, -0.86, 0, 2.1, 2.3), oval(3.2, 0.68, 0.82, -0.92, 0, 2.1, 2.5), oval(5.4, 0.6, 0.84, -0.84, 0.02, 2.1, 2.5), oval(7.2, 0.42, 0.74, -0.46, 0.1), oval(8.7, 0.2, 0.56, -0.06, 0.22), oval(POST, 0.06, 0.46, 0.12, 0.29),
]);
const W = tapered({ root: 3.55, tipChord: 1.75, tip: TIP, last: 6.5, sweep: 0.1, round: 0.42 });
const bend = (x: number): number => 0.12 * Math.max(0, x - 2.6);

export const TBD: Airframe = {
  key: 'tbd', insignia: 'star30', scale: 0.96, offset: V(0, 1.4, -4.0), body, post: POST, metal: [1.0, 1.7], girth: 1.5, flex: true,
  wings: [{
    ...W, y: Y, le: LE, bend, thick: 0.17, camber: 0.012, spars: [0.28, 0.68], ribs: ribsAt(0, 6.5, 0.5), taut: true, cuts: [2.6],
    aileron: { x0: 4.2, x1: 6.45, chord: 0.5 }, top: { x: 5.4, f: 0.48, r: 0.72 }, under: { x: 5.4, f: 0.48, r: 0.72 }, sheet: 2048,
  }],
  cockpit: { z: 3.0, half: 0.44, width: 0.32, depth: 0.85 },
  crew: [{ z: 4.4, half: 0.4, width: 0.32, depth: 0.85 }, { z: 5.9, half: 0.4, width: 0.32, depth: 0.85 }],
  canopy: {
    frame: silver, frames: [2.5, 2.72, 3.4, 4.0, 4.7, 5.3, 6.0, 6.5],
    keys: [oval(2.1, 0.22, 0.86, 0.66, 0.72, 2.8, 2), oval(2.5, 0.38, 1.24, 0.66, 0.74, 2.8, 2), oval(3.1, 0.41, 1.38, 0.66, 0.76, 2.4, 2), oval(5.6, 0.39, 1.34, 0.64, 0.76, 2.4, 2), oval(6.6, 0.32, 1.16, 0.58, 0.7, 2.2, 2), oval(7.1, 0.16, 0.84, 0.56, 0.66, 2, 2)],
  },
  tail: {
    hingeZ: 9.0, y: 0.42, rudderY: 0.3,
    stab: [[0.03, 7.75, 1], [1.4, 8.0], [2.2, 8.35], [2.44, 8.65], [2.46, 8.988, 1], [0.03, 8.988, 1]],
    elev: [[0.05, 9.012, 1], [2.46, 9.012, 1], [2.3, 9.35], [1.7, 9.55], [0.7, 9.62], [0.15, 9.45, 1]],
    fin: [[7.4, 0.62, 1], [8.2, 1.0], [8.8, 1.62], [9.3, 1.96], [POST - 0.012, 2.02, 1], [POST - 0.012, 0.2, 1]],
    rudder: [[POST + 0.012, 0.08, 1], [POST + 0.012, 2.02, 1], [POST + 0.35, 1.94], [POST + 0.76, 1.4], [POST + 0.9, 0.85], [POST + 0.76, 0.34], [POST + 0.35, 0.08]],
  },
  side: { z: 7.75, y: 0.06, r: 0.26 },
  retract: { x: 2.45, y: -1.62, z: 3.1, r: 0.42, top: -0.5, door: silver, leg: 0.07, third: { y: -0.24, z: 8.9, r: 0.17, top: 0.2 } },
  muzzles: [V(0.3, 0.74, 0.8)],
  prop: { radius: 1.65, z: 0.02, blades: 3, tip: 0xb22a22 },
  paint: {
    seed: 1937, tape: [YELLOW, '#c6cbcc'],
    top: (r, w) => {
      r.base({ c: YELLOW, r: 0.5 }); ridges(r, true, 0.16);
      r.fill((c) => { c.moveTo(0, 1); c.lineTo(0.42, 1); c.lineTo(2.7, -(w.lead(2.7) + 1.6)); c.lineTo(2.7, -(w.lead(2.7) + 2.3)); c.lineTo(0, -0.6); }, { c: RED, r: 0.5 }); // section leader's chevron
    },
    under: (r) => r.base(SILVER),
    flank: (r) => {
      r.base(SILVER); panels(r, [2.3, 3.7, 5.0, 6.7, 8.4], [0.3]);
      r.text('5-T-1', 4.35, 0.0, 0.52, INK); r.text('U.S. NAVY', 6.35, 0.18, 0.16, INK);
      r.stain(1.7, -0.5, 2.4, -0.02, 0.18, '30,26,20', 0.35);
    },
    metal: (r) => { r.base({ c: '#c6cbcc', r: 0.32, m: 0.5 }); r.rect(0.9, -2, 1.3, 2, { c: RED, r: 0.45 }); panels(r, [1.64], []); },
    vert: (r) => { r.base({ c: RED, r: 0.5 }); r.text('TBD-1', 8.75, 0.86, 0.15, WHITE); }, horiz: (r) => r.base({ c: RED, r: 0.5 }),
  },
  low: {
    hull: [[1.0, red], [1.3, silver], [1.9, dull], [3.2, silver], [5.4, dull], [7.2, silver], [8.4, dull]],
    wing: [yellow, amber], under: silver, tailplane: red, fin: red, rudder: [0x9f241d],
  },
  fit: (b) => {
    b.radial(0.56, 14, 0.62);
    b.turned([[0.44, 0.5], [0.5, 0.4], [0.57, 0.38], [0.63, 0.46], [0.67, 0.64], [0.68, 0.95], [0.64, 1.12]], red);
    b.rod(0.6, 0.01, 'inside', 'z', 0, 0, 0.96); b.rod(0.14, 0.5, 'steel', 'z', 0, 0, 0.3);
    b.turned([[0.02, -0.26], [0.09, -0.22], [0.13, -0.12], [0.14, 0.1]], 'steel', 0, b.props[0]);
    b.box(0.3, 0.14, 0.7, silver, 0, 0.74, 1.35);
    // The torpedo, slung nose down under the belly.
    b.strut(V(0, -1.42, 1.9), V(0, -1.12, 6.0), 0.25, 0x9aa1a3); b.blob(0.25, 0.25, 0.42, 0x8a5a3a, 0, -1.42, 1.9); b.blob(0.24, 0.24, 0.6, 0x9aa1a3, 0, -1.12, 6.0);
    b.box(0.72, 0.03, 0.34, 0x8a9193, 0, -1.1, 6.3); b.box(0.03, 0.72, 0.34, 0x8a9193, 0, -1.1, 6.3);
    for (const z of [2.6, 4.7]) b.strut(V(0, -0.85, z), V(0, -1.2, z), 0.05, 'steel', 3);
    b.strut(V(0, 1.12, 6.4), V(0, 1.4, 7.5), 0.032, 'gun');
    b.strut(V(0, 1.34, 3.6), V(0, 2.0, 3.65), 0.022, silver, 1.8); b.wire(V(0, 1.98, 3.65), V(0, 2.0, 9.5));
    b.strut(V(0, -0.2, 8.2), V(0, -0.34, 9.3), 0.03, 'steel'); // hook
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 0.6, -0.52, 1.5), V(s * 0.72, -0.58, 2.1), 0.07, 0x4a3c32); b.flame(s * 0.74, -0.59, 2.18, 0.4, 0.05);
      b.on(s);
      b.wheel(s * 2.45, Y - 0.28, 3.55, 0.4, silver); // half of each wheel always showed, even with the gear up
      const p = b.at(0, s, 6.9, 0.3, true); b.blob(0.07, 0.05, 0.12, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
