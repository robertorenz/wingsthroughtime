import { Flesh, type Kind, type Mood, type Part, type Spot } from './flesh';
import type { Piece } from './rooms';
import type { Look } from './surfaces';

/** The herd book of the Giant's Farm: how each animal is put together, in metres as in life, nose to -z. */

const { sin, cos, PI } = Math;
/** Hard little things: eyes, hooves, beaks. */
const ball = (look: Look, color: number, x: number, y: number, z: number, a: number, b = a, c = a): Piece => ({ t: 'ball', x, y, z, a, b, c, look, color, ghost: true });
const peg = (look: Look, color: number, x: number, y: number, z: number, r: number, h: number, axis: 'x' | 'y' | 'z' = 'y', r1 = r): Piece => ({ t: 'cyl', x, y, z, a: r, b: h / 2, c: r, r1, axis, look, color, ghost: true });
const box = (look: Look, color: number, x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0): Piece => ({ t: 'box', x, y, z, a: w / 2, b: h / 2, c: d / 2, yaw, look, color, ghost: true });
const both = (make: (s: 1 | -1) => Piece[]): Piece[] => [...make(1), ...make(-1)];
const HORN = 0xd9c9a4, HOOF = 0x2c2622, BLACK = 0x14110f, WHITE = 0xf4efe4;
const eyes = (x: number, y: number, z: number, r: number, color = 0x1a0f0a): Piece[] => both((s) => [ball('paint', color, x * s, y, z, r), ball('neon', 0x8a857c, (x + r * 0.62) * s, y + r * 0.45, z - r * 0.5, r * 0.22)]);
const hooves = (x: number, z: number, back: number, backX: number, r: number): Piece[] => both((s) => [peg('paint', HOOF, x * s, r * 0.75, z, r * 1.25, r * 1.5, 'y', r), peg('paint', HOOF, backX * s, r * 0.75, back, r * 1.25, r * 1.5, 'y', r)]);

/** Chewing, looking about, or with the head down in the grass. */
const nod = (deep: number) => (t: number, b: Mood): [number, number, number] => [-deep * b.down + sin(t * 0.55) * 0.06 + sin(t * 2.6) * 0.015 * (1 + b.down), sin(t * 0.37 + 1) * 0.12, sin(t * 0.43) * 0.04];
const swish = (wide: number, fast = 1) => (t: number): [number, number, number] => [0.1 + sin(t * 1.3 * fast) * 0.08, 0, sin(t * 1.7 * fast) * wide * (0.6 + 0.4 * sin(t * 0.31))];
/** One leg of those that walk; `phase` is when its turn comes. */
const stride = (phase: number, wide: number) => (t: number, b: Mood): [number, number, number] => [sin(t * b.pace * 2 * PI + phase) * wide * Math.min(1, b.pace), 0, 0];
const at = (...p: Spot): Spot => p;

/** Dyes: coat, the other coat, pink, dark. */
function cow(horns: boolean, bull = false): Kind {
  const body = new Flesh().as(0, 'patch', 0.16).egg(0, 1.0, 0.06, 0.37, 0.4, 0.84).egg(0, 1.03, -0.56, 0.3, 0.42, 0.4).egg(0, 1.15, 0.66, 0.31, 0.3, 0.36).rod([[0, 1.36, -0.62, 0.11], [0, 1.33, 0.1, 0.1], [0, 1.38, 0.72, 0.1]])
    .eggs(0.2, 1.36, 0.56, 0.08, 0.06, 0.1).as(0, 'patch', 0.1).rods([[0.2, 0.98, -0.6, 0.17], [0.2, 0.58, -0.58, 0.085], [0.2, 0.5, -0.59, 0.085], [0.2, 0.14, -0.58, 0.058], [0.2, 0.06, -0.59, 0.066]])
    .rods([[0.19, 1.1, 0.66, 0.22], [0.22, 0.78, 0.6, 0.16], [0.21, 0.52, 0.8, 0.078], [0.2, 0.14, 0.76, 0.058], [0.2, 0.06, 0.75, 0.066]]);
  if (bull) body.as(0, 'patch', 0.2).egg(0, 1.38, -0.55, 0.26, 0.2, 0.36).as(0, 'hide', 0.06).egg(0, 0.58, 0.5, 0.1, 0.13, 0.09);
  else body.as(2, 'hide', 0.08).egg(0, 0.62, 0.43, 0.19, 0.15, 0.22).as(2, 'hide', 0.03).rods([[0.09, 0.52, 0.33, 0.03], [0.1, 0.42, 0.33, 0.022]]).rods([[0.09, 0.52, 0.52, 0.03], [0.1, 0.42, 0.52, 0.022]]);
  const head = new Flesh().as(0, 'patch', 0.12).rod([[0, 1.14, -0.68, bull ? 0.34 : 0.27], [0, 1.38, -1.08, bull ? 0.26 : 0.17]], 0.74).rod([[0, 0.95, -0.8, 0.1], [0, 1.18, -1.1, 0.06]], 0.5).as(0, 'patch', 0.07).egg(0, 1.46, -1.28, 0.15, 0.16, 0.2, -0.5).rod([[0, 1.44, -1.34, 0.13], [0, 1.27, -1.62, 0.1]]).eggs(0.115, 1.5, -1.38, 0.05, 0.045, 0.06)
    .as(2, 'hide', 0.05).egg(0, 1.245, -1.67, 0.115, 0.085, 0.085, -0.4).egg(0, 1.17, -1.6, 0.085, 0.05, 0.1, -0.5)
    .as(1, 'hide', 0.03).rods([[0.13, 1.53, -1.24, 0.045], [0.24, 1.52, -1.22, 0.062], [0.35, 1.47, -1.2, 0.02]]).as(0, 'hide', 0.05).egg(0, 1.6, -1.27, 0.07, 0.05, 0.07);
  const bits = [...eyes(0.142, 1.495, -1.42, 0.032), ...both((s) => [ball('paint', 0x3a1c18, 0.055 * s, 1.27, -1.735, 0.02, 0.014, 0.014), box('paint', 0xf0b62e, 0.27 * s, 1.49, -1.265, 0.07, 0.075, 0.008)])];
  if (horns) head.as(3, 'plain', 0.01).rods([[0.08, 1.6, -1.22, 0.042], [0.22, 1.66, -1.24, 0.034], [0.31, 1.78, -1.3, 0.02], [0.31, 1.86, -1.34, 0.006]]);
  if (bull) bits.push(peg('brass', 0xd8a84a, 0, 1.19, -1.765, 0.045, 0.012, 'z'));
  else bits.push(peg('cloth', 0x8c2f2b, 0, 1.2, -0.93, 0.19, 0.045), peg('brass', 0xd8a84a, 0, 0.95, -1.0, 0.075, 0.12, 'y', 0.045));
  const tail = new Flesh().as(0, 'patch', 0.05).rod([[0, 1.36, 0.93, 0.055], [0, 1.24, 1.06, 0.042], [0, 0.72, 1.09, 0.026]]).as(3, 'wool', 0.05).egg(0, 0.58, 1.09, 0.055, 0.17, 0.055);
  return { cell: 0.04, dyes: 4, parts: [{ flesh: body, bits: hooves(0.2, -0.59, 0.75, 0.2, 0.062) }, { flesh: head, bits, joint: at(0, 1.18, -0.68), turn: nod(1.12), looks: true }, { flesh: tail, joint: at(0, 1.34, 0.95), turn: swish(0.5) }] };
}

