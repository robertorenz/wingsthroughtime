import { camo, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { coat, cranked, oval, pane, skinPoint, spinner } from './parts';

/**
 * Blohm & Voss BV 141 B (1938): 17.45 m span, 13.95 m long. Nothing matches:
 * engine and tail on one side, the crew in a glass cabin on the other, and a
 * tailplane on the port side only, so that the gunner could see out.
 */
const POST = 13.2, CAB = 2.05, RISE = 0.055;
const DARK = '#48543f', MIDDLE = '#5f6b4c', SKY = '#9db4bf';
const dark = 0x48543f, middle = 0x5f6b4c, sky = 0x9db4bf;
const body = sections([oval(0, 0.6, 0.6, -0.6), oval(0.35, 0.7, 0.7, -0.7), oval(1.8, 0.7, 0.7, -0.72), oval(3.6, 0.58, 0.62, -0.62), oval(7, 0.42, 0.5, -0.42), oval(11, 0.26, 0.38, -0.2), oval(POST, 0.1, 0.32, -0.02)]);
const cab = [oval(1.7, 0.12, 0.05, -0.2), oval(2.1, 0.52, 0.5, -0.62), oval(3.0, 0.74, 0.92, -0.78), oval(4.6, 0.78, 1.02, -0.8), oval(6.0, 0.6, 0.86, -0.6), oval(7.3, 0.1, 0.3, 0.05)];
const cabin = sections(cab);
const W = cranked([[0.4, 2.7], [2.9, 3.0], [8.4, 3.75], [8.72, 4.2]], [[0.4, 6.1], [2.9, 5.95], [8.4, 5.15], [8.72, 4.8]], 0.5);

export const BV141: Airframe = {
  key: 'bv141', insignia: 'balken', scale: 0.7, offset: V(-0.55, 1.35, -4.0), body, post: POST, metal: [0, 1.8], girth: 1.35, flex: true, sealed: true,
  wings: [{ ...W, y: -0.35, rise: RISE, thick: 0.14, camber: 0.015, spars: [0.25, 0.68], taut: true, aileron: { x0: 5, x1: 8.2, chord: 0.42 }, top: { x: 6.2, f: 0.5, r: 0.62 }, under: { x: 6.2, f: 0.5, r: 0.62 }, sheet: 2048 }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 12.6, y: 0.3, rudderY: 0.3, post: 13.0,
    fin: [[11.0, 0.3, 1], [11.9, 1.3], [12.5, 1.85], [12.96, 1.95, 1], [12.96, 0.1, 1]],
    rudder: [[13.04, -0.15, 1], [13.04, 1.95, 1], [13.6, 1.75], [13.95, 1.0], [13.85, 0.1], [13.5, -0.15]],
  },
  retract: { x: 2.7, y: -2.1, z: 3.5, r: 0.45, top: -0.3, door: sky, leg: 0.07, third: { y: -0.7, z: 12.4, r: 0.17, top: 0.1 } },
  muzzles: [V(CAB, -0.4, 1.6), V(CAB + 0.3, -0.4, 1.6)],
  prop: { radius: 1.75, z: -0.3, blades: 3 },
  side: { z: 8.8, y: 0.05, r: 0.27 },
  paint: {
    seed: 141, tape: [DARK, SKY],
    top: (r) => camo(r, [DARK, MIDDLE], 2.2, 0.4, 1), under: coat(SKY, 0.6),
    flank: (r) => { camo(r, [DARK, MIDDLE], 2.2, 0.4, 1); r.rect(0, -3, 14, -0.16, { c: SKY, r: 0.6 }); panels(r, [3.4, 5.4, 7.6, 9.8], [0.2]); r.rect(10.2, -2, 10.8, 2, { c: '#d9b233', r: 0.6 }); },
    metal: (r) => { camo(r, [DARK, MIDDLE], 2.2, 0.4, 1); r.rect(-1, -3, 3, -0.3, { c: SKY, r: 0.6 }); panels(r, [0.4, 1.7], []); },
    vert: (r) => camo(r, [DARK, MIDDLE], 2.2, 0.4, 1), horiz: coat(DARK, 0.6),
  },
  low: { hull: [[0, 0x33383a], [0.35, middle], [1.8, dark], [3.6, middle], [7, dark], [10.2, 0xd9b233], [10.8, middle]], belly: sky, wing: [dark, middle], under: sky, tailplane: dark, fin: middle, rudder: [dark] },
  fit: (b) => {
    b.radial(0.6, 14, 0.12);
    b.turned(spinner(0.3, 0.5, 0.15), dark, 0, b.props[0]);
    // ---- the crew cabin, all window
    b.fairing(cab, 0x74868a, CAB);
    const glass: [number, number][] = [[1.85, 2.25], [2.32, 2.9], [2.98, 3.7], [3.78, 4.5], [4.58, 5.3], [5.38, 6.1], [6.18, 6.7]];
    b.facets(glass.flatMap(([a, z]) => [[0.05, 0.5], [0.58, 1.05], [1.13, 1.6]].flatMap(([p, q]) => pane(cabin, a, z, p, q, 2))), 0xa7c4cf, CAB);
    b.facets(glass.slice(0, 3).flatMap(([a, z]) => pane(cabin, a, z, 1.7, 2.3, 2)), 0xa7c4cf, CAB);
    const tail = skinPoint(cabin, 6.6, 0);
    b.rod(0.03, 0.9, 'gun', 'z', CAB, tail.y - 0.05, 7.2);
    b.rod(0.03, 0.8, 'gun', 'z', CAB, -0.35, 1.7);
    // ---- half a tailplane
    b.strut(V(-0.05, 0.32, 12.3), V(-3.5, 0.36, 12.45), 0.045, dark, 11);
    b.strut(V(-0.2, 0.32, 12.9), V(-3.3, 0.36, 12.95), 0.03, middle, 9);
    for (const s of [-1, 1] as const) for (let i = 0; i < 4; i++) b.rod(0.05, 0.3, 0x4a3c32, 'z', s * 0.7, -0.25 + i * 0.13, 1.9);
    b.on(1); const p = b.at(0, 1, 8.2, 0.2, true); b.blob(0.06, 0.05, 0.12, 0x2f8f56, p.x, p.y, p.z); b.on(0);
  },
};
