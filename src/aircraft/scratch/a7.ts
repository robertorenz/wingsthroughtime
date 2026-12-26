import { belly, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, oval, sharp } from './parts';

/**
 * LTV A-7E Corsair II (1967): 11.8 m span, 14.1 m long. Short, fat and slow,
 * and it could put its bombs just where the pilot wanted them. Its crews called
 * it the SLUF, politely translated as Short Little Ugly Fella.
 */
const POST = 13.0, HIGH = 0.78;
const GULL = '#a9afb0', WHITE = '#ebe9e1', INK = '#1f2226', BLUE = '#24477c', GOLD = '#dfb23a';
const gull = 0xafb5b6, shade = 0x9ea5a7, white = 0xebe9e1, OLIVE = 0x5c6445;
const body = sections([
  oval(0, 0.06, 0.18, 0.06), oval(0.55, 0.36, 0.46, -0.14, 0.16), oval(0.95, 0.5, 0.56, -0.24, 0.14), oval(1.12, 0.56, 0.6, -0.98, 0, 2, 2.4), oval(1.6, 0.62, 0.68, -1.06, -0.04, 2, 2.5), oval(3.0, 0.7, 0.86, -1.08, -0.04, 2, 2.6), oval(5.2, 0.76, 0.9, -1.06, -0.04, 2.1, 2.8),
  oval(8.4, 0.76, 0.88, -1.0, -0.02, 2.1, 2.7), oval(11, 0.62, 0.74, -0.68, 0.02), oval(POST, 0.44, 0.54, -0.42, 0.06),
]);
const W = cranked([[0.5, 4.2], [3.9, 6.75], [3.96, 6.55], [5.75, 7.95], [5.9, 8.25]], [[0.5, 8.7], [5.75, 9.65], [5.9, 9.55]], 0.42);

