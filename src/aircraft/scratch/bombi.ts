import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { oval, pane, ring, seams, tapered, tipLight } from './parts';

/**
 * FMA AeMB.2 Bombi (1936): 17.2 m span, 10.9 m long. A bomber with one engine and long
 * trousers on its wheels: a deep body for three, thick low wings without a wire, and
 * silver paint with the sun of Argentina on the rudder.
 */
const POST = 10.0, LEG = 1.75, Y = -0.62, RISE = 0.07;
const SILVER = '#bfc5c6', BLUE = '#74acd6', WHITE = '#efece0', INK = '#24282c', SUN = '#d9a52a';
const silver = 0xbfc5c6, dull = 0xa9b1b3, WINDOW = 0x2f3d45;
const body = sections([
  ring(1.0, 0.68), oval(1.6, 0.66, 0.68, -0.74), oval(2.4, 0.62, 0.78, -0.84, -0.02, 2.3, 2.8), oval(4.4, 0.6, 0.84, -0.86, 0, 2.3, 2.8), oval(6.4, 0.48, 0.74, -0.66, 0.06, 2.2, 2.6), oval(8.4, 0.26, 0.56, -0.26, 0.16), oval(POST, 0.06, 0.42, 0.02, 0.22),
]);
const W = tapered({ root: 2.6, tipChord: 1.1, tip: 8.6, last: 7.7, sweep: 0.085, round: 0.42 });

