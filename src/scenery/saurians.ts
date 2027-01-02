import * as THREE from 'three';
import { Flesh, model, type Spot } from './flesh';
import type { Rod } from './furnace';
import { keep, lit } from './outside';
import type { Piece } from './rooms';

/**
 * Dinosaurs, and what flew and swam in their time. Each breed has a body, and parts that turn about a joint: a neck,
 * a tail, a jaw, legs, wings. Measures are in metres as they were in life, with the nose towards -z and the feet on
 * y = 0; in the valley they are three to six times as large.
 */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { PI, abs, atan2, cos, hypot, max, sin } = Math;
const { clamp, damp } = THREE.MathUtils;

export type Breed = 'longneck' | 'horned' | 'rex' | 'plated' | 'duckbill' | 'runner' | 'wing' | 'sea';
export type Pose = 'stands' | 'hunts' | 'runs' | 'crosses' | 'flies' | 'joins' | 'perches' | 'swims';
export interface Beast {
  breed: Breed; pose: Pose; size: number; way: number; k: number; side: number; /** How high it flies over the line's level. */ up: number;
  at: V3; yaw: number; q: number; seed: number;
  /** What moves: since when, how far along and across, and whether it is off and away. */
  state: 'waits' | 'goes' | 'gone'; t: number; s: number; v: number;
  /** A hunter: where it looks, and how far it has its jaws open. */
  look: number; snap: number; told: boolean;
  rods: Rod[];
}

type Line = [Spot, Spot, number, number];
interface Limb { joint: Spot; make: () => [Flesh, Piece[]]; /** Also on the other side. */ twin?: boolean; kind: 'neck' | 'tail' | 'jaw' | 'leg' | 'arm' }
interface Make { k: number; cell: number; dyes: number[]; body: () => [Flesh, Piece[]]; limbs: Limb[]; hull: Line[]; /** How quickly it steps, and how far. */ gait: [number, number] }
const eye = (x: number, y: number, z: number, r: number, color = 0x15120e): Piece[] => [1, -1].map((s): Piece => ({ t: 'ball', x: x * s, y, z, a: r, b: r, c: r, look: 'paint', color, ghost: true }));
const teeth = (x: number, y: number, z0: number, z1: number, n: number, long: number, down: boolean): Piece[] => [1, -1].flatMap((s) => Array.from({ length: n }, (_, i): Piece => { const u = i / (n - 1); return { t: 'cyl', x: s * x * (1 - u * u * 0.5), y: y + (down ? -long : long) / 2, z: z0 + (z1 - z0) * u, a: down ? 0.01 : 0.045, r1: down ? 0.045 : 0.01, b: long / 2, c: 0.05, look: 'paint', color: 0xefe6cc, ghost: true }; }));
const flesh = (melt: number): Flesh => new Flesh().as(0, 'hide', melt);

