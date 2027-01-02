import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Place } from '../inside';
import { cave, grain, makeHalo, type Gem, type Job } from './cavern';
import { CORE, HALL, MID, MOUTH, MOUTHS, R, SPOTS, type Burst, type Flame, type Furnace, type Rock } from './furnace';
import { once } from './surfaces';

/** What the sun looks like, over it and inside: plasma, arches and jets of fire, rocks, ice, and home far away. */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { clamp, smoothstep } = THREE.MathUtils;
const f1 = (v: number): string => v.toFixed(1), v3 = (v: V3): string => `vec3(${f1(v.x)}, ${f1(v.y)}, ${f1(v.z)})`;

/** Colour by heat, from cinders to white; all that burns is coloured with this. */
const FIRE = `uniform float uTime; uniform sampler2D uGrain; const vec3 MID = ${v3(MID)}; const float R = ${f1(R)};
  vec3 heat(float t){ vec3 c = mix(vec3(0.012, 0.003, 0.002), vec3(0.42, 0.035, 0.006), smoothstep(0.0, 0.3, t)); c = mix(c, vec3(0.98, 0.24, 0.018), smoothstep(0.24, 0.55, t)); c = mix(c, vec3(1.0, 0.6, 0.13), smoothstep(0.52, 0.8, t)); return mix(c, vec3(1.0, 0.94, 0.74), smoothstep(0.78, 1.05, t)); }
  vec4 tri(vec3 p, vec3 w){ return texture2D(uGrain, p.zy) * w.x + texture2D(uGrain, p.xz) * w.y + texture2D(uGrain, p.xy) * w.z; }
  vec3 sides(vec3 n){ vec3 w = n * n; w *= w; return w / (w.x + w.y + w.z); }`;

/** The surface of the sun and the walls of its tunnels: one stuff, which changes on the way down. */
const plasmaMat = (net: boolean): THREE.ShaderMaterial => once(`plasma ${net}`, () => (grain(), new THREE.ShaderMaterial({
  uniforms: cave,
  vertexShader: `${net ? 'attribute float nook;' : ''} varying vec3 vW, vN; varying float vNook; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; vNook = ${net ? 'nook' : '1.0'}; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vW, vN; varying float vNook; ${FIRE}
    const mat3 TURN = mat3(0.8, 0.36, -0.48, -0.6, 0.48, -0.64, 0.0, 0.8, 0.6);
    void main(){
      float gate = min(distance(vW, ${v3(MOUTHS[0])}), distance(vW, ${v3(MOUTHS[1])})), high = distance(vW, MID) - R;
      ${net ? `if (high > -3.0 && gate > ${f1(MOUTH)}) discard;` : `if (gate < ${f1(MOUTH)}) discard;`}
      vec3 n = normalize(vN), w = sides(n), eye = cameraPosition - vW; float far = length(eye), T = uTime; eye /= far;
      float deep = clamp(-high / (R - ${f1(HALL)}), 0.0, 1.0), top = smoothstep(-34.0, -4.0, high), rim = pow(1.0 - max(dot(n, eye), 0.0), 3.0);
      vec3 flow = vec3(T * 0.011, -T * 0.008, T * 0.006); float slow = tri(vW / 390.0 + flow * 0.4, w).a; vec3 p = vW + (slow - 0.5) * 13.0;
      float a = tri(p / 88.0 + flow, w).b, b = tri(p / 31.0 - flow * 1.7, w).b, c = tri(p / 11.0 + flow * 2.6, w).b, near = 1.0 - smoothstep(60.0, 420.0, far);
      // Outside: bright cells with dark lanes between them, and the spots.
      float g = a * 0.55 + b * 0.45; if (far > 260.0) g = mix(g, tri(TURN * vW / 233.0 + flow, w).b * 0.5 + tri(TURN * vW.zxy / 571.0 - flow * 0.5, w).b * 0.5, smoothstep(260.0, 900.0, far));
      float face = 0.56 - 0.25 * smoothstep(0.47, 0.72, g) + 0.16 * (0.5 - c) * near + 0.3 * (slow - 0.5) + 0.1 * smoothstep(0.55, 0.3, a);
      vec4 spot[${SPOTS.length}]; ${SPOTS.map(([at, r], i) => `spot[${i}] = vec4(${v3(at)}, ${f1(r)});`).join(' ')}
      for (int i = 0; i < ${SPOTS.length}; i++) {
        vec3 o = vW - spot[i].xyz; float d = length(o) / spot[i].w + (b - 0.5) * 0.12; if (d > 1.25) continue;
        vec3 up = normalize(spot[i].xyz - MID), e1 = normalize(cross(up, vec3(0.31, 0.2, 0.93))), e2 = cross(up, e1); float turn = atan(dot(o, e1), dot(o, e2)) / 6.28318, thread = texture2D(uGrain, vec2(turn * 5.0, d * 0.35 - T * 0.012)).b;
        face = mix(mix(0.05 + 0.1 * a, 0.2 + 0.46 * smoothstep(0.3, 0.7, thread), smoothstep(0.42, 0.56, d)), face, smoothstep(0.86, 1.06, d));
      }
      // Inside: dark crust with light in its cracks, hotter and hotter further down.
      float crack = smoothstep(0.53, 0.78, a * 0.55 + b * 0.45), fine = smoothstep(0.55, 0.8, b * 0.4 + c * 0.6) * near, wall = mix(0.09, 0.36, pow(deep, 0.9)) + crack * mix(0.42, 0.28, deep) + fine * 0.14 + 0.16 * (slow - 0.5) + rim * 0.1;
      wall *= 0.5 + 0.5 * vNook;
      vec3 o = heat(mix(wall, face, top)); o += heat(0.5) * rim * 0.25 * top;
      vec3 air = mix(heat(mix(0.2, 0.55, deep)), heat(0.5), top); float k = far * mix(mix(0.0011, 0.0023, deep), 0.00016, top);
      gl_FragColor = vec4(mix(o, air, 1.0 - exp(-k * k)), 1.0);
      #include <colorspace_fragment>
    }`,
})));