export const A7: Airframe = {
  key: 'a7', insignia: 'star47', scale: 0.88, offset: V(0, 1.5, -6.2), body, post: POST, metal: [0, 1.1], girth: 1.85, flex: true, modern: true,
  wings: [{
    ...W, y: HIGH, rise: -0.085, thick: 0.07, camber: 0.008, spars: [0.18, 0.72], taut: true, split: true,
    aileron: { x0: 4.0, x1: 5.7, chord: 0.46 }, top: { x: 4.4, f: 0.48, r: 0.46 }, under: { x: 4.6, f: 0.48, r: 0.42 }, sheet: 2048,
  }],
  cockpit: { z: 2.45, half: 0.52, width: 0.34, depth: 0.82 },
  canopy: {
    frame: gull, frames: [1.9, 2.1], blown: true,
    keys: [oval(1.25, 0.16, 0.62, 0.44, 0.52, 2.5, 2), oval(1.92, 0.38, 1.16, 0.5, 0.62, 2.3, 2), oval(2.6, 0.43, 1.38, 0.56, 0.7, 2.1, 2), oval(3.4, 0.38, 1.3, 0.68, 0.8, 2, 2), oval(4.3, 0.18, 1.04, 0.82, 0.88, 2, 2)],
  },
  tail: {
    hingeZ: 12.7, y: 0.12, rudderY: 0.9, post: 12.55, rake: 0.2, thick: 0.1, droop: -0.09,
    elev: sharp([0.45, 10.9], [2.6, 12.9], [2.76, 13.55], [2.6, 13.65], [0.45, 13.1]),
    fin: sharp([8.4, 0.75], [9.6, 1.0], [11.6, 3.4], [13.75, 3.4], [13.62, 2.8], [12.95, 2.8], [12.53, 0.86], [12.53, 0.4], [8.4, 0.4]),
    rudder: sharp([12.58, 0.9], [12.98, 2.75], [13.6, 2.75], [13.4, 0.9]),
  },
  side: { z: 8.0, y: -0.1, r: 0.3 },
  retract: { x: 1.15, y: -2.0, z: 7.3, r: 0.36, top: -0.7, door: white, leg: 0.08, third: { y: -2.0, z: 2.5, r: 0.26, top: -0.8 } },
  muzzles: [V(-0.6, -0.5, 1.3)],
  paint: {
    seed: 7, tape: [GULL, WHITE],
    top: (r, w, side) => {
      r.base({ c: GULL, r: 0.5 });
      r.line((c) => { c.moveTo(3.93, 2); c.lineTo(3.93, -9); }, 0.035, { c: 'rgba(20,24,28,0.55)' });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.fill((c) => { for (const [x, f] of [[1.0, 0.76], [3.85, 0.72], [3.85, 1], [1.0, 1]]) c.lineTo(x, at(x, f)); }, { c: WHITE, r: 0.5 });
      if (side > 0) r.text('NAVY', 2.0, at(2.4, 0.5), 0.6, INK);
    },
    under: (r) => r.base({ c: WHITE, r: 0.48 }),
    flank: (r) => {
      r.base({ c: GULL, r: 0.5 }); belly(r, body, WHITE, 0.74);
      r.fill((c) => { c.moveTo(1, 0.44); c.lineTo(1.7, 0.5); c.lineTo(1.7, 3); c.lineTo(1, 3); }, { c: '#2b2f33', r: 0.85 });
      panels(r, [2.0, 3.6, 5.6, 7.2, 9.4, 11.2], [-0.5, 0.4]);
      r.text('NAVY', 9.7, 0.1, 0.42, INK); r.text('VA-147', 9.7, -0.24, 0.2, INK);
      r.fill((c) => { c.moveTo(1.55, -0.12); c.lineTo(1.95, -0.32); c.lineTo(1.95, 0.08); }, { c: '#b5322a', r: 0.5 }); // danger: intake
      r.text('300', 2.5, -0.18, 0.4, INK);
    },
    metal: (r) => { r.base({ c: GULL, r: 0.48 }); r.rect(-1, -2, 0.42, 2, { c: INK, r: 0.5 }); r.rect(0.42, 0.34, 2, 3, { c: '#2b2f33', r: 0.85 }); },
    vert: (r) => {
      r.base({ c: GULL, r: 0.5 }); r.rect(8, 2.75, 15, 4, { c: BLUE, r: 0.5 });
      r.rect(8, 2.62, 15, 2.75, { c: GOLD, r: 0.5 });
      r.text('NG', 11.3, 1.75, 0.72, INK);
      for (let i = 0; i < 6; i++) r.fill((c) => { const u = 10.75 + i * 0.3; c.moveTo(u, 1.04); c.lineTo(u + 0.18, 1.04); c.lineTo(u + 0.24, 1.2); c.lineTo(u + 0.06, 1.2); }, { c: i % 2 ? GOLD : BLUE, r: 0.5 });
    },
    horiz: (r) => r.base({ c: WHITE, r: 0.5 }),
  },
  low: {
    hull: [[0, 0x2a2e31], [0.55, gull], [1.12, gull], [1.6, shade], [3.0, gull], [5.2, shade], [8.4, gull], [11, shade]], belly: white,
    wing: [gull, shade], under: white, tailplane: white, fin: gull, rudder: [shade],
  },
  fit: (b) => {
    b.fairing([oval(0.98, 0.5, -0.16, -0.98, -0.56, 2.6), oval(1.12, 0.54, -0.12, -1.02, -0.56, 2.6), oval(1.4, 0.55, -0.1, -1.0, -0.56, 2.6)], white); // the mouth
    b.blob(0.45, 0.36, 0.02, 'inside', 0, -0.57, 0.985);
    b.rod(0.42, 0.5, 0x5d5a57, 'z', 0, 0.06, POST + 0.16, 0.44); b.rod(0.37, 0.02, 'inside', 'z', 0, 0.06, POST + 0.42); b.glow(0, 0.06, POST + 0.435, 0.28); b.flame(0, 0.06, POST + 0.44, 1.2, 0.24);
    b.strut(V(0, -0.72, 10.4), V(0, -0.6, 12.8), 0.035, 'gun'); // arrester hook
    b.rod(0.03, 0.8, 'gun', 'z', -0.6, -0.5, 1.6); b.box(0.02, 0.1, 0.6, 'inside', -0.64, -0.5, 1.9); // six-barrel cannon
    for (const s of [-1, 1] as const) {
      b.box(0.06, 0.26, 1.0, white, s * 0.8, 0.05, 4.2); missile(b, s * 0.93, 0.05, 2.7, 2.85, 0.065); // Sidewinder on the cheek
      b.on(s);
      for (const [x, n] of [[2.0, 6], [3.2, 6], [4.6, 0]] as const) {
        const p = b.at(0, s, x, 0.38, false);
        b.box(0.1, 0.4, 1.4, white, p.x, p.y - 0.14, p.z);
        if (!n) { b.fairing([oval(p.z - 1.8, 0.02, p.y - 0.52, p.y - 0.56), oval(p.z - 0.9, 0.22, p.y - 0.32, p.y - 0.76), oval(p.z + 0.9, 0.22, p.y - 0.32, p.y - 0.76), oval(p.z + 2.0, 0.02, p.y - 0.52, p.y - 0.56)], white, p.x); continue; }
        b.rod(0.07, 2.2, white, 'z', p.x, p.y - 0.4, p.z);
        for (const dz of [-0.95, 0.7]) for (const [dx, dy] of [[-0.2, -0.38], [0.2, -0.38], [0, -0.62]]) { b.blob(0.13, 0.13, 0.58, OLIVE, p.x + dx, p.y + dy, p.z + dz); b.box(0.26, 0.012, 0.2, OLIVE, p.x + dx, p.y + dy, p.z + dz + 0.55); b.box(0.012, 0.26, 0.2, OLIVE, p.x + dx, p.y + dy, p.z + dz + 0.55); }
      }
      const t = b.at(0, s, 5.75, 0.2, true); b.blob(0.05, 0.04, 0.12, s < 0 ? 0xb0202a : 0x2f8f56, t.x, t.y, t.z);
      b.on(0);
    }
  },
};