/** Dyes: skin, nose. */
function pig(): Kind {
  const body = new Flesh().as(0, 'hide', 0.14).egg(0, 0.5, 0.02, 0.27, 0.27, 0.62).egg(0, 0.53, -0.36, 0.25, 0.27, 0.3).egg(0, 0.54, 0.4, 0.26, 0.27, 0.3).as(0, 'hide', 0.07).rods([[0.15, 0.42, -0.38, 0.12], [0.15, 0.2, -0.38, 0.065], [0.15, 0.06, -0.39, 0.048]]).rods([[0.16, 0.46, 0.42, 0.15], [0.17, 0.25, 0.46, 0.075], [0.16, 0.06, 0.45, 0.048]]).as(1, 'hide', 0.03).eggs(0.07, 0.25, -0.1, 0.02, 0.03, 0.02).eggs(0.07, 0.24, 0.1, 0.02, 0.03, 0.02);
  const head = new Flesh().as(0, 'hide', 0.1).rod([[0, 0.56, -0.5, 0.24], [0, 0.55, -0.74, 0.17]]).eggs(0.09, 0.47, -0.76, 0.09, 0.1, 0.11).as(0, 'hide', 0.06).rod([[0, 0.51, -0.84, 0.11], [0, 0.45, -1.02, 0.085]]).as(1, 'hide', 0.03).egg(0, 0.45, -1.04, 0.095, 0.085, 0.03).egg(0, 0.39, -0.92, 0.06, 0.04, 0.1)
    .as(1, 'hide', 0.03).rods([[0.11, 0.68, -0.72, 0.05], [0.17, 0.74, -0.8, 0.07], [0.19, 0.66, -0.91, 0.02]], 0.8);
  const tail = new Flesh().as(0, 'hide', 0.02).rod(Array.from({ length: 11 }, (_, i) => [sin(i * 0.95) * 0.045, 0.62 + cos(i * 0.95) * 0.045, 0.66 + i * 0.013, 0.02 - i * 0.0012] as [number, number, number, number]));
  return { cell: 0.03, dyes: 2, parts: [{ flesh: body, bits: hooves(0.15, -0.39, 0.45, 0.16, 0.044) }, { flesh: head, bits: [...eyes(0.118, 0.61, -0.84, 0.019), ...both((s) => [ball('paint', 0x5a2620, 0.035 * s, 0.455, -1.068, 0.016, 0.022, 0.008)])], joint: at(0, 0.55, -0.5), turn: nod(0.55), looks: true }, { flesh: tail, joint: at(0, 0.62, 0.66), turn: swish(0.5, 2.4) }] };
}
/** The same with legs that run. */
function piglet(): Kind {
  const all = pig(), body = new Flesh().as(0, 'hide', 0.14).egg(0, 0.5, 0.02, 0.25, 0.25, 0.56).egg(0, 0.53, -0.34, 0.23, 0.25, 0.28).egg(0, 0.54, 0.38, 0.24, 0.25, 0.28);
  const leg = (s: number, z: number, phase: number): Part => ({ flesh: new Flesh().as(0, 'hide', 0.05).rod([[0.14 * s, 0.42, z, 0.11], [0.14 * s, 0.06, z, 0.055]]), bits: [peg('paint', HOOF, 0.14 * s, 0.03, z, 0.055, 0.07)], joint: at(0.14 * s, 0.42, z), turn: stride(phase, 0.6) });
  return { cell: 0.04, dyes: 2, parts: [{ flesh: body }, all.parts[1], all.parts[2], leg(1, -0.36, 0), leg(-1, -0.36, PI), leg(1, 0.4, PI), leg(-1, 0.4, 0)] };
}

