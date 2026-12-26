import { belly, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import type { Region } from './paint';
import { exhausts, oval, spinner, tapered } from './parts';

/**
 * Dornier Do 335 Pfeil (1943): 13.8 m span, 13.9 m long. The Arrow has one
 * engine in front that pulls and one behind the pilot that pushes, a tail like
 * a cross, and a rear propeller that is blown off before the pilot jumps.
 */
const POST = 13.1, LE = 4.35, Y = -0.32, RISE = 0.09;
const GREEN = '#5d6a45', DARK = '#3d4a3a', BLUE = '#93aeb8', INK = '#1c1d1f', WHITE = '#e6e3d8', YELLOW = '#d8b23c';
const green = 0x626f4a, dark = 0x424f3f, blue = 0x97b2bc;
const body = sections([
  oval(0, 0.52, 0.52, -0.52), oval(0.3, 0.6, 0.6, -0.62), oval(1.2, 0.64, 0.64, -0.7), oval(3.2, 0.62, 0.72, -0.76, 0, 2, 2.2), oval(5.6, 0.62, 0.92, -0.82, 0, 2, 2.2), oval(8.0, 0.58, 0.86, -0.76, 0, 2, 2.1),
  oval(10.4, 0.42, 0.56, -0.5), oval(12.2, 0.28, 0.32, -0.32), oval(POST, 0.22, 0.23, -0.23),
]);
const W = tapered({ root: 3.75, tipChord: 1.6, tip: 6.9, last: 6.2, sweep: 0.2, round: 0.34 });
/** Splinter camouflage: straight edges, two greens. */
const splinter = (r: Region, step: number): void => {
  const { u0, u1, v0, v1 } = r.m, a = Math.min(u0, u1), z = Math.max(u0, u1), lo = Math.min(v0, v1), hi = Math.max(v0, v1);
  r.base({ c: GREEN, r: 0.6 });
  for (let i = 0; a + i * step < z + step; i += 2) r.fill((c) => {
    const u = a + i * step;
    c.moveTo(u, lo); c.lineTo(u + step * 0.7, lo); c.lineTo(u + step * 1.1, (lo + hi) / 2); c.lineTo(u + step * 0.4, hi); c.lineTo(u - step * 0.8, hi); c.lineTo(u - step * 0.2, (lo + hi) / 2);
  }, { c: DARK, r: 0.6 });
};

export const DO335: Airframe = {
  key: 'do335', insignia: 'balken', scale: 0.78, offset: V(0, 1.45, -5.0), body, post: POST, metal: [0, 1.3], girth: 1.5, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.14, camber: 0.01, spars: [0.26, 0.68], ribs: ribsAt(0, 6.2, 0.5), taut: true,
    aileron: { x0: 3.8, x1: 6.1, chord: 0.42 }, top: { x: 4.9, f: 0.48, r: 0.52 }, under: { x: 4.9, f: 0.48, r: 0.56 }, sheet: 2048,
  }],
  cockpit: { z: 4.55, half: 0.5, width: 0.34, depth: 0.85 },
  canopy: {
    frame: dark, frames: [3.95, 4.3, 5.1],
    keys: [oval(3.45, 0.2, 0.76, 0.56, 0.62, 2.8, 2), oval(3.95, 0.36, 1.2, 0.6, 0.68, 2.7, 2), oval(4.6, 0.41, 1.4, 0.64, 0.74, 2.3, 2), oval(5.3, 0.37, 1.32, 0.72, 0.82, 2.1, 2), oval(6.1, 0.18, 1.02, 0.82, 0.88, 2, 2)],
  },
  tail: {
    hingeZ: 12.0, y: 0.02, rudderY: 0.35, post: 12.3, thick: 0.13,
    stab: [[0.2, 10.4, 1], [1.8, 10.95], [2.5, 11.3], [2.7, 11.6], [2.75, 11.985, 1], [0.2, 11.985, 1]],
    elev: [[0.34, 12.015, 1], [2.75, 12.015, 1], [2.6, 12.4], [1.9, 12.6], [0.34, 12.7, 1]],
    fin: [[9.8, 0.5, 1], [10.6, 1.0], [11.4, 1.95], [11.9, 2.35], [12.285, 2.42, 1], [12.285, 0.2, 1]],
    keel: [[10.4, -0.3, 1], [12.285, -0.2, 1], [12.285, -1.75, 1], [11.7, -1.65], [11.0, -1.0]],
    rudder: [[12.315, 0.34, 1], [12.315, 2.42, 1], [12.65, 2.3], [12.95, 1.7], [12.98, 0.9], [12.9, 0.36, 1]],
  },
  side: { z: 8.9, y: 0.02, r: 0.4 },
  retract: { x: 2.4, y: -2.25, z: 6.1, r: 0.48, top: -0.3, door: blue, leg: 0.08, third: { y: -2.2, z: 2.1, r: 0.38, top: -0.6 } },
  muzzles: [V(0, 0, -0.75), V(-0.2, 0.62, 0.7), V(0.2, 0.62, 0.7)],
  prop: { radius: 1.75, z: -0.16, blades: 3, tip: 0xd8b23c, more: [{ x: 0, y: 0, z: POST + 0.24 }] },
  paint: {
    seed: 335, tape: [GREEN, BLUE],
    top: (r) => splinter(r, 1.5), under: (r) => r.base({ c: BLUE, r: 0.6 }),
    flank: (r) => {
      splinter(r, 1.6); belly(r, body, BLUE, 0.4);
      panels(r, [2.4, 3.3, 5.7, 7.1, 9.8, 11.4], [0.24]);
      r.text('VG', 7.95, 0.04, 0.46, INK); r.text('PH', 9.85, 0.02, 0.42, INK);
      r.rect(12.8, -2, 13.2, 2, { c: YELLOW, r: 0.5 });
      r.text('ACHTUNG!', 11.35, 0.14, 0.12, WHITE);
    },
    metal: (r) => { r.base({ c: DARK, r: 0.55 }); belly(r, body, BLUE, 0.3); panels(r, [0.32, 1.26], [0]); },
    vert: (r) => { splinter(r, 1.1); r.text('102', 11.35, 0.72, 0.28, WHITE); },
    horiz: (r) => splinter(r, 1.1),
  },
  low: {
    hull: [[0, dark], [0.3, green], [1.2, dark], [3.2, green], [5.6, dark], [8.0, green], [10.4, dark], [12.2, 0xd8b23c]], belly: blue,
    wing: [green, dark], under: blue, tailplane: green, fin: dark, rudder: [green],
  },
  fit: (b) => {
    b.turned(spinner(0.38, 0.7, 0.18), dark, 0, b.props[0]);
    b.turned([[0.52, 0.02], [0.44, 0.0], [0.39, 0.12]], 'inside'); // the ring-shaped radiator
    b.turned([[0.24, -0.2], [0.23, 0.06], [0.15, 0.3], [0.02, 0.48]], dark, 0, b.props[1]);
    b.rod(0.05, 0.25, 'gun', 'z', 0, 0, -0.62);
    exhausts(b, 1.35, 6, 0.2, () => 0.62, 0.2); exhausts(b, 6.6, 6, 0.2, (z) => 0.6 - (z - 6.6) * 0.03, 0.28);
    b.fairing([oval(6.2, 0.34, -0.5, -1.12, -0.8, 3.4), oval(6.7, 0.42, -0.46, -1.24, -0.8, 3.4), oval(8.4, 0.38, -0.4, -1.1, -0.7, 3), oval(9.8, 0.1, -0.4, -0.62, -0.5)], blue); // the rear engine's radiator
    b.box(0.62, 0.5, 0.02, 'inside', 0, -0.8, 6.19);
    for (const x of [-0.2, 0.2]) b.rod(0.03, 0.8, 'gun', 'z', x, 0.6, 1.0);
    for (const s of [-1, 1] as const) {
      b.fairing([oval(3.9, 0.02, 1.0, 0.92), oval(4.2, 0.12, 1.12, 0.84), oval(4.7, 0.02, 1.02, 0.92)], 'glass', s * 0.42); // blister with a mirror, to look behind
      b.box(0.02, 0.18, 0.4, 'inside', s * 0.6, 0.3, 6.2);
      b.on(s);
      const q = b.at(0, s, 1.5, 0, false); b.box(0.42, 0.1, 0.04, 'inside', q.x, q.y + 0.08, q.z + 0.03);
      const p = b.at(0, s, 6.35, 0.2, true); b.blob(0.06, 0.05, 0.12, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