/** Ropes of fire: bright strands that twist and run. The second coat round them is only light. */
const ropeMat = (glow: boolean): THREE.ShaderMaterial => once(`rope ${glow}`, () => (grain(), new THREE.ShaderMaterial({
  uniforms: cave, ...(glow ? { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } : {}),
  vertexShader: `attribute float fat; varying vec3 vW, vN; varying vec2 vUv; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position + normal * fat * ${glow ? '1.5' : '0.0'}, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vW, vN; varying vec2 vUv; ${FIRE}
    void main(){ vec3 n = normalize(vN), eye = cameraPosition - vW; float far = length(eye), face = abs(dot(n, eye / far)); vec2 q = vec2(vUv.x / 210.0 - uTime * 0.05, vUv.y);
      float a = texture2D(uGrain, q * vec2(1.0, 1.0) + vec2(0.0, q.x * 2.0)).b, b = texture2D(uGrain, q * vec2(2.3, 3.0) - vec2(uTime * 0.07, q.x * 3.0)).b;
      ${glow ? `float e = pow(face, 4.0) * (0.4 + 0.7 * smoothstep(0.3, 0.75, a * 0.6 + b * 0.4)); gl_FragColor = vec4(vec3(0.9, 0.2, 0.02) * e * e * 0.55, 1.0);`
        : `float strand = smoothstep(0.34, 0.7, a * 0.5 + b * 0.5); vec3 o = heat(0.4 + 0.5 * strand * face - 0.16 * pow(1.0 - face, 1.3) + 0.17 * smoothstep(R, R - 80.0, distance(vW, MID))); gl_FragColor = vec4(mix(o, heat(0.55), 1.0 - exp(-far * far * 0.0000012)), 1.0);`}
      #include <colorspace_fragment>
    }`,
})));

