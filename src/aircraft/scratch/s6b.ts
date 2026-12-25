import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { spinner, tapered } from './parts';

/**
 * Supermarine S.6B (1931): 9.14 m span, 8.79 m long. The seaplane that won the
 * Schneider Trophy for good and then passed 400 mph: a 2,350 hp Rolls-Royce R,
 * a skin that is mostly radiator, and floats longer than the wings are wide.
 */
const POST = 8.05, FLOAT = 1.12, DECK = -1.72;
const SILVER = { c: '#c3c9cc', r: 0.3, m: 0.6 }, BLUE = { c: '#1f4a86', r: 0.3, m: 0 };
const silver = 0xc5cbce, shade = 0xb3babe, blue = 0x24508c, deep = 0x1c437b, brass = 0xb98d45;
const body = sections([
  { z: 0.42, w: 0.27, top: 0.27, mid: 0, bot: -0.28, kt: 2, kb: 2 },
  { z: 1.1, w: 0.35, top: 0.4, mid: 0, bot: -0.44, kt: 2.2, kb: 2.3 },
  { z: 2.4, w: 0.38, top: 0.46, mid: 0, bot: -0.52, kt: 2.3, kb: 2.4 },
  { z: 3.8, w: 0.37, top: 0.5, mid: 0, bot: -0.5, kt: 2.1, kb: 2.3 },
  { z: 5.0, w: 0.31, top: 0.48, mid: 0.02, bot: -0.42, kt: 2, kb: 2.2 },
  { z: 6.6, w: 0.17, top: 0.42, mid: 0.08, bot: -0.24, kt: 2, kb: 2 },
  { z: POST, w: 0.04, top: 0.36, mid: 0.12, bot: -0.08, kt: 2, kb: 2 },
]);
const W = tapered({ root: 1.75, tipChord: 1.35, tip: 4.57, last: 3.85, sweep: 0.035, round: 0.5 });

