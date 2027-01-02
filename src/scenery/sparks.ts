import * as THREE from 'three';
import { town } from './mason';
import { world } from './materials';
import { noiseTexture } from './textures';

/** Fire, smoke and light for a battle: everything that is soft in one draw, and everything that is a line in another. */

type V3 = THREE.Vector3;
const MANY = 3600, LINES = 420;
/** The haze, for what is not one of the usual materials. */
export const haze = { uHazeC: { value: new THREE.Color() }, uHaze: { value: new THREE.Vector2(200, 2400) } };
const HAZE = 'uniform vec3 uHazeC; uniform vec2 uHaze;';

/** Smoke and dust are seen against what is behind them, fire, sparks and glows add to it. */
export const PUFF = { smoke: 0, fire: 1, spark: 2, glow: 3, spray: 4 } as const;
export type Puff = keyof typeof PUFF;
const C = new THREE.Color();

/** Puffs that the graphics card moves by itself: each is written once, when it is born. */
export class Puffs {
  readonly mesh: THREE.Mesh;
  private a: THREE.InstancedBufferAttribute[];
  private next = 0;

  constructor() {
    const g = new THREE.InstancedBufferGeometry(), quad = new THREE.PlaneGeometry(1, 1);
    g.index = quad.index;
    g.setAttribute('position', quad.getAttribute('position'));
    this.a = ['aAt', 'aGo', 'aBe', 'aHue'].map((n) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(MANY * 4), 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; });
    for (let i = 0; i < MANY; i++) this.a[0].setW(i, -1e6);
    for (let i = 0; i < MANY; i++) this.a[1].setW(i, 1);
    const m = new THREE.ShaderMaterial({
      uniforms: { ...town, ...haze, uNoise: world.uNoise, uSunDir: world.uSunDir, uSunCol: world.uSunCol },
      vertexShader: `attribute vec4 aAt, aGo, aBe, aHue; uniform float uNow; varying vec2 vUv; varying vec4 vHue; varying vec3 vIs; varying float vFar;
        void main(){ float t = uNow - aAt.w, age = t / aGo.w; vUv = position.xy * 2.0; vHue = aHue; vIs = vec3(age, aBe.w, 0.0); vFar = 1.0;
          if (age < 0.0 || age > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          float drag = aBe.z, go = drag > 0.01 ? (1.0 - exp(-drag * t)) / drag : t;
          vec3 p = aAt.xyz + aGo.xyz * go; if (aHue.w > 1.5 && aHue.w < 2.5 || aHue.w > 3.5) p.y -= 12.0 * t * t; else if (aHue.w < 1.5) p.y += 1.6 * t + 0.12 * t * t;
          if (aHue.w < 0.5) p.x += t * 1.8;
          float size = mix(aBe.x, aBe.y, 1.0 - (1.0 - age) * (1.0 - age)), turn = aBe.w * 6.3 + t * (fract(aBe.w * 7.0) - 0.5) * 0.7; vec2 q = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * position.xy;
          vec4 v = viewMatrix * vec4(p, 1.0); vFar = -v.z; vIs.z = position.y * cos(turn) + position.x * sin(turn); v.xy += q * size; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `uniform sampler2D uNoise; uniform vec3 uSunCol, uHorC; uniform float uNow; ${HAZE} varying vec2 vUv; varying vec4 vHue; varying vec3 vIs; varying float vFar;
        void main(){ float r = length(vUv); if (r > 1.0) discard; float age = vIs.x, k = vHue.w, near = smoothstep(3.0, 22.0, vFar), fog = smoothstep(uHaze.x, uHaze.y, vFar); vec3 c; float a, add;
          float n = texture2D(uNoise, vUv * 0.23 + vec2(vIs.y * 3.7, vIs.y * 1.9 - age * 0.12)).b * 0.6 + texture2D(uNoise, vUv * 0.6 + vIs.y * 5.0).b * 0.4;
          if (k < 0.5 || k > 3.5) { float b = smoothstep(1.0, 0.25, r + (0.5 - n) * 1.1); a = b * min(1.0, age * 9.0) * pow(1.0 - age, 1.3) * 0.82 * near; c = vHue.rgb * (0.5 + 0.6 * n + 0.45 * vIs.z) * mix(vec3(1.0), uHorC * 1.5, 0.35) * (k > 3.5 ? 0.62 : 1.0); c = mix(c, uHazeC, fog); add = 0.0; }
          else if (k < 1.5) { float b = smoothstep(1.0, 0.1, r + (0.5 - n) * 1.5 + age * 0.55), h = clamp(b * 1.5 - age * 1.15, 0.0, 1.0); c = mix(mix(vHue.rgb * 0.16, vHue.rgb * 1.25, smoothstep(0.0, 0.45, h)), vec3(1.5, 1.3, 0.85), smoothstep(0.5, 1.0, h)); a = b * (1.0 - smoothstep(0.55, 1.0, age)) * near; add = smoothstep(0.08, 0.5, h); c = mix(c, uHazeC, fog * 0.6); }
          else if (k < 2.5) { a = smoothstep(1.0, 0.0, r); a *= a * (1.0 - age * age) * 2.2; c = mix(vec3(1.0), vHue.rgb, 0.35 + 0.65 * age); add = 1.0; }
          else { a = pow(smoothstep(1.0, 0.0, r), 2.2) * (1.0 - age) * (1.0 - fog * 0.6); c = vHue.rgb; add = 1.0; }
          gl_FragColor = vec4(c * a, a * (1.0 - add));
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    });
    world.uNoise.value ??= noiseTexture();
    g.instanceCount = MANY;
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 6;
  }

