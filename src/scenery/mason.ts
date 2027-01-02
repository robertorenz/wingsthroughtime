import * as THREE from 'three';
import { world } from './materials';
import { noiseTexture } from './textures';

/** What a whole city is built of: walls with their windows, roofs, domes and ironwork, all drawn by one shader. */

const { PI, cos, sin, hypot, max, abs } = Math;
type V3 = THREE.Vector3;

/** What a surface is; the shader paints it from how far along and how far up it one is, in metres. */
export const WALL = { plain: 0, brick: 1, slate: 2, stone: 3, gothic: 4, lead: 5, iron: 6, crystal: 7, dial: 8, garden: 9, street: 10, lamp: 11, grass: 12, wood: 13, metal: 14, glow: 15, leaf: 16, deco: 17, plaster: 18 } as const;
export type Wall = keyof typeof WALL;

/** What every one of these shaders reads. `hot` are the fires that light up whatever is near them: where, how far, and in what colour. */
export const HOT = 8;
export const town = {
  uNow: { value: 0 },
  uTopC: { value: new THREE.Color() }, uMidC: { value: new THREE.Color() }, uHorC: { value: new THREE.Color() },
  uHot: { value: Array.from({ length: HOT }, () => new THREE.Vector4(0, 0, 0, 1)) },
  uHotC: { value: Array.from({ length: HOT }, () => new THREE.Color(0)) },
  /** How many windows are lit. */
  uLit: { value: 0.16 },
  /** How brightly the lamps in the streets burn, and how much snow lies. */
  uLamp: { value: 1 }, uSnow: { value: 0 }, uBright: { value: 1 },
  /** How far the red weed has got. */
  uWeed: { value: 0 },
};

type Patch = { vert?: string; vertPars?: string; pars?: string; color?: string; normal?: string; light?: string };

