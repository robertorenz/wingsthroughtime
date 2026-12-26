import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, straight, stripeArt, stripes, tipLight, type Stripe } from './parts';

/**
 * Anahuac Tauro (1968): 11.44 m span, 8.21 m long. The Bull, a crop duster and the first
 * type Mexico ever certified: a tank for 870 litres in front, the pilot raised up behind
 * it, and a low wing the same width all along. After a black and white photograph the player
 * supplied: slab sides, a leaning fin and struts that meet at one point. The colours are a guess.
 */
const POST = 7.55;
const YELLOW = '#e6b124', GREEN = 0x1f5f3f, INK = '#1d1f22', WHITE = '#eff0ea', white = 0xeff0ea, pale = 0xdcddd5, black = 0x1d1f22, yellow = 0xe6b124, amber = 0xcf9c1c, WINDOW = 0x2a383f;
const body = sections([
  oval(1.0, 0.4, 0.42, -0.44), oval(1.35, 0.48, 0.54, -0.58, -0.02, 2.4, 2.8), oval(2.0, 0.5, 0.64, -0.62, 0, 2.6, 3.4), oval(3.1, 0.5, 0.72, -0.62, 0.02, 2.6, 3.6), oval(3.72, 0.45, 1.34, -0.6, 0.04, 3.4, 3.6), oval(4.55, 0.42, 1.3, -0.56, 0.06, 3.4, 3.6), oval(4.86, 0.4, 0.76, -0.53, 0.06, 2.4, 3.6), oval(6.4, 0.24, 0.52, -0.34, 0.1, 2.4, 3.4), oval(POST, 0.05, 0.38, -0.16, 0.12),
]);
const LINES: Stripe[] = [{ z0: 2.7, z1: 5.0, hi: (z) => 0.14 - (z - 2.7) * 0.03, lo: (z) => 0.02 - (z - 2.7) * 0.03, color: GREEN }, { z0: 3.6, z1: 7.4, hi: (z) => -0.5 + (z - 3.6) * 0.08, lo: (z) => -0.6 + (z - 3.6) * 0.08, color: GREEN }];
const HULL: [number, number][] = [[1.0, yellow], [1.35, amber], [2.0, yellow], [3.1, white], [3.72, white], [4.55, white], [4.86, white], [6.4, pale]];

