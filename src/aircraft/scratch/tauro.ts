import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, straight, stripeArt, stripes, tipLight, type Stripe } from './parts';

/**
 * Anahuac Tauro (1968): 11.44 m span, 8.21 m long. The Bull, a crop duster and the first
 * type Mexico ever certified: a tank for 870 litres in front, the pilot raised up behind
 * it, a low braced wing the same width all along, and spray bars. Yellow is a guess.
 */
const POST = 7.55;
const YELLOW = '#e6b124', GREEN = 0x1f5f3f, INK = '#1d1f22', yellow = 0xe6b124, amber = 0xcf9c1c, WINDOW = 0x2a383f;
const body = sections([
  oval(1.0, 0.36, 0.36, -0.4), oval(1.35, 0.46, 0.48, -0.56, -0.02, 2.2, 2.6), oval(2.0, 0.5, 0.66, -0.62, 0, 2.4, 3), oval(3.0, 0.5, 0.78, -0.62, 0.02, 2.4, 3.2), oval(3.35, 0.49, 1.3, -0.6, 0.04, 2.6, 3.2), oval(4.05, 0.46, 1.34, -0.54, 0.06, 2.5, 3), oval(5.0, 0.36, 0.86, -0.38, 0.1, 2.2, 2.8), oval(6.4, 0.2, 0.54, -0.12, 0.18), oval(POST, 0.05, 0.4, 0.04, 0.22),
]);
const LINES: Stripe[] = [{ z0: 1.35, z1: 7.3, hi: (z) => 0.16 - Math.max(0, z - 4) * 0.02, lo: (z) => -0.06 + Math.max(0, z - 4) * 0.02, color: GREEN }];
const HULL: [number, number][] = [[1.0, yellow], [1.35, amber], [2.0, yellow], [3.0, yellow], [3.35, yellow], [4.05, amber], [5.0, yellow], [6.4, amber]];