/** Dyes: fleece, face. */
function sheep(ram: boolean, runs = false): Kind {
  const body = new Flesh().fold(0.022, 17).as(0, 'wool', 0.14).egg(0, 0.64, 0.02, 0.32, 0.3, 0.52).egg(0, 0.66, -0.3, 0.28, 0.3, 0.26).egg(0, 0.68, 0.33, 0.29, 0.29, 0.26).egg(0, 0.62, 0.58, 0.07, 0.14, 0.06), legs = new Flesh();
  const leg = (f: Flesh, z: number, hind: number): Flesh => f.as(1, 'hide', 0.03).rods([[0.14, 0.46, z, 0.07], [0.145, 0.26, z + hind, 0.04], [0.14, 0.05, z, 0.034]]);
  leg(legs, -0.3, 0); leg(legs, 0.36, 0.05);
  const head = new Flesh().fold(0.012, 22).as(0, 'wool', 0.1).rod([[0, 0.74, -0.38, 0.2], [0, 0.93, -0.6, 0.14]]).egg(0, 1.02, -0.62, 0.1, 0.07, 0.1).as(1, 'hide', 0.05).egg(0, 0.95, -0.69, 0.088, 0.1, 0.12, -0.5).rod([[0, 0.92, -0.74, 0.08], [0, 0.82, -0.88, 0.052]]).as(1, 'hide', 0.02).rods([[0.07, 0.99, -0.64, 0.03], [0.16, 0.97, -0.63, 0.042], [0.24, 0.92, -0.64, 0.012]], 0.9);
  if (ram) head.as(1, 'hide', 0.01).rods(Array.from({ length: 12 }, (_, i) => { const a = i * 0.47; return [0.1 + i * 0.011, 0.99 + sin(a + 1.2) * (0.13 - i * 0.006), -0.57 + 0.02 - cos(a + 1.2) * (0.13 - i * 0.006), 0.045 - i * 0.0034] as [number, number, number, number]; }));
  const face: Part = { flesh: head, bits: [...eyes(0.08, 0.965, -0.75, 0.017, 0x8a6a2a), ...both((s) => [ball('paint', BLACK, 0.02 * s, 0.815, -0.926, 0.008)])], joint: at(0, 0.74, -0.4), turn: nod(1.15), looks: true };
  if (!runs) return { cell: 0.032, dyes: 2, parts: [{ flesh: body }, face, { flesh: legs, bits: hooves(0.14, -0.3, 0.36, 0.14, 0.032) }] };
  // Front and hind legs tucked up in turn, as they are when it jumps.
  const pair = (z: number, k: number): Part => ({ flesh: leg(new Flesh(), z, 0), bits: both((s) => [peg('paint', HOOF, 0.14 * s, 0.024, z, 0.04, 0.05)]), joint: at(0, 0.46, z), turn: (t) => [k * (0.35 + 0.55 * sin(t * 2.2)), 0, 0] });
  return { cell: 0.032, dyes: 2, parts: [{ flesh: body }, face, pair(-0.3, 1), pair(0.36, -1)] };
}

/** Dyes: coat, mane and stockings, muzzle. */
function horse(donkey = false): Kind {
  const body = new Flesh().as(0, 'hide', 0.16).egg(0, 1.13, 0.02, 0.29, 0.32, 0.68).egg(0, 1.16, -0.5, 0.25, 0.34, 0.34).egg(0, 1.25, 0.56, 0.29, 0.31, 0.38).as(0, 'hide', 0.1).rods([[0.16, 1.08, -0.52, 0.17], [0.17, 0.72, -0.5, 0.085], [0.17, 0.56, -0.5, 0.07], [0.165, 0.48, -0.5, 0.05]]).rods([[0.16, 1.2, 0.56, 0.24], [0.2, 0.9, 0.5, 0.16], [0.19, 0.62, 0.74, 0.075], [0.18, 0.52, 0.73, 0.055]])
    .as(1, 'hide', 0.05).rods([[0.165, 0.48, -0.5, 0.05], [0.165, 0.2, -0.5, 0.048], [0.165, 0.07, -0.52, 0.075]]).rods([[0.18, 0.52, 0.73, 0.055], [0.175, 0.2, 0.69, 0.05], [0.175, 0.07, 0.67, 0.078]]);
  const head = new Flesh().as(0, 'hide', 0.12).rod([[0, 1.28, -0.6, 0.27], [0, 1.56, -0.84, 0.2], [0, 1.84, -1.03, 0.14]], 0.66).as(0, 'hide', 0.07).egg(0, 1.88, -1.13, 0.115, 0.14, 0.16, -0.6).eggs(0.045, 1.78, -1.17, 0.07, 0.13, 0.13, -0.5).rod([[0, 1.86, -1.2, 0.1], [0, 1.6, -1.44, 0.072]]).as(2, 'hide', 0.05).egg(0, 1.56, -1.48, 0.082, 0.085, 0.09, -0.6)
    .as(0, 'hide', 0.03).rods(donkey ? [[0.05, 1.98, -1.05, 0.045], [0.1, 2.2, -1.02, 0.055], [0.13, 2.4, -1.02, 0.01]] : [[0.055, 1.98, -1.07, 0.04], [0.07, 2.08, -1.07, 0.035], [0.075, 2.17, -1.09, 0.008]]);
  if (!donkey) head.fold(0.006, 60).as(1, 'wool', 0.05).rod([[0, 1.5, -0.55, 0.08], [0, 1.74, -0.72, 0.1], [0, 1.95, -0.9, 0.085], [0, 2.03, -1.03, 0.06], [0, 1.95, -1.19, 0.045], [0, 1.86, -1.25, 0.02]], 0.8).rod([[0.13, 1.42, -0.66, 0.05], [0.12, 1.62, -0.8, 0.07], [0.1, 1.86, -0.95, 0.05]], 0.7);
  const tail = new Flesh().fold(0.008, 50).as(1, 'wool', 0.06).rod([[0, 1.4, 0.88, 0.06], [0, 1.28, 1.04, 0.1], [0, 0.9, 1.1, 0.12], [0, 0.5, 1.08, 0.05]]);
  return { cell: 0.04, dyes: 3, parts: [{ flesh: body, bits: hooves(0.165, -0.53, 0.66, 0.175, 0.07) }, { flesh: head, bits: [...eyes(0.108, 1.9, -1.24, 0.028), ...both((s) => [ball('paint', BLACK, 0.045 * s, 1.58, -1.555, 0.017, 0.022, 0.012)])], joint: at(0, 1.3, -0.58), turn: nod(1.25), looks: true }, { flesh: tail, joint: at(0, 1.38, 0.9), turn: swish(0.4) }] };
}

