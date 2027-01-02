import * as THREE from 'three';
import { cave, grain, soft } from './cavern';
import type { Lamp, Piece } from './rooms';

/** What the surfaces of a building are made of, and how its parts become meshes. */

/** How a surface looks: the shader knows these by number. */
export const LOOK = { plain: 0, steel: 1, oak: 2, gilt: 3, carpet: 4, check: 5, parquet: 6, coffer: 7, planks: 8, rust: 9, hull: 10, brass: 11, lamp: 12, night: 13, stained: 14, ice: 15, cloth: 16, tiles: 17, glass: 18, marble: 19, skylight: 20, concrete: 21, paint: 22, stripe: 23, goods: 24, books: 25, screen: 26, neon: 27, globe: 28, movie: 29, shutter: 30, brick: 31, facade: 32, asphalt: 33, rink: 34, mural: 35,
  hide: 36, patch: 37, wool: 38, plume: 39, tabby: 40, hay: 41, litter: 42, board: 43, tin: 44, ground: 45, leaf: 46, pane: 47, mud: 48, pond: 49, stone: 50, shirt: 51, sign: 52, gear: 53, dial: 54, house: 55, velvet: 56, moon: 57, spring: 58, leafy: 59, bark: 60, awning: 61, flame: 62, lake: 63 } as const;
export type Look = keyof typeof LOOK;

/** What the surfaces read, besides the time and the headlight; the level sets them once a frame. */
export const indoor = {
  ...cave,
  /** How well the lights still burn. */
  uPower: { value: 1 },
  uAir: { value: new THREE.Color(0x100d0b) }, uThick: { value: 0.0023 },
  /** 1 under the open sky, 0 inside. */
  uOpen: { value: 1 },
  /** What light there is without any lamp, in a room and under the sky. */
  uRoom: { value: new THREE.Color() }, uSky: { value: new THREE.Color() },
};
const kept = new Map<string, THREE.Material>();
export const once = <T extends THREE.Material>(key: string, make: () => T): T => {
  if (!kept.has(key)) { const m = make(); m.userData.shared = true; kept.set(key, m); }
  return kept.get(key) as T;
};
export const HAZE = `uniform vec3 uAir; uniform float uThick;
  vec3 haze(vec3 c, float d){ float f = d * uThick; return mix(c, uAir, 1.0 - exp(-f * f)); }
  vec3 film(vec3 c){ return 1.0 - exp(-c * 1.3); }`;

/** Every solid surface of a building. `kind` is a number from `LOOK` and how open a corner is; the patterns are in its own metres. `own` is shader code for what only this one has: holes to leave out, more looks, and functions for them. With `sun` it
 * is out in daylight, with the shadows that the game casts; with `open` it always is outside or inside, wherever one looks from. */
