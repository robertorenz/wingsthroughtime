import type * as THREE from 'three';
import type { Builder, Role } from './assemble';
import { V, ribsAt, tipCurve, type Pt, type Section, type SectionFn } from './kit';
import { rnd, type Region } from './paint';

/** Shapes and fittings several types share. */

interface Taper { root: number; tipChord: number; tip: number; last: number; sweep: number; round?: number }
/** Straight-tapered planform with rounded tips; `sweep` is how far the leading edge runs aft per metre of span. */
export function tapered({ root, tipChord, tip, last, sweep, round = 0.4 }: Taper): { chord: number; tip: number; lead: (x: number) => number; trail: (x: number) => number } {
  const c = (x: number) => root + ((tipChord - root) * x) / tip;
  return {
    chord: root, tip,
    lead: (x) => sweep * x + c(x) * round * tipCurve(x, last, tip),
    trail: (x) => sweep * x + c(x) - c(x) * round * tipCurve(x, last, tip),
  };
}

/** Constant-chord wing with rounded tips. */
export const straight = (chord: number, last: number, tip: number, front = 0.45, back = 0.3) => ({
  chord, tip,
  lead: (x: number) => chord * front * tipCurve(x, last, tip),
  trail: (x: number) => chord - chord * back * tipCurve(x, last, tip),
});

/** Rounded spinner, tip first, for `turned`. */
export const spinner = (r: number, len: number, back = 0): [number, number][] =>
  [0.01, 0.35, 0.6, 0.8, 0.93, 1, 1].map((k, i) => [r * k, back - len + len * [0, 0.05, 0.18, 0.38, 0.62, 0.92, 1][i]]);

/** Ejector exhausts down both sides of an inline engine, the last one showing flame. */
export function exhausts(b: Builder, z0: number, n: number, gap: number, x: (z: number) => number, y: number, role: Role = 0x4a3c32): void {
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const z = z0 + i * gap;
      b.strut(V(s * (x(z) - 0.03), y, z), V(s * (x(z) + 0.075), y - 0.02, z + 0.13), 0.033, role, 1.4);
    }
    const z = z0 + n * gap;
    b.flame(s * (x(z) + 0.1), y - 0.02, z, 0.36, 0.045);
  }
}

type Edge = [number, number][];
/**
 * Straight-edged wing from its corner points, [span, station] root to tip along
 * each edge, so root extensions, gloves and raked tips are just more corners.
 */
export function cranked(front: Edge, back: Edge, gap = 0.45): { le: number; chord: number; tip: number; lead: (x: number) => number; trail: (x: number) => number; ribs: number[]; cuts: number[] } {
  const along = (e: Edge) => (x: number) => {
    let i = 0;
    while (i < e.length - 2 && x > e[i + 1][0]) i++;
    const [a, b] = [e[i], e[i + 1]];
    return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])));
  };
  const f = along(front), t = along(back), le = front[0][1], tip = front[front.length - 1][0], last = tip - 0.06;
  const close = (x: number) => ((t(x) - f(x)) / 2) * tipCurve(x, last, tip); // the tip is squared off within 6 cm
  const kinks = [...new Set([...front, ...back].map((p) => p[0]))].filter((x) => x < last).sort((p, q) => p - q);
  const ribs = [...kinks, last].flatMap((x, i, all) => (i ? ribsAt(all[i - 1], x, Math.min(gap, x - all[i - 1])).slice(1) : [x]));
  return { le, chord: t(front[0][0]) - le, tip, lead: (x) => f(x) - le + close(x), trail: (x) => t(x) - le - close(x), ribs, cuts: kinks.slice(1) };
}

/** All-corners outline for `tail`. */
export const sharp = (...pts: [number, number][]): Pt[] => pts.map(([a, b]) => [a, b, 1]);