  /** `size` from and to, in metres; `drag` slows it down. */
  add(kind: Puff, x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, size0: number, size1: number, color: number, drag = 0, wait = 0): void {
    const i = this.next, [at, go, be, hue] = this.a;
    this.next = (i + 1) % MANY;
    at.setXYZW(i, x, y, z, town.uNow.value + wait); go.setXYZW(i, vx, vy, vz, life); be.setXYZW(i, size0, size1, drag, Math.random());
    C.setHex(color); hue.setXYZW(i, C.r, C.g, C.b, PUFF[kind]);
    for (const b of this.a) { b.addUpdateRange(i * 4, 4); b.needsUpdate = true; }
  }
  /** Too many little pieces are slower to send than all of it. */
  flush(): void { for (const b of this.a) if (b.updateRanges.length > 60) { b.clearUpdateRanges(); b.addUpdateRange(0, MANY * 4); } }
}

/** Lines of light, written anew for every frame: tracers, rays, flames behind rockets, and searchlights. */
export const LINE = { tracer: 0, ray: 1, beam: 2, cable: 3 } as const;
export class Lines {
  readonly mesh: THREE.Mesh;
  private a: THREE.InstancedBufferAttribute[];
  private n = 0;
  private g = new THREE.InstancedBufferGeometry();

  constructor() {
    const { g } = this, quad = new THREE.PlaneGeometry(1, 1);
    g.index = quad.index;
    g.setAttribute('position', quad.getAttribute('position'));
    this.a = ['aFrom', 'aTo', 'aHue'].map((n) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(LINES * 4), 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; });
    const m = new THREE.ShaderMaterial({
      uniforms: { ...town, ...haze, uNoise: world.uNoise },
      vertexShader: `attribute vec4 aFrom, aTo, aHue; varying vec2 vUv; varying vec4 vHue; varying float vLong; varying float vFar;
        void main(){ vec3 d = aTo.xyz - aFrom.xyz; float l = length(d) + 0.001; d /= l; float t = position.y + 0.5, w = mix(aFrom.w, aTo.w, t); vec3 p = mix(aFrom.xyz, aTo.xyz, t) + d * (position.y * 2.0) * min(w, 3.0) * step(aHue.w, 1.5);
          vec3 s = cross(d, cameraPosition - p); s = normalize(s + vec3(1e-5)); vUv = vec2(position.x * 2.0, t); vHue = aHue; vLong = l; vec4 v = viewMatrix * vec4(p + s * position.x * 2.0 * w, 1.0); vFar = -v.z; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `uniform sampler2D uNoise; uniform float uNow; ${HAZE} varying vec2 vUv; varying vec4 vHue; varying float vLong; varying float vFar;
        void main(){ float x = abs(vUv.x), k = vHue.w, fog = smoothstep(uHaze.x, uHaze.y, vFar); vec3 c = vHue.rgb; float a, hide = 0.0;
          if (k < 0.5) { float core = smoothstep(0.42, 0.1, x); a = (core * 1.2 + pow(1.0 - x, 2.5) * 0.55) * smoothstep(0.0, 0.55, vUv.y) * smoothstep(1.0, 0.93, vUv.y); c = mix(c, vec3(1.0, 0.97, 0.85), core * 0.7); }
          else if (k < 1.5) { float n = texture2D(uNoise, vec2(vUv.x * 0.12 + 0.3, vUv.y * vLong / 90.0 - uNow * 2.6)).b, core = smoothstep(0.34, 0.12, x + (n - 0.5) * 0.16); a = core * 1.5 + pow(1.0 - x, 2.0) * (0.3 + n * 0.8); c = mix(c, vec3(0.96, 1.0, 0.9), core); }
          else if (k < 2.5) { a = pow(1.0 - x, 1.6) * pow(1.0 - vUv.y, 1.5) * smoothstep(0.0, 0.02, vUv.y) * 0.5 * (0.75 + 0.5 * texture2D(uNoise, vec2(vUv.x * 0.1, vUv.y * 0.6 - uNow * 0.01)).b); }
          else { a = smoothstep(1.0, 0.5, x) * 0.75; hide = a * (1.0 - fog); a *= 1.0 - fog; }
          a *= k > 2.5 ? 1.0 : 1.0 - fog * 0.55; gl_FragColor = vec4(c * a, hide);
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 7;
  }
  clear(): void { this.n = 0; }
  add(kind: keyof typeof LINE, from: V3, to: V3, w0: number, w1: number, color: number, bright = 1): void {
    if (this.n >= LINES) return;
    const i = this.n++, [a, b, h] = this.a;
    a.setXYZW(i, from.x, from.y, from.z, w0); b.setXYZW(i, to.x, to.y, to.z, w1);
    C.setHex(color); h.setXYZW(i, C.r * bright, C.g * bright, C.b * bright, LINE[kind]);
  }
  done(): void {
    this.g.instanceCount = this.n;
    for (const b of this.a) { b.clearUpdateRanges(); b.addUpdateRange(0, this.n * 4); b.needsUpdate = true; }
  }
}
