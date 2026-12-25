import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { coat, oval, pane, seams } from './parts';

/**
 * SNECMA C.450 Coleoptere (1959): 3.2 m ring, 8 m long. The "beetle": a jet
 * engine with a cockpit on top and a wing bent round into a hoop, made to rise
 * from its tail and tip over into level flight. It never quite got that far.
 */
const POST = 7.2, FRONT = 3.7, BACK = 6.75, R = 1.6;
const METAL = { c: '#c7cccd', r: 0.32, m: 0.6 }, metal = 0xc3c9ca, shade = 0xaeb6b9, red = 0xb52a20, WINDOW = 0x25313a;
const body = sections([oval(0, 0.06, 0.02, -0.1), oval(0.4, 0.34, 0.26, -0.4), oval(1.1, 0.56, 0.66, -0.62), oval(2.0, 0.66, 0.84, -0.7), oval(3.2, 0.68, 0.76, -0.7), oval(5.4, 0.62, 0.62, -0.62), oval(POST, 0.42, 0.42, -0.42)]);

export const COLEOPTERE: Airframe = {
  key: 'coleoptere', insignia: 'french', scale: 1.15, offset: V(0, 1.55, -4.6), body, post: POST, metal: [0, 0.4], girth: 1.4, modern: true, sealed: true, wings: [],
  cockpit: { z: 1.6, half: 0.4, width: 0.3 },
  muzzles: [V(-0.6, 0, 0.8), V(0.6, 0, 0.8)],
  side: { z: 2.95, y: 0.1, r: 0.26 },
  paint: {
    seed: 450, tape: ['#c7cccd', '#c7cccd'], top: (r) => r.base(METAL), under: (r) => r.base(METAL),
    flank: (r) => { r.base(METAL); seams(r, [1.2, 2.5, 3.5], []); r.text('SNECMA', 1.42, -0.3, 0.2, '#22262a'); r.text('C.450-01', 1.42, -0.5, 0.13, '#b52a20'); },
    metal: (r) => r.base(METAL), vert: coat('#c7cccd'), horiz: coat('#c7cccd'),
  },
  low: { hull: [[0, red], [0.4, metal], [1.1, shade], [2, metal], [3.2, shade], [5.4, metal]], wing: [metal], under: shade, tailplane: metal, fin: metal, rudder: [red] },
  fit: (b) => {
    b.facets([...pane(body, 0.72, 1.25, 0.05, 1.1), ...pane(body, 1.31, 1.95, 0.05, 1.1), ...pane(body, 0.45, 0.95, 1.7, 2.4)], WINDOW);
    // ---- the wing: a hoop round the engine, red at the lip, with its own lining
    b.turned([[R - 0.1, FRONT + 0.02], [R - 0.03, FRONT - 0.03], [R + 0.06, FRONT + 0.1], [R + 0.1, FRONT + 0.4]], red);
    b.turned([[R + 0.1, FRONT + 0.4], [R + 0.12, FRONT + 0.9], [R + 0.08, FRONT + 2.0], [R - 0.02, BACK]], metal);
    b.turned([[R - 0.05, BACK], [R - 0.12, FRONT + 1.6], [R - 0.14, FRONT + 0.6], [R - 0.1, FRONT + 0.02]], shade);
    b.turned([[R - 0.02, BACK], [R - 0.05, BACK]], shade);
    for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([p, q]) => [p * Math.SQRT1_2, q * Math.SQRT1_2])) {
      for (const z of [4.4, 6.0]) b.strut(V(x * 0.5, y * 0.5, z), V(x * (R - 0.08), y * (R - 0.08), z), 0.05, metal, 6);
      // ---- four fins on the back of the hoop, each with a leg and a castor
      b.strut(V(x * (R - 0.2), y * (R - 0.2), 7.0), V(x * (R + 0.55), y * (R + 0.55), 7.1), 0.04, red, 11);
      b.rod(0.05, 1.1, 'steel', 'z', x * (R + 0.02), y * (R + 0.02), 7.55);
      b.rod(0.15, 0.09, 'rubber', 'x', x * (R + 0.02), y * (R + 0.02), 8.15);
    }
    for (const s of [-1, 1]) {
      b.fairing([oval(1.95, 0.2, 0.38, -0.34, 0, 2.6), oval(2.4, 0.22, 0.38, -0.36, 0, 2.6), oval(4.2, 0.05, 0.1, -0.1)], metal, s * 0.66);
      b.box(0.28, 0.6, 0.02, 'inside', s * 0.68, 0.02, 1.945);
      b.strut(V(s * 0.3, -0.12, 0.62), V(s * 0.85, -0.14, 0.8), 0.022, red, 7); // canards for tipping over
    }
    b.rod(0.36, 0.4, 0x5d5a57, 'z', 0, 0, POST + 0.15, 0.42); b.rod(0.32, 0.02, 'inside', 'z', 0, 0, POST + 0.35); b.glow(0, 0, POST + 0.37, 0.26); b.flame(0, 0, POST + 0.37, 2.2, 0.24);
  },
};