/** A Lambert material with shadows, haze and the fires about, and more of its own. */
export function stock(key: string, params: THREE.MeshLambertMaterialParameters, p: Patch, own: Record<string, THREE.IUniform> = {}): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial(params);
  m.customProgramCacheKey = () => `town-${key}`;
  m.onBeforeCompile = (s) => {
    world.uNoise.value ??= noiseTexture();
    Object.assign(s.uniforms, world, town, own);
    const both = 'uniform float uNow;varying vec3 vAt;varying vec3 vOut;\n';
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${both}${p.vertPars ?? ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${p.vert ?? ''}
        vec4 at4 = vec4(transformed, 1.0); vec3 out3 = objectNormal;
        #ifdef USE_INSTANCING
          at4 = instanceMatrix * at4; out3 = mat3(instanceMatrix) * out3;
        #endif
        vAt = (modelMatrix * at4).xyz; vOut = mat3(modelMatrix) * out3;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${both}uniform sampler2D uNoise; uniform vec3 uSunDir, uSunCol, uTopC, uMidC, uHorC, uHotC[${HOT}]; uniform vec4 uHot[${HOT}]; uniform float uLit, uWeed, uLamp, uSnow, uBright;
        vec3 heavens(vec3 d){ return d.y > 0.0 ? mix(mix(uHorC, uMidC, smoothstep(0.0, 0.2, d.y)), uTopC, smoothstep(0.1, 0.7, d.y)) : uHorC * mix(0.55, 0.25, min(1.0, -d.y * 2.0)); }
        vec3 fires(vec3 n){ vec3 c = vec3(0.0); for (int i = 0; i < ${HOT}; i++) { vec3 d = uHot[i].xyz - vAt; float l = length(d) + 0.01, a = max(0.0, 1.0 - l / uHot[i].w); c += uHotC[i] * a * a * (0.3 + 0.7 * max(0.0, dot(n, d / l))); } return c; }
        float hash1(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
        ${p.pars ?? ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nvec3 self = vec3(0.0), nw = normalize(vOut), eye = normalize(cameraPosition - vAt); ${p.color ?? ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${p.normal ?? ''}`)
      .replace('#include <opaque_fragment>', `outgoingLight += self + diffuseColor.rgb * fires(nw); ${p.light ?? ''}\n#include <opaque_fragment>`);
  };
  return m;
}

/** Walls, roofs and all the rest. `uChar` is how badly one building has burnt; the rows of houses carry that in `aLot`: tint, burnt, and when. */
export function townMat(own = { uChar: { value: 0 }, uWhen: { value: 0 } }): THREE.MeshLambertMaterial {
  return stock('walls', { vertexColors: true }, {
    vertPars: `attribute vec3 aWall; varying vec3 vWall; varying vec3 vLot; varying vec2 vSeed; uniform float uChar, uWhen;
      #ifdef USE_INSTANCING
        attribute vec3 aLot;
      #endif`,
    vert: `vWall = aWall; vLot = vec3(1.0, uChar, uWhen); vSeed = vec2(0.0);
      #ifdef USE_INSTANCING
        vLot = aLot; vSeed = instanceMatrix[3].xz * 0.01;
        transformed.y *= 1.0 - 0.42 * step(1.5, aLot.y) * (0.6 + 0.4 * sin(position.x * 0.7 + aLot.z));
      #endif`,
    pars: `varying vec3 vWall; varying vec3 vLot; varying vec2 vSeed;
      float slot(float a, float b, float x, float w){ return smoothstep(a - w, a + w, x) * (1.0 - smoothstep(b - w, b + w, x)); }`,
    color: `
      float k = floor(vWall.z + 0.5); vec2 q = vWall.xy; vec2 fw = fwidth(q) * 0.75 + 0.001; float w = max(fw.x, fw.y), far = smoothstep(0.35, 1.3, w);
      float grain = texture2D(uNoise, vec2(q.x + q.y * 0.31, q.y) / 9.0 + vSeed).b - 0.5, soot = texture2D(uNoise, vAt.xz / 210.0 + vAt.y * 0.01).r;
      vec3 c = diffuseColor.rgb * vLot.x * (0.9 + grain * 0.5);
      float burnt = min(vLot.y, 1.0), ember = burnt * exp(-(uNow - vLot.z) / 26.0), pane = 0.0; vec2 cell = vec2(0.0);
      if (k == 1.0 || k == 3.0) {
        vec2 size = k == 1.0 ? vec2(3.5, 3.4) : vec2(4.4, 4.6), f = fract(q / size) * size; cell = floor(q / size);
        float x = slot(size.x * 0.29, size.x * 0.71, f.x, fw.x) * slot(size.y * 0.24, size.y * 0.8, f.y, fw.y);
        float rim = slot(size.x * 0.23, size.x * 0.77, f.x, fw.x) * slot(size.y * 0.17, size.y * 0.86, f.y, fw.y) - x;
        pane = mix(x, 0.22, far);
        c = mix(c, vec3(0.62, 0.58, 0.5), rim * 0.55 * (1.0 - far));
        if (k == 1.0) c *= 1.0 - 0.16 * (1.0 - smoothstep(0.02, 0.1, w)) * max(step(0.82, fract(q.y * 3.4)), step(0.9, fract(q.x * 1.7 + floor(q.y * 3.4) * 0.5)));
        else c *= 1.0 + 0.25 * slot(0.0, 0.5, f.y, fw.y) * (1.0 - far) - 0.1 * step(0.93, fract(q.y * 0.9)) * (1.0 - far);
      } else if (k == 4.0) {
        vec2 f = vec2(fract(q.x / 3.0) * 3.0 - 1.5, fract(q.y / 9.0) * 9.0); cell = floor(q / vec2(3.0, 9.0));
        float arch = 0.86 * sqrt(max(0.0, 1.0 - max(0.0, f.y - 5.2) / 2.4)), x = (1.0 - smoothstep(arch - fw.x, arch + fw.x, abs(f.x))) * slot(1.2, 7.5, f.y, fw.y);
        x *= 1.0 - 0.75 * slot(-0.09, 0.09, f.x, fw.x) * (1.0 - far); x *= 1.0 - 0.6 * slot(4.1, 4.4, f.y, fw.y) * (1.0 - far);
        pane = mix(x, 0.3, far);
        c *= 1.0 + 0.35 * slot(1.25, 1.5, abs(f.x), fw.x) * (1.0 - far) + 0.25 * slot(8.1, 8.6, f.y, fw.y) * (1.0 - far);
      } else if (k == 17.0) { // piers from the pavement to the top, with the windows between them
        vec2 size = vec2(3.1, 3.8), f = fract(q / size) * size; cell = floor(q / size);
        float gap = slot(0.75, 2.35, f.x, fw.x), x = gap * slot(1.0, 3.1, f.y, fw.y);
        pane = mix(x, 0.3, far); c *= 1.0 - 0.5 * (gap - x) * (1.0 - far) + 0.12 * (1.0 - gap) * (1.0 - far);
      } else if (k == 18.0) { // plaster or boards, with a pale frame round each window
        vec2 size = vec2(3.9, 3.6), f = fract(q / size) * size; cell = floor(q / size);
        float x = slot(1.25, 2.65, f.x, fw.x) * slot(0.85, 2.85, f.y, fw.y), rim = slot(1.0, 2.9, f.x, fw.x) * slot(0.6, 3.15, f.y, fw.y) - x;
        pane = mix(x, 0.2, far); c = mix(c, vec3(0.72, 0.7, 0.64), rim * 0.7 * (1.0 - far)); c *= 1.0 + 0.3 * slot(3.3, 3.6, f.y, fw.y) * (1.0 - far);
      } else if (k == 2.0) {
        float row = q.y * 1.6, line = smoothstep(0.75, 1.0, fract(row)) * (1.0 - smoothstep(0.08, 0.5, w));
        c *= (0.82 + 0.36 * mix(hash1(vec2(floor(q.x * 1.1 + floor(row) * 0.5), floor(row)) + vSeed), 0.5, smoothstep(0.1, 0.7, w))) * (1.0 - 0.35 * line);
        self += heavens(reflect(-eye, nw)) * 0.1 * pow(1.0 - max(dot(nw, eye), 0.0), 3.0);
      } else if (k == 5.0) {
        c *= 1.0 - 0.28 * slot(0.0, 0.35, fract(q.x / 2.6) * 2.6, fw.x) * (1.0 - far);
        self += heavens(reflect(-eye, nw)) * (0.1 + 0.4 * pow(1.0 - max(dot(nw, eye), 0.0), 3.0));
      } else if (k == 7.0) {
        vec2 f = abs(fract(q / vec2(2.5, 2.5)) - 0.5) * 2.5; float bar = max(smoothstep(1.12 - fw.x, 1.12 + fw.x, f.x), smoothstep(1.12 - fw.y, 1.12 + fw.y, f.y));
        vec2 g = abs(fract(q / vec2(15.0, 10.0)) - 0.5) * vec2(15.0, 10.0); bar = mix(bar, 0.2, far); bar = max(bar, max(smoothstep(7.1, 7.3, g.x), smoothstep(4.7, 4.9, g.y)) * 0.9);
        vec3 glass = heavens(reflect(-eye, nw)) * (0.25 + 0.6 * pow(1.0 - max(dot(nw, eye), 0.0), 2.0)) + vec3(1.0, 0.66, 0.3) * 0.2 * (1.0 - burnt) * (0.6 + 0.8 * texture2D(uNoise, q / 60.0).r);
        self += glass * (1.0 - bar); c = mix(c * 0.12, vec3(0.62, 0.68, 0.66), bar);
      } else if (k == 8.0) {
        float r = length(q), a = atan(q.x, q.y); vec2 h1 = vec2(sin(4.3), cos(4.3)), h2 = vec2(sin(1.05), cos(1.05));
        float mark = step(0.72, r) * step(r, 0.9) * step(0.86, cos(a * 12.0)) + step(0.93, r);
        float ho = step(0.0, dot(q, h1)) * step(dot(q, h1), 0.5) * step(abs(q.x * h1.y - q.y * h1.x), 0.06), mi = step(0.0, dot(q, h2)) * step(dot(q, h2), 0.78) * step(abs(q.x * h2.y - q.y * h2.x), 0.035);
        float ink = clamp(mark + ho + mi, 0.0, 1.0) * step(r, 1.0); c = vec3(0.05); self += (r < 1.0 ? vec3(1.0, 0.86, 0.56) * (1.15 - 0.3 * r) : vec3(0.16, 0.12, 0.05)) * (1.0 - ink) * (1.0 - 0.8 * burnt);
      } else if (k == 9.0) {
        vec2 g = vec2(fract(q.x / 6.9) * 6.9, q.y); float fence = max(slot(0.0, 0.22, g.x, fw.x), slot(-0.2, 0.2, q.y, fw.y)); float id = hash1(vec2(floor(q.x / 6.9), step(0.0, q.y)) + vSeed);
        c = mix(vec3(0.045, 0.085, 0.03), vec3(0.11, 0.085, 0.05), smoothstep(0.35, 0.7, id + grain)) * (0.8 + grain); c = mix(c, vec3(0.16, 0.12, 0.08), fence * (1.0 - far));
      } else if (k == 10.0) {
        float n = texture2D(uNoise, vAt.xz / 46.0).b, m = texture2D(uNoise, vAt.xz / 3.1).g; c *= 0.7 + 0.45 * n + (m - 0.5) * 0.3 * (1.0 - far);
        { vec2 g = vAt.xz / 31.0, i = floor(g), f = (fract(g) - 0.3 - 0.4 * vec2(hash1(i), hash1(i.yx + 7.0))) * 31.0; float on = step(0.42, hash1(i + 3.0)), d = length(f); self += vec3(1.0, 0.66, 0.3) * on * uLamp * (1.0 - burnt) * (0.35 + uLit * 2.2) * (0.42 * exp(-d * d / 30.0) + 1.4 * smoothstep(0.9 + fwidth(g.x) * 20.0, 0.3, d)); }
        self += heavens(vec3(0.0, 0.5, 0.0)) * 0.05 * smoothstep(0.55, 0.75, n) * pow(1.0 - max(eye.y, 0.0), 2.0);
      } else if (k == 11.0) { self += diffuseColor.rgb * mix(0.3, 2.2, uLamp) * (1.0 - burnt); }
      else if (k == 12.0) { float n = texture2D(uNoise, vAt.xz / 30.0).b, m = texture2D(uNoise, vAt.xz / 5.0).g; c *= 0.65 + 0.5 * n + (m - 0.5) * 0.5; }
      else if (k == 13.0) { c *= 1.0 - 0.3 * slot(0.0, 0.07, fract(q.y / 0.8) * 0.8, fw.y) * (1.0 - far); }
      else if (k == 6.0) { c *= 1.0 - 0.3 * step(0.9, fract(q.x * 0.45)) * (1.0 - far); self += heavens(reflect(-eye, nw)) * 0.07; }
      else if (k == 14.0) { self += c * heavens(reflect(-eye, nw)) * 1.4; }
      else if (k == 16.0) { float n = texture2D(uNoise, (vAt.xz + vAt.y) / 7.0).g; c *= 0.55 + n * 0.9; }
      if (pane > 0.0) {
        float on = step(1.0 - uLit, hash1(floor(cell + 0.5) + floor(vSeed * 50.0 + 0.5) * 0.37 + floor(nw.xz * 3.0 + 0.37) * 5.0)), gl = pow(1.0 - max(dot(nw, eye), 0.0), 3.0);
        vec3 lamp = vec3(1.0, 0.6, 0.24) * (0.55 + 0.5 * hash1(floor(cell + 0.5) + 3.1));
        c = mix(c, vec3(0.018, 0.022, 0.026), pane * 0.94);
        self += pane * (heavens(reflect(-eye, nw)) * (0.05 + 0.6 * gl) * (1.0 - burnt) + lamp * mix(on, uLit, far) * (1.0 - burnt) + vec3(1.0, 0.28, 0.05) * ember * (0.9 + 0.5 * sin(uNow * 9.0 + cell.x * 3.0 + cell.y)));
      }
      c *= mix(0.62, 1.0, smoothstep(0.0, 8.0, vAt.y + 2.0 * step(8.5, k))) * (0.84 + 0.3 * soot) * uBright;
      if (uSnow > 0.0 && k != 11.0 && k != 15.0) { float lie = smoothstep(0.42, 0.78, nw.y + grain * 0.35) * uSnow; if (k == 10.0) lie *= 0.35 + 0.55 * smoothstep(0.35, 0.6, texture2D(uNoise, vAt.xz / 17.0).b); c = mix(c, vec3(0.6, 0.67, 0.74) * (0.9 + 0.2 * grain), lie * 0.94); }
      float scorch = smoothstep(0.1, 0.5, burnt * 1.25 - texture2D(uNoise, vAt.xz / 24.0 + vAt.y / 31.0).r * 0.7);
      c = mix(c, vec3(0.018, 0.016, 0.015), scorch * 0.93);
      { float glow = texture2D(uNoise, vAt.xz / 64.0 + vec2(vAt.y / 47.0, uNow * 0.006)).r, vein = 1.0 - abs(texture2D(uNoise, vAt.xz / 31.0 + vec2(vAt.y / 23.0, 0.0)).r * 2.0 - 1.0); self += vec3(1.0, 0.24, 0.035) * ember * scorch * (smoothstep(0.42, 0.85, glow) * 0.34 + pow(vein, 9.0) * 0.55) * (0.85 + 0.15 * sin(uNow * 5.0 + vAt.x * 0.3)); }
      diffuseColor.rgb = c;`,
  }, own);
}

/** The river: ripples, the sky in it, the low sun, and the red weed along its banks. `aShore` is 1 at the edge. */
export const waterMat = (color = 0x10191c, ice = 0): THREE.MeshLambertMaterial => stock('thames', { color }, {
  vertPars: 'attribute float aShore; varying float vShore;', vert: 'vShore = aShore;', pars: 'varying float vShore; uniform float uIce;',
  color: `
    float dist = length(cameraPosition - vAt), calm = smoothstep(60.0, 900.0, dist); vec2 p = vAt.xz;
    vec2 r = vec2(texture2D(uNoise, p / vec2(37.0, 61.0) + uNow * vec2(0.011, 0.017)).b + texture2D(uNoise, p / vec2(11.0, 15.0) - uNow * vec2(0.02, 0.013)).b * 0.7, texture2D(uNoise, p.yx / vec2(41.0, 57.0) - uNow * vec2(0.014, 0.01)).b + texture2D(uNoise, p.yx / vec2(13.0, 9.0) + uNow * vec2(0.017, 0.021)).b * 0.7) - 0.85;
    vec3 n = normalize(vec3(r.x * mix(0.34, 0.09, calm), 1.0, r.y * mix(0.34, 0.09, calm))); nw = n;
    vec3 ray = reflect(-eye, n); ray.y = abs(ray.y); float fr = 0.05 + 0.95 * pow(1.0 - max(dot(n, eye), 0.0), 4.0);
    self += heavens(ray) * fr * 0.95 + uSunCol * (pow(max(dot(ray, normalize(uSunDir)), 0.0), 90.0) * 1.1 + pow(max(dot(ray, normalize(uSunDir)), 0.0), 9.0) * 0.1);
    float weed = smoothstep(1.02 - uWeed * 0.34, 1.06 - uWeed * 0.2, vShore + (texture2D(uNoise, p / 50.0).r - 0.5) * 0.35);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.02, 0.015) * (0.5 + texture2D(uNoise, p / 9.0).g), weed); self *= 1.0 - weed * 0.8;
    if (uIce > 0.0) { // floes: more of them near the shore
      float a = texture2D(uNoise, p / 310.0).r, b = texture2D(uNoise, p / 83.0 + a * 0.3).b, crack = abs(texture2D(uNoise, p / 57.0).r * 2.0 - 1.0), on = smoothstep(0.0, 0.03, a * 0.5 + b * 0.5 - 0.62 + uIce * (0.1 + 0.34 * smoothstep(0.0, 1.0, vShore))) * smoothstep(0.02, 0.07, crack + 0.03 * b);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.55, 0.63, 0.7) * (0.8 + 0.4 * texture2D(uNoise, p / 13.0).g), on); self *= 1.0 - on * 0.85; nw = normalize(mix(nw, vec3(0.0, 1.0, 0.0), on));
    }`,
  light: `{ vec3 glow = vec3(0.0); for (int i = 0; i < ${HOT}; i++) { vec3 d = uHot[i].xyz - vAt; float a = max(0.0, 1.0 - length(d.xz) / uHot[i].w); glow += uHotC[i] * a * a * pow(max(0.0, dot(reflect(-eye, nw), normalize(d))), 6.0); } outgoingLight += glow * 0.9; }`,
}, { uIce: { value: ice } });

type P3 = readonly [number, number, number];
interface Spin { /** Turned about the upright, in radians. */ ry?: number }

/** Puts solids together into one mesh. Everything stands on its `y`. */
export class Mason {
  private pos: number[] = []; private nor: number[] = []; private col: number[] = []; private wall: number[] = [];
  private c = new THREE.Color(); private k = 0;
  /** Where the next things go, and how they are turned. */
  private ox = 0; private oy = 0; private oz = 0; private cs = 1; private sn = 0;
  at(x: number, y: number, z: number, ry = 0): this { this.ox = x; this.oy = y; this.oz = z; this.cs = cos(ry); this.sn = sin(ry); return this; }
  coat(look: Wall, color: number): this { this.k = WALL[look]; this.c.setHex(color); return this; }
  get count(): number { return this.pos.length / 9; }

  put(p: P3, n: P3, u: number, v: number): void {
    const { cs, sn } = this;
    this.pos.push(this.ox + p[0] * cs + p[2] * sn, this.oy + p[1], this.oz - p[0] * sn + p[2] * cs);
    this.nor.push(n[0] * cs + n[2] * sn, n[1], -n[0] * sn + n[2] * cs);
    this.col.push(this.c.r, this.c.g, this.c.b);
    this.wall.push(u, v, this.k);
  }
  /** Four corners in turn, seen from outside against the clock. */
  quad(a: P3, b: P3, c: P3, d: P3, uv?: readonly [number, number][]): this {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], g = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n: [number, number, number] = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]];
    if (hypot(...n) < 1e-6) n = [g[1] * f[2] - g[2] * f[1], g[2] * f[0] - g[0] * f[2], g[0] * f[1] - g[1] * f[0]];
    const l = hypot(...n) || 1; n = [n[0] / l, n[1] / l, n[2] / l];
    const wide = hypot(...e), t = uv ?? [[0, 0], [wide, 0], [wide, hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2])], [0, hypot(...f)]];
    const list: [P3, readonly [number, number]][] = [[a, t[0]], [b, t[1]], [c, t[2]], [a, t[0]], [c, t[2]], [d, t[3]]];
    for (const [p, q] of list) this.put(p, n, q[0], q[1]);
    return this;
  }

  /** A box; `top` is how much of its width and depth is left at the top. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, o: Spin & { top?: number; bare?: boolean } = {}): this {
    const a = w / 2, b = d / 2, t = o.top ?? 1, co = cos(o.ry ?? 0), si = sin(o.ry ?? 0), m = (px: number, py: number, pz: number): P3 => [x + px * co + pz * si, y + py, z - px * si + pz * co];
    const lo = [[-a, b], [a, b], [a, -b], [-a, -b]], k = this.k;
    for (let i = 0; i < 4; i++) {
      const [x0, z0] = lo[i], [x1, z1] = lo[(i + 1) % 4], l = i % 2 ? d : w;
      this.quad(m(x0, 0, z0), m(x1, 0, z1), m(x1 * t, h, z1 * t), m(x0 * t, h, z0 * t), [[0, 0], [l, 0], [l, h], [0, h]]);
    }
    if (o.bare || t < 0.02) return this;
    if (k === WALL.brick || k === WALL.stone || k === WALL.gothic || k === WALL.crystal || k === WALL.deco || k === WALL.plaster) this.k = WALL.plain;
    this.quad(m(-a * t, h, b * t), m(a * t, h, b * t), m(a * t, h, -b * t), m(-a * t, h, -b * t));
    this.k = k;
    return this;
  }

  /** Something round that stands upright, by radius and height from the bottom up. */
  turned(x: number, y: number, z: number, profile: readonly (readonly [number, number])[], seg = 16, part = PI * 2): this {
    for (let j = 1; j < profile.length; j++) {
      const [r0, h0] = profile[j - 1], [r1, h1] = profile[j], l = hypot(r1 - r0, h1 - h0) || 1, ny = (r0 - r1) / l, nr = (h1 - h0) / l;
      for (let i = 0; i < seg; i++) {
        const a = (i / seg) * part, b = ((i + 1) / seg) * part, r = max(r0, r1), p = (t: number, q: number, h: number): P3 => [x + sin(t) * q, y + h, z + cos(t) * q], n = (t: number): P3 => [sin(t) * nr, ny, cos(t) * nr];
        const v: [P3, P3, number, number][] = [[p(a, r0, h0), n(a), a * r, h0], [p(b, r0, h0), n(b), b * r, h0], [p(b, r1, h1), n(b), b * r, h1], [p(a, r1, h1), n(a), a * r, h1]];
        for (const q of r1 < 1e-3 ? [0, 1, 2] : r0 < 1e-3 ? [0, 2, 3] : [0, 1, 2, 0, 2, 3]) this.put(...v[q]);
      }
    }
    return this;
  }
  cyl(x: number, y: number, z: number, r: number, h: number, seg = 14, r1 = r): this { return this.turned(x, y, z, [[r, 0], [r1, h], [0, h]], seg); }
  /** A dome, or any other half of an egg. */
  dome(x: number, y: number, z: number, r: number, h: number, seg = 24): this { return this.turned(x, y, z, Array.from({ length: 9 }, (_, i) => [r * cos((i / 8) * PI / 2), h * sin((i / 8) * PI / 2)] as const), seg); }
  ball(x: number, y: number, z: number, r: number, h = r, seg = 10): this { return this.turned(x, y, z, Array.from({ length: 9 }, (_, i) => [r * sin((i / 8) * PI), -h * cos((i / 8) * PI)] as const), seg); }

  /** A roof with its ridge along x, with the walls under its ends; `y` is the eaves. */
  gable(x: number, y: number, z: number, w: number, rise: number, d: number, wall: [Wall, number], ry = 0): this {
    const a = w / 2 + 0.3, b = d / 2 + 0.5, co = cos(ry), si = sin(ry), m = (px: number, py: number, pz: number): P3 => [x + px * co + pz * si, y + py, z - px * si + pz * co], k = this.k, c = this.c.getHex();
    this.quad(m(-a, 0, b), m(a, 0, b), m(a, rise, 0), m(-a, rise, 0)).quad(m(a, 0, -b), m(-a, 0, -b), m(-a, rise, 0), m(a, rise, 0));
    this.coat(...wall);
    this.quad(m(w / 2, 0, d / 2), m(w / 2, 0, -d / 2), m(w / 2, rise, 0), m(w / 2, rise, 0), [[0, 50], [d, 50], [d / 2, 50], [d / 2, 50]]).quad(m(-w / 2, 0, -d / 2), m(-w / 2, 0, d / 2), m(-w / 2, rise, 0), m(-w / 2, rise, 0), [[0, 50], [d, 50], [d / 2, 50], [d / 2, 50]]);
    this.k = k; this.c.setHex(c);
    return this;
  }

  /** A bar from one point to another. */
  bar(a: P3, b: P3, r: number, seg = 6, r1 = r): this {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(), s = new THREE.Vector3(abs(d.y) > l * 0.9 ? 1 : 0, abs(d.y) > l * 0.9 ? 0 : 1, 0).cross(d).normalize(), t = d.clone().normalize().cross(s);
    for (let i = 0; i < seg; i++) {
      const g = [i, i + 1].map((j) => { const q = (j / seg) * PI * 2; return s.clone().multiplyScalar(cos(q)).addScaledVector(t, sin(q)); });
      const v: [P3, V3, number, number][] = ([[a, g[0], r, 0], [a, g[1], r, 0], [b, g[1], r1, l], [b, g[0], r1, l]] as [P3, V3, number, number][]).map(([p, n, q, e]) => [[p[0] + n.x * q, p[1] + n.y * q, p[2] + n.z * q] as P3, n, (i / seg) * r * 6, e]);
      for (const q of [0, 1, 2, 0, 2, 3]) this.put(v[q][0], [v[q][1].x, v[q][1].y, v[q][1].z], v[q][2], v[q][3]);
    }
    return this;
  }

  /** A stone bridge along x from one bank to the other: its arches, its piers and its road. `span` of them. */
  arches(x0: number, x1: number, z: number, span: number, top: number, d: number, foot = -5): this {
    const w = (x1 - x0) / span, pier = Math.min(5, w * 0.14);
    for (let i = 0; i < span; i++) {
      const a = x0 + i * w + pier / 2, b = a + w - pier, n = 10, h = (t: number): number => 0.5 + (top - 3.2) * Math.sqrt(max(0, 1 - (2 * t - 1) ** 2));
      for (let j = 0; j < n; j++) {
        const t0 = j / n, t1 = (j + 1) / n, xa = a + (b - a) * t0, xb = a + (b - a) * t1, ya = h(t0), yb = h(t1);
        this.quad([xa, ya, z + d / 2], [xb, yb, z + d / 2], [xb, top, z + d / 2], [xa, top, z + d / 2]).quad([xb, yb, z - d / 2], [xa, ya, z - d / 2], [xa, top, z - d / 2], [xb, top, z - d / 2]);
        this.quad([xa, ya, z - d / 2], [xb, yb, z - d / 2], [xb, yb, z + d / 2], [xa, ya, z + d / 2]);
      }
    }
    for (let i = 0; i <= span; i++) this.box(x0 + i * w, foot, z, pier, top - foot + (i % span ? 0 : 1), d + 5);
    for (const e of [-1, 1]) this.box((x0 + x1) / 2, top, z + e * (d / 2 - 0.4), x1 - x0, 1.3, 0.8);
    const k = this.k, c = this.c.getHex();
    this.coat('street', 0x5a564e).quad([x0, top + 0.1, z + d / 2], [x1, top + 0.1, z + d / 2], [x1, top + 0.1, z - d / 2], [x0, top + 0.1, z - d / 2]);
    this.k = k; this.c.setHex(c);
    return this;
  }

  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    for (const [name, list] of [['position', this.pos], ['normal', this.nor], ['color', this.col], ['aWall', this.wall]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
    g.computeBoundingSphere();
    return g;
  }
}