/** Afterburning jet pipe: petals from radius r0 closing to r1, glowing inside. */
export function nozzle(b: Builder, x: number, y: number, z: number, len: number, r0: number, r1: number, plume = 2.3): void {
  b.rod(r0 * 1.02, 0.1, 'steel', 'z', x, y, z + 0.03);
  b.rod(r1, len, 0x5d5a57, 'z', x, y, z + len / 2, r0);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6, p = (r: number, q: number) => V(x + r * Math.cos(a), y + r * Math.sin(a), q);
    b.strut(p(r0, z + 0.06), p(r1, z + len), 0.018, 'gun');
  }
  b.rod(r1 * 0.9, 0.02, 'inside', 'z', x, y, z + len + 0.001);
  b.glow(x, y, z + len + 0.02, r1 * 0.72);
  b.flame(x, y, z + len, plume, r1 * 0.62);
}

/** Air-to-air missile, nose at z, with cruciform fins. */
export function missile(b: Builder, x: number, y: number, z: number, len: number, r: number, body: Role = 0xd9dcdc): void {
  b.rod(r, len * 0.9, body, 'z', x, y, z + len * 0.55);
  b.blob(r, r, len * 0.12, 'gun', x, y, z + len * 0.1);
  for (const [at, span, deep] of [[0.2, 3.4, 0.05], [0.93, 4.4, 0.11]]) {
    b.box(r * span * 2, 0.014, len * deep, 0x8b9297, x, y, z + len * at);
    b.box(0.014, r * span * 2, len * deep, 0x8b9297, x, y, z + len * at);
  }
}

/** Point on a lofted hull at station z, `t` radians round from the crown, lifted `out` metres off the skin. */
export function skinPoint(at: SectionFn, z: number, t: number, out = 0): THREE.Vector3 {
  const s = at(z), c = Math.cos(t), up = c >= 0, k = 2 / (up ? s.kt : s.kb), h = up ? s.top - s.mid : s.mid - s.bot;
  return V(Math.sign(t) * (s.w + out) * Math.pow(Math.abs(Math.sin(t)), k), s.mid + Math.sign(c) * (h + out) * Math.pow(Math.abs(c), k), z);
}

/** Window pane lying on the starboard skin between two stations and two angles from the crown, for `facets`. */
export function pane(at: SectionFn, z0: number, z1: number, t0: number, t1: number, n = 3): THREE.Vector3[][] {
  const p = (i: number, j: number) => skinPoint(at, z0 + ((z1 - z0) * i) / n, t0 + ((t1 - t0) * j) / n, 0.035);
  return Array.from({ length: n * n }, (_, q) => {
    const i = Math.floor(q / n), j = q % n;
    return [[p(i, j), p(i + 1, j), p(i + 1, j + 1)], [p(i, j), p(i + 1, j + 1), p(i, j + 1)]];
  }).flat();
}

/** Panel joints drawn wide enough to read on an aircraft shown at about a quarter of its size. */
export function seams(r: Region, us: number[], vs: number[]): void {
  const { u0, u1, v0, v1 } = r.m, ink = { c: 'rgba(20,24,28,0.45)', h: 0.4 };
  for (const u of us) r.line((c) => { c.moveTo(u, v0); c.lineTo(u, v1); }, 0.045, ink);
  for (const v of vs) r.line((c) => { c.moveTo(u0, v); c.lineTo(u1, v); }, 0.045, ink);
}

/** Grinning jaw, in (z, height above the waist): red gullet, white teeth, and an eye. */
const JAW: [number, number][] = [[0.06, -0.12], [0.45, -0.2], [0.95, -0.2], [1.45, -0.04], [1.3, -0.3], [0.95, -0.5], [0.5, -0.56], [0.16, -0.4]];

