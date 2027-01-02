import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Place } from '../inside';
import { CELLS, net } from './blaze';
import { blowDust, cave, grain, makeDust, soft, type Gem, type Job } from './cavern';
import type { Country } from './country';
import { world } from './materials';
import { once } from './surfaces';

/**
 * What all open country has in common, whatever it is made of: the ground, cut in blocks near the way and laid
 * out as sheets further off; water that falls, spray, birds; and building it all bit by bit as one comes near.
 */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { clamp, smoothstep } = THREE.MathUtils;

// ---------------------------------------------------------------- materials

const shared = { uTime: cave.uTime, uGrain: cave.uGrain, uSun: world.uSunDir, uHead: cave.uHead, uHeadDir: cave.uHeadDir };
const TRI = `uniform sampler2D uGrain; uniform float uTime; uniform vec3 uSun; varying vec3 vW;
  // The grain from three sides, and which way it slopes in the world.
  vec4 tri(vec3 p, vec3 w, out vec3 g){ vec4 a = texture2D(uGrain, p.zy), b = texture2D(uGrain, p.xz), c = texture2D(uGrain, p.xy); g = vec3(0.0, a.y - 0.5, a.x - 0.5) * w.x + vec3(b.x - 0.5, 0.0, b.y - 0.5) * w.y + vec3(c.x - 0.5, c.y - 0.5, 0.0) * w.z; return a * w.x + b * w.y + c * w.z; }`;