/** Dyes: feathers, tail and wing tips, comb, legs. */
function hen(cock: boolean): Kind {
  const body = new Flesh().as(0, 'plume', 0.06).egg(0, 0.25, 0.01, 0.105, 0.105, 0.155, 0.15).egg(0, 0.25, -0.08, 0.095, 0.105, 0.09).as(1, 'plume', 0.03).eggs(0.098, 0.26, 0.03, 0.022, 0.07, 0.12, 0.2);
  if (cock) for (let i = 0; i < 5; i++) body.as(1, 'plume', 0.02).rods([[0.012, 0.3, 0.13, 0.03], [0.02 + i * 0.008, 0.46 - i * 0.03, 0.2 + i * 0.012, 0.028], [0.025 + i * 0.01, 0.5 - i * 0.05, 0.3 + i * 0.008, 0.02], [0.03 + i * 0.01, 0.38 - i * 0.05, 0.38, 0.008]], 0.6);
  else body.as(0, 'plume', 0.05).rod([[0, 0.28, 0.1, 0.085], [0, 0.4, 0.22, 0.035]], 0.6).as(1, 'plume', 0.03).rod([[0, 0.34, 0.17, 0.05], [0, 0.44, 0.25, 0.025]], 0.5);
  body.as(0, 'plume', 0.03).rods([[0.05, 0.19, 0.01, 0.045], [0.05, 0.12, 0.01, 0.02]]).as(3, 'plain', 0.01).rods([[0.05, 0.13, 0.01, 0.013], [0.05, 0.014, 0.0, 0.012]]).rods([[0.05, 0.012, 0, 0.012], [0.05, 0.01, -0.075, 0.007]]).rods([[0.05, 0.012, 0, 0.012], [0.095, 0.01, -0.055, 0.007]]).rods([[0.05, 0.012, 0, 0.012], [0.012, 0.01, -0.055, 0.007]]).rods([[0.05, 0.012, 0, 0.012], [0.05, 0.01, 0.045, 0.007]]);
  const c = cock ? 1.5 : 1, head = new Flesh().as(0, 'plume', 0.04).rod([[0, 0.28, -0.09, 0.08], [0, 0.4, -0.15, 0.046]]).egg(0, 0.435, -0.165, 0.038, 0.042, 0.048).as(2, 'hide', 0.008).egg(0, 0.478, -0.19, 0.01, 0.022 * c, 0.018).egg(0, 0.487, -0.165, 0.01, 0.027 * c, 0.018).egg(0, 0.48, -0.14, 0.01, 0.022 * c, 0.018).eggs(0.014, 0.385 - 0.008 * c, -0.2, 0.01, 0.026 * c, 0.014).eggs(0.032, 0.438, -0.185, 0.012, 0.016, 0.02);
  // A hen looks at one thing, and then at another, and never in between; now and then it pecks.
  const peck = (t: number, b: Mood): [number, number, number] => { const n = Math.floor(t * 0.9), h = (k: number): number => { const v = sin((k + b.seed) * 91.7) * 4375.5; return v - Math.floor(v); }, e = Math.min(1, (t * 0.9 - n) * 7), to = (k: number): number => (h(k) - 0.5) * 1.3, dip = h(n + 7) < 0.25 ? sin(Math.min(1, t * 0.9 - n) * PI) ** 2 : 0; return [-dip * 1.9 - 0.3 * b.down, to(n - 1) + (to(n) - to(n - 1)) * e, 0]; };
  return { cell: 0.0095, dyes: 4, parts: [{ flesh: body }, { flesh: head, bits: [peg('paint', 0xe0a23a, 0, 0.43, -0.228, 0.002, 0.045, 'z', 0.017), ...eyes(0.036, 0.445, -0.186, 0.0075, 0x120c08)], joint: at(0, 0.28, -0.08), turn: peck }] };
}
/** Dyes: down. */
function chick(): Kind {
  const body = new Flesh().fold(0.002, 160).as(0, 'wool', 0.03).egg(0, 0.055, 0.005, 0.036, 0.036, 0.045).egg(0, 0.098, -0.026, 0.026, 0.026, 0.027).eggs(0.033, 0.058, 0.008, 0.008, 0.02, 0.028);
  return { cell: 0.0055, dyes: 1, parts: [{ flesh: body, bits: [peg('paint', 0xe8863a, 0, 0.095, -0.06, 0.001, 0.018, 'z', 0.008), ...eyes(0.023, 0.103, -0.038, 0.004, 0x120c08), ...both((s) => [peg('paint', 0xe8863a, 0.014 * s, 0.012, 0.005, 0.0035, 0.03), box('paint', 0xe8863a, 0.014 * s, 0.002, -0.004, 0.02, 0.003, 0.026)])], joint: at(0, 0, 0), turn: (t, b) => [0, 0, sin(t * 9) * 0.1 * Math.min(1, b.pace), Math.abs(sin(t * 9)) * 0.008 * Math.min(1, b.pace)] }] };
}