/** Shark mouth on the nose, `k` times the Tomahawk's and moved aft by `z` and up by `v`. */
export function shark(r: Region, k = 1, z = 0, v = 0): void {
  type P = [number, number];
  const at = ([a, b]: P): P => [z + a * k, v + b * k];
  const shape = (pts: P[]) => (c: CanvasRenderingContext2D) => { pts.forEach((p) => c.lineTo(...at(p))); c.closePath(); };
  r.line(shape(JAW), 0.05 * k, { c: '#1b1a1c' });
  r.fill(shape(JAW), { c: '#9c2c22', r: 0.5 });
  const between = (a: P, b: P, n: number, drop: number) => {
    for (let i = 0; i < n; i++) {
      const p = (t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const m = p((i + 0.5) / n);
      r.fill(shape([p(i / n), [m[0], m[1] + drop], p((i + 1) / n)]), { c: '#ebe7dc' });
    }
  };
  between([0.1, -0.13], [0.5, -0.2], 4, -0.13); between([0.5, -0.2], [1.0, -0.2], 4, -0.13); between([1.0, -0.19], [1.4, -0.06], 4, -0.1);
  between([0.2, -0.42], [0.5, -0.55], 3, 0.12); between([0.5, -0.55], [0.95, -0.5], 4, 0.12); between([0.95, -0.49], [1.3, -0.29], 4, 0.1);
  const [ex, ey] = at([0.62, 0.1]);
  r.fill((c) => c.ellipse(ex, ey, 0.14 * k, 0.08 * k, 0.2, 0, 7), { c: '#ebe7dc' });
  r.fill((c) => c.arc(ex - 0.04 * k, ey, 0.055 * k, 0, 7), { c: '#1b1a1c' });
}

/** The same mouth for the low-poly style, on the flank facet that spans `bay`. */
export function sharkArt(bay: [number, number], k = 1, z = 0, v = 0): { z: [number, number]; pts: [number, number][]; color: number }[] {
  const art = (color: number, pts: [number, number][]) => ({ z: bay, pts: pts.map(([a, b]): [number, number] => [z + a * k, v + b * k]), color });
  return [
    art(0xa3301f, JAW.map(([a, b]) => [a, b - 0.03])),
    ...[0, 1, 2, 3].map((i) => art(0xebe7dc, [[0.12 + i * 0.3, -0.17 - (i % 3 ? 0.05 : 0)], [0.27 + i * 0.3, -0.34], [0.42 + i * 0.3, -0.19]])),
    ...[0, 1, 2].map((i) => art(0xebe7dc, [[0.25 + i * 0.3, -0.52], [0.4 + i * 0.3, -0.36], [0.55 + i * 0.3, -0.54]])),
    art(0xebe7dc, [[0.48, 0.05], [0.62, 0], [0.76, 0.08], [0.62, 0.15]]), art(0x1b1a1c, [[0.55, 0.04], [0.64, 0.04], [0.64, 0.11], [0.55, 0.11]]),
  ];
}

/** Air-cooled engine out on a wing: cowl, cylinders and tapering nacelle, its front ring at z. `k` scales a 1.4 m cowl. */
export function radialPod(b: Builder, x: number, y: number, z: number, k: number, skin: Role, ringRole: Role = skin): void {
  const ring = (dz: number, r: number, drop = 0) => ({ z: z + dz * k, w: r * k, top: y + (r - drop) * k, mid: y - (drop / 2) * k, bot: y - r * k, kt: 2, kb: 2 });
  b.fairing([ring(0, 0.6), ring(0.22, 0.69), ring(1.0, 0.71), ring(1.12, 0.64), ring(2.6, 0.6), ring(4.4, 0.42, 0.1), ring(5.6, 0.08, 0.1)], skin, x);
  b.rod(0.62 * k, 0.1 * k, ringRole, 'z', x, y, z + 0.03 * k, 0.58 * k);
  b.rod(0.53 * k, 0.03, 'inside', 'z', x, y, z - 0.02 * k);
  for (let i = 0; i < 9; i++) { // cylinders behind the propeller
    const a = (i * Math.PI * 2) / 9;
    b.rod(0.1 * k, 0.05 * k, 'cylinder', 'z', x + 0.35 * k * Math.cos(a), y + 0.35 * k * Math.sin(a), z - 0.04 * k);
  }
  b.blob(0.19 * k, 0.19 * k, 0.24 * k, 'steel', x, y, z - 0.08 * k);
}

/** Merlin nacelle with its chin radiator and exhaust stubs, the spinner's back plate at z. */
export function merlinPod(b: Builder, x: number, y: number, z: number, len: number, skin: Role, tail = 0.1): void {
  const n = (f: number, w: number, top: number, bot: number) => ({ z: z + f, w, top: y + top, mid: y, bot: y - bot, kt: 2.2, kb: 2.4 });
  b.fairing([n(0, 0.36, 0.36, 0.42), n(0.35, 0.42, 0.42, 0.7), n(1.5, 0.47, 0.48, 0.78), n(len * 0.55, 0.46, 0.46, 0.68), n(len * 0.8, 0.32, 0.3, 0.44), n(len, 0.05, 0.05, tail)], skin, x);
  b.box(0.56, 0.3, 0.03, 'inside', x, y - 0.5, z + 0.16);
  for (const q of [-1, 1]) {
    for (let i = 0; i < 6; i++) b.strut(V(x + q * 0.4, y + 0.18, z + 0.45 + i * 0.19), V(x + q * 0.52, y + 0.15, z + 0.57 + i * 0.19), 0.035, 0x4a3c32, 1.4);
    b.flame(x + q * 0.54, y + 0.15, z + 1.65, 0.45, 0.055);
  }
}

/** A stripe along the flank between two edges, both measured up from the waist. */
export interface Stripe { z0: number; z1: number; hi: (z: number) => number; lo: (z: number) => number; color: number }

const hex = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;

export function stripes(r: Region, list: Stripe[]): void {
  for (const { z0, z1, hi, lo, color } of list) {
    r.fill((c) => {
      for (let i = 0; i <= 40; i++) { const z = z0 + ((z1 - z0) * i) / 40; c.lineTo(z, hi(z)); }
      for (let i = 40; i >= 0; i--) { const z = z0 + ((z1 - z0) * i) / 40; c.lineTo(z, lo(z)); }
    }, { c: hex(color), r: 0.35 });
  }
}

/** The same stripes for the low-poly style, cut at each fuselage station. */
export function stripeArt(at: SectionFn, stations: number[], list: Stripe[]): { z: [number, number]; pts: [number, number][]; color: number }[] {
  return list.flatMap(({ z0, z1, hi, lo, color }) => stations.slice(1).flatMap((q, i) => {
    const p = stations[i], a = Math.max(p, z0), b = Math.min(q, z1);
    if (b - a < 0.02) return [];
    const y = (z: number, v: number) => Math.max(at(z).bot + 0.02, at(z).mid + v);
    return [{ z: [p, q] as [number, number], pts: [[a, y(a, lo(a))], [b, y(b, lo(b))], [b, y(b, hi(b))], [a, y(a, hi(a))]] as [number, number][], color }];
  }));
}

/** Streamlined wheel cover, open at the bottom. */
export const spat = (b: Builder, x: number, y: number, z: number, r: number, skin: Role): void => b.fairing([
  { z: z - r * 1.5, w: 0.03, top: y + r * 0.25, mid: y, bot: y - r * 0.2, kt: 2, kb: 2 },
  { z: z - r * 0.7, w: r * 0.55, top: y + r * 0.95, mid: y, bot: y - r * 0.6, kt: 2.2, kb: 2.6 },
  { z: z + r * 0.6, w: r * 0.55, top: y + r * 0.95, mid: y, bot: y - r * 0.55, kt: 2.2, kb: 2.6 },
  { z: z + r * 2.6, w: 0.03, top: y + r * 0.4, mid: y + r * 0.25, bot: y + r * 0.1, kt: 2, kb: 2 },
], skin, x);

/** Corrugated duralumin: a light and a dark line for each ridge, wide enough to read at half size. */
export function ridges(r: Region, across: boolean, step: number): void {
  const { u0, u1, v0, v1 } = r.m, lo = across ? Math.min(u0, u1) : v0, hi = across ? Math.max(u0, u1) : v1;
  for (let q = lo; q < hi; q += step) for (const [d, c, h] of [[0, 'rgba(24,28,32,0.34)', 0.3], [step / 2, 'rgba(255,255,255,0.16)', 0.66]] as const) {
    r.line((k) => { if (across) { k.moveTo(q + d, v0); k.lineTo(q + d, v1); } else { k.moveTo(u0, q + d); k.lineTo(u1, q + d); } }, step * 0.42, { c, h });
  }
}

/** Fan engine under a wing whose underside is at `wy`, its lip at z; `k` scales a 747's 2.8 m cowl, and `flat` under 1 squashes the bottom of it. */
export function fanPod(b: Builder, x: number, y: number, z: number, k: number, wy: number, skin: Role, core: Role, pylon: Role, flat = 1): void {
  const ring = (dz: number, r: number, f = 1) => ({ z: z + dz * k, w: r * k, top: y + r * k, mid: y, bot: y - r * k * f, kt: 2, kb: f < 1 ? 2.5 : 2 });
  b.fairing([ring(0, 1.2, flat), ring(0.5, 1.36, flat), ring(1.8, 1.38, flat), ring(3.6, 1.16)], skin, x);
  b.fairing([ring(3.3, 0.92), ring(5.0, 0.8), ring(6.4, 0.56)], core, x); // engine core behind the fan duct
  if (flat < 1) b.fairing([ring(-0.05, 1.16, flat), ring(0.05, 1.23, flat), ring(0.28, 1.33, flat)], 'alu', x);
  else b.rod(1.24 * k, 0.3 * k, 'alu', 'z', x, y, z + 0.1 * k, 1.16 * k);
  b.rod(1.08 * k, 0.05, 'inside', 'z', x, y, z - 0.06 * k);
  b.blob(0.36 * k, 0.36 * k, 0.5 * k, 'alu', x, y, z - 0.06 * k);
  for (let i = 0; i < 14; i++) {
    const a = (i * Math.PI) / 7, p = (r: number, t: number, dz: number) => V(x + r * k * Math.cos(t), y + r * k * Math.sin(t), z + dz * k);
    b.strut(p(0.34, a, -0.12), p(1.04, a + 0.16, -0.1), 0.035 * k, 'steel', 2);
  }
  b.rod(0.4 * k, k, 0x5d5a57, 'z', x, y, z + 6.7 * k, 0.52 * k);
  b.flame(x, y, z + 7.2 * k, 2.4 * k, 0.3 * k);
  b.fairing([
    { z: z + 1.4 * k, w: 0.12 * k, top: y + 1.5 * k, mid: y + 1.3 * k, bot: y + k, kt: 3, kb: 3 }, { z: z + 4.4 * k, w: 0.24 * k, top: wy + 0.1, mid: y + 1.3 * k, bot: y + 0.7 * k, kt: 4, kb: 4 }, { z: z + 8.0 * k, w: 0.16 * k, top: wy, mid: wy - 0.5 * k, bot: wy - 0.9 * k, kt: 3, kb: 3 },
  ], pylon, x);
}

/** Turboprop nacelle with a chin intake and a pair of exhausts, the spinner's back plate at z; `k` scales an 0.8 m nacelle. */
export function turboPod(b: Builder, x: number, y: number, z: number, k: number, skin: Role): void {
  const n = (dz: number, w: number, top: number, bot: number) => ({ z: z + dz * k, w: w * k, top: y + top * k, mid: y, bot: y - bot * k, kt: 2.2, kb: 2.4 });
  b.fairing([n(0, 0.24, 0.24, 0.3), n(0.3, 0.33, 0.32, 0.5), n(1.2, 0.4, 0.38, 0.52), n(2.6, 0.4, 0.38, 0.46), n(3.8, 0.24, 0.24, 0.28), n(4.6, 0.04, 0.05, 0.05)], skin, x);
  b.box(0.34 * k, 0.14 * k, 0.03, 'inside', x, y - 0.37 * k, z + 0.13 * k);
  for (const q of [-1, 1]) {
    b.strut(V(x + q * 0.28 * k, y + 0.02 * k, z + 0.5 * k), V(x + q * 0.52 * k, y - 0.02 * k, z + 0.95 * k), 0.085 * k, 0x4a3c32, 1.2);
    b.flame(x + q * 0.54 * k, y - 0.03 * k, z + 1.05 * k, 0.5 * k, 0.06 * k);
  }
}

/** An extra fin standing on the centreline: a flat plate from its [z, y] outline, with rounded edges but for the last two sides. */
export function centreFin(b: Builder, outline: [number, number][], half: number, skin: Role): void {
  b.facets([outline.map(([z, y]) => V(half, y, z))], skin);
  outline.slice(0, -2).forEach(([z, y], i) => b.strut(V(0, y, z), V(0, outline[i + 1][1], outline[i + 1][0]), half, skin));
}

/** One coat of paint all over. */
export const coat = (c: string, rough = 0.4, metal = 0) => (r: Region): void => r.base({ c, r: rough, m: metal });

/** Fuselage station from its half-width, top and bottom; `kt` and `kb` square off the corners above and below. */
export const oval = (z: number, w: number, top: number, bot: number, mid = (top + bot) / 2, kt = 2, kb = kt): Section => ({ z, w, top, mid, bot, kt, kb });

/** Round station of radius r, centred at height y. */
export const ring = (z: number, r: number, y = 0): Section => oval(z, r, y + r, y - r);

/** Jet pod from its lip at z: intake, fan and hot tail. */
export function jetPod(b: Builder, x: number, y: number, z: number, len: number, r: number, skin: Role): void {
  b.fairing([ring(z, r * 0.86, y), ring(z + len * 0.12, r, y), ring(z + len * 0.6, r, y), ring(z + len, r * 0.66, y)], skin, x);
  b.rod(r * 0.8, 0.03, 'inside', 'z', x, y, z);
  b.blob(r * 0.26, r * 0.26, r * 0.4, 'alu', x, y, z + 0.02);
  b.rod(r * 0.58, len * 0.05, 0x5d5a57, 'z', x, y, z + len * 1.02);
  b.flame(x, y, z + len * 1.05, len * 0.4, r * 0.36);
}

const DARK = ['#3d4a3a', '#6b5f35', '#2f4657', '#5c6b4a', '#7a4a38'];
const PALE = ['#a9a878', '#7f9ba6', '#c2a878', '#93a58a', '#b98f78'];
/** Printed camouflage fabric: stretched hexagons in a random run of colours, `k` times the usual size. */
export function lozenge(r: Region, pale = false, k = 1): void {
  const colors = pale ? PALE : DARK;
  const w = 0.19 * k, h = 0.26 * k;
  let row = 0;
  const { u0, u1, v0, v1 } = r.m, end = Math.max(u0, u1);
  for (let v = Math.min(v0, v1); v < Math.max(v0, v1) + h; v += h * 0.75, row++) {
    for (let u = Math.min(u0, u1) - w; u < end + w; u += w) {
      const x = u + (row % 2) * w * 0.5, pick = Math.floor(rnd() * colors.length);
      r.fill((c) => {
        for (const [dx, dy] of [[0, 0.5], [0.5, 0.25], [0.5, -0.25], [0, -0.5], [-0.5, -0.25], [-0.5, 0.25]]) c.lineTo(x + dx * w * 1.03, v + dy * h * 1.03);
      }, { c: colors[pick], r: 0.7 });
    }
  }
}

/** One side's interplane struts and crossed wires between wings 0 and 1: each post is a span, or [lower, upper] spans where it leans. */
export function bays(b: Builder, s: -1 | 1, posts: (number | [number, number])[], r: number, role: Role = 'spruce', at: [number, number] = [0.12, 0.64], root?: number): void {
  const ends = posts.map((p) => (typeof p === 'number' ? [p, p] : p));
  const lo = (x: number, f: number) => b.at(1, s, x, f, true), hi = (x: number, f: number) => b.at(0, s, x, f, false);
  for (const f of at) {
    for (const [x, y] of ends) b.strut(lo(x, f), hi(y, f), r, role, 2.3);
    (root === undefined ? ends : [[root, root], ...ends]).forEach(([x, y], i, all) => { const on = all[i + 1]; if (on) { b.wire(lo(x, f), hi(on[1], f)); b.wire(hi(y, f), lo(on[0], f)); } });
  }
  for (const [x, y] of ends) { b.wire(lo(x, at[0]), hi(y, at[1])); b.wire(lo(x, at[1]), hi(y, at[0])); }
}

/** Gun ring round an open cockpit, with its machine guns pointing aft (or forward, `aft` = -1). */
export function gunRing(b: Builder, y: number, z: number, r: number, aft = 1, guns = 1, x = 0): void {
  const p = Array.from({ length: 15 }, (_, i) => V(x + Math.sin((i / 14) * Math.PI * 2) * r, y, z + Math.cos((i / 14) * Math.PI * 2) * r));
  p.slice(1).forEach((q, i) => b.strut(p[i], q, 0.022, 'steel'));
  b.strut(V(x, y, z + aft * r), V(x, y + 0.24, z + aft * r), 0.02, 'steel');
  for (let i = 0; i < guns; i++) {
    const q = x + (i - (guns - 1) / 2) * 0.13;
    b.strut(V(q, y + 0.2, z + aft * r * 0.6), V(q, y + 0.42, z + aft * (r + 0.75)), 0.034, 'gun');
    b.rod(0.09, 0.06, 'gun', 'y', q, y + 0.32, z + aft * r * 0.85);
  }
}

/** Red light on the port wingtip and green on the starboard one, at span x and chord fraction f of the first wing. */
export function tipLight(b: Builder, s: -1 | 1, x: number, f = 0.25, k = 1): void {
  b.on(s);
  const p = b.at(0, s, x, f, true);
  b.blob(0.05 * k, 0.04 * k, 0.1 * k, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y, p.z);
  b.on(0);
}

/** Flat-six nacelle of a light twin, the spinner's back plate at z: two mouths for cooling air, and an exhaust underneath. */
export function sixPod(b: Builder, x: number, y: number, z: number, len: number, skin: Role, k = 1): void {
  const n = (f: number, w: number, up: number, down: number) => oval(z + len * f, w * k, y + up * k, y - down * k, y, 2.5);
  b.fairing([n(0, 0.22, 0.19, 0.21), n(0.04, 0.41, 0.25, 0.29), n(0.22, 0.47, 0.3, 0.35), n(0.52, 0.44, 0.28, 0.32), n(0.8, 0.28, 0.17, 0.2), n(1, 0.04, 0.03, 0.04)], skin, x);
  for (const q of [-1, 1]) b.box(0.18 * k, 0.13 * k, 0.05, 'inside', x + q * 0.27 * k, y + 0.02, z + len * 0.028);
  b.strut(V(x + 0.18 * k, y - 0.3 * k, z + len * 0.42), V(x + 0.18 * k, y - 0.42 * k, z + len * 0.48), 0.04 * k, 'steel');
}

/** Fin and rudder hinged on a line that leans aft by `rake`, through [post, rudderY]; `front` runs up the leading edge, `back` down the trailing one. */
export function sweptFin(post: number, rudderY: number, rake: number, [lo, hi]: [number, number], front: [number, number][], back: [number, number][]): { post: number; rudderY: number; rake: number; fin: Pt[]; rudder: Pt[] } {
  const h = (y: number, off: number): [number, number] => [post + (y - rudderY) * Math.tan(rake) + off, y];
  return { post, rudderY, rake, fin: sharp(...front, h(hi, -0.012), h(lo, -0.012)), rudder: sharp(h(lo, 0.012), h(hi, 0.012), ...back) };
}