const MAKE: Record<Exclude<Breed, 'wing'>, Make> = {
  longneck: {
    k: 4.4, cell: 0.25, dyes: [0x6f7a62, 0xb3a684, 0x4b5547], gait: [0.9, 0.32],
    body: () => [flesh(0.7).egg(0, 5.3, 0, 1.5, 1.6, 2.9).egg(0, 5.8, -1.7, 1.3, 1.45, 1.5).egg(0, 5.0, 1.9, 1.25, 1.35, 1.5).as(1, 'hide', 0.5).egg(0, 4.55, 0.1, 1.15, 1.05, 2.4).as(2, 'hide', 0.3).egg(0, 6.75, -0.4, 0.3, 0.3, 2.6), []],
    limbs: [
      { kind: 'neck', joint: [0, 6.2, -2.5], make: () => [flesh(0.5).rod([[0, 6.0, -2.1, 1.15], [0, 8.2, -4.2, 0.78], [0, 10.8, -5.8, 0.56], [0, 12.7, -6.8, 0.44]]).egg(0, 12.95, -7.3, 0.46, 0.44, 0.66).rod([[0, 12.9, -7.5, 0.36], [0, 12.62, -8.3, 0.27]]).as(2, 'hide', 0.2).egg(0, 13.35, -7.2, 0.2, 0.28, 0.36).as(1, 'hide', 0.3).rod([[0, 7.6, -4.3, 0.5], [0, 12.2, -7.0, 0.25]]), eye(0.42, 13.05, -7.45, 0.1)] },
      { kind: 'tail', joint: [0, 5.1, 2.8], make: () => [flesh(0.5).rod([[0, 5.2, 2.3, 1.05], [0, 4.5, 5.4, 0.58], [0, 3.9, 8.6, 0.3], [0, 4.1, 12, 0.1]]), []] },
      { kind: 'leg', twin: true, joint: [1.0, 5.0, -1.9], make: () => [flesh(0.3).rod([[0, 4.9, 0, 0.78], [0, 2.6, 0.1, 0.46], [0, 0.5, 0, 0.44]]).as(2, 'hide', 0.15).egg(0, 0.28, -0.08, 0.54, 0.3, 0.6), []] },
      { kind: 'leg', twin: true, joint: [0.95, 4.6, 1.9], make: () => [flesh(0.3).rod([[0, 4.5, 0, 0.82], [0, 2.3, -0.15, 0.46], [0, 0.5, 0.05, 0.44]]).as(2, 'hide', 0.15).egg(0, 0.28, -0.05, 0.54, 0.3, 0.6), []] },
    ],
    hull: [[[0, 5.4, -2], [0, 5.1, 2.2], 1.6, 1.4], [[0, 6.2, -2.4], [0, 12.7, -6.8], 1.05, 0.5], [[0, 12.9, -7], [0, 12.7, -8.3], 0.5, 0.35], [[0, 5.1, 2.8], [0, 4.0, 11.5], 1, 0.15], [[1, 4.6, -1.9], [1, 0, -1.9], 0.7, 0.5], [[-1, 4.6, -1.9], [-1, 0, -1.9], 0.7, 0.5], [[0.95, 4.2, 1.9], [0.95, 0, 1.9], 0.7, 0.5], [[-0.95, 4.2, 1.9], [-0.95, 0, 1.9], 0.7, 0.5]],
  },
  horned: {
    k: 3.5, cell: 0.135, dyes: [0x7d6a4c, 0xb5562e, 0xeadfc2, 0xa3946e], gait: [1.5, 0.55],
    body: () => [flesh(0.4).egg(0, 1.8, 0, 0.98, 0.98, 1.7).egg(0, 1.95, 0.9, 0.9, 0.92, 1.0).egg(0, 1.65, -0.95, 0.82, 0.82, 0.9).rod([[0, 1.85, 1.5, 0.62], [0, 1.45, 2.8, 0.3], [0, 1.1, 4.1, 0.07]]).as(3, 'hide', 0.3).egg(0, 1.3, 0, 0.72, 0.62, 1.4), []],
    limbs: [
      { kind: 'neck', joint: [0, 1.75, -1.5], make: () => [flesh(0.25).rod([[0, 1.7, -1.3, 0.62], [0, 1.65, -2.1, 0.5]]).egg(0, 1.6, -2.3, 0.5, 0.52, 0.75).rod([[0, 1.5, -2.6, 0.36], [0, 1.15, -3.25, 0.17]]).as(1, 'hide', 0.12).egg(0, 2.35, -1.62, 1.12, 1.0, 0.15, -0.5).as(3, 'hide', 0.05).egg(0, 2.4, -1.74, 0.7, 0.62, 0.1, -0.5).as(2, 'hide', 0.06).rods([[0.3, 2.0, -2.35, 0.15], [0.42, 2.5, -3.0, 0.1], [0.44, 2.95, -3.55, 0.03]]).rod([[0, 1.7, -2.95, 0.14], [0, 2.05, -3.2, 0.03]]), eye(0.46, 1.8, -2.5, 0.06)] },
      { kind: 'leg', twin: true, joint: [0.62, 1.45, -0.95], make: () => [flesh(0.15).rod([[0, 1.4, 0, 0.36], [0, 0.75, 0.06, 0.24], [0, 0.2, 0, 0.23]]).egg(0, 0.14, -0.06, 0.27, 0.15, 0.3), []] },
      { kind: 'leg', twin: true, joint: [0.6, 1.6, 1.0], make: () => [flesh(0.15).rod([[0, 1.5, 0, 0.45], [0, 0.8, -0.1, 0.27], [0, 0.2, 0.08, 0.23]]).egg(0, 0.14, 0, 0.27, 0.15, 0.3), []] },
    ],
    hull: [[[0, 1.9, -1], [0, 1.8, 1.4], 1.05, 1.0], [[0, 2.2, -1.7], [0, 1.4, -3.1], 0.95, 0.3], [[0, 1.6, 1.6], [0, 1.1, 4], 0.6, 0.1]],
  },
  rex: {
    k: 4, cell: 0.14, dyes: [0x86784a, 0xc2a06a, 0x3a3626, 0x7a2f26], gait: [1.35, 0.62],
    body: () => [flesh(0.45).egg(0, 3.6, 0.1, 0.92, 1.1, 1.5).egg(0, 3.75, -1.2, 0.82, 0.95, 1.1).rod([[0, 3.65, 1.0, 0.85], [0, 3.8, 3.1, 0.46], [0, 4.05, 5.3, 0.23], [0, 4.2, 7.2, 0.05]]).rods([[0.55, 3.3, -1.75, 0.16], [0.68, 2.85, -2.05, 0.1], [0.62, 2.8, -2.35, 0.05]]).as(1, 'hide', 0.3).egg(0, 3.1, -0.4, 0.66, 0.75, 1.5).as(2, 'hide', 0.2).rod([[0, 4.72, -1.2, 0.12], [0, 4.72, 0.2, 0.16], [0, 4.3, 2.4, 0.1]]), []],
    limbs: [
      { kind: 'neck', joint: [0, 4.1, -1.9], make: () => [flesh(0.3).rod([[0, 3.95, -1.6, 0.8], [0, 4.75, -2.55, 0.56]]).egg(0, 5.0, -3.0, 0.52, 0.5, 0.66).rod([[0, 5.02, -3.2, 0.43], [0, 4.94, -4.45, 0.3]], 0.9).as(2, 'hide', 0.1).eggs(0.3, 5.42, -3.15, 0.15, 0.12, 0.3).as(3, 'hide', 0.02).egg(0, 4.66, -3.6, 0.3, 0.06, 0.95), [...eye(0.43, 5.2, -3.3, 0.085, 0xf0a020), ...eye(0.48, 5.2, -3.34, 0.045), ...teeth(0.27, 4.74, -3.25, -4.66, 9, 0.24, true)]] },
      { kind: 'jaw', joint: [0, 4.72, -2.95], make: () => [flesh(0.2).rod([[0, 4.5, -2.9, 0.36], [0, 4.38, -3.7, 0.25], [0, 4.4, -4.5, 0.18]], 1.25).as(3, 'hide', 0.05).egg(0, 4.58, -3.7, 0.2, 0.07, 0.75), teeth(0.2, 4.52, -3.3, -4.52, 8, 0.18, false)] },
      { kind: 'leg', twin: true, joint: [0.62, 3.6, 0.15], make: () => [flesh(0.25).rod([[0, 3.5, 0, 0.66], [0, 2.15, -0.5, 0.44], [0, 1.15, 0.35, 0.21], [0, 0.22, 0.02, 0.18]]).rod([[0, 0.18, 0, 0.17], [0, 0.1, -0.62, 0.1]]).rod([[0.05, 0.16, 0, 0.15], [0.28, 0.1, -0.5, 0.08]]).rod([[-0.05, 0.16, 0, 0.15], [-0.28, 0.1, -0.5, 0.08]]), []] },
    ],
    hull: [[[0, 3.9, -1.6], [0, 3.6, 1], 1.0, 1.0], [[0, 4.0, -1.8], [0, 4.9, -2.9], 0.85, 0.6], [[0, 4.9, -3], [0, 4.75, -4.5], 0.62, 0.42], [[0, 3.7, 1.2], [0, 4.1, 6.6], 0.8, 0.15], [[0.62, 3, 0], [0.62, 0, 0], 0.55, 0.3], [[-0.62, 3, 0], [-0.62, 0, 0], 0.55, 0.3]],
  },
  plated: {
    k: 3.6, cell: 0.115, dyes: [0x5f6b3e, 0xc06a2c, 0xe6dcc0, 0x9a935c], gait: [1, 0.3],
    body: () => {
      const f = flesh(0.35).egg(0, 2.15, 0.2, 0.86, 1.1, 1.75).egg(0, 1.75, -1.2, 0.62, 0.72, 0.9).rod([[0, 2.0, 1.5, 0.66], [0, 1.9, 3, 0.32], [0, 2.1, 4.9, 0.1]]).rod([[0, 1.6, -1.7, 0.42], [0, 1.15, -2.7, 0.24]]).as(3, 'hide', 0.3).egg(0, 1.55, 0.1, 0.62, 0.62, 1.4).as(1, 'hide', 0.06);
      for (let i = 0; i < 11; i++) { const u = i / 10, z = -2.2 + u * 5.6, h = 0.24 + 0.62 * sin(PI * (0.12 + u * 0.8)), y = u < 0.45 ? 1.5 + u * 3.9 : 3.25 - (u - 0.45) * 2.1; f.egg(i % 2 ? 0.16 : -0.16, y + h * 0.55, z, 0.07, h, h * 0.62); }
      return [f.as(2, 'hide', 0.04).rods([[0.06, 2.05, 4.3, 0.09], [0.55, 2.6, 4.6, 0.02]]).rods([[0.05, 2.1, 4.7, 0.08], [0.5, 2.6, 5.15, 0.02]]), []];
    },
    limbs: [
      { kind: 'neck', joint: [0, 1.2, -2.6], make: () => [flesh(0.15).rod([[0, 1.15, -2.5, 0.27], [0, 1.05, -3.0, 0.24], [0, 0.92, -3.6, 0.13]]), eye(0.2, 1.15, -3.05, 0.045)] },
      { kind: 'leg', twin: true, joint: [0.5, 1.45, -1.1], make: () => [flesh(0.15).rod([[0, 1.4, 0, 0.3], [0, 0.7, 0.05, 0.19], [0, 0.18, 0, 0.19]]), []] },
      { kind: 'leg', twin: true, joint: [0.52, 2.0, 0.9], make: () => [flesh(0.2).rod([[0, 1.9, 0, 0.46], [0, 1.0, -0.15, 0.26], [0, 0.18, 0, 0.22]]), []] },
    ],
    hull: [[[0, 2.3, -0.9], [0, 2.3, 1.4], 1.1, 1.1], [[0, 3.2, -0.6], [0, 3.3, 1.8], 0.6, 0.6], [[0, 1.4, -1.8], [0, 1, -3.4], 0.5, 0.2], [[0, 2, 1.6], [0, 2.1, 4.8], 0.7, 0.2]],
  },
  duckbill: {
    k: 3.6, cell: 0.13, dyes: [0x9a7b3e, 0xc4502a, 0xd9c48a, 0x54613c], gait: [1.2, 0.42],
    body: () => [flesh(0.4).egg(0, 2.5, 0.3, 0.8, 1.0, 1.6).egg(0, 2.25, -1.0, 0.62, 0.75, 1.1).rod([[0, 2.55, 1.4, 0.68], [0, 2.3, 3.2, 0.36], [0, 2.1, 5.4, 0.08]]).as(2, 'hide', 0.3).egg(0, 1.95, 0, 0.58, 0.62, 1.5).as(3, 'hide', 0.2).rod([[0, 3.1, -1.2, 0.14], [0, 3.55, 0.3, 0.18], [0, 2.9, 2.4, 0.12]]), []],
    limbs: [
      { kind: 'neck', joint: [0, 2.5, -1.6], make: () => [flesh(0.22).rod([[0, 2.35, -1.5, 0.5], [0, 3.1, -2.35, 0.3], [0, 3.7, -2.75, 0.26]]).egg(0, 3.78, -3.0, 0.25, 0.27, 0.42).rod([[0, 3.7, -3.2, 0.2], [0, 3.48, -3.75, 0.15]], 1.3).as(1, 'hide', 0.1).rod([[0, 3.95, -3.1, 0.14], [0, 4.45, -2.5, 0.13], [0, 4.75, -1.6, 0.09]]), eye(0.23, 3.88, -3.1, 0.05)] },
      { kind: 'leg', twin: true, joint: [0.5, 1.95, -1.15], make: () => [flesh(0.12).rod([[0, 1.9, 0, 0.24], [0, 1.0, 0.12, 0.14], [0, 0.15, 0, 0.13]]), []] },
      { kind: 'leg', twin: true, joint: [0.5, 2.5, 0.6], make: () => [flesh(0.2).rod([[0, 2.4, 0, 0.5], [0, 1.35, -0.35, 0.28], [0, 0.6, 0.15, 0.17], [0, 0.15, 0, 0.19]]).egg(0, 0.12, -0.14, 0.22, 0.12, 0.3), []] },
    ],
    hull: [[[0, 2.4, -1.2], [0, 2.5, 1.4], 0.95, 0.9], [[0, 2.6, -1.7], [0, 3.8, -3], 0.5, 0.35], [[0, 3.8, -2.6], [0, 3.5, -3.7], 0.35, 0.25], [[0, 4.1, -2.9], [0, 4.7, -1.7], 0.2, 0.15], [[0, 2.5, 1.6], [0, 2.1, 5.2], 0.65, 0.12]],
  },
  runner: {
    k: 3.4, cell: 0.1, dyes: [0xb8894a, 0xe5d3a2, 0x4e4634], gait: [2.5, 0.85],
    body: () => [flesh(0.25).egg(0, 1.95, 0, 0.42, 0.5, 0.95).rod([[0, 2.0, 0.6, 0.34], [0, 2.05, 1.7, 0.17], [0, 2.15, 2.9, 0.03]]).rods([[0.3, 1.75, -0.6, 0.1], [0.36, 1.45, -0.95, 0.05]]).as(1, 'hide', 0.2).egg(0, 1.72, -0.1, 0.3, 0.32, 0.8), []],
    limbs: [
      { kind: 'neck', joint: [0, 2.1, -0.75], make: () => [flesh(0.14).rod([[0, 2.0, -0.6, 0.28], [0, 2.5, -1.2, 0.14], [0, 3.05, -1.45, 0.11]]).egg(0, 3.15, -1.58, 0.12, 0.13, 0.2).as(2, 'hide', 0.05).rod([[0, 3.13, -1.7, 0.09], [0, 3.06, -2.0, 0.04]]), eye(0.115, 3.2, -1.62, 0.035)] },
      { kind: 'leg', twin: true, joint: [0.24, 1.9, 0.1], make: () => [flesh(0.14).rod([[0, 1.85, 0, 0.27], [0, 1.25, -0.25, 0.17], [0, 0.6, 0.2, 0.08], [0, 0.1, 0, 0.07]]).rod([[0, 0.08, 0, 0.07], [0, 0.05, -0.3, 0.04]]), []] },
    ],
    hull: [[[0, 1.95, -0.7], [0, 2, 0.7], 0.5, 0.45], [[0, 2.1, -0.8], [0, 3.15, -1.8], 0.25, 0.15], [[0, 2, 0.8], [0, 2.1, 2.7], 0.3, 0.05]],
  },
  sea: {
    k: 3.6, cell: 0.14, dyes: [0x3e5f66, 0xbcc4b4, 0x2b454c], gait: [0, 0],
    body: () => [flesh(0.4).egg(0, 0, 0, 1.15, 0.75, 2.1).rod([[0, 0, 1.6, 0.6], [0, -0.1, 3.6, 0.12]]).as(2, 'hide', 0.3).egg(0, 0.5, 0, 0.5, 0.32, 1.7), []],
    limbs: [{ kind: 'neck', joint: [0, 0.1, -1.7], make: () => [flesh(0.3).rod([[0, 0, -1.4, 0.6], [0, 1.2, -3.2, 0.32], [0, 3.2, -4.3, 0.24], [0, 5.0, -4.6, 0.2]]).egg(0, 5.15, -4.95, 0.27, 0.2, 0.5).as(1, 'hide', 0.2).rod([[0, 0.9, -3.3, 0.18], [0, 3.1, -4.45, 0.13], [0, 4.9, -4.75, 0.1]]), eye(0.22, 5.24, -5.05, 0.05)] }],
    hull: [[[0, 0, -1.4], [0, 0, 1.6], 1.1, 0.9], [[0, 0.5, -2.2], [0, 3.2, -4.3], 0.5, 0.3], [[0, 3.2, -4.3], [0, 5.1, -5.1], 0.3, 0.3]],
  },
};
const WING = { k: 3.1, hull: [[[0, 0, -0.5], [0, 0, 0.7], 0.35, 0.3], [[0, 0.3, -0.6], [0, 0.45, -2.3], 0.25, 0.1], [[-3.2, 0.25, 0], [0, 0.1, 0], 0.16, 0.3], [[3.2, 0.25, 0], [0, 0.1, 0], 0.16, 0.3]] as Line[] };
export const scale = (b: Pick<Beast, 'breed' | 'size'>): number => (b.breed === 'wing' ? WING.k : MAKE[b.breed].k) * b.size;

