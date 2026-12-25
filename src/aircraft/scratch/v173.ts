import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { coat, oval, pane, seams } from './parts';

/**
 * Vought V-173 "Flying Pancake" (1942): 7.1 m across, 8.1 m long. All wing and
 * nearly round, with two enormous propellers at the corners blowing over it,
 * so that it hung in the air at a jogger's pace and refused to stall.
 */
const POST = 7.3, TIP = 3.55, PROP = 2.85;
const yellow = 0xe9b52c, amber = 0xd9a524, silver = 0xc3c8c9, WINDOW = 0x2d3a40;
const body = sections([oval(0.05, 0.08, 0.1, -0.12), oval(0.4, 0.38, 0.42, -0.42), oval(1.1, 0.55, 0.78, -0.55), oval(2.0, 0.6, 1.02, -0.6), oval(3.4, 0.52, 0.86, -0.56), oval(5.4, 0.3, 0.48, -0.38), oval(POST, 0.04, 0.08, -0.08)]);
const lead = (x: number): number => 1.5 * (x / TIP) ** 2.2, trail = (x: number): number => 6.9 - 3.6 * (x / TIP) ** 2.3;

export const V173: Airframe = {
  key: 'v173', insignia: 'star42', scale: 1.02, offset: V(0, 2.3, -3.3), body, post: POST, metal: [0.05, 0.4], girth: 1.7, sealed: true, civil: true,
  wings: [{ chord: 6.9, tip: TIP, le: 0.35, y: 0, lead, trail, thick: 0.14, camber: 0.002, spars: [0.2, 0.62], ribs: ribsAt(0, 3.35, 0.42), taut: true, split: true, top: { x: 2.3, f: 0.42, r: 0.55 }, under: { x: 2.3, f: 0.42, r: 0.55 }, sheet: 2048 }],
  cockpit: { z: 1.6, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 6.0, y: 0.05, rudderY: 0.1, post: 7.1, twin: 1.35,
    elev: [[2.75, 5.35, 1], [4.55, 5.7], [4.75, 6.1], [4.6, 6.6], [2.4, 6.75, 1]],
    fin: [[5.6, 0.15, 1], [6.1, 1.1], [6.7, 1.55], [7.06, 1.6, 1], [7.06, 0.0, 1]],
    rudder: [[7.12, -0.1, 1], [7.12, 1.6, 1], [7.6, 1.45], [7.85, 0.8], [7.75, 0.1], [7.5, -0.1]],
  },
  muzzles: [V(-0.9, 0, 0.3), V(0.9, 0, 0.3)],
  prop: { radius: 2.5, z: -0.45, x: PROP, y: 0, blades: 3, tip: 0xf1eee4 },
  paint: {
    seed: 173, tape: ['#d9a524', '#b9bfc0'],
    top: (r) => { r.base({ c: '#e9b52c', r: 0.42 }); seams(r, [1.35, 2.7], []); }, under: coat('#c3c8c9', 0.45, 0.2),
    flank: (r) => { r.base({ c: '#e9b52c', r: 0.42 }); r.rect(0, -3, 8, -0.05, { c: '#c3c8c9', r: 0.45, m: 0.2 }); r.text('V-173', 4.4, 0.12, 0.3, '#22262a'); },
    metal: coat('#e9b52c', 0.42), vert: (r) => { r.base({ c: '#e9b52c', r: 0.42 }); r.text('NAVY', 6.75, 0.55, 0.24, '#22262a'); }, horiz: coat('#e9b52c', 0.42),
  },
  low: { hull: [[0.05, amber], [0.4, yellow], [1.1, amber], [2, yellow], [3.4, amber], [5.4, yellow]], belly: silver, wing: [yellow, amber], under: silver, tailplane: yellow, fin: yellow, rudder: [amber] },
  fit: (b) => {
    b.facets([...pane(body, 0.75, 1.3, 0.05, 1.05), ...pane(body, 1.36, 2.0, 0.05, 1.1), ...pane(body, 2.06, 2.75, 0.05, 1.05), ...pane(body, 0.3, 0.85, 1.75, 2.4)], WINDOW);
    b.facets([0.5, 1.0].map((x) => [V(x, 0.12, 0.42 + lead(x)), V(x + 0.42, 0.12, 0.42 + lead(x + 0.42)), V(x + 0.42, -0.14, 0.42 + lead(x + 0.42)), V(x, -0.14, 0.42 + lead(x))].map((p) => p.setZ(p.z - 0.1))), WINDOW); // glazed leading edge
    for (const s of [-1, 1]) {
      b.fairing([oval(-0.35, 0.14, 0.14, -0.14), oval(0.1, 0.24, 0.24, -0.24), oval(1.4, 0.3, 0.34, -0.34), oval(3.2, 0.06, 0.12, -0.12)], yellow, s * PROP);
      // ---- stalky undercarriage that held the nose up at 22 degrees
      b.strut(V(s * 1.0, -0.2, 1.9), V(s * 1.45, -2.15, 1.6), 0.07, silver, 2.2);
      b.strut(V(s * 1.9, -0.2, 2.5), V(s * 1.45, -2.0, 1.6), 0.045, silver, 2);
      b.wheel(s * 1.5, -2.2, 1.55, 0.36, silver);
    }
    b.strut(V(0, -0.1, 6.5), V(0, -0.5, 6.75), 0.04, 'steel');
    b.wheel(0, -0.55, 6.8, 0.13, 0x3c4147);
  },
};