/** Rocks are lit by the sun from wherever it is, and by all sides inside it. */
const rockMat = (): THREE.ShaderMaterial => once('cinder', () => (grain(), new THREE.ShaderMaterial({
  uniforms: cave, vertexColors: true,
  vertexShader: `varying vec3 vW, vN, vL, vM; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; vL = position; vM = normal; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `varying vec3 vW, vN, vL, vM; ${FIRE}
    void main(){ vec3 w = sides(normalize(vM)), n = normalize(vN), to = MID - vW, eye = normalize(cameraPosition - vW); float d = length(to), g = tri(vL * 0.55, w).b, h = tri(vL * 1.7, w).b, in_ = 1.0 - smoothstep(R - 60.0, R + 10.0, d);
      n = normalize(n + (vec3(tri(vL * 0.9, w).xy, g) - 0.5) * 0.7); vec3 c = vec3(0.2, 0.165, 0.14) * (0.45 + 0.75 * g + 0.4 * h); float lit = max(dot(n, to / d), 0.0), rim = pow(1.0 - max(dot(n, eye), 0.0), 3.0), power = mix(1.0, 0.55, smoothstep(R, R * 2.2, d));
      vec3 o = c * (vec3(1.0, 0.55, 0.22) * (lit * 3.2 * power + in_ * 1.6) + vec3(0.1, 0.14, 0.2) * (0.6 + 0.4 * n.y)) + heat(0.5) * rim * (0.12 + 0.35 * lit * power + 0.4 * in_);
      gl_FragColor = vec4(1.0 - exp(-o * 1.3), 1.0);
      #include <colorspace_fragment>
    }`,
})));

/** The sky: stars all round, and the glow at the edge of the sun with rays in it. */
const coronaMat = (): THREE.ShaderMaterial => once('corona', () => (grain(), new THREE.ShaderMaterial({
  uniforms: cave, side: THREE.BackSide, depthWrite: false,
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `varying vec3 vW; ${FIRE}
    float hash(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    void main(){ vec3 dir = normalize(vW - cameraPosition), c = MID - cameraPosition; float D = length(c), on = dot(dir, c); vec3 side = dir * on - c, u = side / max(length(side), 1.0);
      float ray = texture2D(uGrain, u.xy * 0.43 + u.z * 0.2 + 0.1).a * 0.6 + texture2D(uGrain, u.yx * 1.3 + uTime * 0.0016).b * 0.5, k = exp(-max(acos(clamp(on / D, -1.0, 1.0)) - asin(min(R / D, 1.0)), 0.0) * mix(10.0, 3.6, ray));
      float e = k * (0.5 + 0.75 * ray); vec3 o = vec3(1.0, 0.33, 0.06) * e * e * 0.95 + vec3(1.0, 0.8, 0.5) * pow(k, 9.0) * 0.4;
      for (int i = 0; i < 2; i++) { vec3 q = dir * (i == 0 ? 120.0 : 260.0), id = floor(q); float h = hash(id + float(i) * 7.0); o += mix(vec3(1.0, 0.85, 0.66), vec3(0.75, 0.88, 1.0), fract(h * 91.0)) * step(0.985, h) * smoothstep(0.42, 0.04, length(fract(q) - 0.5)) * (i == 0 ? 0.9 : 0.4) * (1.0 - min(e * 2.5, 1.0)); }
      gl_FragColor = vec4(o + vec3(0.0012, 0.002, 0.0035), 1.0);
      #include <colorspace_fragment>
    }`,
})));

const coreMat = (): THREE.ShaderMaterial => once('core', () => (grain(), new THREE.ShaderMaterial({
  uniforms: cave,
  vertexShader: 'varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `varying vec3 vW, vN; ${FIRE}
    void main(){ vec3 n = normalize(vN), w = sides(n), q = vW / 130.0; float a = tri(q + uTime * 0.03, w).b, b = tri(q * 2.7 - uTime * 0.05, w).b, rim = pow(1.0 - max(dot(n, normalize(cameraPosition - vW)), 0.0), 2.0);
      gl_FragColor = vec4(heat(1.08 - 0.4 * smoothstep(0.46, 0.74, a * 0.6 + b * 0.4) - rim * 0.34), 1.0);
      #include <colorspace_fragment>
    }`,
})));

const earthMat = (): THREE.ShaderMaterial => once('home', () => (grain(), new THREE.ShaderMaterial({
  uniforms: cave,
  vertexShader: 'varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `varying vec3 vW, vN; ${FIRE}
    void main(){ vec3 n = normalize(vN), w = sides(n), eye = normalize(cameraPosition - vW); float s = sin(uTime * 0.01), c = cos(uTime * 0.01); vec3 p = vec3(n.x * c - n.z * s, n.y, n.x * s + n.z * c);
      float land = smoothstep(0.5, 0.53, tri(p * 0.42 + 0.2, w).a), cloud = smoothstep(0.52, 0.72, tri(p * vec3(0.7, 1.3, 0.7) + 0.6, w).b * 0.6 + tri(p * 0.5, w).a * 0.42), ice = smoothstep(0.86, 0.92, abs(n.y) + (tri(p, w).b - 0.5) * 0.1), lit = max(dot(n, normalize(MID - vW)), 0.0), rim = pow(1.0 - max(dot(n, eye), 0.0), 2.5);
      vec3 o = mix(vec3(0.015, 0.09, 0.26), mix(vec3(0.07, 0.2, 0.05), vec3(0.35, 0.27, 0.13), tri(p * 1.1, w).a), land); o = mix(o, vec3(0.85), max(ice, cloud * 0.9)); gl_FragColor = vec4(o * (0.02 + 1.15 * lit) + vec3(0.16, 0.42, 0.75) * rim * (0.1 + lit), 1.0);
      #include <colorspace_fragment>
    }`,
})));
const iceMat = (): THREE.ShaderMaterial => once('ice crystal', () => new THREE.ShaderMaterial({
  uniforms: cave,
  vertexShader: 'varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `varying vec3 vW, vN; uniform float uTime; void main(){ vec3 n = normalize(vN), eye = normalize(cameraPosition - vW); float f = abs(dot(n, eye)), s = pow(max(dot(n, normalize(eye + vec3(0.3, 0.9, 0.2))), 0.0), 18.0);
      gl_FragColor = vec4(mix(vec3(0.5, 0.95, 1.0), vec3(0.03, 0.34, 0.5), f * 0.85) * (0.85 + 0.35 * n.y) + s * 0.9, 1.0);
      #include <colorspace_fragment>
    }`,
}));

// ---------------------------------------------------------------- shapes

const EDGES: [number, number][] = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
export const CELLS = 12;
const BLOCK = CELLS * 8;
/** One block of the walls, cut from the field. */
export function net(field: (x: number, y: number, z: number) => number, x0: number, y0: number, z0: number, SIZE = 8): THREE.BufferGeometry | null {
  const N = CELLS + 2, val = new Float32Array(N ** 3), id = (x: number, y: number, z: number): number => ((x + 1) * N + y + 1) * N + z + 1;
  let low = 0, high = 0;
  for (let x = -1; x <= CELLS; x++) for (let y = -1; y <= CELLS; y++) for (let z = -1; z <= CELLS; z++) { const v = (val[id(x, y, z)] = field(x0 + x * SIZE, y0 + y * SIZE, z0 + z * SIZE)); if (v < 0) low++; else high++; }
  if (!low || !high) return null;
  const at = new Int32Array(N ** 3).fill(-1), pos: number[] = [], nor: number[] = [], nook: number[] = [], idx: number[] = [], e = 2.5;
  for (let x = -1; x < CELLS; x++) for (let y = -1; y < CELLS; y++) for (let z = -1; z < CELLS; z++) {
    let sx = 0, sy = 0, sz = 0, cuts = 0;
    for (const [a, b] of EDGES) {
      const p = val[id(x + (a & 1), y + ((a >> 1) & 1), z + (a >> 2))], q = val[id(x + (b & 1), y + ((b >> 1) & 1), z + (b >> 2))];
      if (p < 0 === q < 0) continue;
      const t = p / (p - q);
      sx += (a & 1) + t * ((b & 1) - (a & 1)); sy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1)); sz += (a >> 2) + t * ((b >> 2) - (a >> 2)); cuts++;
    }
    if (!cuts) continue;
    const px = x0 + (x + sx / cuts) * SIZE, py = y0 + (y + sy / cuts) * SIZE, pz = z0 + (z + sz / cuts) * SIZE, u = field(px - e, py, pz) - field(px + e, py, pz), v = field(px, py - e, pz) - field(px, py + e, pz), w = field(px, py, pz - e) - field(px, py, pz + e), l = Math.hypot(u, v, w) || 1;
    at[id(x, y, z)] = pos.length / 3;
    pos.push(px, py, pz); nor.push(u / l, v / l, w / l);
    nook.push(clamp(-field(px + (u / l) * 16, py + (v / l) * 16, pz + (w / l) * 16) / 14, 0, 1));
  }
  for (let x = 0; x < CELLS; x++) for (let y = 0; y < CELLS; y++) for (let z = 0; z < CELLS; z++) {
    const here = val[id(x, y, z)] < 0;
    for (let d = 0; d < 3; d++) {
      const s = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], o = s[d], i = s[(d + 1) % 3], j = s[(d + 2) % 3];
      if (val[id(x + o[0], y + o[1], z + o[2])] < 0 === here) continue;
      const c = (p: number, q: number): number => at[id(x - p * i[0] - q * j[0], y - p * i[1] - q * j[1], z - p * i[2] - q * j[2])], a = c(1, 1), b = c(0, 1), e1 = c(0, 0), g = c(1, 0);
      if (here) idx.push(a, e1, b, a, g, e1); else idx.push(a, b, e1, a, e1, g);
    }
  }
  if (!idx.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('nook', new THREE.Float32BufferAttribute(nook, 1));
  g.setIndex(idx); g.computeBoundingSphere();
  return g;
}

/** A rope along a line of points, as thick at each as it says. */
export function rope(f: Pick<Flame, 'points' | 'r'>, sides = 12): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(f.points), n = f.points.length * 3, pos: number[] = [], nor: number[] = [], uv: number[] = [], fat: number[] = [], idx: number[] = [], long = curve.getLength(), on = V(), side = V(), up = V(), ref = V(0, 1, 0);
  curve.getTangent(0, on);
  if (Math.abs(on.y) > 0.9) ref.set(1, 0, 0);
  side.crossVectors(on, ref).normalize();
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = curve.getPoint(t), k = t * (f.r.length - 1), a = Math.min(f.r.length - 2, Math.floor(k)), full = f.r[a] + (f.r[a + 1] - f.r[a]) * (k - a), r = i === n && full < 2 ? 0.02 : full;
    curve.getTangent(t, on);
    side.addScaledVector(on, -side.dot(on)).normalize(); up.crossVectors(on, side);
    for (let j = 0; j <= sides; j++) {
      const q = (j / sides) * Math.PI * 2, c = Math.cos(q), s = Math.sin(q), nx = side.x * c + up.x * s, ny = side.y * c + up.y * s, nz = side.z * c + up.z * s;
      pos.push(p.x + nx * r, p.y + ny * r, p.z + nz * r); nor.push(nx, ny, nz); uv.push(t * long, j / sides); fat.push(r);
      if (i < n && j < sides) { const o = i * (sides + 1) + j; idx.push(o, o + 1, o + sides + 1, o + 1, o + sides + 2, o + sides + 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list, size] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['fat', fat, 1]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
  g.setIndex(idx); g.computeBoundingSphere();
  return g;
}
/** The same as four strands that wind round each other. */
function strands(f: Pick<Flame, 'points' | 'r'>, turns: number): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(f.points), n = f.points.length * 2, on = V(), side = V(), up = V(), ref = V(0, 1, 0), lines: V3[][] = [[], [], [], []], r: number[] = [];
  curve.getTangent(0, on);
  if (Math.abs(on.y) > 0.9) ref.set(1, 0, 0);
  side.crossVectors(on, ref).normalize();
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = curve.getPoint(t), k = t * (f.r.length - 1), a = Math.min(f.r.length - 2, Math.floor(k)), w = f.r[a] + (f.r[a + 1] - f.r[a]) * (k - a);
    curve.getTangent(t, on);
    side.addScaledVector(on, -side.dot(on)).normalize(); up.crossVectors(on, side);
    r.push(w);
    lines.forEach((l, j) => { const q = (j / 3) * Math.PI * 2 + t * turns, o = j < 3 ? w * (0.5 + 0.1 * Math.sin(i * 0.8 + j * 2)) : 0; l.push(p.clone().addScaledVector(side, Math.cos(q) * o).addScaledVector(up, Math.sin(q) * o)); });
  }
  const all = lines.map((points, j) => rope({ points, r: r.map((w) => w * (j < 3 ? 0.42 : 0.5)) }, 7)), g = mergeGeometries(all)!;
  for (const a of all) a.dispose();
  g.computeBoundingSphere();
  return g;
}
const keep = (g: THREE.BufferGeometry): THREE.BufferGeometry => { g.userData.shared = true; return g; };
const DOME = keep(new THREE.SphereGeometry(7000, 48, 32));
/** A jet, one long and one thick at the foot. It is stretched to what it is at the moment. */
const [JET, HAZE] = [false, true].map((glow) => {
  const n = 9, f = { points: Array.from({ length: n }, (_, i) => V(0, (i / (n - 1)) * 18, 0)), r: [1.45, 1.05, 0.95, 0.92, 0.86, 0.78, 0.66, 0.46, 0.04] }, g = glow ? rope({ points: f.points, r: [0.05, ...f.r.slice(1)] }) : strands(f, 7), u = g.getAttribute('uv');
  for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 7);
  return keep(g.scale(1, 1 / 18, 1));
});
const STONES = [1, 2, 3, 4].map((k) => {
  const ball = new THREE.IcosahedronGeometry(1, 4);
  ball.deleteAttribute('uv'); ball.deleteAttribute('normal');
  const g = mergeVertices(ball, 1e-4), p = g.getAttribute('position'), v = V(), pits = Array.from({ length: 7 }, (_, i) => ({ at: V(Math.sin(i * 2.4 + k), Math.cos(i * 1.7 + k * 2), Math.sin(i * 3.1 + k * 3)).normalize(), r: 0.24 + 0.2 * Math.abs(Math.sin(i * 5 + k)) }));
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let r = 1 + 0.16 * Math.sin(v.x * 3.1 + k) * Math.sin(v.y * 2.7 + k * 2) + 0.1 * Math.sin(v.z * 5.3 + v.x * 3 + k) + 0.05 * Math.sin(v.y * 11 + k) * Math.sin(v.x * 9);
    for (const q of pits) { const d = v.distanceTo(q.at) / q.r; if (d < 1.25) r += d < 1 ? -0.13 * (1 - d * d) + 0.03 : 0.03 * (1.25 - d) * 4; }
    v.multiply(V(1, 0.82 + 0.06 * k, 0.92)).multiplyScalar(r * 0.96);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return keep(g);
});
const ICE = keep(((): THREE.BufferGeometry => {
  const pos: number[] = [];
  const shard = (x: number, y: number, z: number, lean: number, turn: number, r: number, h: number): void => { const g = new THREE.CylinderGeometry(r * 0.72, r, h, 6, 1), tip = new THREE.ConeGeometry(r * 0.72, r * 1.5, 6), foot = new THREE.ConeGeometry(r, r * 1.5, 6).rotateX(Math.PI).translate(0, -h / 2 - r * 0.75, 0); for (const q of [g, tip.translate(0, h / 2 + r * 0.75, 0), foot]) pos.push(...(q.toNonIndexed().rotateZ(lean).rotateY(turn).translate(x, y, z).getAttribute('position').array as Float32Array)); };
  shard(0, 0, 0, 0.15, 0, 0.95, 3.4);
  for (let i = 0; i < 4; i++) shard(Math.cos(i * 1.57) * 0.9, -0.5, Math.sin(i * 1.57) * 0.9, -0.55, -i * 1.57, 0.5, 1.7);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
})());

// ---------------------------------------------------------------- all of it

const UP = V(0, 1, 0), T = V();

export class Blaze implements Place {
  readonly root = new THREE.Group();
  readonly gems: Gem[] = [];
  private jobs: Job[] = [];
  private parts: { mesh: THREE.Object3D; at: V3; r: number; far: number }[] = [];
  private looked = 0;
  private jets: { b: Burst; group: THREE.Group; fire: THREE.Mesh[]; halo: THREE.Object3D }[] = [];
  private stones: { k: Rock; group: THREE.Group; stone: THREE.Mesh }[] = [];
  private spin: THREE.Object3D[] = [];
  private sky = new THREE.Mesh(DOME, coronaMat());

  constructor(readonly sun: Furnace, rnd: () => number) {
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -50;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(R, 288, 144), plasmaMat(false)), core = new THREE.Mesh(new THREE.SphereGeometry(CORE, 64, 40), coreMat()), earth = new THREE.Mesh(new THREE.SphereGeometry(460, 64, 40), earthMat()), moon = new THREE.Mesh(STONES[0], rockMat());
    ball.position.copy(MID); core.position.copy(MID); earth.position.set(430, 470, -9900); moon.position.set(-330, 900, -9300); moon.scale.setScalar(70);
    this.root.add(this.sky, ball, core, earth, moon);
    this.part(core, MID, CORE, 1100);
    for (const f of sun.flames) this.fire(f);
    for (const b of sun.bursts) this.jet(b);
    for (const k of sun.rocks) this.stone(k);
    this.dig();
    this.strew(rnd);
  }

  private part(mesh: THREE.Object3D, at: V3, r: number, far: number): void { this.parts.push({ mesh, at, r, far }); this.root.add(mesh); }
  private fire(f: Flame): void {
    for (const glow of [false, true]) { const g = glow ? rope(f, 16) : strands(f, f.outside ? 9 : 5), b = g.boundingSphere!, m = new THREE.Mesh(g, ropeMat(glow)); m.renderOrder = glow ? 2 : 0; this.part(m, b.center, b.radius, f.outside ? 4000 : 620); }
  }
  private jet(b: Burst): void {
    const group = new THREE.Group(), fire = [false, true].map((glow) => { const m = new THREE.Mesh(glow ? HAZE : JET, ropeMat(glow)); m.renderOrder = glow ? 2 : 0; return m; }), halo = makeHalo(0xffb050, b.r * 9, 0.75);
    group.position.copy(b.a);
    group.quaternion.setFromUnitVectors(UP, b.way);
    halo.position.y = 9;
    group.add(...fire, halo);
    this.jets.push({ b, group, fire, halo });
    this.part(group, b.a.clone().addScaledVector(b.way, b.long / 2), b.long / 2, b.long > 120 ? 2200 : 560);
  }
  private stone(k: Rock): void {
    const group = new THREE.Group(), stone = new THREE.Mesh(STONES[k.kind], rockMat());
    stone.scale.setScalar(k.r);
    stone.rotation.set(k.phase * 9, k.phase * 23, 0);
    group.add(stone);
    if (k.hot) { // with a tail behind it
      const tail = new THREE.Group();
      for (const glow of [false, true]) { const m = new THREE.Mesh(glow ? HAZE : JET, ropeMat(glow)); m.scale.set(k.r * (glow ? 1 : 0.8), k.r * (glow ? 15 : 9), k.r * (glow ? 1 : 0.8)); m.renderOrder = glow ? 2 : 0; tail.add(m); }
      tail.quaternion.setFromUnitVectors(UP, k.a.clone().sub(k.b).normalize());
      group.add(tail, makeHalo(0xff9a3c, k.r * 9, 0.6));
    }
    group.position.copy(k.at);
    this.stones.push({ k, group, stone });
    this.root.add(group);
  }

  /** The tunnels and the two mouths, block by block, in the order in which one comes to them. */
  private dig(): void {
    const { sun } = this, when = new Map<string, number>(), mark = (at: V3, r: number, q: number): void => {
      const lo = (v: number): number => Math.floor((v - r) / BLOCK), hi = (v: number): number => Math.floor((v + r) / BLOCK);
      for (let x = lo(at.x); x <= hi(at.x); x++) for (let y = lo(at.y); y <= hi(at.y); y++) for (let z = lo(at.z); z <= hi(at.z); z++) { const key = `${x},${y},${z}`; when.set(key, Math.min(q, when.get(key) ?? Infinity)); }
    };
    for (const s of sun.steps) if (sun.alt(s.at) < 30) mark(s.at, s.r + 16, s.q);
    for (const [i, m] of MOUTHS.entries()) mark(m, MOUTH + 10, i ? sun.steps[sun.ways[6].from].q + 300 : sun.steps[sun.ways[3].from].q);
    const hall = sun.steps[sun.ways[4].from].q, c = (v: number, i: number): number => (i + 0.5) * BLOCK - v;
    for (let x = -5; x <= 4; x++) for (let y = -5; y <= 4; y++) for (let z = Math.floor((MID.z - 420) / BLOCK); z <= (MID.z + 420) / BLOCK; z++) { const d = Math.hypot(c(MID.x, x), c(MID.y, y), c(MID.z, z)); if (d > HALL - 100 && d < HALL + 100) { const key = `${x},${y},${z}`; when.set(key, Math.min(hall - 60, when.get(key) ?? Infinity)); } }
    const field = (x: number, y: number, z: number): number => sun.walls(x, y, z);
    for (const [key, q] of when) this.jobs.push({ q: q - 420, run: () => {
      const [x, y, z] = key.split(',').map((v) => Number(v) * BLOCK), g = net(field, x, y, z);
      if (g) this.part(new THREE.Mesh(g, plasmaMat(true)), g.boundingSphere!.center, g.boundingSphere!.radius, 1100);
    } });
    this.jobs.sort((a, b) => a.q - b.q);
    this.root.add(new THREE.Mesh(NOTHING, plasmaMat(true))); // compiled before the flight, not at the first tunnel
  }

  private strew(rnd: () => number): void {
    const { sun } = this, p = V();
    for (const w of sun.ways) for (let i = w.from + 6; i < w.to - 2; i += w.id === 'arches' || w.id === 'comb' ? 7 : 10) {
      const s = sun.steps[i];
      if (!w.next.length && s.q > sun.length - 40) continue;
      for (let n = 0; n < 24; n++) {
        const wide = rnd() < 0.65 ? 2.5 : Math.min(s.r * 0.6, 16) * (1 - n / 30);
        p.copy(s.safe).add(V((rnd() - 0.5) * 2 * wide, (rnd() - 0.5) * 1.4 * wide, (rnd() - 0.5) * wide));
        if (sun.at(p.x, p.y, p.z) > -6) continue;
        const mesh = new THREE.Group(), ice = new THREE.Mesh(ICE, iceMat());
        mesh.add(ice, makeHalo(0x8feaf6, 15, 0.42));
        mesh.position.copy(p);
        this.spin.push(ice);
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
    const n = Math.ceil(this.parts.length / 10), deep = -this.sun.alt(p);
    for (let i = 0; i < n; i++) {
      const b = this.parts[(this.looked = (this.looked + 1) % this.parts.length)];
      b.mesh.visible = b.at.distanceTo(p) < Math.min(b.far, deep > 120 ? 900 : 1e9) + b.r;
    }
  }
  /** Close to the fire everything is orange. */
  lit(p: V3, out: THREE.Color): THREE.Color {
    const h = this.sun.alt(p), k = h > 0 ? 0.25 + 0.75 * (1 - smoothstep(h, 60, 900)) : 1, white = smoothstep(-h, 300, R - HALL);
    return out.setRGB(k, k * (0.5 + 0.28 * white), k * (0.2 + 0.36 * white));
  }

  update(dt: number, p: V3, eye: V3): void {
    cave.uTime.value += dt;
    this.sky.position.copy(eye);
    const t = cave.uTime.value;
    for (const s of this.spin) s.rotation.y += dt * 1.6;
    for (const g of this.gems) g.mesh.visible = !g.taken && g.at.distanceToSquared(p) < 420 * 420;
    for (const j of this.jets) {
      if (!j.group.visible) continue;
      const on = j.b.now > 0.03, r = j.b.r * (0.4 + 0.6 * j.b.now);
      for (const m of j.fire) { m.visible = on; m.scale.set(r, j.b.long * j.b.now, r); }
      j.halo.scale.setScalar(j.b.r * (1 + 9 * Math.max(j.b.soon * (0.8 + 0.2 * Math.sin(t * 30)), j.b.now)));
    }
    for (const s of this.stones) {
      s.group.visible = s.k.at.distanceToSquared(p) < 1500 * 1500;
      if (!s.group.visible) continue;
      s.group.position.copy(s.k.at);
      s.group.scale.setScalar(Math.max(0.001, s.k.size));
      s.stone.rotateOnAxis(T.copy(s.k.turn).normalize(), dt * (s.k.hot ? 2.4 : 5 / s.k.r));
    }
  }
}
const NOTHING = keep(new THREE.BufferGeometry());
