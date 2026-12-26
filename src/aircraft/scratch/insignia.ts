/** National markings as stacked polygons, bottom layer first, centred on the origin with +v up (or forward on a wing). */
export type Insignia =
  | 'cross' | 'french' | 'rfc' | 'balken'
  | 'rafB' | 'rafA' | 'rafA1' | 'rafPale'
  | 'star30' | 'star42' | 'star43' | 'star47' | 'starGrey' | 'china' | 'soviet' | 'vietnam' | 'hinomaru' | 'sweden'
  | 'italy' | 'imperial' | 'prc' | 'savoia' | 'poland' | 'mexico' | 'argentina';

type Pts = [number, number][];
export interface Layer { pts: Pts; hex: number }

const ring = (r: number, n = 36): Pts => Array.from({ length: n }, (_, i) => [r * Math.cos((i * 2 * Math.PI) / n), r * Math.sin((i * 2 * Math.PI) / n)]);
const star = (r: number, points = 5, inner = 0.382): Pts => Array.from({ length: points * 2 }, (_, i) => {
  const a = Math.PI / 2 + (i * Math.PI) / points, q = i % 2 ? r * inner : r;
  return [q * Math.cos(a), q * Math.sin(a)];
});
const rect = (w: number, h: number, y = 0): Pts => [[-w, y - h], [w, y - h], [w, y + h], [-w, y + h]];
/** Four copies of an arm drawn along +u. */
const arms = (arm: Pts): Pts => [0, 1, 2, 3].flatMap((q) => {
  const c = [1, 0, -1, 0][q], s = [0, 1, 0, -1][q];
  return arm.map(([x, y]): [number, number] => [x * c - y * s, x * s + y * c]);
});
const bar = (len: number, half: number): Pts => arms([[half, -half], [len, -half], [len, half], [half, half]]);

/** Three points on a band. */
const crown = (w: number): Pts => [[-0.8, -0.7], [0.8, -0.7], [1, 0.7], [0.45, 0], [0, 0.9], [-0.45, 0], [-1, 0.7]].map(([x, y]): [number, number] => [x * w, y * w]);

const WHITE = 0xe9e4d6, BLACK = 0x1b1a1c;

