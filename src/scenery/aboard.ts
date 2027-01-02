import * as THREE from 'three';
import { blowDust, cave, fallMat, grain, makeDust, makeHalo, soft, type Gem, type Job } from './cavern';
import { BOAT, FORE, FUNNELS, LONG, LOOK, NAMES, RIMS, SHAFT, SHEETS, TOP, WELL, beam, deckAt, type Lamp, type Liner, type Look, type Mover, type Piece, type Room, type Zone } from './liner';

/** What the Giant Titanic looks like: her walls and decks, all that stands in her, the sea, and the lifebelts. */

const { clamp } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);

/** What the surfaces aboard read, besides the time and the headlight; the level sets them once a frame. */
export const ship = {
  ...cave,
  /** How well the lights still burn. */
  uPower: { value: 1 },
  uAir: { value: new THREE.Color(0x100d0b) }, uThick: { value: 0.0023 },
  /** 1 under the open sky, 0 inside. */
  uOpen: { value: 1 },
};
const kept = new Map<string, THREE.Material>();
const once = <T extends THREE.Material>(key: string, make: () => T): T => {
  if (!kept.has(key)) { const m = make(); m.userData.shared = true; kept.set(key, m); }
  return kept.get(key) as T;
};
const HAZE = `uniform vec3 uAir; uniform float uThick;
  vec3 haze(vec3 c, float d){ float f = d * uThick; return mix(c, uAir, 1.0 - exp(-f * f)); }
  vec3 film(vec3 c){ return 1.0 - exp(-c * 1.3); }`;

/** Every solid surface aboard. `kind` is a number from `LOOK` and how open a corner is; the patterns are in metres of the ship. */
const plateMat = (): THREE.ShaderMaterial => once('plate', () => (grain(), new THREE.ShaderMaterial({
  uniforms: ship,
  vertexShader: `attribute vec3 tint, glow; attribute vec2 kind; varying vec3 vW, vN, vL, vM, vTint, vGlow; varying vec2 vKind;
    void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; vL = position; vM = normal; vTint = tint; vGlow = glow; vKind = kind; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vW, vN, vL, vM, vTint, vGlow; varying vec2 vKind; uniform vec3 uHead, uHeadDir; uniform float uPower, uTime, uOpen; uniform sampler2D uGrain; ${HAZE}
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float seam(float u, float every, float w){ float d = abs(fract(u / every + 0.5) - 0.5) * every, f = fwidth(u) + 1e-4; return (1.0 - smoothstep(w, w + f * 1.5, d)) * min(1.0, w * 2.5 / f); }
    vec3 bend(vec3 n, float h){ vec3 px = dFdx(vW), py = dFdy(vW), a = cross(py, n), b = cross(n, px); float det = dot(px, a); return normalize(abs(det) * n - sign(det) * (dFdx(h) * a + dFdy(h) * b)); }
    void main(){
      // The ceiling of the turbine room and the boat deck are open where the funnel goes through.
      if ((abs(vL.y - 160.0) < 0.5 || abs(vL.y - ${BOAT.toFixed(1)}) < 0.5) && length(vec2(vL.x, -vL.z - ${SHAFT.s.toFixed(1)} - (vL.y - ${SHAFT.h0.toFixed(1)}) * ${SHAFT.lean})) < ${(SHAFT.r - 0.2).toFixed(1)}) discard;
      vec3 a = abs(vM), c = vTint, self = vec3(0.0); vec2 u = a.y > 0.7 ? vL.xz : a.x > a.z ? vL.zy : vL.xy;
      vec3 eye = cameraPosition - vW; float far = length(eye); eye /= far;
      float near = clamp(1.0 - far / 190.0, 0.0, 1.0), h = 0.0, gloss = 0.15; int k = int(vKind.x + 0.5); bool flat_ = a.y > 0.7;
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
      } else if (k == ${LOOK.hull}) {
        float y = vL.y, s = -vL.z, across = a.x > 0.5 ? s : vL.x, plate = max(seam(across, 46.0, 0.25), seam(y, 15.0, 0.25));
        bool high = y > ${WELL.toFixed(1)} && !((s < 400.0 || s > 2490.0) && y < ${(FORE - 6).toFixed(1)});
        c = y < 105.0 ? vec3(0.17, 0.035, 0.025) : high ? vec3(0.74, 0.72, 0.66) : vec3(0.02, 0.021, 0.025);
        c = mix(c, vec3(0.72, 0.46, 0.14), 1.0 - smoothstep(1.2, 1.7, abs(y - ${(WELL - 6).toFixed(1)})));
        c *= (0.8 + 0.3 * dirt) * (1.0 - 0.3 * plate); h = -plate * 0.3 * near; gloss = 0.35;
        if (y > 112.0) { // portholes below, windows above
          vec2 size = high ? vec2(15.0, 34.0) : vec2(21.0, 27.0), q = vec2(across, y - (high ? 199.0 : 114.0)) / size, cell = floor(q), p = (fract(q) - 0.5) * size;
          float f = fwidth(across) + 0.05, d = high ? max(abs(p.x) - 4.0, abs(p.y) - 8.0) : length(p) - 2.6, lit = step(0.16, hash(cell + (a.x > 0.5 ? sign(vM.x) * 3.0 : 9.0)));
          float pane = 1.0 - smoothstep(0.0, f, d), share = min(1.0, 5.0 / f); self = vec3(1.35, 0.82, 0.38) * pane * lit * share * uPower; c *= 1.0 - 0.8 * pane; h += (1.0 - smoothstep(0.0, 0.8, abs(d - 0.7))) * 0.3 * near;
        }
      } else if (k == ${LOOK.brass}) { c *= 0.75 + 0.3 * grit; gloss = 1.0; }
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
      vec3 light = vec3(1.0, 0.93, 0.8) * lamp * (max(dot(n, l), 0.0) * 0.9 + 0.1) + vGlow * uPower * (0.35 + 0.65 * nook) * (0.75 + 0.25 * dot(n, normalize(vN))) + mix(vec3(0.05, 0.043, 0.038), vec3(0.05, 0.075, 0.12) * (0.8 + 0.5 * n.y), uOpen) * (0.5 + 0.5 * nook);
      vec3 o = c * light + self + vec3(1.0, 0.93, 0.8) * pow(max(dot(n, normalize(l + eye)), 0.0), 60.0) * lamp * gloss * 0.7;
      o += vGlow * uPower * gloss * (edge * 0.35 + 0.03);
      if (k == ${LOOK.brass}) o += c * vGlow * uPower * pow(max(0.0, dot(reflect(-eye, n), normalize(vec3(0.2, 1.0, 0.1)))), 3.0) * 1.3;
      gl_FragColor = vec4(haze(film(o), far), 1.0);
      #include <colorspace_fragment>
    }`,
})));