/** A surface in daylight with shadows and haze, and something of its own in its shader. */
export const lit = (key: string, params: THREE.MeshLambertMaterialParameters, own: { vars?: string; give?: string; move?: string; color?: string; normal?: string; shine?: string; /** When all the light has been added up. */ late?: string }): THREE.MeshLambertMaterial => once(`wild ${key}`, () => {
  grain();
  const m = new THREE.MeshLambertMaterial(params);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float uTime; ${own.vars ?? ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${own.move ?? ''}\nvec4 wildAt = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nwildAt = instanceMatrix * wildAt;\n#endif\nvW = (modelMatrix * wildAt).xyz; ${own.give ?? ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <lights_lambert_pars_fragment>', `#include <lights_lambert_pars_fragment>\n${TRI} ${(own.vars ?? '').replace(/attribute[^;]*;/g, '')}
        vec3 bend(vec3 n, float h){ vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), a = cross(py, n), b = cross(n, px); float det = dot(px, a); return normalize(abs(det) * n - sign(det) * (dFdx(h) * a + dFdy(h) * b)); } float relief = 0.0; vec3 tilt = vec3(0.0);`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${own.color ?? ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${own.normal ?? ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${own.shine ?? ''}`)
      .replace('#include <opaque_fragment>', `${own.late ?? ''}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `wild ${key}`;
  return m;
});
/** Falling water: strands that are torn off and come down faster and faster. */
export const fallMat = (thin: boolean): THREE.MeshLambertMaterial => lit(`fall ${thin}`, { transparent: true, depthWrite: false, side: THREE.DoubleSide }, {
  vars: 'attribute vec3 drop; varying vec3 vD;', give: 'vD = drop;', // across in metres, how far down, and how near the side
  color: `float deep = vD.y, v = sqrt(deep + 1.0) * 6.2 - uTime * ${thin ? '5.2' : '7.4'}; float s1 = texture2D(uGrain, vec2(vD.x / 17.0, v / 21.0)).b, s2 = texture2D(uGrain, vec2(vD.x / 5.3 + 0.3, v / 11.0)).b, s3 = texture2D(uGrain, vec2(vD.x / 47.0, v / 53.0)).a, s = s1 * 0.45 + s2 * 0.35 + s3 * 0.3;
    float top = 1.0 - smoothstep(0.0, 14.0, deep), dense = smoothstep(${thin ? '0.36, 0.66' : '0.24, 0.5'}, s + top * 0.3) * vD.z;
    float fine = texture2D(uGrain, vec2(vD.x / 2.3, v / 9.0)).b; diffuseColor.rgb = mix(vec3(0.1, 0.25, 0.27), vec3(0.66, 0.74, 0.76), smoothstep(0.3, 0.78, s * 0.72 + fine * 0.28 + (1.0 - top) * 0.1)) * (0.72 + 0.42 * s1); diffuseColor.a = dense * 0.94;`,
  normal: 'normal = normalize(mix(normal, (viewMatrix * vec4(0.3, 0.8, 0.5, 0.0)).xyz, 0.75));',
});
export const mistMat = (): THREE.ShaderMaterial => once('wild mist', () => new THREE.ShaderMaterial({
  uniforms: { ...shared, uSoft: { value: soft() } }, transparent: true, depthWrite: false,
  vertexShader: 'attribute vec4 puff; varying float vA; uniform float uTime; void main(){ float t = fract(uTime * 0.11 + puff.z); vec3 p = position + vec3(sin(puff.z * 40.0) * 9.0 * t, puff.y * t, cos(puff.z * 31.0) * 9.0 * t); vec4 m = viewMatrix * vec4(p, 1.0); vA = sin(t * 3.1416) * puff.w * smoothstep(4.0, 46.0, -m.z) * exp(m.z * 0.0006); gl_PointSize = clamp(puff.x * (0.6 + t) * 620.0 / -m.z, 2.0, 700.0); gl_Position = projectionMatrix * m; }',
  fragmentShader: 'varying float vA; uniform sampler2D uSoft; void main(){ float a = texture2D(uSoft, gl_PointCoord).a; gl_FragColor = vec4(vec3(0.9, 0.95, 0.96), smoothstep(0.0, 0.7, a) * vA); }',
}));
const birdMat = (): THREE.MeshLambertMaterial => once('bird', () => new THREE.MeshLambertMaterial({ color: 0xf2f0e6, emissive: 0x3a3a36, side: THREE.DoubleSide }));

export const keep = <T extends THREE.BufferGeometry>(g: T): T => { g.userData.shared = true; return g; };
/** Nothing at all, to have the materials compiled before the flight. */
export const LOW = keep(((): THREE.BufferGeometry => { const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new THREE.Float32BufferAttribute(new Float32Array(9), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(6), 2)); return g; })());

/** Four boulders, to be dyed and scaled. */
export const STONES = [1, 2, 3, 4].map((k) => {
  const round = new THREE.IcosahedronGeometry(1, 7);
  for (const a of ['normal', 'uv']) round.deleteAttribute(a);
  const g = mergeVertices(round, 1e-4), p = g.getAttribute('position'), v = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let r = 1 + 0.13 * Math.sin(v.x * 2.7 + k) * Math.sin(v.y * 2.3 + k * 2) + 0.07 * Math.sin(v.z * 5.1 + v.x * 3 + k) + 0.03 * Math.sin(v.y * 9 + k) * Math.sin(v.x * 8);
    for (let j = 0; j < 7; j++) { const n = V(Math.sin(j * 2.1 + k), Math.cos(j * 1.6 + k * 2), Math.sin(j * 2.9 + k * 3)).normalize(), d = v.dot(n) * r - 0.84; if (d > 0) r -= d * 0.8; } // flat sides
    p.setXYZ(i, v.x * r, v.y * r, v.z * r);
  }
  g.computeVertexNormals();
  return keep(g);
});

const SIZE = 6, BLOCK = CELLS * SIZE;
/** The land is laid out in strips of this length. */
export const LONG = 216;
interface Patch { mesh: THREE.Object3D; at: V3; r: number; from: number; far: number }

export abstract class Outside<L extends Country = Country> implements Place {
  readonly root = new THREE.Group();
  readonly gems: Gem[] = [];
  protected jobs: Job[] = [];
  private parts: Patch[] = [];
  private looked = 0;
  private blocks = new Set<string>();
  protected spin: THREE.Object3D[] = [];
  private flocks: { at: V3; birds: { group: THREE.Group; wings: THREE.Mesh[]; seed: number }[]; t: number }[] = [];
  private dust: THREE.Points | null = null;
  protected A = new THREE.Color(); protected B = new THREE.Color();

  constructor(readonly land: L) {}

  /** What the ground is made of, and what its material has to know at each point; `nook` is how open it is there. */
  protected abstract readonly soil: THREE.Material;
  protected abstract paint(g: THREE.BufferGeometry, nook: ArrayLike<number> | null): THREE.BufferGeometry;
  /** How far down and up there is something to cut in a block, besides what one sees from above. */
  protected reach(_x: number, _z: number, _size: number, _ends: [lo: number, hi: number]): void { /* nothing else */ }

  /** When everything has been thought of: in order, with dust in the air, and with the materials made before the flight. */
  protected ready(rnd: () => number, materials: THREE.Material[], many: THREE.Material[]): void {
    this.jobs.sort((a, b) => a.q - b.q);
    this.root.add((this.dust = makeDust(rnd)));
    for (const m of [...materials, ...many]) {
      const o = many.includes(m) ? new THREE.InstancedMesh(LOW, m, 1) : new THREE.Mesh(LOW, m);
      if (o instanceof THREE.InstancedMesh) o.setColorAt(0, this.A.set(0xffffff));
      o.receiveShadow = true; o.frustumCulled = false;
      this.root.add(o);
    }
  }

  protected part(mesh: THREE.Object3D, far: number, from = -Infinity, b = (mesh instanceof THREE.InstancedMesh ? mesh : (mesh as THREE.Mesh).geometry).boundingSphere!): void { mesh.visible = false; this.parts.push({ mesh, at: b.center.clone(), r: b.radius, from, far }); this.root.add(mesh); }

  // -------------------------------------------------------------- ground

  protected ground(): void {
    const { land } = this, when = new Map<string, [number, number, number]>();
    for (const river of land.rivers) for (let i = 0; i < river.length; i += 4) {
      const c = river[i], e = Math.min(Math.max(c.half + c.bank + c.run, c.roof) + (c.rim - c.level > 60 ? 46 : 20), 190);
      for (let x = Math.floor((c.x - e) / BLOCK); x <= (c.x + e) / BLOCK; x++) for (let z = Math.floor((c.z - e) / BLOCK); z <= (c.z + e) / BLOCK; z++) { const key = `${x},${z}`, o = when.get(key); when.set(key, [x, z, Math.min(c.q, o?.[2] ?? Infinity)]); }
    }
    const field = (x: number, y: number, z: number): number => land.solid(x, y, z);
    for (const [key, [x, z, q]] of when) {
      this.blocks.add(key);
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const g = land.ground((x + i / 8) * BLOCK, (z + j / 8) * BLOCK); lo = Math.min(lo, g); hi = Math.max(hi, g); }
      for (const b of land.bars) if (Math.min(b.a.x, b.b.x) < (x + 1) * BLOCK + 12 && Math.max(b.a.x, b.b.x) > x * BLOCK - 12 && Math.min(b.a.z, b.b.z) < (z + 1) * BLOCK + 12 && Math.max(b.a.z, b.b.z) > z * BLOCK - 12) hi = Math.max(hi, b.a.y + b.r0, b.b.y + b.r0);
      const ends: [number, number] = [lo, hi];
      this.reach(x * BLOCK, z * BLOCK, BLOCK, ends);
      [lo, hi] = ends;
      for (let y = Math.floor((lo - 9) / BLOCK); y <= (hi + 9) / BLOCK; y++) this.jobs.push({ q: q - 560, run: () => {
        const g = net(field, x * BLOCK, y * BLOCK, z * BLOCK, SIZE);
        if (!g) return;
        const m = new THREE.Mesh(this.paint(g, g.getAttribute('nook').array), this.soil);
        m.castShadow = m.receiveShadow = true;
        this.part(m, 2600);
      } });
    }
    // Further off it is one sheet, with a gap where the blocks are.
    const first = new Map<number, number>();
    for (const s of land.steps) { const j = Math.floor(s.at.z / LONG); first.set(j, Math.min(first.get(j) ?? Infinity, s.q)); }
    const due = (j: number): number => { for (let k = 0; k < 9; k++) { const q = first.get(j + k); if (q !== undefined) return q; } return first.get(j - 1) ?? first.get(j - 2) ?? land.length; };
    for (let j = Math.floor(-8700 / LONG); j <= 4; j++) this.jobs.push({ q: due(j) - 1900, run: () => this.sheet(-864, 864, j * LONG, (j + 1) * LONG, 12, true) });
    for (let j = -23; j <= 4; j++) for (const s of [-1, 1]) this.jobs.push({ q: due(j * 2) - 2400, run: () => this.sheet(s > 0 ? 864 : -3456, s > 0 ? 3456 : -864, j * LONG * 2, (j + 1) * LONG * 2, 72, false) });
  }
  private sheet(x0: number, x1: number, z0: number, z1: number, size: number, gap: boolean): void {
    const nx = Math.round((x1 - x0) / size), nz = Math.round((z1 - z0) / size), pos = new Float32Array((nx + 3) * (nz + 3) * 3), idx: number[] = [], id = (i: number, j: number): number => (i + 1) * (nz + 3) + j + 1;
    const hole = (i: number, j: number): boolean => gap && this.blocks.has(`${Math.floor((x0 + (i + 0.5) * size) / BLOCK)},${Math.floor((z0 + (j + 0.5) * size) / BLOCK)}`);
    for (let i = -1; i <= nx + 1; i++) for (let j = -1; j <= nz + 1; j++) { // the outermost row hangs down, so that no gap shows
      const a = clamp(i, 0, nx), c = clamp(j, 0, nz), x = x0 + a * size, z = z0 + c * size, skirt = a !== i || c !== j;
      pos.set([x, this.land.spot(x, z).g - (skirt ? size * 0.9 : 0) - (size > 20 ? 1.5 : 0), z], id(i, j) * 3);
    }
    for (let i = -1; i <= nx; i++) for (let j = -1; j <= nz; j++) {
      if (hole(i, j) && (i < 0 || j < 0 || i >= nx || j >= nz || [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].every(([a, b]) => hole(i + a, j + b)))) continue;
      idx.push(id(i, j), id(i, j + 1), id(i + 1, j), id(i + 1, j), id(i, j + 1), id(i + 1, j + 1));
    }
    if (!idx.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    // One row under the edge of the blocks.
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) if (hole(i, j) && hole(i - 1, j) && hole(i, j - 1) && hole(i - 1, j - 1)) pos[id(i, j) * 3 + 1] -= 5;
    g.computeBoundingSphere();
    const m = new THREE.Mesh(this.paint(g, null), this.soil);
    m.receiveShadow = true;
    this.part(m, size > 20 ? 5200 : 3400);
  }

  // -------------------------------------------------------------- what moves

  protected curtain(row: (j: number, k: number) => V3, across: number, n: number, m: number, thin: boolean, far: number, soft_ = 0.05): void {
    const pos: number[] = [], drop: number[] = [], idx: number[] = [];
    for (let j = 0; j <= n; j++) { const top = row(j, 0).y; for (let k = 0; k <= m; k++) { const p = row(j, k); pos.push(p.x, p.y, p.z); drop.push((j / n) * across, top - p.y, smoothstep(Math.min(j, n - j) / n, 0, thin ? 0.3 : soft_) * (1 - smoothstep(k / m, 0.94, 1))); if (j < n && k < m) { const o = j * (m + 1) + k; idx.push(o, o + 1, o + m + 1, o + 1, o + m + 2, o + m + 1); } } }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('drop', new THREE.Float32BufferAttribute(drop, 3));
    g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, fallMat(thin));
    mesh.renderOrder = 3;
    this.part(mesh, far);
  }
  protected mist(at: V3[], size: number, rise: number, strength: number, rnd: () => number): void {
    const g = new THREE.BufferGeometry().setFromPoints(at), puff = new Float32Array(at.length * 4);
    for (let i = 0; i < at.length; i++) puff.set([size * (0.7 + rnd() * 0.6), rise * (0.5 + rnd() * 0.7), rnd(), strength * (0.6 + rnd() * 0.5)], i * 4);
    g.setAttribute('puff', new THREE.BufferAttribute(puff, 4));
    g.computeBoundingSphere();
    g.boundingSphere!.radius += rise + size;
    const p = new THREE.Points(g, mistMat());
    p.renderOrder = 4;
    this.part(p, 2200);
  }
  protected birds(rnd: () => number, places: [way: number, k: number][]): void {
    for (const [way, k] of places) {
      const c = this.land.over(way, k, 0, 5), birds = Array.from({ length: 11 }, () => {
        const group = new THREE.Group(), body = new THREE.Mesh(BIRD, birdMat()), wings = [-1, 1].map((s) => { const w = new THREE.Mesh(WING, birdMat()); w.scale.x = s; group.add(w); return w; });
        group.add(body);
        group.position.copy(c).add(V((rnd() - 0.5) * 34, rnd() * 4, (rnd() - 0.5) * 30));
        this.root.add(group);
        return { group, wings, seed: rnd() };
      });
      this.flocks.push({ at: c, birds, t: -1 });
    }
  }
  /** Put things to collect along the ways, near the line: every `pace(way)` steps, `make` for each. */
  protected strew(rnd: () => number, pace: (way: string) => number, low: (p: V3) => number, make: () => THREE.Object3D): void {
    const { land } = this, p = V();
    for (const w of land.ways) for (let i = w.from + 6; i < w.to - 2; i += pace(w.id)) {
      const s = land.steps[i];
      if (!w.next.length && s.q > land.length - 40) continue;
      for (let n = 0; n < 24; n++) {
        const wide = rnd() < 0.6 ? 2.5 : Math.min(s.r * 0.6, 16) * (1 - n / 30);
        p.copy(s.safe).add(V((rnd() - 0.5) * 2 * wide, (rnd() - 0.5) * 1.4 * wide, (rnd() - 0.5) * wide));
        if (land.at(p.x, p.y, p.z) > -5.5 || p.y < low(p)) continue;
        const mesh = new THREE.Group(), o = make();
        mesh.add(o);
        mesh.position.copy(p);
        o.rotation.set(0, rnd() * 6, 0.25);
        this.spin.push(o);
        this.root.add(mesh);
        this.gems.push({ at: p.clone(), mesh, taken: false, step: s });
        break;
      }
    }
  }

  get left(): number { return this.jobs.length; }
  carve(q: number, ms: number): void {
    const end = performance.now() + ms;
    while (this.jobs.length && (this.jobs[0].q < q - 430 || performance.now() < end)) this.jobs.shift()!.run();
  }
  cull(p: V3): void {
    const n = Math.ceil(this.parts.length / 8);
    for (let i = 0; i < n; i++) { const b = this.parts[(this.looked = (this.looked + 1) % this.parts.length)], d = b.at.distanceTo(p) - b.r; b.mesh.visible = d < b.far && d >= b.from; }
  }
  lit(_p: V3, out: THREE.Color): THREE.Color { return out.setRGB(0.3, 0.3, 0.28); }

  update(dt: number, p: V3, eye: V3): void {
    cave.uTime.value += dt;
    const t = cave.uTime.value;
    if (this.dust) blowDust(this.dust, eye);
    for (const s of this.spin) s.rotation.y += dt * 1.9;
    for (const g of this.gems) g.mesh.visible = !g.taken && g.at.distanceToSquared(p) < 380 * 380;
    for (const f of this.flocks) {
      const near = f.at.distanceToSquared(p) < 600 * 600;
      if (f.t < 0 && f.at.distanceTo(p) < 150) f.t = 0;
      if (f.t >= 0) f.t += dt;
      for (const b of f.birds) {
        b.group.visible = near || (f.t > 0 && f.t < 14);
        if (!b.group.visible) continue;
        const a = b.seed * 6.28 + (f.t > 0 ? 0 : t * 0.3), up = f.t > 0 ? 1 : 0.3, flap = Math.sin(t * (up > 0.5 ? 13 : 5) + b.seed * 9);
        b.group.position.add(D.set(Math.cos(a) * 9 * up, up > 0.5 ? 9 + b.seed * 6 : Math.sin(t + b.seed * 9) * 0.4, Math.sin(a) * 9 * up - (up > 0.5 ? 16 : 0)).multiplyScalar(dt));
        b.group.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a) + (up > 0.5 ? 1.7 : 0));
        b.wings[0].rotation.z = flap * 0.7; b.wings[1].rotation.z = -flap * 0.7;
      }
    }
  }
}
const D = V();
const BIRD = keep(mergeGeometries([new THREE.ConeGeometry(0.34, 1.7, 5).rotateX(-Math.PI / 2).translate(0, 0, -0.5).toNonIndexed(), new THREE.ConeGeometry(0.34, 1.5, 5).rotateX(Math.PI / 2).translate(0, 0, 1.05).toNonIndexed()])!);
const WING = keep(((): THREE.BufferGeometry => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.5, 0, 0, 0.6, 1.5, 0.15, 0.1, 0, 0, -0.5, 1.5, 0.15, 0.1, 1.3, 0.15, -0.5, 1.5, 0.15, 0.1, 2.8, 0, 0.45, 1.3, 0.15, -0.5], 3)); g.computeVertexNormals(); return g; })());
