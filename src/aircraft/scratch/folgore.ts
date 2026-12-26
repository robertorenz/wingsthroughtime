import { belly, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { rnd, type Region } from './paint';
import { exhausts, oval, spinner, tapered } from './parts';

/**
 * Macchi C.202 Folgore (1941): 10.6 m span, 8.9 m long. "Thunderbolt", by the man
 * who drew Italy's racing seaplanes. One wing is a little longer than the other,
 * to hold it level against the twist of the propeller. Sand with green smoke
 * rings, for the desert.
 */
const POST = 8.15, LE = 2.15, Y = -0.4, RISE = 0.085;
const SAND = '#b99a64', RINGS = '#5c6a40', GREY = '#a4adb0', WHITE = '#ece9df', INK = '#1b1a1c', BLUE = '#2f5f9e';
const sand = 0xbf9f69, tan = 0xab8d59, grey = 0xa9b2b5, white = 0xece9df, ring = 0x5c6a40;
const body = sections([
  oval(0, 0.31, 0.31, -0.31), oval(0.7, 0.37, 0.39, -0.46, 0, 2.2), oval(1.9, 0.42, 0.48, -0.56, 0, 2.2), oval(3.0, 0.42, 0.54, -0.58, 0), oval(4.2, 0.37, 0.62, -0.52, 0.02), oval(5.6, 0.26, 0.5, -0.36, 0.06), oval(7.2, 0.13, 0.36, -0.1, 0.12), oval(POST, 0.04, 0.32, 0.06, 0.18),
]);
const W = tapered({ root: 2.45, tipChord: 1.15, tip: 5.29, last: 4.6, sweep: 0.13, round: 0.42 });
/** Loops of green on sand. */
const smoke = (r: Region, step: number): void => {
  const { u0, u1, v0, v1 } = r.m, a = Math.min(u0, u1), z = Math.max(u0, u1), lo = Math.min(v0, v1), hi = Math.max(v0, v1);
  r.base({ c: SAND, r: 0.62 });
  for (let u = a; u < z; u += step) for (let v = lo; v < hi; v += step) {
    const x = u + (rnd() - 0.5) * step * 0.5, y = v + (rnd() - 0.5) * step * 0.5, q = step * (0.26 + rnd() * 0.12), t = rnd() * 3;
    r.line((c) => c.ellipse(x, y, q, q * 0.7, t, 0, 5.4), step * 0.13, { c: RINGS, a: 0.9 });
  }
};

export const FOLGORE: Airframe = {
  key: 'folgore', insignia: 'italy', scale: 1.02, offset: V(0, 1.22, -3.2), body, post: POST, metal: [0, 1.8], girth: 1.12, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.14, camber: 0.012, spars: [0.26, 0.66], ribs: ribsAt(0, 4.6, 0.4), taut: true,
    aileron: { x0: 2.8, x1: 4.5, chord: 0.34 }, top: { x: 3.7, f: 0.47, r: 0.44 }, under: { x: 3.7, f: 0.47, r: 0.44 }, sheet: 2048,
  }],
  cockpit: { z: 3.55, half: 0.42, width: 0.28, depth: 0.78 },
  canopy: {
    frame: sand, frames: [3.12, 3.36, 3.95],
    keys: [oval(2.7, 0.16, 0.54, 0.42, 0.46, 2.8, 2), oval(3.12, 0.28, 0.92, 0.42, 0.48, 2.7, 2), oval(3.55, 0.31, 1.04, 0.44, 0.5, 2.3, 2), oval(3.98, 0.28, 1.0, 0.48, 0.54, 2.1, 2), oval(4.3, 0.22, 0.88, 0.5, 0.56, 2, 2)],
  },
  tail: {
    hingeZ: 7.6, y: 0.24, rudderY: 0.18,
    stab: [[0.03, 6.7, 1], [0.9, 6.8], [1.4, 7.0], [1.62, 7.25], [1.65, 7.588, 1], [0.03, 7.588, 1]],
    elev: [[0.05, 7.612, 1], [1.65, 7.612, 1], [1.55, 7.9], [1.1, 8.06], [0.5, 8.08], [0.14, 7.96, 1]],
    fin: [[6.7, 0.36, 1], [7.2, 0.75], [7.6, 1.25], [7.9, 1.46], [POST - 0.012, 1.5, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, 0, 1], [POST + 0.012, 1.5, 1], [POST + 0.26, 1.44], [POST + 0.55, 1.1], [POST + 0.66, 0.6], [POST + 0.56, 0.2], [POST + 0.26, -0.02]],
  },
  retract: { x: 1.35, y: -1.4, z: 2.3, r: 0.32, top: -0.45, door: grey, third: { y: -0.4, z: 7.4, r: 0.14, top: 0 } },
  muzzles: [V(-0.15, 0.42, 0.6), V(0.15, 0.42, 0.6)],
  prop: { radius: 1.52, z: -0.18, blades: 3 },
  paint: {
    seed: 202, tape: [SAND, GREY],
    top: (r) => smoke(r, 0.42), under: (r) => r.base({ c: GREY, r: 0.6 }),
    flank: (r) => {
      smoke(r, 0.4); belly(r, body, GREY, 0.2);
      r.rect(5.35, -2, 5.95, 2, { c: WHITE, r: 0.6 }); // the white band of the Mediterranean front
      r.text('4', 4.75, -0.08, 0.42, INK); r.text('73', 6.05, -0.06, 0.36, INK);
      panels(r, [2.6, 4.45], [0.12]);
      r.stain(1.9, 0.02, 1.7, 0, 0.1, '26,22,16', 0.5);
    },
    metal: (r) => { smoke(r, 0.4); belly(r, body, GREY, 0.2); panels(r, [0.08, 1.74], [0.14]); },
    vert: (r) => {
      r.base({ c: SAND, r: 0.62 }); r.rect(6.0, 0.62, 9.2, 0.98, { c: WHITE, r: 0.6 }); r.rect(7.5, -0.2, 7.85, 2, { c: WHITE, r: 0.6 }); // the cross of Savoy
      r.fill((c) => { c.moveTo(7.56, 0.68); c.lineTo(7.8, 0.68); c.lineTo(7.8, 0.96); c.lineTo(7.56, 0.96); }, { c: BLUE }); r.fill((c) => c.rect(7.6, 0.72, 0.16, 0.2), { c: '#b3281f' });
    },
    horiz: (r) => smoke(r, 0.4),
  },
  low: {
    hull: [[0, tan], [0.7, sand], [1.9, tan], [3.0, sand], [4.2, tan], [5.35, white], [5.95, sand], [7.2, tan]], belly: grey,
    art: [{ z: [0.7, 1.9], pts: [[0.85, 0.05], [1.2, 0.0], [1.35, 0.2], [1.0, 0.24]], color: ring }, { z: [1.9, 3.0], pts: [[2.1, -0.05], [2.5, -0.08], [2.65, 0.15], [2.25, 0.2]], color: ring }, { z: [4.2, 5.35], pts: [[4.4, 0.05], [4.8, 0.05], [4.9, 0.25], [4.5, 0.28]], color: ring }],
    wing: [sand, tan], under: grey, tailplane: sand, fin: sand, rudder: [white],
  },
  fit: (b) => {
    b.turned(spinner(0.32, 0.62, 0.2), white, 0, b.props[0]);
    exhausts(b, 0.62, 6, 0.18, (z) => 0.36 + z * 0.03, 0.02);
    b.fairing([oval(0.55, 0.13, -0.38, -0.56, -0.46, 3), oval(0.9, 0.18, -0.34, -0.66, -0.46, 3), oval(1.7, 0.06, -0.4, -0.58, -0.5)], sand); b.box(0.22, 0.13, 0.02, 'inside', 0, -0.48, 0.54); // oil cooler
    b.fairing([oval(2.75, 0.3, -0.42, -0.74, -0.58, 4), oval(3.3, 0.34, -0.4, -0.82, -0.58, 4), oval(4.6, 0.2, -0.36, -0.6, -0.48, 3)], grey); b.box(0.52, 0.24, 0.02, 'inside', 0, -0.6, 2.74); // radiator
    b.rod(0.09, 0.34, sand, 'z', -0.46, 0.18, 1.5); b.blob(0.07, 0.07, 0.02, 'inside', -0.46, 0.18, 1.32); // sand filter
    b.fairing([oval(4.15, 0.24, 0.94, 0.46, 0.6), oval(4.9, 0.16, 0.76, 0.42, 0.56), oval(6.2, 0.03, 0.44, 0.36, 0.4)], sand); // behind the pilot's head
    b.strut(V(0, 0.75, 4.75), V(0, 1.2, 4.8), 0.014, 'steel'); b.wire(V(0, 1.19, 4.8), V(0, 1.48, 8.1));
    for (const s of [-1, 1] as const) {
      b.rod(0.024, 0.6, 'gun', 'z', s * 0.15, 0.4, 0.8);
      b.on(s);
      const p = b.at(0, s, 4.85, 0.2, true); b.blob(0.05, 0.035, 0.08, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
      b.on(0);
    }
  },
};