/** The sea: black under the stars, with the light of the portholes on it; green and lit by the lamps inside. */
const seaMat = (inside: boolean): THREE.ShaderMaterial => once(`sea${inside}`, () => (grain(), new THREE.ShaderMaterial({
  uniforms: { ...ship, ...(inside ? { uOpen: { value: 0 } } : {}) },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vW; uniform vec3 uHead, uHeadDir; uniform float uTime, uOpen, uPower; uniform sampler2D uGrain; ${HAZE}
    void main(){
      vec2 a = texture2D(uGrain, vW.xz / 43.0 + uTime * vec2(0.011, 0.007)).xy, b = texture2D(uGrain, vW.xz / 15.0 - uTime * vec2(0.014, 0.01)).xy;
      vec3 eye = cameraPosition - vW; float far = length(eye); eye /= far;
      float calm = 1.0 / (1.0 + far * 0.004); vec3 n = normalize(vec3((a.x + b.x - 1.0) * 0.42 * calm, 1.0, (a.y + b.y - 1.0) * 0.42 * calm)), l = uHead - vW; float d = length(l); l /= d;
      float lamp = (smoothstep(0.62, 0.95, dot(-l, uHeadDir)) * 1.7 + 0.2) / (1.0 + d * d / 3200.0), face = pow(1.0 - max(dot(n, eye), 0.0), 4.0);
      float s = -vW.z, wide = s < 520.0 ? 130.0 * (1.0 - pow(1.0 - max(s, 0.0) / 520.0, 2.2)) : 130.0, away = length(vec2(max(abs(vW.x) - wide, 0.0), max(-s, 0.0))), along = 1.0 - smoothstep(1500.0, 1900.0, s);
      vec3 night = vec3(0.003, 0.009, 0.016) + uAir * (0.15 + face * 0.8) + vec3(1.0, 0.6, 0.26) * exp(-away / 90.0) * smoothstep(0.0, 4.0, away) * along * uPower * (0.1 + 0.5 * smoothstep(0.5, 0.75, a.x * 0.5 + b.y * 0.5));
      float swell = a.x * 0.5 + b.y * 0.5; vec3 indoors = vec3(0.008, 0.032, 0.03) * (0.6 + 1.1 * swell) + vec3(0.02, 0.085, 0.072) * lamp + vec3(0.62, 0.4, 0.19) * uPower * (face * 1.1 + 0.16 * smoothstep(0.53, 0.66, swell) + 0.03);
      vec3 c = mix(indoors, night, uOpen) + vec3(1.0, 0.93, 0.8) * pow(max(dot(n, normalize(l + eye)), 0.0), 120.0) * lamp * 1.4;
      gl_FragColor = vec4(haze(film(c), far), 1.0);
      #include <colorspace_fragment>
    }`,
})));

const haloMat = (): THREE.PointsMaterial => once('halos', () => new THREE.PointsMaterial({ color: 0xffb45e, size: 26, map: soft(), transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));

// ---------------------------------------------------------------- putting surfaces together

class Skin {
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
    const from = this.pos.length / 3, c = Math.cos(q.yaw ?? 0), s = Math.sin(q.yaw ?? 0), ct = Math.cos(q.tip ?? 0), st = Math.sin(q.tip ?? 0);
    const put = (u: number, v: number, w: number, nu: number, nv: number, nw: number): number => {
      const turn = (a: number, b: number, e: number): [number, number, number] => { const y = b * ct - e * st, z = b * st + e * ct; return [a * c + z * s, y, -a * s + z * c]; };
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
  mesh(): THREE.Mesh | null {
    if (!this.idx.length) return null;
    const g = new THREE.BufferGeometry();
    for (const [name, list, n] of [['position', this.pos, 3], ['normal', this.nor, 3], ['tint', this.tint, 3], ['glow', this.glow, 3], ['kind', this.kind, 2]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
    g.setIndex(this.idx);
    g.computeBoundingSphere();
    return new THREE.Mesh(g, plateMat());
  }
}

/** From `a` to `b` in steps of no more than `size`, stopping at each of the `cuts`. */
function marks(a: number, b: number, cuts: number[], size: number): number[] {
  const stops = [a, ...cuts.filter((c) => c > a + 0.01 && c < b - 0.01).sort((p, q) => p - q), b], out = [a];
  for (let i = 1; i < stops.length; i++) { const p = stops[i - 1], q = stops[i], n = Math.max(1, Math.ceil((q - p) / size)); if (q - p > 0.01) for (let k = 1; k <= n; k++) out.push(p + ((q - p) * k) / n); }
  return out;
}

export class Aboard {
  /** The world's own measure: the sea, and the lifebelts. */
  readonly root = new THREE.Group();
  readonly gems: Gem[] = [];
  /** The ship, tilted as she is. */
  private hull = new THREE.Group();
  private jobs: Job[] = [];
  private blocks: { mesh: THREE.Object3D; at: V3; r: number; outside: boolean }[] = [];
  private looked = 0;
  private sea: THREE.Mesh;
  private afloat = new THREE.Group();
  private pools: { mesh: THREE.Mesh; room: Room }[] = [];
  private spin: THREE.Object3D[] = [];
  private dust: THREE.Points;
  private shine = new Map<string, Lamp[]>();

  constructor(readonly rock: Liner, rnd: () => number) {
    this.hull.matrixAutoUpdate = false;
    this.hull.matrix.copy(rock.tilt);
    for (const l of rock.lamps) this.shine.set(l.room, [...(this.shine.get(l.room) ?? []), l]);
    this.layBelts(rnd);
    this.plan();
    this.sea = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000).rotateX(-Math.PI / 2), seaMat(false));
    this.sea.frustumCulled = false;
    this.launch(rnd);
    for (const s of SHEETS) {
      const sheet = new THREE.Mesh(new THREE.CylinderGeometry(s.wide * 0.8, s.wide * 0.9, s.y1 - s.y0, 16, 1, true, -0.7, 1.4), fallMat());
      sheet.position.set(s.x - Math.sin(s.turn) * s.wide * 0.8, (s.y0 + s.y1) / 2, -s.s - Math.cos(s.turn) * s.wide * 0.8);
      sheet.rotation.y = s.turn;
      this.hull.add(sheet);
    }
    for (const r of rock.rooms) if (r.wet) {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(r.x1 - r.x0 + 1, r.s1 - r.s0 + 1).rotateX(-Math.PI / 2), seaMat(true));
      this.pools.push({ mesh, room: r });
      this.root.add(mesh);
    }
    this.dust = makeDust(rnd);
    this.root.add(this.hull, this.sea, this.afloat, this.dust);
  }

  private lights(room: string): Lamp[] { return this.shine.get(room) ?? []; }

  /** What lights up a place, for the aircraft in it. */
  lit(p: V3, out: THREE.Color): THREE.Color {
    out.setRGB(0, 0, 0);
    const q = this.rock.local(p, T), room = this.rock.within(q.x, q.y, q.z)?.id ?? 'out';
    for (const l of this.lights(room)) {
      const d = Math.hypot(l.x - q.x, l.y - q.y, l.z - q.z);
      if (d < l.far) { const e = (1 - d / l.far) ** 2 * ship.uPower.value; out.r += l.r * e; out.g += l.g * e; out.b += l.b * e; }
    }
    return out;
  }

  carve(q: number, ms: number): void {
    const end = performance.now() + ms;
    while (this.jobs.length && (this.jobs[0].q < q || performance.now() < end)) this.jobs.shift()!.run();
  }
  get left(): number { return this.jobs.length; }

  cull(p: V3, open: number): void {
    const n = Math.ceil(this.blocks.length / 10);
    for (let i = 0; i < n; i++) {
      const b = this.blocks[(this.looked = (this.looked + 1) % this.blocks.length)];
      b.mesh.visible = b.outside ? open > 0.02 : b.at.distanceTo(p) < 560 + b.r;
    }
  }
  private block(mesh: THREE.Mesh | null, outside = false): void {
    if (!mesh) return;
    const b = mesh.geometry.boundingSphere!;
    mesh.matrixAutoUpdate = false;
    this.blocks.push({ mesh, at: b.center.clone().applyMatrix4(this.rock.tilt), r: b.radius, outside });
    this.hull.add(mesh);
  }

  // -------------------------------------------------------------- what is built, and when

  private plan(): void {
    const { rock } = this, all = rock.steps.map((s) => ({ q: s.q, at: rock.local(s.at, V()) }));
    /** When one first comes by. */
    const when = (x: number, y: number, z: number, r: number): number => { let q = Infinity; for (const s of all) if (s.q < q && Math.hypot(s.at.x - x, s.at.y - y, s.at.z - z) < r) q = s.q; return q === Infinity ? 3000 : q; };
    const first = new Map<string, number>();
    for (const r of rock.rooms) { let q = Infinity; for (const s of all) if (s.q < q && s.at.x > r.x0 && s.at.x < r.x1 && s.at.y > r.y0 && s.at.y < r.y1 && -s.at.z > r.s0 && -s.at.z < r.s1) q = s.q; first.set(r.id, q === Infinity ? 1100 : q); }
    for (const r of rock.rooms) for (let face = 0; face < 6; face++) this.jobs.push({ q: first.get(r.id)! - 160, run: () => this.wall(r, face) });
    const lots = new Map<string, { q: number; room: string; list: Piece[] }>();
    for (const p of rock.pieces) {
      const room = rock.within(p.x, p.y, p.z)?.id ?? 'out', key = `${room}/${Math.floor(p.z / (room === 'out' ? 700 : 110))}`, lot = lots.get(key) ?? { q: room === 'out' ? -1 : first.get(room)! - 160, room, list: [] };
      lot.list.push(p);
      lots.set(key, lot);
    }
    for (const lot of lots.values()) this.jobs.push({ q: lot.q, run: () => { const skin = new Skin(); skin.lamps = this.lights(lot.room); for (const p of lot.list) skin.piece(p); this.block(skin.mesh(), lot.room === 'out'); this.halos(lot.list.filter((p) => p.look === 'lamp' && p.t === 'ball')); } });
    for (const m of rock.movers) this.jobs.push({ q: Math.min(first.get(m.room)!, when(m.x, m.y, m.z, 60)) - 160, run: () => this.mover(m) });
    this.jobs.push({ q: -1, run: () => this.sides() }, { q: -1, run: () => this.funnels() }, { q: first.get('turbine')! - 160, run: () => this.flue() });
    this.jobs.sort((a, b) => a.q - b.q);
  }

  /** A soft glow round each of these lamps, all in one go. */
  private halos(lamps: Piece[]): void {
    if (!lamps.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(lamps.flatMap((p) => [p.x, p.y, p.z]), 3));
    g.computeBoundingSphere();
    const points = new THREE.Points(g, haloMat()), b = g.boundingSphere!;
    points.matrixAutoUpdate = false;
    this.blocks.push({ mesh: points, at: b.center.clone().applyMatrix4(this.rock.tilt), r: b.radius, outside: false });
    this.hull.add(points);
  }

  private mover(m: Mover): void {
    const skin = new Skin();
    skin.lamps = this.lights(m.room); skin.ox = m.x; skin.oy = m.y; skin.oz = m.z;
    for (const p of m.pieces) skin.piece(p);
    const mesh = skin.mesh()!;
    mesh.matrixAutoUpdate = false;
    mesh.matrix = m.now; // the ship keeps it where it is now
    m.now.makeTranslation(m.x, m.y, m.z);
    this.blocks.push({ mesh, at: V(m.x, m.y, m.z).applyMatrix4(this.rock.tilt), r: mesh.geometry.boundingSphere!.radius + 20, outside: false });
    this.hull.add(mesh);
  }

  /** One side of a room, left open wherever another room begins. Faces 0 to 5: x, y and z, low and high. */
  private wall(r: Room, face: number): void {
    const { rock } = this, axis = face >> 1, high = face & 1, lo = [r.x0, r.y0, -r.s1], hi = [r.x1, r.y1, -r.s0], i = (axis + 1) % 3, j = (axis + 2) % 3, level = high ? hi[axis] : lo[axis], n = [0, 0, 0];
    n[axis] = high ? -1 : 1;
    const others = rock.rooms.filter((o) => o !== r).map((o) => ({ lo: [o.x0, o.y0, -o.s1], hi: [o.x1, o.y1, -o.s0] })).filter((o) => o.lo[axis] < level && o.hi[axis] > level);
    const cuts = (k: number): number[] => [...others.flatMap((o) => [o.lo[k], o.hi[k]]), ...(k === 1 && r.id === 'hatch' ? [WELL] : [])];
    const us = marks(lo[i], hi[i], cuts(i), 9), vs = marks(lo[j], hi[j], cuts(j), 9), skin = new Skin(), coat = axis === 1 ? (high ? r.roof : r.floor) : r.wall;
    skin.lamps = this.lights(r.id);
    skin.coat(coat[0], coat[1]);
    const at = new Int32Array(us.length * vs.length).fill(-1), corner = (a: number, b: number): number => {
      const o = a * vs.length + b;
      if (at[o] < 0) { const p = [0, 0, 0]; p[axis] = level; p[i] = us[a]; p[j] = vs[b]; at[o] = skin.put(p[0], p[1], p[2], n[0], n[1], n[2], clamp(-rock.shell(p[0] + n[0] * 7, p[1] + n[1] * 7, p[2] + n[2] * 7) / 6, 0.25, 1)); }
      return at[o];
    };
    for (let a = 1; a < us.length; a++) for (let b = 1; b < vs.length; b++) {
      const u = (us[a] + us[a - 1]) / 2, v = (vs[b] + vs[b - 1]) / 2, p = [0, 0, 0];
      p[axis] = level; p[i] = u; p[j] = v;
      if (others.some((o) => u > o.lo[i] && u < o.hi[i] && v > o.lo[j] && v < o.hi[j]) || rock.hull(p[0], p[1], p[2]) > 0) continue;
      skin.quad(corner(a - 1, b - 1), corner(a - 1, b), corner(a, b - 1), corner(a, b));
    }
    this.block(skin.mesh());
  }

  /** Her sides and decks from outside. */
  private sides(): void {
    const skin = new Skin(), steps = marks(0, LONG, [400, 466, 612, 700, 2490], 20);
    skin.lamps = this.lights('out');
    for (let k = 1; k < steps.length; k++) {
      const a = steps[k - 1], b = steps[k], top = deckAt((a + b) / 2), wa = beam(a), wb = beam(b);
      skin.coat('hull', 0xffffff);
      const hs = marks(0, top, [105, WELL], 24);
      for (const q of [-1, 1]) {
        const l = Math.hypot(b - a, wb - wa), nx = (q * (b - a)) / l, nz = (wb - wa) / l;
        for (let h = 1; h < hs.length; h++) skin.quad(skin.put(q * wa, hs[h - 1], -a, nx, 0, nz), skin.put(q * wa, hs[h], -a, nx, 0, nz), skin.put(q * wb, hs[h - 1], -b, nx, 0, nz), skin.put(q * wb, hs[h], -b, nx, 0, nz));
      }
      skin.coat('planks', 0x9c7a50);
      const line = (w: number): number[] => (w > 60 ? [-w, -(w + 36) / 2, -36, 0, 36, (w + 36) / 2, w] : [-w, -w * 0.7, -w * 0.3, 0, w * 0.3, w * 0.7, w]), la = line(wa), lb = line(wb);
      for (let i = 1; i < la.length; i++) {
        if (a >= 466 && b <= 612 && Math.abs((lb[i] + lb[i - 1]) / 2) < 36) continue; // the hatch
        skin.quad(skin.put(la[i - 1], top, -a, 0, 1, 0), skin.put(la[i], top, -a, 0, 1, 0), skin.put(lb[i - 1], top, -b, 0, 1, 0), skin.put(lb[i], top, -b, 0, 1, 0));
      }
      // A rail along the edge.
      skin.coat('plain', 0xe9e5da);
      for (const q of [-1, 1]) for (const h of [5, 10]) skin.quad(skin.put(q * wa, top + h, -a, -q, 0, 0), skin.put(q * wa, top + h + 0.8, -a, -q, 0, 0), skin.put(q * wb, top + h, -b, -q, 0, 0), skin.put(q * wb, top + h + 0.8, -b, -q, 0, 0));
    }
    skin.coat('hull', 0xffffff);
    for (const [s, y0, y1, n] of [[400, WELL, FORE, -1], [700, WELL, BOAT, 1], [2490, FORE, BOAT, -1], [LONG, 0, FORE, -1]]) {
      const w = beam(s), xs = marks(-w, w, [], 24), hs = marks(y0, y1, [], 24);
      for (let i = 1; i < xs.length; i++) for (let h = 1; h < hs.length; h++) skin.quad(skin.put(xs[i - 1], hs[h - 1], -s, 0, 0, n), skin.put(xs[i - 1], hs[h], -s, 0, 0, n), skin.put(xs[i], hs[h - 1], -s, 0, 0, n), skin.put(xs[i], hs[h], -s, 0, 0, n));
    }
    this.block(skin.mesh(), true);
  }

  /** A round wall that leans aft; `n` is 1 from outside and -1 from inside. */
  private tube(skin: Skin, s: number, h0: number, h1: number, r: number, n: 1 | -1): void {
    const N = 48, hs = marks(h0, h1, [], 12);
    let last: number[] = [];
    for (const h of hs) {
      const mid = s + (h - h0) * SHAFT.lean, ring = Array.from({ length: N + 1 }, (_, i) => { const a = (i / N) * 6.28319; return skin.put(Math.cos(a) * r, h, -mid + Math.sin(a) * r, Math.cos(a) * n, 0, Math.sin(a) * n); });
      if (last.length) for (let i = 0; i < N; i++) skin.quad(last[i], last[i + 1], ring[i], ring[i + 1]);
      last = ring;
    }
  }
  private funnels(): void {
    const skin = new Skin(), R = SHAFT.r + RIMS, cap = TOP - 36;
    skin.lamps = this.lights('out');
    for (const [i, s] of FUNNELS.entries()) {
      const up = (h: number): number => s + (h - BOAT) * SHAFT.lean;
      this.tube(skin.coat('steel', 0xc08442), s, BOAT, cap, R, 1);
      this.tube(skin.coat('steel', 0x1c1b1c), up(cap), cap, TOP, R, 1);
      const inner = i === 3 ? SHAFT.r : 0, N = 48; // only the fourth one is open
      skin.coat('steel', 0x1c1b1c);
      for (let k = 0; k < N; k++) { const p = (q: number, r: number): number => skin.put(Math.cos((q / N) * 6.28319) * r, TOP, -up(TOP) + Math.sin((q / N) * 6.28319) * r, 0, 1, 0); skin.quad(p(k, R), p(k + 1, R), p(k, inner), p(k + 1, inner)); }
      for (const q of [-1, 1]) skin.piece({ t: 'cyl', x: q * 14, y: (BOAT + TOP) / 2 + 10, z: -up((BOAT + TOP) / 2) + 42, a: 2, b: 90, c: 2, tip: -Math.atan(SHAFT.lean), look: 'brass', color: 0xb58a3e });
    }
    // Rigging, from mast to mast over the funnels.
    for (const [x0, y0, s0, x1, y1, s1] of [[0, 430, 378, 0, 462, 2392], [0, 430, 378, 0, FORE, 20], [0, 462, 2392, 0, FORE, 2680], [0, 400, 378, 60, WELL, 520], [0, 400, 378, -60, WELL, 520]]) {
      const a = V(x0, y0, -s0), d = V(x1, y1, -s1).sub(a), side = V(d.z, 0, -d.x).normalize().multiplyScalar(0.45);
      skin.coat('plain', 0x2a2a2c);
      for (const n of [1, -1]) { const p = (k: number, e: number): number => skin.put(a.x + d.x * k + side.x * e, a.y + d.y * k, a.z + d.z * k + side.z * e, 0, n, 0); skin.quad(p(0, -1), p(0, 1), p(1, -1), p(1, 1)); }
    }
    this.block(skin.mesh(), true);
  }
  private flue(): void {
    const skin = new Skin(), from = 160;
    skin.lamps = Array.from({ length: 6 }, (_, i) => { const h = 190 + i * 52; return { x: i % 2 ? 24 : -24, y: h, z: -(SHAFT.s + (h - SHAFT.h0) * SHAFT.lean), r: 1.1, g: 0.62, b: 0.28, far: 74, room: 'flue' }; });
    this.tube(skin.coat('rust', 0x6a5f55), SHAFT.s + (from - SHAFT.h0) * SHAFT.lean, from, TOP, SHAFT.r, -1);
    for (const l of skin.lamps) skin.piece({ t: 'ball', x: l.x * 1.44, y: l.y, z: l.z, a: 2, b: 2, c: 2, look: 'lamp', color: 0xffc98a });
    this.block(skin.mesh(), false);
    this.halos(skin.lamps.map((l) => ({ t: 'ball', x: l.x * 1.44, y: l.y, z: l.z, a: 2, b: 2, c: 2, look: 'lamp', color: 0 })));
  }

  /** The boats, with everybody in them, well clear of the ship. */
  private launch(rnd: () => number): void {
    const skin = new Skin();
    for (let i = 0; i < 14; i++) {
      const q = i % 2 ? 1 : -1, x = q * (290 + rnd() * 330), z = -(i * 190 - 120 + rnd() * 90), yaw = rnd() * 6.28;
      skin.lamps = [{ x, y: 22, z, r: 1.6, g: 1, b: 0.45, far: 70, room: '' }];
      skin.piece({ t: 'ball', x, y: 3, z, a: 13, b: 9, c: 44, yaw, look: 'planks', color: 0xe9e2d0 });
      skin.piece({ t: 'box', x, y: 11, z, a: 8, b: 1.4, c: 30, yaw, look: 'planks', color: 0x6a4a2c });
      for (let k = -4; k <= 4; k++) for (const w of [-4, 4]) { const u = w * Math.cos(yaw) + k * 6.4 * Math.sin(yaw), v = -w * Math.sin(yaw) + k * 6.4 * Math.cos(yaw), color = [0x2f4454, 0x5a4632, 0x6b2f2a, 0x3b3f45, 0x4f5b46][(k + 4 + w + i) % 5 | 0] ?? 0x3b3f45; skin.piece({ t: 'cyl', x: x + u, y: 15, z: z + v, a: 2, b: 4, c: 2, r1: 1.5, look: 'cloth', color }); skin.piece({ t: 'ball', x: x + u, y: 21, z: z + v, a: 1.5, b: 1.8, c: 1.5, look: 'cloth', color: [0xe8c4a0, 0xb98a62, 0xf0d2b4][(k + 9 + i) % 3] }); }
      skin.piece({ t: 'ball', x, y: 27, z, a: 1.5, b: 2, c: 1.5, look: 'lamp', color: 0xffd9a0 });
      const ring = makeHalo(0xffc070, 26, 0.7);
      ring.position.set(x, 27, z);
      this.afloat.add(ring);
    }
    this.afloat.add(skin.mesh()!);
  }

  /** Lifebelts for the taking: most of them on the way, some of them off it. */
  private layBelts(rnd: () => number): void {
    const { rock } = this, p = V(), paint = once('belt', () => new THREE.MeshPhongMaterial({ vertexColors: true, emissive: 0x4a3a30, specular: 0x888888, shininess: 30, fog: false }));
    for (const w of rock.ways) {
      const every = w.id === 'sea' ? 24 : w.id === 'bath' || w.id === 'galley' ? 5 : w.id === 'out' ? 12 : 9;
      for (let i = w.from + 7; i < w.to - 2; i += every) {
        const s = rock.steps[i];
        if (w.id === 'out' && s.q > rock.length - 40) continue;
        for (let n = 0; n < 24; n++) {
          const wide = rnd() < 0.65 ? 2.5 : Math.min(s.r * 0.7, 18) * (1 - n / 30);
          p.copy(s.safe).add(V((rnd() - 0.5) * 2 * wide, (rnd() - 0.5) * 1.3 * wide, (rnd() - 0.5) * wide));
          const q = rock.local(p, T);
          if (rock.at(p.x, p.y, p.z) > -5 || rock.movers.some((m) => m.reach.some((r) => Math.hypot(Math.max(0, Math.abs(q.x - r.x) - r.a), Math.max(0, Math.abs(q.y - r.y) - r.b), Math.max(0, Math.abs(q.z - r.z) - r.c)) < 4))) continue;
          const mesh = new THREE.Group(), ring = new THREE.Mesh(BELT, paint);
          mesh.add(ring, makeHalo(0xffc98a, 13, 0.2));
          mesh.position.copy(p);
          this.spin.push(ring);
          this.root.add(mesh);
          this.gems.push({ at: p.clone(), mesh, taken: false, step: s });
          break;
        }
      }
    }
  }

  update(dt: number, p: V3, eye: V3): void {
    cave.uTime.value += dt;
    haloMat().opacity = 0.6 * ship.uPower.value;
    for (const s of this.spin) s.rotation.y += dt * 1.8;
    for (const g of this.gems) g.mesh.visible = !g.taken && g.at.distanceToSquared(p) < 360 * 360;
    this.sea.position.set(p.x, this.rock.sea, p.z);
    this.afloat.position.y = this.rock.sea + Math.sin(cave.uTime.value * 0.8) * 0.8;
    for (const { mesh, room: r } of this.pools) {
      this.rock.world((r.x0 + r.x1) / 2, r.y0 + 4, (r.s0 + r.s1) / 2, mesh.position).setY(this.rock.pool(r));
      mesh.visible = mesh.position.y > this.rock.sea && mesh.position.distanceTo(p) < 620;
    }
    blowDust(this.dust, eye);
  }
}

const T = V();
/** White with red bands, as they hang on every ship. */
const BELT = ((): THREE.BufferGeometry => {
  const g = new THREE.TorusGeometry(2, 0.72, 12, 40), p = g.getAttribute('position'), col = new Float32Array(p.count * 3), white = new THREE.Color(0xfff6e6), red = new THREE.Color(0xc4200f);
  for (let i = 0; i < p.count; i++) { const a = ((Math.atan2(p.getY(i), p.getX(i)) / 6.28319 + 1.125) * 4) % 1, c = a < 0.34 ? red : white; col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.userData.shared = true;
  return g;
})();
export const title = (zone: string): string => NAMES[zone as Zone];