export function layers(kind: Insignia, r: number): Layer[] {
  const of = (...list: [Pts, number][]): Layer[] => list.map(([pts, hex]) => ({ pts, hex }));
  switch (kind) {
    case 'cross': return of([rect(r * 1.08, r * 1.08), WHITE], [arms([[r * 0.13, -r * 0.13], [r, -r * 0.46], [r, r * 0.46], [r * 0.13, r * 0.13]]), BLACK]);
    case 'french': return of([ring(r), 0xa8301f], [ring(r * 0.66), WHITE], [ring(r * 0.33), 0x2f4f86]);
    case 'rfc': return of([ring(r * 1.07), WHITE], [ring(r), 0x243a6b], [ring(r * 0.66), WHITE], [ring(r * 0.33), 0xa8301f]);
    case 'balken': return of([bar(r, r * 0.4), BLACK], [bar(r * 0.985, r * 0.37), WHITE], [bar(r, r * 0.2), BLACK]);
    case 'rafB': return of([ring(r), 0x24365f], [ring(r * 0.4), 0x9c3226]);
    case 'rafA': return of([ring(r), 0x24365f], [ring(r * 0.6), WHITE], [ring(r * 0.22), 0x9c3226]);
    case 'rafA1': return of([ring(r), 0xd0a63a], [ring(r * 0.72), 0x24365f], [ring(r * 0.43), WHITE], [ring(r * 0.15), 0x9c3226]);
    case 'rafPale': return of([ring(r), 0x6f83a3], [ring(r * 0.5), 0xb5736c]);
    case 'star30': return of([ring(r), 0x24406f], [star(r), WHITE], [ring(r * 0.3), 0xb0352a]);
    case 'star42': return of([ring(r), 0x24406f], [star(r * 0.98), WHITE]);
    case 'star43': return of([rect(r * 2.1, r * 0.36, r * 0.05), 0x1f3560], [ring(r * 1.1), 0x1f3560], [rect(r * 2, r * 0.25, r * 0.05), WHITE], [ring(r), 0x1f3560], [star(r * 0.98), WHITE]);
    case 'star47': return of([rect(r * 2.1, r * 0.36, r * 0.05), 0x1f3560], [ring(r * 1.1), 0x1f3560], [rect(r * 2, r * 0.25, r * 0.05), WHITE], [rect(r * 2, r * 0.085, r * 0.05), 0xa8301f], [ring(r), 0x1f3560], [star(r * 0.98), WHITE]);
    case 'starGrey': return of([rect(r * 2.1, r * 0.36, r * 0.05), 0x565e66], [ring(r * 1.1), 0x565e66], [rect(r * 2, r * 0.25, r * 0.05), 0x99a2a9], [ring(r), 0x565e66], [star(r * 0.98), 0x99a2a9]);
    case 'china': return of([ring(r), 0x2a4a86], [star(r * 0.92, 12, 0.6), WHITE], [ring(r * 0.55), 0x2a4a86], [ring(r * 0.47), WHITE]);
    case 'soviet': return of([star(r * 1.07), 0x1d1c1e], [star(r), 0xb02c22]);
    case 'vietnam': return of([rect(r * 1.95, r * 0.34), 0xd9b13a], [rect(r * 1.88, r * 0.26), 0xb3281f], [ring(r * 1.08), 0xd9b13a], [ring(r), 0xb3281f], [star(r * 0.86), 0xe8c23f]);
    case 'italy': return of([ring(r), BLACK], [ring(r * 0.9), WHITE], ...[-0.44, 0, 0.44].flatMap((x): [Pts, number][] => [[[[x - 0.1, -0.56], [x + 0.1, -0.56], [x + 0.1, 0.42], [x - 0.1, 0.42]].map(([u, v]): [number, number] => [u * r, v * r]), BLACK], [[[x + 0.06, 0.16], [x + 0.24, 0.1], [x + 0.24, 0.5], [x + 0.06, 0.44]].map(([u, v]): [number, number] => [u * r, v * r]), BLACK]]));
    case 'imperial': return of([ring(r), 0xa8301f], [ring(r * 0.82), 0x2b4a86], [ring(r * 0.62), WHITE]);
    case 'savoia': return of([ring(r), 0xa8301f], [ring(r * 0.68), WHITE], [ring(r * 0.36), 0x3e6b45]);
    case 'prc': return of([rect(r * 1.95, r * 0.34), 0xd9b13a], [rect(r * 1.88, r * 0.27), 0xb3281f], [star(r * 1.1), 0xd9b13a], [star(r * 0.94), 0xb3281f]);
    case 'poland': { // four squares, each edged in the colour of its neighbour
      const sq = (x: number, y: number, a: number, z: number): Pts => [[a, a], [z, a], [z, z], [a, z]].map(([u, v]): [number, number] => [u * x * r, v * y * r]), quads = [[-1, 1], [1, 1], [-1, -1], [1, -1]];
      return of(...quads.map(([x, y]): [Pts, number] => [sq(x, y, 0, 1), x * y < 0 ? 0xb3261e : WHITE]), ...quads.map(([x, y]): [Pts, number] => [sq(x, y, 0, 0.8), x * y < 0 ? WHITE : 0xb3261e]));
    }
    case 'mexico': { // three triangles, point down
      const tri = (q: number): Pts => [[-0.95 * q, 0.55 * q], [0, -1.1 * q], [0.95 * q, 0.55 * q]];
      return of([tri(r), 0xb22a26], [tri(r * 0.66), WHITE], [tri(r * 0.33), 0x1f6b44]);
    }
    case 'argentina': return of([ring(r), 0x74acd6], [ring(r * 0.68), WHITE], [ring(r * 0.36), 0x74acd6], [star(r * 0.17, 8, 0.6), 0xd9a52a]);
    case 'hinomaru': return of([ring(r), 0xb3261e]);
    case 'sweden': return of([ring(r), 0xe2b93b], [ring(r * 0.84), 0x2a5aa0], ...([[0, 0.34], [-0.36, -0.26], [0.36, -0.26]] as const).map(([x, y]): [Pts, number] => [crown(r * 0.3).map(([u, v]): [number, number] => [u + x * r, v + y * r]), 0xe2b93b]));
  }
}

export const css = (hex: number): string => `#${hex.toString(16).padStart(6, '0')}`;
