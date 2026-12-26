import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, oval, pane, ring, sharp } from './parts';

/**
 * SpaceShipOne (2003): 8.2 m span, 8.5 m long. The first private spaceship:
 * a bullet with round windows, a rubber-burning rocket, and a tail that folded
 * up to bring it home like a shuttlecock.
 */
const POST = 6.7, BOOM = 2.5, Y = 0.28;
const WHITE = { c: '#f2f3f0', r: 0.2 }, white = 0xf2f3f0, shade = 0xdde1e0, BLUE = '#1f4a8a', blue = 0x1f4a8a, INK = '#1c1f24', WINDOW = 0x1d262d;
const body = sections([
  ring(0, 0.03, -0.12), ring(0.4, 0.36, -0.1), ring(1.1, 0.63, -0.04), ring(1.9, 0.76), ring(4.4, 0.76), ring(5.6, 0.62, 0.02), ring(POST, 0.42, 0.04),
]);
const boom = sections([oval(3.6, 0.04, 0.32, 0.22), oval(4.3, 0.17, 0.44, 0.08, 0.26), oval(6.6, 0.15, 0.42, 0.12, 0.27), oval(8.5, 0.05, 0.36, 0.24, 0.3)]);
const W = cranked([[0.4, 3.5], [1.2, 3.95], [2.42, 4.3], [2.5, 4.35]], [[0.4, 6.75], [1.2, 6.75], [2.42, 6.75], [2.5, 6.7]], 0.35);

export const SS1: Airframe = {
  key: 'ss1', insignia: 'star47', scale: 1.24, offset: V(0, 1.3, -4.6), body, post: POST, metal: [0, 0.6], girth: 1.25, modern: true, sealed: true,
  wings: [{ ...W, y: Y, thick: 0.1, camber: 0.006, spars: [0.3, 0.72], taut: true, split: true, sheet: 2048 }],
  pod: { at: boom, z0: 3.6, z1: 8.5, x: BOOM, girth: 0.4 },
  cockpit: { z: 1.4, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 7.9, y: 0.34, rudderY: 0.6, post: 8.1, twin: BOOM, thick: 0.1,
    stab: sharp([2.6, 7.1], [4.05, 7.75], [4.08, 8.05], [2.6, 7.92]), elev: sharp([2.62, 7.95], [4.08, 8.08], [4.1, 8.4], [2.62, 8.4]),
    fin: sharp([6.5, 0.36], [7.6, 1.45], [8.088, 1.45], [8.088, -0.4], [7.7, -0.4], [7.0, 0.2]), rudder: sharp([8.112, -0.4], [8.112, 1.45], [8.5, 1.45], [8.5, -0.4]),
  },
  retract: { x: 0.62, y: -1.2, z: 4.6, r: 0.19, top: -0.4, door: white, third: { y: -1.22, z: 1.3, r: 0.12, top: -0.4 } },
  muzzles: [V(-0.5, 0, 0.6), V(0.5, 0, 0.6)],
  paint: {
    seed: 316, tape: ['#f2f3f0', '#f2f3f0'],
    top: (r) => { r.base(WHITE); r.fill((c) => { c.moveTo(0.3, -3.3); c.lineTo(2.5, -3.3); c.lineTo(2.5, -2.4); c.lineTo(0.3, -2.9); }, { c: BLUE, r: 0.25 }); }, under: (r) => { r.base(WHITE); for (let i = 0; i < 26; i++) r.text('★', 0.4 + ((i * 7) % 11) * 0.19, -3.1 + ((i * 5) % 13) * 0.2, 0.2, BLUE); },
    flank: (r) => {
      r.base(WHITE);
      r.fill((c) => { c.moveTo(0.6, -2); c.lineTo(0.6, -0.5); c.bezierCurveTo(2.6, -0.5, 4.2, -0.35, 6.8, 0.15); c.lineTo(6.8, -2); }, { c: BLUE, r: 0.25 });
      for (let i = 0; i < 30; i++) r.text('★', 1.2 + i * 0.18, -0.62 - ((i * 5) % 7) * 0.09 + i * 0.006, 0.13, '#f2f3f0'); // stars along the belly
      r.text('SPACESHIPONE', 2.95, 0.02, 0.2, INK); r.text('N328KF', 5.6, 0.32, 0.15, INK);
    },
    metal: (r) => { r.base(WHITE); r.fill((c) => c.arc(0.2, 0, 0.12, 0, 7), { c: '#c9cfd0', r: 0.3 }); },
    pod: (r) => { r.base(WHITE); r.rect(4.6, 0.02, 7.6, 0.06, { c: BLUE, r: 0.3 }); },
    vert: (r) => { r.base(WHITE); r.fill((c) => { c.moveTo(6.9, 0.7); c.lineTo(8.6, 1.5); c.lineTo(8.6, 1.05); c.lineTo(6.9, 0.45); }, { c: BLUE, r: 0.25 }); }, horiz: (r) => r.base(WHITE),
  },
  low: { hull: [[0, shade], [0.4, white], [1.1, shade], [1.9, white], [3.2, shade], [4.4, white], [5.6, shade]], belly: blue, pod: [[3.6, white], [6.6, shade]], wing: [white, shade], under: shade, tailplane: white, fin: white, rudder: [blue] },
  fit: (b) => {
    // ---- portholes, a whole constellation of them
    const port = (z: number, t: number, r: number) => {
      const at = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, q = body(z + r * Math.cos(a)).w; const u = t + (r * Math.sin(a)) / q, s = body(z + r * Math.cos(a)); return V((s.w + 0.012) * Math.sin(u), s.mid + (s.w + 0.012) * Math.cos(u), z + r * Math.cos(a)); });
      return at.slice(1, -1).map((_, i) => [at[0], at[i + 1], at[i + 2]]);
    };
    b.facets([...port(0.62, 0.34, 0.11), ...port(0.66, 0.98, 0.11), ...port(0.98, 0.3, 0.12), ...port(1.02, 0.82, 0.12), ...port(1.08, 1.35, 0.12), ...port(1.5, 0.98, 0.12), ...port(1.46, 0.42, 0.12)], WINDOW);
    b.facets(pane(body, 2.3, 2.36, 0.3, 1.4), 0xc3c9ca);
    b.rod(0.4, 0.06, 'gun', 'z', 0, 0.04, POST + 0.02);
    b.rod(0.18, 0.75, 0x4b4947, 'z', 0, 0.04, POST + 0.35, 0.34); b.rod(0.32, 0.02, 'inside', 'z', 0, 0.04, POST + 0.73);
    b.glow(0, 0.04, POST + 0.75, 0.29); b.flame(0, 0.04, POST + 0.76, 5.2, 0.3); b.flame(0, 0.04, POST + 0.76, 2.8, 0.19);
    for (const s of [-1, 1]) b.strut(V(s * 0.85, Y + 0.05, 6.0), V(s * 2.4, Y + 0.05, 6.0), 0.02, 0x9aa2a5); // the feather's hinge line
  },
};