export const plateMat = (name: string, own: { hole?: string; looks?: string; more?: string; sun?: string; open?: 0 | 1; reads?: Record<string, THREE.IUniform> } = {}): THREE.ShaderMaterial => once(`plate ${name}`, () => (grain(), new THREE.ShaderMaterial({
  uniforms: { ...(own.sun ? THREE.UniformsUtils.clone(THREE.UniformsLib.lights) : {}), ...indoor, ...own.reads }, lights: !!own.sun,
  vertexShader: `${own.sun ? '#include <common>\n#include <shadowmap_pars_vertex>\n' : ''}attribute vec3 tint, glow; attribute vec2 kind; varying vec3 vW, vN, vL, vM, vTint, vGlow; varying vec2 vKind; flat varying float vSeed, vLook;
    void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; vL = position; vM = normal; vTint = tint; vGlow = glow; vSeed = floor(kind.y * 0.5); vLook = kind.x; vKind = vec2(kind.x, kind.y - vSeed * 2.0); gl_Position = projectionMatrix * viewMatrix * w;
      ${own.sun ? 'vec3 transformedNormal = normalMatrix * normal; vec4 worldPosition = w;\n#include <shadowmap_vertex>\n' : ''}}`,
  fragmentShader: `${own.sun ? '#include <common>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\n' : ''}varying vec3 vW, vN, vL, vM, vTint, vGlow; varying vec2 vKind; flat varying float vSeed, vLook; uniform vec3 uHead, uHeadDir; uniform float uPower, uTime${own.open === undefined ? ', uOpen' : `; const float uOpen = ${own.open}.0`}; uniform vec3 uRoom, uSky; uniform sampler2D uGrain; ${HAZE}
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    ${own.more ?? ''}
    float seam(float u, float every, float w){ float d = abs(fract(u / every + 0.5) - 0.5) * every, f = fwidth(u) + 1e-4; return (1.0 - smoothstep(w, w + f * 1.5, d)) * min(1.0, w * 2.5 / f); }
    vec3 bend(vec3 n, float h){ vec3 px = dFdx(vW), py = dFdy(vW), a = cross(py, n), b = cross(n, px); float det = dot(px, a); return normalize(abs(det) * n - sign(det) * (dFdx(h) * a + dFdy(h) * b)); }
    void main(){
      ${own.hole ?? ''}
      vec3 a = abs(vM), c = vTint, self = vec3(0.0); vec2 u = a.y > 0.7 ? vL.xz : a.x > a.z ? vL.zy : vL.xy;
      vec3 eye = cameraPosition - vW; float far = length(eye); eye /= far;
      float near = clamp(1.0 - far / 190.0, 0.0, 1.0), h = 0.0, gloss = 0.15; int k = int(vLook + 0.5); bool flat_ = a.y > 0.7;
      float dirt = texture2D(uGrain, u / 47.0).a, grit = texture2D(uGrain, u / 9.0).b;
      if (k == ${LOOK.plain}) { c *= 0.82 + 0.3 * texture2D(uGrain, vec2(u.x / 2.5, u.y / 21.0)).b; gloss = 0.25; }
      else if (k == ${LOOK.steel} || k == ${LOOK.rust}) {
        float s = max(seam(u.x, 18.0, 0.13), seam(u.y, 12.0, 0.13)), row = abs(fract(u.y / 12.0 + 0.5) - 0.5) * 12.0 - 0.95;
        float rivet = (1.0 - smoothstep(0.18, 0.3, length(vec2((fract(u.x / 1.7) - 0.5) * 1.7, row)))) * near;
        float old = k == ${LOOK.rust} ? 1.0 : 0.35, streak = texture2D(uGrain, vec2(u.x / 7.0, u.y / 80.0)).b;
        c *= (0.78 + 0.34 * dirt) * (1.0 - 0.5 * s);
        c = mix(c, vec3(0.2, 0.075, 0.028), clamp(smoothstep(0.5, 0.8, streak * 0.55 + grit * 0.25 + dirt * 0.3) * old, 0.0, 0.75));
        h = rivet * 0.35 - s * 0.3 + grit * 0.07 * old; gloss = 0.4;
      } else if (k == ${LOOK.oak} || k == ${LOOK.gilt}) {
        bool wood = k == ${LOOK.oak}; vec2 size = wood ? vec2(13.0, 17.0) : vec2(19.0, 27.0), d = size * 0.5 - abs(fract(u / size) - 0.5) * size; float e = min(d.x, d.y), f = fwidth(e) + 0.05;
        float frame = smoothstep(1.3, 1.3 + f + 0.3, e), inner = smoothstep(2.6, 2.6 + f + 0.5, e), groove = frame * (1.0 - inner);
        h = (inner - groove) * 0.45 * near;
        if (wood) { c *= 0.55 + 0.85 * texture2D(uGrain, vec2(u.x / 2.6, u.y / 38.0)).b; c *= 1.0 - 0.38 * groove; }
        else { c *= 0.9 + 0.14 * dirt; c = mix(c, vec3(0.55, 0.33, 0.09), groove * 0.85); gloss += groove * 0.5; }
        gloss += 0.35;
      } else if (k == ${LOOK.carpet}) {
        vec2 q = fract(u / 11.0) - 0.5; float d = abs(q.x) + abs(q.y), f = fwidth(d) + 0.01;
        c *= mix(0.72, 1.12, smoothstep(0.3, 0.3 + f, d)); c = mix(c, vec3(0.5, 0.33, 0.11), (1.0 - smoothstep(0.02, 0.02 + f, abs(d - 0.3))) * 0.7 + (1.0 - smoothstep(0.07, 0.07 + f, d)) * 0.7);
        c *= 0.85 + 0.3 * texture2D(uGrain, u / 1.7).b; gloss = 0.0;
      } else if (k == ${LOOK.check} || k == ${LOOK.tiles}) {
        bool check = k == ${LOOK.check}; float size = check ? 8.0 : 3.6; vec2 q = floor(u / size); float line = max(seam(u.x, size, 0.07), seam(u.y, size, 0.07)), far8 = clamp(fwidth(u.x + u.y) / size, 0.0, 1.0);
        c *= check ? mix(mix(0.24, 1.0, mod(q.x + q.y, 2.0)), 0.62, far8) : 0.84 + 0.26 * hash(q);
        if (!check && !flat_) c = mix(c, vec3(0.05, 0.22, 0.26), 1.0 - smoothstep(1.7, 1.8, abs(mod(u.y, 43.2) - 9.0)));
        c *= (0.84 + 0.22 * dirt) * (1.0 - 0.5 * line); h = -line * 0.15 * near; gloss = 0.85;
      } else if (k == ${LOOK.parquet}) {
        vec2 q = floor(u / 10.0), p = fract(u / 10.0) * 10.0; bool turn = mod(q.x + q.y, 2.0) > 0.5; if (turn) p = p.yx;
        float line = max(seam(p.x, 2.0, 0.05), max(seam(u.x, 10.0, 0.06), seam(u.y, 10.0, 0.06)));
        c *= (0.74 + 0.5 * mix(0.5, hash(q * 7.0 + floor(p.x / 2.0)), near)) * (turn ? 0.9 : 1.06) * (1.0 - 0.45 * line) * (0.85 + 0.3 * texture2D(uGrain, p / vec2(3.0, 30.0)).b); gloss = 0.95;
      } else if (k == ${LOOK.coffer}) {
        vec2 q = (fract(u / 25.0) - 0.5) * 25.0, d = 12.5 - abs(q); float e = min(d.x, d.y), f = fwidth(e) + 0.05, deep = smoothstep(3.0, 3.0 + f, e), r = length(q);
        c *= mix(1.0, 0.72, deep) * (0.92 + 0.12 * dirt); c = mix(c, vec3(0.6, 0.38, 0.11), (1.0 - smoothstep(0.35, 0.35 + f, abs(e - 3.6))) * 0.9 + (1.0 - smoothstep(0.3, 0.3 + f, abs(r - 3.4))) * 0.8);
        h = -deep * 1.2 * near; self = vec3(1.0, 0.72, 0.4) * (1.0 - smoothstep(1.1, 1.5 + f, r)) * 1.5 * uPower; gloss = 0.4;
      } else if (k == ${LOOK.planks}) {
        float across = flat_ ? u.x : u.y, along = flat_ ? u.y : u.x, n = floor(across / 2.3), line = max(seam(across, 2.3, 0.07), seam(along + n * 17.0, 46.0, 0.07));
        c *= (0.74 + 0.4 * hash(vec2(n, floor((along + n * 17.0) / 46.0)))) * (0.8 + 0.4 * texture2D(uGrain, vec2(across / 2.3, along / 33.0)).b) * (1.0 - 0.6 * line); h = -line * 0.15 * near; gloss = 0.3;
      } ${own.looks ?? ''}
      else if (k == ${LOOK.brass}) { c *= 0.75 + 0.3 * grit; gloss = 1.0; }
      else if (k == ${LOOK.lamp}) { float f = max(dot(normalize(vN), eye), 0.0); self = mix(vTint * vTint * vec3(1.0, 0.72, 0.42), vTint * 2.6, smoothstep(0.35, 1.0, f)) * max(uPower, 0.05); c *= 0.3; }
      else if (k == ${LOOK.night}) {
        float bar = max(seam(u.x, 9.5, 0.35), seam(u.y, 10.5, 0.35)); vec2 cell = floor(u * 1.6);
        self = vTint * (1.0 - bar) * (vTint.r > 0.5 ? 1.3 * uPower : 0.55 + 0.25 * smoothstep(0.0, 1.0, fract(u.y / 30.0))); if (vTint.r < 0.5) self += vec3(0.8, 0.9, 1.0) * step(0.975, hash(cell)) * smoothstep(0.34, 0.1, length(fract(u * 1.6) - 0.5)) * (1.0 - bar) * near;
        c = vec3(0.4, 0.3, 0.16) * bar; gloss = 1.0;
      } else if (k == ${LOOK.stained}) {
        vec2 q = u / 5.0; q.x += 0.5 * mod(floor(q.y), 2.0); vec2 cell = floor(q), p = abs(fract(q) - 0.5); float lead = smoothstep(0.42, 0.46, max(p.x, p.y)), v = hash(cell);
        self = (v < 0.4 ? vTint : v < 0.6 ? vec3(0.1, 0.42, 0.3) : v < 0.84 ? vec3(0.9, 0.68, 0.3) : vec3(0.62, 0.15, 0.07)) * (1.0 - lead) * (0.55 + 0.4 * grit) * uPower; c = vec3(0.03); gloss = 0.7;
      } else if (k == ${LOOK.ice}) { c *= 0.75 + 0.5 * grit; h = (grit + dirt) * 1.6; self = vec3(0.02, 0.05, 0.075) * (0.5 + dirt); gloss = 0.8; }
      else if (k == ${LOOK.cloth}) { c *= 0.84 + 0.22 * texture2D(uGrain, vec2(u.x / 5.0, u.y / 40.0)).b; gloss = 0.05; }
      else { self = vTint * 0.32 * uPower * (1.0 - uOpen * 0.5); c *= 0.5; gloss = 1.0; }
      vec3 n = bend(normalize(vN), h * (1.0 - smoothstep(60.0, 190.0, far))), l = uHead - vW; float d = length(l); l /= d;
      float lamp = (smoothstep(0.62, 0.95, dot(-l, uHeadDir)) * 1.5 + 0.16) / (1.0 + d * d / 3200.0), nook = vKind.y, edge = pow(1.0 - max(dot(n, eye), 0.0), 4.0);
      vec3 light = vec3(1.0, 0.93, 0.8) * lamp * (max(dot(n, l), 0.0) * 0.9 + 0.1) + vGlow * uPower * (0.35 + 0.65 * nook) * (0.75 + 0.25 * dot(n, normalize(vN))) + mix(uRoom, uSky * (0.8 + 0.5 * n.y), uOpen) * (0.5 + 0.5 * nook)${own.sun ? ` + ${own.sun}` : ''};
      vec3 o = c * light + self + vec3(1.0, 0.93, 0.8) * pow(max(dot(n, normalize(l + eye)), 0.0), 60.0) * lamp * gloss * 0.7;
      o += vGlow * uPower * gloss * (edge * 0.35 + 0.03);
      if (k == ${LOOK.brass}) o += c * vGlow * uPower * pow(max(0.0, dot(reflect(-eye, n), normalize(vec3(0.2, 1.0, 0.1)))), 3.0) * 1.3;
      gl_FragColor = vec4(haze(film(o), far), 1.0);
      #include <colorspace_fragment>
    }`,
})));