/** Dyes: feathers, head, wings, bill and feet. A goose has a long neck, a duck hardly any. */
function goose(duck: boolean): Kind {
  const body = new Flesh().as(0, 'plume', 0.09).egg(0, 0.36, 0.02, 0.15, 0.145, 0.28, 0.08).egg(0, 0.35, -0.14, 0.13, 0.14, 0.14).as(0, 'plume', 0.05).rod([[0, 0.38, 0.2, 0.08], [0, 0.44, 0.38, 0.02]], 1.3).as(2, 'plume', 0.03).eggs(0.135, 0.39, 0.06, 0.03, 0.09, 0.22, 0.12);
  const top = duck ? 0.66 : 0.9, neck = new Flesh().as(0, 'plume', 0.06).rod(duck ? [[0, 0.4, -0.18, 0.09], [0, 0.5, -0.24, 0.055]] : [[0, 0.4, -0.18, 0.09], [0, 0.56, -0.28, 0.05], [0, 0.74, -0.29, 0.038]]).as(1, 'plume', 0.05).rod(duck ? [[0, 0.52, -0.25, 0.052], [0, 0.62, -0.25, 0.045]] : [[0, 0.74, -0.29, 0.038], [0, 0.87, -0.27, 0.037]]).egg(0, top, duck ? -0.275 : -0.3, 0.05, 0.05, 0.07).as(3, 'plain', 0.02).rod([[0, top - 0.005, duck ? -0.33 : -0.355, 0.034], [0, top - 0.025, duck ? -0.43 : -0.46, duck ? 0.026 : 0.014]], duck ? 1.35 : 1);
  const foot = (s: number, phase: number): Part => ({ flesh: new Flesh().as(3, 'plain', 0.02).rod([[0.07 * s, 0.27, 0.02, 0.035], [0.07 * s, 0.03, 0.02, 0.018]]).egg(0.07 * s, 0.012, -0.03, 0.055, 0.012, 0.07), joint: at(0.07 * s, 0.27, 0.02), turn: stride(phase, 0.55) });
  const bob = (t: number, b: Mood): [number, number, number] => [sin(t * (b.pace ? b.pace * 12.6 : 0.9)) * (b.pace ? 0.07 : 0.05) - b.down * 0.8, sin(t * 0.5) * 0.25, 0];
  return { cell: 0.017, dyes: 4, parts: [{ flesh: body, joint: at(0, 0.3, 0), turn: (t, b) => [0, 0, sin(t * b.pace * 6.3) * 0.07] }, { flesh: neck, bits: eyes(0.043, top + 0.012, duck ? -0.3 : -0.325, 0.009, 0x0c0a08), joint: at(0, 0.4, -0.16), turn: bob }, foot(1, 0), foot(-1, PI)] };
}