export const TAURO: Airframe = {
  key: 'tauro', insignia: 'mexico', scale: 0.98, offset: V(0, 1.25, -3.2), body, post: POST, metal: [1.0, 1.4], girth: 1.75, flex: true, civil: true, sealed: true,
  wings: [{ ...straight(1.8, 5.3, 5.72, 0.3, 0.22), y: -0.42, le: 2.25, rise: 0.075, ribs: ribsAt(0, 5.3, 0.4), thick: 0.13, camber: 0.024, spars: [0.24, 0.7], taut: true, split: true, aileron: { x0: 3.2, x1: 5.2, chord: 0.38 }, sheet: 2048 }],
  cockpit: { z: 3.5, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 7.05, y: 0.36, rudderY: 0.36, post: 7.1, thick: 0.08,
    stab: [[0.03, 6.1, 1], [1.5, 6.62], [1.72, 6.8], [1.76, 7.036, 1], [0.03, 7.036, 1]],
    elev: [[0.05, 7.064, 1], [1.76, 7.064, 1], [1.72, 7.5], [1.5, 7.62], [0.2, 7.5, 1]],
    rake: 0.42,
    fin: [[6.2, 0.42, 1], [7.08, 1.72], [7.2, 1.82, 1], [7.738, 1.82, 1], [7.092, 0.38, 1]],
    rudder: [[7.108, 0.38, 1], [7.756, 1.82, 1], [8.2, 1.78, 1], [7.58, 0.34, 1]],
  },
  muzzles: [V(-1.8, -0.3, 2.3), V(1.8, -0.3, 2.3)],
  prop: { radius: 1.22, z: 0.2, blades: 2 },
  paint: {
    seed: 1968, tape: [YELLOW, YELLOW],
    top: (r) => { r.base({ c: WHITE, r: 0.38 }); r.rect(5.05, -9, 6, 2, { c: '#1f5f3f', r: 0.4 }); }, under: (r) => { r.base({ c: WHITE, r: 0.45 }); r.rect(5.05, -9, 6, 2, { c: '#1f5f3f', r: 0.4 }); },
    flank: (r) => {
      r.base({ c: YELLOW, r: 0.4 });
      r.fill((c) => { c.moveTo(1.9, -4); c.lineTo(1.9, -0.45); c.bezierCurveTo(2.05, 0.1, 2.3, 0.3, 2.8, 0.32); c.lineTo(9, 0.16); c.lineTo(9, -4); }, { c: WHITE, r: 0.38 });
      r.rect(3.12, 0.74, 4.84, 4, { c: WHITE, r: 0.38 }); stripes(r, LINES); r.text('XB-TAH', 5.85, -0.03, 0.34, INK); r.stain(1.6, -0.4, 2.2, 0, 0.25, '60,60,50', 0.35);
    },
    metal: (r) => { r.base({ c: YELLOW, r: 0.36 }); r.screws(1.3, -1, 1.3, 1, 0.08); },
    vert: (r) => {
      r.base({ c: WHITE, r: 0.4 });
      r.line((c) => { c.moveTo(7.5, 1.45); c.lineTo(6.88, 0.86); c.lineTo(7.2, 0.88); c.lineTo(6.7, 0.62); }, 0.055, { c: '#1f5f3f' }); // the lightning on the fin
    }, horiz: (r) => r.base({ c: WHITE, r: 0.4 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES), wing: [white, pale, white, pale, white, pale, white, pale, white, 0x1f5f3f], under: pale, tailplane: white, fin: white, rudder: [white] },
  fit: (b) => {
    b.radial(0.56, 7, 0.72); b.rod(0.26, 0.5, 'steel', 'z', 0, 0, 0.8, 0.34);
    b.turned([[0.02, -0.2], [0.08, -0.16], [0.12, -0.05], [0.13, 0.14]], 'steel', 0, b.props[0]);
    b.facets([...pane(body, 3.2, 3.68, 0.05, 0.56, 2), ...pane(body, 3.3, 3.7, 0.66, 1.12), ...pane(body, 3.8, 4.42, 0.62, 1.1), ...pane(body, 4.5, 4.78, 0.64, 1.05)], WINDOW);
    b.box(0.6, 0.06, 0.55, amber, 0, 0.68, 2.4); // the hopper's lid
    b.strut(V(0, -0.2, 6.8), V(0, -0.6, 7.05), 0.03, 'steel', 1.6); b.wheel(0, -0.64, 7.08, 0.14, black);
    b.strut(V(0, 1.36, 3.8), V(0, 1.8, 7.3), 0.007, 'steel'); // a cable to keep power lines off the rudder
    b.rod(0.05, 0.6, 0x4a3c32, 'z', 0.42, -0.46, 1.5); b.flame(0.42, -0.46, 1.82, 0.4, 0.05);
    b.box(0.12, 0.2, 0.3, 'steel', 0, -0.76, 2.4); b.rod(0.2, 0.02, 'alu', 'z', 0, -0.78, 2.2); // pump and its little windmill
    for (const s of [-1, 1] as const) {
      b.wheel(s * 1.2, -1.42, 2.3, 0.36, black);
      for (const [x, z] of [[0.42, 1.8], [0.42, 2.9], [0.85, 2.5]]) b.strut(V(s * x, -0.5, z), V(s * 1.12, -1.4, 2.3), 0.035, black, 1.4); // three legs to each wheel
      b.on(s);
      for (const [x, f] of [[2.75, 0.24], [3.15, 0.7]]) b.strut(V(s * 0.48, 0.44, 2.7), b.at(0, s, x, f, true), 0.034, white, 2.4); // braced from above, out of one point
      const a = b.at(0, s, 0.7, 0.95, false), z = b.at(0, s, 5.2, 0.95, false);
      b.strut(V(a.x, a.y - 0.16, a.z + 0.14), V(z.x, z.y - 0.16, z.z + 0.14), 0.022, 'steel');
      for (let i = 0; i < 9; i++) { const p = b.at(0, s, 0.9 + i * 0.52, 0.95, false); b.rod(0.018, 0.1, 'brass', 'y', p.x, p.y - 0.22, p.z + 0.14); if (i % 3 === 0) b.strut(V(p.x, p.y, p.z), V(p.x, p.y - 0.16, p.z + 0.14), 0.014, 'steel'); }
      b.on(0); tipLight(b, s, 5.55, 0.3);
    }
  },
};