export const S6B: Airframe = {
  key: 's6b', insignia: 'rafA', scale: 1.06, offset: V(0, 1.75, -3.8), body, post: POST, metal: [0.42, 1.9], girth: 1.0, flex: true,
  wings: [{
    ...W, y: -0.24, le: 2.2, rise: 0.01, thick: 0.085, camber: 0.004, spars: [0.2, 0.7], ribs: ribsAt(0, 3.85, 0.3), taut: true,
    aileron: { x0: 2.2, x1: 3.8, chord: 0.24 }, sheet: 2048,
  }],
  cockpit: { z: 4.25, half: 0.33, width: 0.22, depth: 0.7 },
  tail: {
    hingeZ: 7.6, y: 0.2, rudderY: 0.1,
    stab: [[0.03, 6.9, 1], [0.7, 6.96], [1.15, 7.2], [1.25, 7.588, 1], [0.03, 7.588, 1]],
    elev: [[0.05, 7.612, 1], [1.25, 7.612, 1], [1.16, 7.86], [0.8, 8.0], [0.15, 8.0, 1]],
    fin: [[6.35, 0.38, 1], [7.0, 0.7], [7.5, 1.15], [7.85, 1.3], [POST - 0.012, 1.32, 1], [POST - 0.012, -0.06, 1]],
    rudder: [[POST + 0.012, -0.3, 1], [POST + 0.012, 1.32, 1], [POST + 0.28, 1.25], [POST + 0.5, 0.85], [POST + 0.54, 0.3], [POST + 0.42, -0.15], [POST + 0.2, -0.32]],
  },
  retract: { x: FLOAT, y: -2.4, z: 3.6, r: 0.2, top: -2.1, door: silver, more: [{ x: FLOAT, y: -2.4, z: 1.4, r: 0.16, top: -2.1 }] },
  muzzles: [V(-0.42, 0.16, 0.7), V(0.42, 0.16, 0.7)],
  prop: { radius: 1.3, z: 0.24, blades: 2 },
  paint: {
    seed: 1931, tape: ['#c3c9cc', '#c3c9cc'],
    top: (r, w) => {
      r.base(SILVER);
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (let i = 1; i < 26; i++) r.line((c) => { c.moveTo(0.35 + i * 0.14, at(0.35 + i * 0.14, 0.1)); c.lineTo(0.35 + i * 0.14, at(0.35 + i * 0.14, 0.72)); }, 0.012, { c: 'rgba(30,40,50,0.4)', h: 0.4 }); // radiator skin
    },
    under: (r) => r.base(SILVER),
    flank: (r) => {
      r.base(BLUE);
      r.fill((c) => { c.moveTo(1, -2); c.lineTo(1, -0.2); c.lineTo(5, -0.16); c.lineTo(8.2, -0.02); c.lineTo(8.2, -2); }, SILVER);
      panels(r, [2.3, 3.4, 5.2, 6.3], []);
      for (const v of [0.02, 0.1, 0.18]) r.rect(4.9, v - 0.012, 7.4, v + 0.012, { c: '#b98d45', r: 0.35, m: 0.7 }); // oil coolers along the flank
      r.text('S1595', 5.6, -0.37, 0.17, '#1d1e20');
      r.fill((c) => c.arc(3.05, 0.1, 0.27, 0, 7), { c: '#f1eee4' });
      r.text('1', 3.05, -0.08, 0.36, '#1d1e20');
    },
    metal: (r) => { r.base(BLUE); r.rect(0, -2, 3, -0.2, SILVER); panels(r, [0.46, 1.2, 1.84], []); },
    vert: (r) => { r.base(BLUE); ['#24365f', '#e9e4d6', '#9c3226'].forEach((c, i) => r.rect(POST + 0.18 * i, -0.5, POST + 0.18 * (i + 1) + 0.04, 1.5, { c, r: 0.4 })); },
    horiz: (r) => r.base(SILVER),
  },
  low: {
    hull: [[0.42, blue], [1.1, deep], [2.4, blue], [3.8, deep], [5.0, blue], [6.6, deep]], belly: silver,
    art: [{ z: [2.4, 3.8], pts: [[2.78, -0.02], [2.95, -0.16], [3.2, -0.16], [3.36, 0.0], [3.36, 0.2], [3.2, 0.34], [2.95, 0.34], [2.78, 0.2]], color: 0xf1eee4 }, { z: [2.4, 3.8], pts: [[3.03, -0.09], [3.12, -0.09], [3.12, 0.27], [3.03, 0.27]], color: 0x1d1e20 }],
    wing: [silver, shade], under: shade, tailplane: silver, fin: blue, rudder: [0x24365f, 0xe9e4d6, 0x9c3226],
  },
  fit: (b) => {
    b.turned(spinner(0.27, 0.62, 0.2), 'alu', 0, b.props[0]);
    b.box(0.2, 0.1, 0.03, 'inside', 0, -0.3, 0.52);
    for (const s of [-1, 1] as const) {
      b.fairing([ // cam covers of the two banks
        { z: 0.7, w: 0.03, top: 0.36, mid: 0.3, bot: 0.22, kt: 2, kb: 2 }, { z: 1.1, w: 0.1, top: 0.52, mid: 0.36, bot: 0.24, kt: 2, kb: 2 },
        { z: 2.5, w: 0.1, top: 0.58, mid: 0.42, bot: 0.3, kt: 2, kb: 2 }, { z: 3.4, w: 0.02, top: 0.5, mid: 0.42, bot: 0.36, kt: 2, kb: 2 },
      ], blue, s * 0.17);
      for (let i = 0; i < 6; i++) b.strut(V(s * 0.31, 0.2, 1.2 + i * 0.22), V(s * 0.41, 0.19, 1.28 + i * 0.22), 0.032, 0x4a3c32, 1.4);
      b.flame(s * 0.43, 0.19, 2.6, 0.55, 0.055);
      const x = s * FLOAT, at = (z: number, w: number, top: number, bot: number) => ({ z, w, top: DECK + top, mid: DECK - 0.22, bot: DECK - bot, kt: 2, kb: 1.6 });
      b.fairing([
        at(-0.15, 0.03, -0.16, 0.26), at(0.35, 0.2, -0.02, 0.46), at(1.3, 0.31, 0.02, 0.62), at(3.7, 0.32, 0.02, 0.66), at(3.8, 0.31, 0.02, 0.54), at(5.6, 0.2, -0.04, 0.42), at(7.1, 0.03, -0.12, 0.24),
      ], silver, x);
      b.fairing([at(1.0, 0.02, 0.0, 0.1), at(1.5, 0.2, 0.035, 0.12), at(4.6, 0.18, 0.02, 0.12), at(5.4, 0.02, -0.03, 0.1)], brass, x); // the float decks were radiators too
      b.strut(V(s * 0.3, -0.4, 1.35), V(x, DECK, 1.6), 0.06, silver, 2.4);
      b.strut(V(s * 0.32, -0.42, 3.5), V(x, DECK, 3.7), 0.06, silver, 2.4);
      for (const f of [0.2, 0.7]) {
        b.wire(V(x, DECK, 1.6 + f * 3), b.at(0, s, 2.6, f, false));
        b.wire(V(s * 0.3, 0.34, 2.2 + f * 1.75), b.at(0, s, 2.6, f, true));
      }
      b.wire(V(x, DECK, 1.6), V(-x, DECK, 3.7));
      b.strut(V(s * 0.08, 0.0, 7.4), V(s * 0.75, 0.18, 7.4), 0.016, silver, 1.8);
    }
    b.fairing([ // headrest running into the fin
      { z: 4.62, w: 0.13, top: 0.68, mid: 0.5, bot: 0.4, kt: 2, kb: 2 }, { z: 4.9, w: 0.14, top: 0.7, mid: 0.48, bot: 0.38, kt: 2, kb: 2 }, { z: 6.7, w: 0.04, top: 0.5, mid: 0.4, bot: 0.3, kt: 2, kb: 2 },
    ], blue);
  },
};