/** Dyes: black, white, tongue. It sits and wags. */
function dog(): Kind {
  const body = new Flesh().fold(0.006, 40).as(0, 'wool', 0.09).egg(0, 0.2, 0.15, 0.16, 0.18, 0.19).rod([[0, 0.26, 0.1, 0.17], [0, 0.48, -0.08, 0.145]]).eggs(0.14, 0.15, 0.06, 0.065, 0.13, 0.15, 0.4).as(1, 'wool', 0.06).egg(0, 0.42, -0.17, 0.1, 0.17, 0.08).as(1, 'hide', 0.03).rods([[0.085, 0.36, -0.15, 0.055], [0.085, 0.06, -0.19, 0.036]]).eggs(0.085, 0.028, -0.225, 0.042, 0.03, 0.06).eggs(0.16, 0.028, -0.06, 0.042, 0.03, 0.085);
  const head = new Flesh().as(0, 'wool', 0.06).rod([[0, 0.52, -0.1, 0.13], [0, 0.66, -0.15, 0.09]]).as(0, 'hide', 0.05).egg(0, 0.74, -0.18, 0.1, 0.088, 0.105).as(1, 'hide', 0.03).rod([[0, 0.71, -0.26, 0.05], [0, 0.675, -0.375, 0.036]]).egg(0, 0.765, -0.265, 0.018, 0.05, 0.03).as(2, 'hide', 0.008).rod([[0, 0.65, -0.33, 0.016], [0, 0.615, -0.385, 0.02], [0, 0.56, -0.4, 0.014]], 1.3).as(0, 'hide', 0.02).rods([[0.07, 0.8, -0.16, 0.035], [0.1, 0.885, -0.155, 0.024], [0.135, 0.87, -0.19, 0.01]]);
  const tail = new Flesh().fold(0.006, 40).as(0, 'wool', 0.05).rod([[0, 0.1, 0.28, 0.05], [0, 0.08, 0.46, 0.062]]).as(1, 'wool', 0.04).rod([[0, 0.08, 0.46, 0.055], [0, 0.1, 0.62, 0.02]]);
  return { cell: 0.019, dyes: 3, parts: [{ flesh: body }, { flesh: head, bits: [...eyes(0.048, 0.762, -0.262, 0.013), ball('paint', BLACK, 0, 0.695, -0.412, 0.018, 0.014, 0.012)], joint: at(0, 0.56, -0.1), turn: (t) => [sin(t * 5) * 0.015, sin(t * 0.4) * 0.2, sin(t * 0.3) * 0.16], looks: true }, { flesh: tail, joint: at(0, 0.1, 0.28), turn: (t) => [0, sin(t * 7) * 0.55, 0] }] };
}
/** Dyes: coat, white. It sits with its tail hanging down. */
function cat(): Kind {
  const body = new Flesh().as(0, 'tabby', 0.05).egg(0, 0.1, 0.07, 0.085, 0.1, 0.115).rod([[0, 0.12, 0.04, 0.085], [0, 0.26, -0.03, 0.064]]).eggs(0.07, 0.07, 0.03, 0.035, 0.065, 0.08).as(1, 'hide', 0.03).egg(0, 0.21, -0.07, 0.045, 0.08, 0.035).as(0, 'tabby', 0.02).rods([[0.035, 0.19, -0.06, 0.028], [0.035, 0.03, -0.085, 0.019]]).as(1, 'hide', 0.015).eggs(0.035, 0.016, -0.1, 0.022, 0.016, 0.03);
  const head = new Flesh().as(0, 'tabby', 0.03).egg(0, 0.345, -0.055, 0.064, 0.056, 0.058).rods([[0.038, 0.38, -0.045, 0.024], [0.05, 0.425, -0.045, 0.004]]).as(1, 'hide', 0.02).eggs(0.014, 0.327, -0.108, 0.019, 0.016, 0.015);
  const tail = new Flesh().as(0, 'tabby', 0.02).rod([[0, 0.05, 0.17, 0.026], [0, 0.02, 0.215, 0.024], [0, -0.1, 0.225, 0.022], [0, -0.24, 0.2, 0.021], [0, -0.3, 0.22, 0.02]]);
  return { cell: 0.011, dyes: 2, parts: [{ flesh: body }, { flesh: head, bits: [...both((s) => [ball('neon', 0x9a9a22, 0.027 * s, 0.355, -0.103, 0.013, 0.013, 0.008), ball('paint', BLACK, 0.027 * s, 0.355, -0.11, 0.004, 0.011, 0.004), peg('plain', WHITE, 0.055 * s, 0.327, -0.108, 0.0008, 0.07, 'x')]), ball('paint', 0xc97a70, 0, 0.337, -0.122, 0.007)], joint: at(0, 0.27, -0.03), turn: (t) => [0, sin(t * 0.5) * 0.2, sin(t * 0.33) * 0.1], looks: true }, { flesh: tail, joint: at(0, 0.03, 0.2), turn: (t) => [sin(t * 1.1) * 0.12, 0, sin(t * 1.4) * 0.45] }] };
}
/** Dyes: coat, face and legs, horn. */
function goat(): Kind {
  const body = new Flesh().fold(0.006, 34).as(0, 'wool', 0.12).egg(0, 0.58, 0.02, 0.19, 0.22, 0.42).egg(0, 0.62, -0.26, 0.16, 0.22, 0.2).egg(0, 0.64, 0.3, 0.17, 0.2, 0.2).as(1, 'hide', 0.05).rods([[0.11, 0.5, -0.28, 0.08], [0.115, 0.28, -0.27, 0.04], [0.11, 0.05, -0.28, 0.03]]).rods([[0.12, 0.56, 0.32, 0.11], [0.125, 0.3, 0.4, 0.042], [0.12, 0.05, 0.37, 0.03]]).as(0, 'wool', 0.03).rod([[0, 0.78, 0.46, 0.04], [0, 0.9, 0.53, 0.02]]);
  const head = new Flesh().as(0, 'wool', 0.08).rod([[0, 0.66, -0.32, 0.14], [0, 0.93, -0.5, 0.08]], 0.8).as(1, 'hide', 0.04).egg(0, 0.98, -0.56, 0.065, 0.075, 0.1, -0.4).rod([[0, 0.96, -0.6, 0.06], [0, 0.86, -0.75, 0.042]]).as(1, 'hide', 0.02).rods([[0.06, 0.99, -0.52, 0.025], [0.16, 0.96, -0.51, 0.034], [0.22, 0.92, -0.53, 0.01]]).as(0, 'wool', 0.02).rod([[0, 0.84, -0.7, 0.03], [0, 0.72, -0.71, 0.022], [0, 0.66, -0.7, 0.005]])
    .as(2, 'plain', 0.01).rods([[0.03, 1.04, -0.53, 0.026], [0.05, 1.2, -0.46, 0.022], [0.075, 1.29, -0.33, 0.015], [0.09, 1.3, -0.22, 0.005]]);
  return { cell: 0.03, dyes: 3, parts: [{ flesh: body, bits: hooves(0.11, -0.28, 0.37, 0.12, 0.03) }, { flesh: head, bits: eyes(0.06, 1.0, -0.62, 0.015, 0x9a7a2a), joint: at(0, 0.7, -0.34), turn: nod(0.9), looks: true }] };
}