export const TAURO: Airframe = {
  key: 'tauro', insignia: 'mexico', scale: 0.98, offset: V(0, 1.25, -3.2), body, post: POST, metal: [1.0, 1.4], girth: 1.75, flex: true, civil: true, sealed: true,
  wings: [{ ...straight(1.8, 5.3, 5.72, 0.3, 0.22), y: -0.42, le: 2.25, rise: 0.075, ribs: ribsAt(0, 5.3, 0.4), thick: 0.13, camber: 0.024, spars: [0.24, 0.7], taut: true, split: true, aileron: { x0: 3.2, x1: 5.2, chord: 0.38 }, sheet: 2048 }],
  cockpit: { z: 3.5, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 7.05, y: 0.3, rudderY: 0.24, thick: 0.08,
    stab: [[0.03, 6.25, 1], [1.4, 6.3, 1], [1.65, 6.5], [1.7, 7.036, 1], [0.03, 7.036, 1]],
    elev: [[0.05, 7.064, 1], [1.7, 7.064, 1], [1.65, 7.5], [1.4, 7.6, 1], [0.2, 7.6, 1]],
    fin: [[5.9, 0.6, 1], [6.5, 0.95], [6.95, 1.6, 1], [POST - 0.012, 1.64, 1], [POST - 0.012, 0.08, 1]],
    rudder: [[POST + 0.012, 0.0, 1], [POST + 0.012, 1.64, 1], [POST + 0.42, 1.6, 1], [POST + 0.66, 0.6], [POST + 0.55, 0.05, 1]],
  },
  muzzles: [V(-1.8, -0.3, 2.3), V(1.8, -0.3, 2.3)],
  prop: { radius: 1.22, z: 0.2, blades: 2, tip: 0xb3281f },
  paint: {
    seed: 1968, tape: [YELLOW, YELLOW],
    top: (r, _w, side) => { r.base({ c: YELLOW, r: 0.4 }); r.rect(4.9, -9, 6, 2, { c: '#1f5f3f', r: 0.4 }); if (side > 0) r.text('TAURO', 3.2, -1.1, 0.7, INK); }, under: (r, _w, side) => { r.base({ c: YELLOW, r: 0.45 }); if (side < 0) r.text('TAURO', 3.2, -1.1, 0.7, INK); },
    flank: (r) => { r.base({ c: YELLOW, r: 0.4 }); stripes(r, LINES); r.text('TAURO 300', 2.45, 0.34, 0.24, INK); r.line((c) => { c.moveTo(1.9, 0.5); c.lineTo(3.0, 0.62); }, 0.02, { c: 'rgba(30,24,8,0.6)' }); r.stain(1.6, -0.4, 2.6, 0, 0.3, '60,60,50', 0.35); },
    metal: (r) => { r.base({ c: YELLOW, r: 0.36 }); r.screws(1.3, -1, 1.3, 1, 0.08); },
    vert: (r) => { r.base({ c: YELLOW, r: 0.4 }); ['#1f6b44', '#efeadb', '#b22a26'].forEach((c, i) => r.rect(5, 1.35 - i * 0.14, 9, 1.49 - i * 0.14, { c })); }, horiz: (r) => r.base({ c: YELLOW, r: 0.4 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [yellow, amber, yellow, amber, yellow, amber, yellow, amber, yellow, 0x1f5f3f], under: amber, tailplane: yellow, fin: yellow, rudder: [amber] },
  fit: (b) => {
    b.radial(0.56, 7, 0.72); b.rod(0.26, 0.5, 'steel', 'z', 0, 0, 0.8, 0.34);
    b.turned([[0.02, -0.2], [0.08, -0.16], [0.12, -0.05], [0.13, 0.14]], 'steel', 0, b.props[0]);
    b.facets([...pane(body, 3.08, 3.34, 0.04, 0.9, 2), ...pane(body, 3.42, 4.0, 0.62, 1.1), ...pane(body, 4.12, 4.62, 0.5, 0.95)], WINDOW);
    b.box(0.6, 0.06, 0.55, amber, 0, 0.76, 2.4); // the hopper's lid
    b.strut(V(0, 0.06, 6.9), V(0, -0.42, 7.3), 0.03, 'steel', 1.6); b.wheel(0, -0.46, 7.34, 0.12, yellow);
    b.strut(V(0, 1.36, 3.7), V(0, 1.62, 7.2), 0.007, 'steel'); // a cable to keep power lines off the rudder
    b.rod(0.05, 0.6, 0x4a3c32, 'z', 0.42, -0.46, 1.5); b.flame(0.42, -0.46, 1.82, 0.4, 0.05);
    b.box(0.12, 0.2, 0.3, 'steel', 0, -0.76, 2.4); b.rod(0.2, 0.02, 'alu', 'z', 0, -0.78, 2.2); // pump and its little windmill
    for (const s of [-1, 1] as const) {
      b.wheel(s * 1.15, -1.22, 2.1, 0.34, yellow);
      b.strut(V(s * 0.45, -0.52, 1.75), V(s * 1.05, -1.2, 2.08), 0.05, amber, 2); b.strut(V(s * 0.45, -0.52, 2.8), V(s * 1.05, -1.2, 2.14), 0.035, amber, 2);
      b.on(s);
      for (const f of [0.24, 0.7]) b.strut(V(s * 0.46, 0.66, 2.55 + f * 1.3), b.at(0, s, 3.0, f, true), 0.032, amber, 2.4); // the wing is braced from above
      const a = b.at(0, s, 0.7, 0.95, false), z = b.at(0, s, 5.2, 0.95, false);
      b.strut(V(a.x, a.y - 0.16, a.z + 0.14), V(z.x, z.y - 0.16, z.z + 0.14), 0.022, 'steel');
      for (let i = 0; i < 9; i++) { const p = b.at(0, s, 0.9 + i * 0.52, 0.95, false); b.rod(0.018, 0.1, 'brass', 'y', p.x, p.y - 0.22, p.z + 0.14); if (i % 3 === 0) b.strut(V(p.x, p.y, p.z), V(p.x, p.y - 0.16, p.z + 0.14), 0.014, 'steel'); }
      b.on(0); tipLight(b, s, 5.55, 0.3);
    }
  },
};