/** Glass that one can see through; the things behind it must be there first. */
export const glassMat = (): THREE.ShaderMaterial => once('glass', () => new THREE.ShaderMaterial({
  uniforms: indoor, transparent: true, depthWrite: false,
  vertexShader: `attribute vec3 tint, glow; varying vec3 vW, vN, vTint, vGlow;
    void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; vTint = tint; vGlow = glow; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vW, vN, vTint, vGlow; uniform float uPower; uniform vec3 uRoom; ${HAZE}
    void main(){ vec3 eye = cameraPosition - vW; float far = length(eye), edge = pow(1.0 - abs(dot(normalize(vN), eye / far)), 3.0); vec3 c = vTint * (uRoom + vGlow * uPower * 0.9) + (vGlow * 0.5 + uRoom) * edge;
      gl_FragColor = vec4(haze(film(c), far), 0.2 + 0.5 * edge);
      #include <colorspace_fragment>
    }`,
}));

export const haloMat = (): THREE.PointsMaterial => once('halos', () => new THREE.PointsMaterial({ color: 0xffb45e, size: 26, map: soft(), transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));

// ---------------------------------------------------------------- putting surfaces together

export class Skin {
  pos: number[] = []; nor: number[] = []; tint: number[] = []; glow: number[] = []; kind: number[] = []; idx: number[] = [];
  private c = new THREE.Color();
  /** Lamps that shine here, and where what is being made stands. */
  lamps: readonly Lamp[] = []; ox = 0; oy = 0; oz = 0;
  coat(look: Look, color: number): this { this.look = LOOK[look]; this.c.setHex(color); return this; }
  private look = 0;
  put(x: number, y: number, z: number, nx: number, ny: number, nz: number, nook = 1): number {
    this.pos.push(x, y, z); this.nor.push(nx, ny, nz); this.tint.push(this.c.r, this.c.g, this.c.b); this.kind.push(this.look, nook);
    let r = 0, g = 0, b = 0;
    for (const q of this.lamps) {
      const dx = q.x - x - this.ox, dy = q.y - y - this.oy, dz = q.z - z - this.oz, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d >= q.far) continue;
      const e = (1 - d / q.far) ** 2 * (0.2 + 0.8 * Math.max(0, (nx * dx + ny * dy + nz * dz) / (d + 1e-3)));
      r += q.r * e; g += q.g * e; b += q.b * e;
    }
    this.glow.push(r, g, b);
    return this.pos.length / 3 - 1;
  }
  /** Four corners, two and two; turned so that they face the way of the normal of the first. */
  quad(a: number, b: number, c: number, d: number): void {
    const p = this.pos, n = this.nor, ax = p[a * 3], ay = p[a * 3 + 1], az = p[a * 3 + 2], ux = p[b * 3] - ax, uy = p[b * 3 + 1] - ay, uz = p[b * 3 + 2] - az, vx = p[c * 3] - ax, vy = p[c * 3 + 1] - ay, vz = p[c * 3 + 2] - az;
    const ex = p[d * 3], ey = p[d * 3 + 1], ez = p[d * 3 + 2], rx = p[b * 3] - ex, ry = p[b * 3 + 1] - ey, rz = p[b * 3 + 2] - ez, sx = p[c * 3] - ex, sy = p[c * 3 + 1] - ey, sz = p[c * 3 + 2] - ez;
    // Of both halves together: at the top of a ball one of them is nothing.
    const k = (uy * vz - uz * vy - ry * sz + rz * sy) * n[a * 3] + (uz * vx - ux * vz - rz * sx + rx * sz) * n[a * 3 + 1] + (ux * vy - uy * vx - rx * sy + ry * sx) * n[a * 3 + 2];
    if (k > 0) this.idx.push(a, b, c, b, d, c); else this.idx.push(a, c, b, b, c, d);
  }
  piece(q: Piece): void {
    this.coat(q.look, q.color);
    const from = this.pos.length / 3, c = Math.cos(q.yaw ?? 0), s = Math.sin(q.yaw ?? 0), ct = Math.cos(q.tip ?? 0), st = Math.sin(q.tip ?? 0), cr = Math.cos(q.roll ?? 0), sr = Math.sin(q.roll ?? 0);
    const put = (u: number, v: number, w: number, nu: number, nv: number, nw: number): number => {
      const turn = (i: number, j: number, e: number): [number, number, number] => { const a = i * cr - j * sr, b = i * sr + j * cr, y = b * ct - e * st, z = b * st + e * ct; return [a * c + z * s, y, -a * s + z * c]; };
      const [x, y, z] = turn(u, v, w), [nx, ny, nz] = turn(nu, nv, nw);
      return this.put(q.x + x, q.y + y, q.z + z, nx, ny, nz);
    };
    if (q.t === 'box') {
      for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) {
        const n = [0, 0, 0], half = [q.a, q.b, q.c], i = (axis + 1) % 3, j = (axis + 2) % 3, at: number[] = [];
        n[axis] = side;
        // Long sides in pieces, or the light would only know their corners.
        const ni = Math.min(12, Math.ceil(half[i] / 14)), nj = Math.min(12, Math.ceil(half[j] / 14));
        for (let a = 0; a <= ni; a++) for (let b = 0; b <= nj; b++) { const p = [0, 0, 0]; p[axis] = side * half[axis]; p[i] = ((a / ni) * 2 - 1) * half[i]; p[j] = ((b / nj) * 2 - 1) * half[j]; at.push(put(p[0], p[1], p[2], n[0], n[1], n[2])); }
        for (let a = 0; a < ni; a++) for (let b = 0; b < nj; b++) { const o = a * (nj + 1) + b; this.quad(at[o], at[o + 1], at[o + nj + 1], at[o + nj + 2]); }
      }
      return;
    }
    if (q.t === 'ball') {
      const fine = Math.max(q.a, q.b, q.c) > 20, N = fine ? 40 : 12, R = fine ? 24 : 7, ice = q.look === 'ice';
      for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) {
        const t = (j / R) * Math.PI, p = (i / N) * Math.PI * 2, x = Math.sin(t) * Math.cos(p), y = Math.cos(t), z = Math.sin(t) * Math.sin(p), l = Math.hypot(x / q.a, y / q.b, z / q.c);
        // An iceberg has faces and edges; it stays inside the ball that one runs into.
        const k = ice ? 0.8 + 0.1 * Math.abs(Math.sin(p * 2.5 + t * 3 + q.x)) + 0.1 * Math.abs(Math.cos(t * 5 + p * 1.5)) : 1;
        put(x * q.a * k, y * q.b * k, z * q.c * k, x / q.a / l, y / q.b / l, z / q.c / l);
      }
      for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) { const o = from + j * (N + 1) + i; this.quad(j ? o : o + 1, o + 1, o + N + 1, o + N + 2); }
      return;
    }
    const wide = Math.max(q.a, q.r1 ?? q.a), N = wide > 12 ? 32 : wide > 3 ? 18 : wide > 1 ? 10 : 6, M = Math.min(12, Math.ceil(q.b / 14)), r1 = q.r1 ?? q.a;
    const way = (u: number, v: number, w: number): [number, number, number] => (q.axis === 'x' ? [v, u, w] : q.axis === 'z' ? [u, w, v] : [u, v, w]);
    const spin = (u: number, v: number, w: number, nu: number, nv: number, nw: number): number => put(...way(u, v, w), ...way(nu, nv, nw));
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const p = (i / N) * Math.PI * 2, r = q.a + (r1 - q.a) * (j / M); spin(Math.cos(p) * r, ((j / M) * 2 - 1) * q.b, Math.sin(p) * r, Math.cos(p), 0, Math.sin(p)); }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const o = from + j * (N + 1) + i; this.quad(o, o + 1, o + N + 1, o + N + 2); }
    for (const [side, r] of [[-1, q.a], [1, r1]]) {
      const mid = spin(0, side * q.b, 0, 0, side, 0), ring = Array.from({ length: N + 1 }, (_, i) => spin(Math.cos((i / N) * 6.28319) * r, side * q.b, Math.sin((i / N) * 6.28319) * r, 0, side, 0));
      for (let i = 0; i < N; i++) this.quad(mid, ring[i], ring[i + 1], ring[i + 1]);
    }
  }
  mesh(mat: THREE.Material): THREE.Mesh | null {
    if (!this.idx.length) return null;
    const g = new THREE.BufferGeometry();
    for (const [name, list, n] of [['position', this.pos, 3], ['normal', this.nor, 3], ['tint', this.tint, 3], ['glow', this.glow, 3], ['kind', this.kind, 2]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
    g.setIndex(this.idx);
    g.computeBoundingSphere();
    return new THREE.Mesh(g, mat);
  }
}

/** From `a` to `b` in steps of no more than `size`, stopping at each of the `cuts`. */
export function marks(a: number, b: number, cuts: number[], size: number): number[] {
  const stops = [a, ...cuts.filter((c) => c > a + 0.01 && c < b - 0.01).sort((p, q) => p - q), b], out = [a];
  for (let i = 1; i < stops.length; i++) { const p = stops[i - 1], q = stops[i], n = Math.max(1, Math.ceil((q - p) / size)); if (q - p > 0.01) for (let k = 1; k <= n; k++) out.push(p + ((q - p) * k) / n); }
  return out;
}