/** The giant. Dyes: shirt, overalls, skin, beard, boots. Asleep on his back with his feet towards +z, or up and waving. */
function giant(up: boolean): Kind {
  const straw = 0xe0b95c, band = 0x8c2f2b;
  if (up) {
    const body = new Flesh().as(1, 'cloth', 0.05).rods([[0.11, 0.92, 0, 0.125], [0.13, 0.5, -0.02, 0.095], [0.14, 0.16, 0.01, 0.085]]).as(1, 'cloth', 0.1).egg(0, 1.0, 0, 0.215, 0.16, 0.16).egg(0, 1.12, -0.05, 0.22, 0.2, 0.18).as(0, 'shirt', 0.08).egg(0, 1.32, 0, 0.235, 0.18, 0.14).eggs(0.21, 1.42, 0, 0.09, 0.08, 0.085).as(0, 'shirt', 0.05).rod([[-0.24, 1.42, 0, 0.075], [-0.33, 1.15, 0.02, 0.06], [-0.31, 0.95, -0.08, 0.05]]).as(2, 'hide', 0.03).egg(-0.31, 0.88, -0.1, 0.045, 0.065, 0.05).rod([[0, 1.45, 0, 0.07], [0, 1.56, -0.01, 0.065]])
      .as(4, 'plain', 0.04).rods([[0.14, 0.2, 0.01, 0.095], [0.14, 0.07, 0.01, 0.075]]).rods([[0.14, 0.055, 0.03, 0.065], [0.16, 0.05, -0.17, 0.06]]);
    const head = new Flesh().as(2, 'hide', 0.05).egg(0, 1.67, -0.01, 0.1, 0.125, 0.115).eggs(0.1, 1.67, 0, 0.018, 0.035, 0.025).as(2, 'hide', 0.02).egg(0, 1.665, -0.13, 0.024, 0.03, 0.028).fold(0.004, 70).as(3, 'wool', 0.04).egg(0, 1.57, -0.06, 0.095, 0.085, 0.08).eggs(0.03, 1.625, -0.12, 0.038, 0.015, 0.02);
    const arm = new Flesh().as(0, 'shirt', 0.05).rod([[0.24, 1.42, 0, 0.075], [0.42, 1.52, -0.02, 0.06], [0.44, 1.78, -0.05, 0.05]]).as(2, 'hide', 0.03).egg(0.445, 1.86, -0.055, 0.045, 0.06, 0.025).rod([[0.41, 1.88, -0.055, 0.014], [0.39, 1.95, -0.055, 0.011]]).rod([[0.44, 1.9, -0.055, 0.014], [0.44, 1.985, -0.055, 0.011]]).rod([[0.47, 1.88, -0.055, 0.014], [0.49, 1.96, -0.055, 0.011]]);
    return { cell: 0.021, dyes: 5, parts: [{ flesh: body, bits: both((s) => [box('cloth', 0x2f5f8f, 0.1 * s, 1.36, -0.135, 0.045, 0.24, 0.02), ball('brass', 0xd8a84a, 0.1 * s, 1.26, -0.2, 0.02, 0.02, 0.012)]) }, { flesh: head, bits: [...eyes(0.042, 1.7, -0.108, 0.013), peg('hay', straw, 0, 1.765, 0, 0.23, 0.016), peg('hay', straw, 0, 1.825, 0, 0.115, 0.12, 'y', 0.095), peg('cloth', band, 0, 1.785, 0, 0.119, 0.03)], joint: at(0, 1.55, 0), turn: (t) => [sin(t * 0.8) * 0.05, sin(t * 0.5) * 0.15, 0], looks: true }, { flesh: arm, joint: at(0.24, 1.42, 0), turn: (t) => [0, 0, sin(t * 3.2) * 0.22] }] };
  }
  const body = new Flesh().as(1, 'cloth', 0.06).rods([[0.11, 0.14, 0.12, 0.12], [0.16, 0.13, 0.5, 0.09], [0.19, 0.1, 0.84, 0.08]]).as(1, 'cloth', 0.1).egg(0, 0.15, 0.06, 0.21, 0.15, 0.17).as(0, 'shirt', 0.09).egg(0, 0.16, -0.36, 0.24, 0.145, 0.2).eggs(0.2, 0.15, -0.46, 0.09, 0.085, 0.08).as(2, 'hide', 0.03).rod([[0, 0.14, -0.5, 0.07], [0, 0.15, -0.62, 0.065]]).as(2, 'hide', 0.05).egg(0, 0.16, -0.71, 0.1, 0.115, 0.125).as(2, 'hide', 0.02).egg(0, 0.285, -0.69, 0.024, 0.03, 0.026)
    .as(4, 'plain', 0.03).rods([[0.19, 0.11, 0.8, 0.095], [0.2, 0.08, 0.93, 0.07]]).rods([[0.2, 0.075, 0.94, 0.066], [0.25, 0.28, 0.97, 0.055]]);
  const belly = new Flesh().as(1, 'cloth', 0.1).egg(0, 0.2, -0.08, 0.21, 0.17, 0.23).as(0, 'shirt', 0.05).rods([[0.24, 0.15, -0.44, 0.075], [0.36, 0.1, -0.2, 0.062], [0.2, 0.28, -0.08, 0.05]]).as(2, 'hide', 0.03).eggs(0.12, 0.345, -0.08, 0.07, 0.035, 0.05);
  const beard = new Flesh().fold(0.004, 70).as(3, 'wool', 0.04).egg(0, 0.22, -0.6, 0.095, 0.08, 0.085).eggs(0.03, 0.275, -0.645, 0.038, 0.02, 0.015).as(4, 'hay', 0.02);
  const hat: Piece[] = [peg('hay', straw, 0, 0.3, -0.76, 0.2, 0.014), peg('hay', straw, 0, 0.345, -0.77, 0.11, 0.09, 'y', 0.09), peg('cloth', band, 0, 0.318, -0.77, 0.114, 0.028)];
  const breath = (deep: number) => (t: number): [number, number, number, number] => [0, 0, 0, sin(t * 1.25) * deep];
  return { cell: 0.021, dyes: 5, parts: [{ flesh: body, bits: both((s) => [box('cloth', 0x2f5f8f, 0.1 * s, 0.305, -0.34, 0.045, 0.02, 0.26)]) }, { flesh: belly, joint: at(0, 0.1, 0), turn: breath(0.018) }, { flesh: beard, bits: hat, joint: at(0, 0.2, -0.64), turn: (t) => [0.05 + sin(t * 1.25) * 0.07, 0, 0, sin(t * 1.25) * 0.006] }] };
}