export const BOMBI: Airframe = {
  key: 'bombi', insignia: 'argentina', scale: 0.78, offset: V(0, 1.35, -3.9), body, post: POST, metal: [1.0, 1.9], girth: 1.55, flex: true,
  wings: [{ ...W, le: 2.0, ribs: ribsAt(0, 7.7, 0.5), y: Y, rise: RISE, thick: 0.16, camber: 0.016, spars: [0.26, 0.68], taut: true, aileron: { x0: 4.8, x1: 7.6, chord: 0.38 }, top: { x: 6.2, f: 0.48, r: 0.56 }, under: { x: 6.2, f: 0.48, r: 0.56 }, sheet: 2048 }],
  cockpit: { z: 2.75, half: 0.42, width: 0.32, depth: 0.8 },
  crew: [{ z: 4.7, half: 0.42, width: 0.32, depth: 0.8 }],
  canopy: {
    frame: silver, frames: [2.35, 2.6, 3.2, 3.8, 4.4, 5.0],
    keys: [oval(1.95, 0.2, 0.78, 0.6, 0.66, 2.8, 2), oval(2.35, 0.38, 1.16, 0.62, 0.7, 2.8, 2), oval(2.8, 0.42, 1.3, 0.64, 0.74, 2.6, 2), oval(5.0, 0.4, 1.24, 0.62, 0.72, 2.5, 2), oval(6.0, 0.18, 0.86, 0.6, 0.66, 2.2, 2)],
  },
  tail: {
    hingeZ: 9.55, y: 0.36, rudderY: 0.25, thick: 0.1,
    stab: [[0.03, 8.3, 1], [1.7, 8.5], [2.4, 8.85], [2.55, 9.53, 1], [0.03, 9.53, 1]],
    elev: [[0.08, 9.57, 1], [2.55, 9.57, 1], [2.4, 10.0], [1.8, 10.2], [0.5, 10.22], [0.14, 10.0, 1]],
    fin: [[8.0, 0.55, 1], [8.8, 1.0], [9.3, 1.75], [9.7, 1.98], [POST - 0.014, 2.02, 1], [POST - 0.014, 0.05, 1]],
    rudder: [[POST + 0.014, -0.02, 1], [POST + 0.014, 2.02, 1], [POST + 0.4, 1.9], [POST + 0.75, 1.35], [POST + 0.88, 0.7], [POST + 0.7, 0.1]],
  },
  muzzles: [V(-0.3, 0.7, 1.0), V(0.3, 0.7, 1.0)],
  prop: { radius: 1.5, z: 0.12, blades: 2 },
  side: { z: 6.7, y: 0.04, r: 0.34 },
  paint: {
    seed: 1936, tape: [SILVER, SILVER],
    top: (r) => { r.base({ c: SILVER, r: 0.42, m: 0.3 }); seams(r, [2.4, 4.6], []); }, under: (r) => r.base({ c: '#b3babc', r: 0.45, m: 0.3 }),
    flank: (r) => { r.base({ c: SILVER, r: 0.42, m: 0.3 }); panels(r, [3.1, 4.6, 6.0, 7.6, 9.0], [-0.4, 0.4]); r.text('Ae.M.B.2', 8.35, 0.12, 0.24, INK); r.text('5', 4.65, 0.08, 0.6, INK); r.stain(2.0, -0.4, 2.6, 0, 0.2, '34,28,22', 0.4); },
    metal: (r) => { r.base({ c: SILVER, r: 0.3, m: 0.5 }); r.screws(1.86, -1.4, 1.86, 1.4, 0.1); },
    vert: (r) => {
      r.base({ c: SILVER, r: 0.42, m: 0.3 }); r.rect(POST, 1.3, 12, 3, { c: BLUE }); r.rect(POST, 0.62, 12, 1.3, { c: WHITE }); r.rect(POST, -1, 12, 0.62, { c: BLUE });
      r.fill((c) => { for (let i = 0; i < 32; i++) { const a = (i * Math.PI) / 16, q = i % 2 ? 0.14 : 0.26; c.lineTo(POST + 0.42 + q * Math.cos(a), 0.96 + q * Math.sin(a)); } }, { c: SUN });
    },
    horiz: (r) => r.base({ c: SILVER, r: 0.42, m: 0.3 }),
  },
  low: { hull: [[1.0, silver], [1.6, dull], [2.4, silver], [4.4, dull], [6.4, silver], [8.4, dull]], wing: [silver, dull], under: dull, tailplane: silver, fin: silver, rudder: [0x74acd6, 0xefece0, 0x74acd6] },
  fit: (b) => {
    b.radial(0.55, 9, 0.62);
    b.turned([[0.5, 0.46], [0.54, 0.34], [0.62, 0.3], [0.69, 0.42], [0.72, 0.66], [0.71, 1.0], [0.68, 1.12]], silver);
    b.rod(0.62, 0.02, 'inside', 'z', 0, 0, 0.98);
    b.turned([[0.02, -0.2], [0.1, -0.16], [0.14, -0.06], [0.15, 0.12]], 'steel', 0, b.props[0]);
    b.facets([...pane(body, 3.4, 3.9, 1.3, 1.6), ...pane(body, 5.4, 5.9, 1.3, 1.6)], WINDOW);
    b.fairing([oval(4.2, 0.1, -0.78, -0.9), oval(4.7, 0.36, -0.7, -1.14, -0.9), oval(5.6, 0.34, -0.6, -1.1, -0.88), oval(6.3, 0.08, -0.55, -0.72)], silver); b.strut(V(0, -1.0, 5.9), V(0, -1.2, 6.9), 0.03, 'gun'); // the gunner underneath
    b.rod(0.03, 0.8, 'gun', 'z', 0.24, 0.72, 1.7);
    b.rod(0.09, 0.9, 0x4a3c32, 'z', 0.62, -0.5, 1.75); b.flame(0.63, -0.5, 2.22, 0.5, 0.06);
    b.strut(V(0, 1.2, 4.0), V(0, 1.75, 4.05), 0.02, silver, 2.2); b.wire(V(0, 1.74, 4.05), V(0, 2.0, 9.8));
    b.strut(V(0, 0.0, 9.3), V(0, -0.36, 9.7), 0.035, 'steel', 1.6); b.wheel(0, -0.42, 9.72, 0.14, silver);
    for (const s of [-1, 1] as const) {
      const x = s * LEG;
      b.fairing([oval(1.55, 0.03, -0.62, -1.3), oval(1.85, 0.2, -0.5, -1.72, -1.1, 3), oval(2.6, 0.25, -0.44, -1.86, -1.1, 3), oval(3.4, 0.17, -0.46, -1.6, -1.0, 3), oval(4.2, 0.03, -0.5, -0.9)], silver, x); // the trousers
      b.wheel(x, -1.68, 2.5, 0.4, dull);
      for (const X of [0.75, 1.1]) { const p = b.at(0, s, X, 0.4, false); b.blob(0.13, 0.13, 0.55, 0x4b5648, p.x, p.y - 0.18, p.z); }
      tipLight(b, s, 8.3);
    }
  },
};
