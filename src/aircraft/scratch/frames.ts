import type * as THREE from 'three';
import type { Builder, Role } from './assemble';
import { V, type Section } from './kit';

/** What the first aircraft were made of: open frames, cloth panels, bare engines, and people sitting out in the wind. */

type P = THREE.Vector3;
const mid = (p: P, q: P, k: number): P => p.clone().lerp(q, k);

/** Body of an aircraft that has none, for `faceted`. */
export const NONE: Section[] = [0, 6].map((z) => ({ z, w: 0.1, top: 0.1, mid: 0, bot: -0.1, kt: 2, kb: 2 }));

/** Two long poles, each given by its ends, with `n` bays of posts and crossed wires between them. */
export function girder(b: Builder, a: [P, P], c: [P, P], n: number, r: number, role: Role = 'spruce', post = r * 0.7): void {
  b.strut(a[0], a[1], r, role); b.strut(c[0], c[1], r, role);
  for (let i = 0; i < n; i++) {
    const p = mid(...a, i / n), q = mid(...c, i / n), p1 = mid(...a, (i + 1) / n), q1 = mid(...c, (i + 1) / n);
    if (i) b.strut(p, q, post, role, 1.8);
    b.wire(p, q1); b.wire(q, p1);
  }
}

/** Level cloth panel across the aircraft, or from `x0` to `x1` on one side: `z` is its middle. */
export function plane(b: Builder, x0: number, x1: number, y: number, z: number, chord: number, cloth: Role, frame: Role = 'spruce'): void {
  const r = 0.013;
  b.strut(V(x0, y, z), V(x1, y, z), r, cloth, chord / 2 / r);
  b.strut(V(x0, y, z - chord / 2), V(x1, y, z - chord / 2), 0.02, frame);
}

/** Upright cloth panel between two points one above the other, `deep` metres from front to back. */
export const curtain = (b: Builder, lo: P, hi: P, deep: number, cloth: Role): void => b.strut(lo, hi, 0.009, cloth, deep / 2 / 0.009);

/** Thin ring, such as a steering wheel, lying across the axis `about`. */
export function hoop(b: Builder, at: P, r: number, about: 'x' | 'y' | 'z', role: Role = 'ash', thick = 0.018): void {
  const p = Array.from({ length: 13 }, (_, i) => {
    const u = Math.cos((i * Math.PI) / 6) * r, v = Math.sin((i * Math.PI) / 6) * r;
    return V(about === 'x' ? 0 : u, about === 'y' ? 0 : v, about === 'x' ? u : about === 'y' ? v : 0).add(at);
  });
  p.slice(1).forEach((q, i) => b.strut(p[i], q, thick, role));
}

/** Bare V8 lying along the aircraft with its crankshaft at (x, y), its middle at z. */
export function veeEight(b: Builder, x: number, y: number, z: number, len: number, jacket: Role = 'copper'): void {
  b.rod(0.13, len, 'cylinder', 'z', x, y, z);
  b.box(0.2, 0.16, len * 0.92, 'steel', x, y - 0.12, z);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const q = z + (i - 1.5) * len * 0.24, at = (d: number) => V(x + s * d, y + d, q);
      b.strut(at(0.08), at(0.27), len * 0.085, jacket);
      b.strut(at(0.26), at(0.32), len * 0.07, 'brass');
      b.strut(V(x + s * 0.27, y + 0.2, q), V(x + s * 0.42, y + 0.12, q + 0.05), 0.022, 'gun');
    }
    b.strut(V(x + s * 0.1, y + 0.34, z - len * 0.4), V(x + s * 0.1, y + 0.34, z + len * 0.4), 0.02, 'brass');
  }
}

/** Somebody at the controls out in the open: the seat is at (x, y, z). `stands` leaves the legs to whatever hides them. */
export function airman(b: Builder, x: number, y: number, z: number, coat: Role = 0x3b4048, cap: Role = 0x5a4a38, stands = false): void {
  const legs = 0x2b2e35;
  b.blob(0.18, 0.31, 0.15, coat, x, y + 0.32, z + 0.02);
  b.blob(0.088, 0.11, 0.1, 0xd3a07c, x, y + 0.73, z - 0.02);
  b.blob(0.105, 0.055, 0.115, cap, x, y + 0.81, z); // cap
  b.box(0.13, 0.015, 0.09, cap, x, y + 0.785, z - 0.13);
  for (const s of [-1, 1]) {
    b.strut(V(x + s * 0.17, y + 0.48, z), V(x + s * 0.2, y + 0.24, z - 0.22), 0.047, coat);
    b.strut(V(x + s * 0.2, y + 0.24, z - 0.22), V(x + s * 0.1, y + 0.28, z - 0.46), 0.04, coat);
    if (stands) continue;
    b.strut(V(x + s * 0.09, y + 0.06, z - 0.02), V(x + s * 0.13, y + 0.14, z - 0.48), 0.065, legs);
    b.strut(V(x + s * 0.13, y + 0.14, z - 0.48), V(x + s * 0.12, y - 0.2, z - 0.74), 0.05, legs);
    b.blob(0.045, 0.045, 0.11, 0x2b1d14, x + s * 0.12, y - 0.23, z - 0.8);
  }
}