/** An oak. Dyes: bark, leaves, leaves in the light. */
function oak(seed: number): Kind {
  const r = (k: number): number => { const v = sin(k * 127.1 + seed * 31.7) * 43758.5; return v - Math.floor(v); };
  const wood = new Flesh().fold(0.05, 5).as(0, 'plain', 0.5).rod([[0, -0.3, 0, 0.95], [0.05, 1.2, 0, 0.55], [0.1, 3.2, 0.1, 0.48], [0, 4.6, 0, 0.4]]), leaves = new Flesh().fold(0.16, 2.6);
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + r(i); wood.as(0, 'plain', 0.3).rod([[cos(a) * 0.5, 0.25, sin(a) * 0.5, 0.3], [cos(a) * 1.5, -0.12, sin(a) * 1.5, 0.12]]).rod([[0.05, 3.2 + i * 0.22, 0.05, 0.3], [cos(a) * 1.6, 4.6 + r(i + 9), sin(a) * 1.6, 0.16]]); }
  for (let i = 0; i < 11; i++) { const a = i * 2.4, d = i ? 1.15 + r(i) * 1.3 : 0; leaves.as(i % 3 ? 1 : 2, 'leaf', 0.7).egg(cos(a) * d, 5.2 + r(i + 20) * 1.9 + (i ? 0 : 1), sin(a) * d, 1.35 + r(i + 40) * 0.5, 1.05 + r(i + 60) * 0.35, 1.35 + r(i + 80) * 0.5); }
  return { cell: 0.15, dyes: 3, parts: [{ flesh: wood }, { flesh: leaves }] };
}
/** A cloud, and a round bush: fleece of one colour. */
function puff(look: Look): Kind {
  const f = new Flesh().fold(0.05, 5).as(0, look, 0.35);
  for (const [x, y, z, r] of [[0, 0.5, 0, 0.75], [0.8, 0.35, 0.1, 0.55], [-0.85, 0.35, -0.05, 0.6], [0.3, 0.75, -0.2, 0.55], [-0.35, 0.8, 0.15, 0.5], [1.35, 0.2, 0, 0.32], [-1.4, 0.2, 0.05, 0.34]]) f.egg(x, y, z, r, r * 0.72, r * 0.85);
  return { cell: 0.09, dyes: 1, parts: [{ flesh: f }] };
}

const kept = new Map<string, Kind>();
const MAKE: Record<string, () => Kind> = {
  cow: () => cow(false), horned: () => cow(true), bull: () => cow(true, true), pig, piglet, sheep: () => sheep(false), ram: () => sheep(true), jumper: () => sheep(false, true), horse: () => horse(), donkey: () => horse(true), hen: () => hen(false), cock: () => hen(true), chick,
  goose: () => goose(false), duck: () => goose(true), dog, cat, goat, sleeper: () => giant(false), giant: () => giant(true), treeA: () => oak(1), treeB: () => oak(5), cloud: () => puff('wool'), bush: () => puff('leaf'),
};
export const kindOf = (name: string): Kind => { let k = kept.get(name); if (!k) kept.set(name, (k = MAKE[name]())); return k; };
/** What each has on. */
export const COATS: Record<string, readonly number[]> = {
  cow: [0xf2ece0, 0x1c1816, 0xe3a294, 0x1c1816], red: [0x8e4622, 0x7a3a1c, 0xdba393, HORN], jersey: [0xb98250, 0x6b4427, 0x4a3a32, HORN], bull: [0x3a2216, 0x24150e, 0x6a4a40, HORN],
  pig: [0xe7a698, 0xd88677], saddle: [0xd99a88, 0xc47a6c], sheep: [0xf1e8d6, 0x1e1a18], pale: [0xf4ecdc, 0xd8c6ac], bay: [0x7a4020, 0x1e1512, 0x2c1e1a], grey: [0xb9b6ae, 0xe9e4d8, 0x5a5350], chestnut: [0xa0562a, 0xd9b27a, 0xb98a6a], black: [0x2a2422, 0x171312, 0x171312], donkey: [0x8c8378, 0x5a5048, 0xe0d6c6],
  hen: [0xa8552a, 0x5a2c18, 0xc4281c, 0xd9a03a], white: [0xf4eee0, 0xded4c0, 0xc4281c, 0xd9a03a], speckled: [0x6b6660, 0x2e2b2a, 0xc4281c, 0xd9a03a], cock: [0xb8581e, 0x12473f, 0xd0281a, 0xd9a03a], chick: [0xf3c94a],
  goose: [0xf6f2e8, 0xf6f2e8, 0xe4ded0, 0xe8822e], duck: [0x9c8a70, 0x14583c, 0x6f6152, 0xe0b03a], dog: [0x1d1a19, 0xf2ede2, 0xd9776c], cat: [0xc9762e, 0xf4ead8], goat: [0xefe6d4, 0x8a6a4c, 0x6b5a44],
  giant: [0xb8342a, 0x2f5f8f, 0xd9a07c, 0xd8cfc0, 0x5a3a22], tree: [0x5c4430, 0x3f7030, 0x5c8a38], cloud: [0xffffff], bush: [0x47772f],
};