/** What an aircraft runs into, where the beast is now. The head of a hunter turns with it. */
export function hull(b: Beast, out: Rod[] = b.rods): Rod[] {
  const list = b.breed === 'wing' ? WING.hull : MAKE[b.breed].hull, k = scale(b);
  list.forEach(([a, z, r0, r1], i) => {
    const turn = b.yaw + (b.breed === 'rex' && (i === 1 || i === 2) ? b.look : 0), c = cos(turn), s = sin(turn), rod = (out[i] ??= { a: V(), b: V(), r0: 1, r1: 1 }), fwd = b.breed === 'rex' && i === 2 ? b.snap * 1.1 : 0;
    for (const [p, [x, y, w]] of [[rod.a, a], [rod.b, z]] as const) p.set(b.at.x + (x * c + (w - fwd) * s) * k, b.at.y + y * k, b.at.z + (-x * s + (w - fwd) * c) * k);
    rod.r0 = r0 * k; rod.r1 = r1 * k;
  });
  return out;
}

const hideMat = (): THREE.MeshLambertMaterial => lit('scales', { vertexColors: true, side: THREE.DoubleSide }, {
  vars: 'varying vec3 vO;', give: 'vO = position;',
  color: `vec2 q = vec2(vO.z, vO.y) * 0.21 + vO.x * 0.06; float band = texture2D(uGrain, vec2(vO.z * 0.11, vO.y * 0.016 + 0.3)).b, blot = texture2D(uGrain, q * 0.34).a, s = texture2D(uGrain, q * 2.3).b; diffuseColor.rgb *= (0.72 + 0.5 * blot) * (1.0 - 0.58 * smoothstep(0.47, 0.6, band)) * (0.82 + 0.36 * s); relief = s * 0.05 * (1.0 - smoothstep(60.0, 220.0, length(vViewPosition)));`,
  normal: 'normal = bend(normal, relief);', late: 'float rim = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.0); outgoingLight += diffuseColor.rgb * (0.12 + rim * 0.5);',
});
const made = new Map<string, THREE.BufferGeometry>();
const part = (name: string, cell: number, dyes: number[], [x, y, z]: Spot, make: () => [Flesh, Piece[]]): THREE.BufferGeometry => {
  if (!made.has(name)) { const [f, bits] = make(); made.set(name, keep(model(f, bits, cell, 1, dyes).translate(-x, -y, -z))); }
  return made.get(name)!;
};
/** Skin between the arm and the side. */
const sail = (outer: boolean): THREE.BufferGeometry => {
  const key = `sail${outer}`;
  if (!made.has(key)) {
    const pos: number[] = [], col: number[] = [], A = new THREE.Color(0xb98a5a), B = new THREE.Color(0x4a3a2c), C = new THREE.Color(), n = 8, m = 4, lead = (u: number): number => (outer ? -0.28 + u * 0.62 : -0.28 * u), tail = (u: number): number => (outer ? 0.55 * (1 - u) ** 1.2 + 0.36 * u : 1.0 - 0.45 * u ** 0.7), long = outer ? 1.95 : 1.5;
    const at = (i: number, j: number): number[] => { const u = i / n, v = j / m, z = lead(u) + (tail(u) - lead(u)) * v; return [u * long, 0.12 * sin(v * PI) * (1 - u * (outer ? 1 : 0)) + (v === 0 ? 0.03 : 0), z]; }, put = (i: number, j: number): void => { pos.push(...at(i, j)); C.copy(A).lerp(B, j === 0 ? 0.95 : 0.25 + 0.3 * (i % 2)); col.push(C.r, C.g, C.b); };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { put(i, j); put(i, j + 1); put(i + 1, j); put(i + 1, j); put(i, j + 1); put(i + 1, j + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals(); g.computeBoundingSphere();
    made.set(key, keep(g));
  }
  return made.get(key)!;
};

export class Saurian {
  readonly group = new THREE.Group();
  private tilt = new THREE.Group();
  private turns: { o: THREE.Object3D; kind: Limb['kind'] | 'wing' | 'tip'; i: number; twin: number }[] = [];
  private looks = 0; private near = true;

  constructor(readonly is: Beast) {
    const mesh = (g: THREE.BufferGeometry, to: THREE.Object3D = this.tilt): THREE.Mesh => { const m = new THREE.Mesh(g, hideMat()); m.castShadow = m.receiveShadow = true; to.add(m); return m; };
    this.group.add(this.tilt);
    this.group.scale.setScalar(scale(is));
    if (is.breed === 'wing') {
      const dyes = [0xc8b088, 0xd0482a, 0x54402e];
      mesh(part('wing body', 0.045, dyes, [0, 0, 0], () => [flesh(0.14).egg(0, 0, 0, 0.27, 0.27, 0.62).rod([[0, 0.05, -0.4, 0.17], [0, 0.32, -0.95, 0.11]]).rods([[0.1, -0.02, 0.5, 0.08], [0.16, -0.05, 1.15, 0.03]]).egg(0, 0.38, -1.08, 0.13, 0.15, 0.24).as(2, 'hide', 0.05).rod([[0, 0.36, -1.2, 0.1], [0, 0.26, -2.35, 0.02]]).as(1, 'hide', 0.06).rod([[0, 0.46, -1.05, 0.1], [0, 0.85, -0.1, 0.03]], 0.6), eye(0.125, 0.42, -1.15, 0.03)]));
      for (const s of [1, -1]) {
        const inner = new THREE.Group(), outer = new THREE.Group();
        inner.position.set(s * 0.18, 0.1, -0.25); outer.position.set(1.5, 0, 0);
        inner.scale.x = s;
        mesh(sail(false), inner); mesh(sail(true), outer); inner.add(outer);
        this.tilt.add(inner);
        this.turns.push({ o: inner, kind: 'wing', i: 0, twin: s }, { o: outer, kind: 'tip', i: 0, twin: s });
      }
      return;
    }
    const m = MAKE[is.breed];
    mesh(part(`${is.breed} body`, m.cell, m.dyes, [0, 0, 0], m.body));
    let neck: THREE.Object3D | null = null, root: Spot = [0, 0, 0];
    m.limbs.forEach((l, i) => {
      const g = part(`${is.breed} ${i}`, l.kind === 'neck' || l.kind === 'jaw' ? m.cell * 0.72 : m.cell, m.dyes, l.twin ? [0, l.joint[1], 0] : l.joint, l.make);
      for (const s of l.twin ? [1, -1] : [1]) {
        const o = mesh(g, l.kind === 'jaw' && neck ? neck : this.tilt), [x, y, z] = l.joint;
        o.position.set(x * s, y, z);
        if (l.kind === 'jaw') o.position.set(x - root[0], y - root[1], z - root[2]);
        if (l.kind === 'neck') { neck = o; root = l.joint; }
        this.turns.push({ o, kind: l.kind, i, twin: s });
      }
    });
  }

  /** What it does at a time, `dt` after the last; only what is `near` throws a shadow. */
  move(time: number, dt: number, p: V3, near: boolean): void {
    if (near !== this.near) { this.near = near; this.group.traverse((o) => { o.castShadow = near; }); }
    const { is, tilt, group } = this, t = time + is.seed * 10;
    group.position.copy(is.at);
    group.rotation.set(0, is.yaw, 0);
    if (is.breed === 'wing') {
      const sits = is.pose === 'perches', beat = sin(t * 4.2), soar = sits ? 0 : 0.35 + 0.65 * clamp(sin(t * 0.7) + 0.5, 0, 1);
      for (const { o, kind, twin } of this.turns) o.rotation.set(0, sits && kind === 'tip' ? -1.9 : sits ? -0.35 : 0, (kind === 'wing' ? (sits ? 0.5 : 0.1 + beat * 0.42 * soar) : sits ? 0 : -0.1 + sin(t * 4.2 - 1) * 0.36 * soar) * (kind === 'wing' ? twin : 1));
      tilt.position.y = sits ? 0.4 : -beat * 0.1 * soar;
      tilt.rotation.set(sits ? 0.35 : 0, 0, is.pose === 'flies' ? -0.3 * is.look : is.look);
      return;
    }
    const m = MAKE[is.breed], goes = is.state === 'goes', pace = m.gait[0] * (is.pose === 'runs' ? 5.2 : 2) / is.size ** 0.5, amp = goes ? m.gait[1] : 0, dx = p.x - is.at.x, dz = p.z - is.at.z;
    tilt.position.y = goes ? abs(sin(t * pace)) * (is.pose === 'runs' ? 0.16 : 0.05) : 0;
    tilt.rotation.x = goes && is.pose === 'runs' ? sin(t * pace * 2) * 0.035 : is.breed === 'sea' ? sin(t * 0.8) * 0.05 : 0;
    // All of them look round for a moment when somebody flies by.
    let want = 0;
    if (hypot(dx, dz) < 170) { want = atan2(-dx, -dz) - is.yaw; want = clamp(atan2(sin(want), cos(want)), -0.7, 0.7); }
    this.looks = is.breed === 'rex' ? is.look : damp(this.looks, want, 1.6, dt);
    for (const { o, kind, i, twin } of this.turns) {
      if (kind === 'leg') { const biped = is.breed === 'rex' || is.breed === 'runner', hind = i > 1 && !biped; o.rotation.x = sin(t * pace + (twin > 0 ? 0 : PI) + (hind ? PI : 0)) * amp; }
      else if (kind === 'neck') {
        if (is.breed === 'rex') { o.rotation.set(-is.snap * 0.2 + sin(t * 0.9) * 0.05, is.look, 0); o.position.z = m.limbs[i].joint[2] - is.snap * 1.1; }
        else if (is.breed === 'longneck') o.rotation.set(sin(t * 0.33) * 0.045, this.looks * 0.12 + sin(t * 0.21) * 0.04, 0);
        else o.rotation.set((goes ? sin(t * pace * 2) * 0.08 : sin(t * 0.45) * 0.14) - (is.breed === 'duckbill' ? max(0, sin(t * 0.3)) * 0.15 : 0), this.looks * 0.6 + sin(t * 0.37) * 0.16, 0);
      } else if (kind === 'jaw') o.rotation.x = -0.06 - is.snap * 0.62 - max(0, sin(t * 0.7) - 0.7) * 0.5;
      else if (kind === 'tail') o.rotation.set(sin(t * 0.4) * 0.04, sin(t * (goes ? pace : 0.5)) * 0.16, 0);
    }
  }
}
/** Everything that has to be ready before the flight. */
export const breeds = (): Breed[] => [...(Object.keys(MAKE) as Breed[]), 'wing'];
