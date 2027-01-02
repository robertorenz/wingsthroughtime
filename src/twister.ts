import * as THREE from 'three';
import type { Target } from './hunter';
import { bone } from './queen';
import { Mason, town } from './scenery/mason';
import { machineMat, dials, type Dials } from './scenery/martian';
import { world } from './scenery/materials';
import { haze } from './scenery/sparks';
import type { Boss, Ray, War } from './war';

/** A machine that makes its own weather: a great wheel in the clouds with a tornado hanging under it, and six engines that go round and keep it turning. */

const { PI, abs, cos, hypot, max, min, random, sin } = Math;
const { smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const A = V(), B = V(), C = V(), D = V(), UP = V(0, 1, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V();
const TOP = 232, WASTE = 90;

/** How wide the funnel is at a height. */
const wide = (y: number): number => 11 + 62 * (max(0, y) / TOP) ** 1.7;

function wheel(): THREE.BufferGeometry {
  const m = new Mason().coat('metal', 0x6d7476).turned(0, 0, 0, [[14, -16], [34, -9], [66, -5], [74, 0], [66, 6], [36, 10], [26, 20], [12, 26], [0, 27]], 36).coat('metal', 0xa88246).turned(0, 0, 0, [[73, -3], [79, -1.5], [79, 1.5], [73, 3]], 36);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2, s = sin(a), c = cos(a); m.coat('metal', 0x8f9698).bar([s * 30, 8, c * 30], [s * 92, 2, c * 92], 1.6, 6, 0.8).quad([s * 78, 2, c * 78], [s * 104 + c * 8, -9, c * 104 - s * 8], [s * 102 + c * 20, -3, c * 102 - s * 20], [s * 78 + c * 12, 5, c * 78 - s * 12]).quad([s * 78 + c * 12, 5, c * 78 - s * 12], [s * 102 + c * 20, -3, c * 102 - s * 20], [s * 104 + c * 8, -9, c * 104 - s * 8], [s * 78, 2, c * 78]).coat('glow', 0x7dff8a).ball(s * 54, -7.4, c * 54, 2.6, 1.6, 8); }
  m.coat('metal', 0x3c3a34).cyl(0, -34, 0, 9, 20, 14, 13); return m.geometry();
}
function engine(): THREE.BufferGeometry {
  const m = new Mason().coat('glow', 0xffa640).ball(0, 0, 0, 5.4, 5.4, 14).coat('metal', 0x5f676a).turned(0, -7, 0, [[2, 0], [6.6, 2], [7.4, 5], [5.8, 5.6]], 14).turned(0, 1.6, 0, [[5.8, 0], [7.4, 0.6], [6.6, 3.6], [2, 6]], 14);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * PI * 2; m.coat('metal', 0xa88246).bar([sin(a) * 6, 0, cos(a) * 6], [sin(a) * 14, 2, cos(a) * 14], 0.9, 6, 0.3).bar([sin(a) * 7, -4, cos(a) * 7], [sin(a) * 7, 4, cos(a) * 7], 0.5, 5); } return m.geometry();
}

interface Engine { mesh: THREE.Mesh; d: Dials; target: Target; a: number; y: number; was: V3 }

export class Twister implements Boss {
  readonly hub = V(); readonly girth = 118; readonly under = false; readonly core: Target; readonly rays: Ray[];
  private d = dials(6); private hd = dials(4); private disc: THREE.Mesh; private heart: THREE.Mesh; private funnel: THREE.Group; private sheets: THREE.ShaderMaterial[] = []; private engines: Engine[]; private waste: THREE.InstancedMesh; private bits: { a: number; y: number; r: number; v: number; s: number; w: V3 }[];
  private foot = V(); private leg = 1; private state: 'away' | 'rise' | 'storm' | 'open' | 'dying' | 'dead' = 'away'; private t = 0; private force = 0; private next = 0; private turn = new THREE.Quaternion(); private told = false; private fall = 0;

  /** `way` is where it goes, from the lake to the middle of the town and round. */
  constructor(private war: War, private way: readonly (readonly [number, number])[]) {
    this.disc = war.machine(wheel(), this.d); this.heart = war.machine(new Mason().coat('glow', 0xff7a3a).ball(0, 0, 0, 9, 9, 16).coat('metal', 0x5b5548).turned(0, 2, 0, [[9.4, 0], [11.6, 3], [8, 7]], 16).geometry(), this.hd);
    const g = engine(); this.engines = Array.from({ length: 6 }, (_, i) => { const d = dials(4), e: Engine = { mesh: war.machine(g, d), d, a: (i / 6) * PI * 2, y: 66 + (i % 3) * 44, was: V(), target: war.aim('STORM ENGINE', 9, 22, true, (n: number) => this.hurt(e, n)) }; e.target.alive = false; e.target.plain = e.target.soft = true; return e; });
    this.core = war.aim('ITS HEART', 12, 90, true, (n) => this.hurtHeart(n)); this.core.alive = false; this.core.soft = true; this.rays = [0, 1].map((k) => war.makeRay(this.d, 22, k));
    this.funnel = new THREE.Group(); this.funnel.visible = false;
    for (const [k, more] of [[1, 0], [1.5, 1], [2.3, 2]] as const) {
      const rows = 40, cols = 40, pos: number[] = [], ix: number[] = []; for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) { const y = i / rows, a = (j / cols) * PI * 2; pos.push(sin(a) * k, y, cos(a) * k); } for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const q = i * (cols + 1) + j; ix.push(q, q + 1, q + cols + 1, q + 1, q + cols + 2, q + cols + 1); }
      const s = new THREE.BufferGeometry(); s.setIndex(ix); s.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      const m = new THREE.ShaderMaterial({ uniforms: { ...town, ...haze, uNoise: world.uNoise, uForce: { value: 0 }, uMore: { value: more } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
        vertexShader: 'uniform float uNow, uMore, uForce; varying vec3 vAt; varying vec2 vQ; varying float vK; void main(){ float y = position.y * mix(1.0, 0.42, step(1.5, uMore)), h = y * 232.0, r = 11.0 + 62.0 * pow(y, 1.7), sway = (1.0 - y) * y; r *= 1.0 + 0.07 * sin(h * 0.08 - uNow * 5.0 + uMore * 2.0); vec3 p = vec3(position.x * r * uForce, h, position.z * r * uForce); p.x += sin(h * 0.02 + uNow * 1.3) * 34.0 * sway; p.z += cos(h * 0.017 + uNow * 1.1) * 34.0 * sway; vec4 w = modelMatrix * vec4(p, 1.0); vAt = w.xyz; vQ = vec2(atan(position.x, position.z) / 6.28318, y); vK = y; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: 'uniform sampler2D uNoise; uniform float uNow, uForce, uMore; uniform vec3 uHazeC, uMidC; uniform vec2 uHaze; varying vec3 vAt; varying vec2 vQ; varying float vK; void main(){ float a = vQ.x, e = smoothstep(0.0, 0.06, a + 0.5) * smoothstep(0.0, 0.06, 0.5 - a); vec2 q = vec2(a * 2.0 - vK * 1.6 + uNow * (0.75 - uMore * 0.16), vK * 1.7 - uNow * 0.16 + uMore * 0.3); float n = texture2D(uNoise, q).r * 0.6 + texture2D(uNoise, q * vec2(2.0, 3.0) + 0.3).b * 0.4; vec3 v = normalize(cameraPosition - vAt), t = normalize(cross(dFdx(vAt), dFdy(vAt))); float edge = pow(abs(dot(v, t)), 0.7); float al = smoothstep(0.18 + uMore * 0.12, 0.54 + uMore * 0.12, n) * edge * mix(0.94, 0.42, min(1.0, uMore)) * uForce; if (uMore > 1.5) al *= smoothstep(1.0, 0.4, vK) * 0.8; al *= smoothstep(4.0, 40.0, distance(cameraPosition, vAt)); vec3 c = mix(vec3(0.075, 0.085, 0.09), vec3(0.42, 0.45, 0.46), n * n * 1.3 + 0.12 * uMore) + vec3(0.3, 0.8, 0.4) * 0.1 * smoothstep(0.75, 1.0, vK); gl_FragColor = vec4(mix(c, uHazeC, 0.75 * smoothstep(uHaze.x, uHaze.y, distance(cameraPosition, vAt))), al); }' });
      const q = new THREE.Mesh(s, m); q.frustumCulled = false; q.renderOrder = 3 + more * 0.1; this.sheets.push(m); this.funnel.add(q);
    }
    const bit = new Mason().coat('wood', 0x6b5138).box(0, -0.5, 0, 5, 1, 1.4).coat('slate', 0x4a4b4d).box(0.6, -0.2, 0.9, 2.6, 0.4, 3).coat('brick', 0x6b4636).box(-1.2, -1.4, 0, 1.8, 2, 2).geometry();
    this.waste = new THREE.InstancedMesh(bit, machineMat(dials(0)), WASTE); this.waste.frustumCulled = false; this.waste.visible = false; this.waste.castShadow = true;
    this.bits = Array.from({ length: WASTE }, () => ({ a: random() * 7, y: random() * 150, r: 1 + random() * 0.9, v: 0.8 + random() * 0.8, s: 0.6 + random() ** 3 * 2.2, w: V(random() - 0.5, random() - 0.5, random() - 0.5).normalize() })); war.city.root.add(this.funnel, this.waste);
  }
  get up(): boolean { return this.disc.visible; }
  get dying(): boolean { return this.state === 'dying'; }
  private get left(): number { return this.engines.filter((e) => e.target.alive).length; }
  text(): string { return this.state === 'rise' ? 'THE WIND IS RISING' : this.state === 'storm' ? `${this.left} STORM ENGINES LEFT` : this.state === 'open' ? 'SHOOT ITS HEART, UNDER THE WHEEL' : 'IT IS COMING DOWN'; }
  start(): void { const { war } = this, [x, z] = this.way[0]; this.state = 'rise'; this.t = 0; this.foot.set(x, 0, z); this.hub.set(x, 480, z); for (const o of [this.disc, this.heart, this.funnel, this.waste, ...this.engines.map((e) => e.mesh), ...this.rays.map((r) => r.mesh)]) o.visible = true; war.world.sound('howl', 1.3); }

  private hurt(e: Engine, n: number): void {
    const { war } = this; e.target.hp -= n; e.d.uFlash.value = 1; if (e.target.hp > 0) return; e.target.alive = false; e.mesh.visible = false; war.blast(e.target.at.clone(), 2.8); war.jolt(0.4); war.world.sound('howl', 1); this.d.uHurt.value = min(0.8, this.d.uHurt.value + 0.13);
    const left = this.left; war.world.earn(1500, left ? `💥 THE WIND DROPS. ${left} ENGINES LEFT  +1500` : '💥 THE STORM IS OVER! ITS HEART IS UNDER THE WHEEL  +1500', 'lungs');
    if (left === 4 || left === 2) for (let i = 0; i < 3; i++) war.hatch(V(this.hub.x + (i - 1) * 40, this.hub.y + 26, this.hub.z), A.set((i - 1) * 0.6, 0.5, 0.7).normalize().clone());
    if (!left) { this.state = 'open'; this.t = 0; this.core.alive = true; war.drop(); }
  }
  private hurtHeart(n: number): void { const { war } = this; this.core.hp -= n; this.hd.uFlash.value = 1; this.d.uHurt.value = 0.5 + 0.5 * (1 - this.core.hp / this.core.max); if (this.core.hp > 0) return; this.core.alive = false; this.state = 'dying'; this.t = 0; this.fall = 0; war.world.bar(null, 0); war.world.sound('howl', 1.3); war.world.earn(10000, '🌪️ THE WHEEL HAS STOPPED!  +10 000', 'queens'); for (const m of war.mantas) if (m.target.alive) war.hurtManta(m, 99); }

  run(dt: number): void {
    const { war, hub, foot } = this, w = war.world, me = w.at; if (this.state === 'away') return; this.t += dt; for (const d of [this.d, this.hd, ...this.engines.map((e) => e.d)]) d.uFlash.value = max(0, d.uFlash.value - dt * 6);
    const living = this.state === 'storm' || this.state === 'open', left = this.left, want = this.state === 'rise' ? smoothstep(this.t, 3, 8) : this.state === 'storm' ? 0.55 + 0.45 * (left / 6) : 0; this.force += (want - this.force) * min(1, dt * (this.state === 'open' ? 0.8 : 1.6));
    if (this.state !== 'dead') {
      const goal = this.way[this.leg], dx = goal[0] - foot.x, dz = goal[1] - foot.z, d = hypot(dx, dz); if (living) { if (d < 12) this.leg = this.leg + 1 < this.way.length ? this.leg + 1 : 1; else { const v = (this.state === 'open' ? 6 : 13) * dt; foot.x += (dx / d) * v; foot.z += (dz / d) * v; } }
      const high = this.state === 'rise' ? 480 - 248 * smoothstep(this.t, 0, 5.5) : this.state === 'dying' ? hub.y : TOP - (this.state === 'open' ? 62 * smoothstep(this.t, 0, 7) : 0) + 4 * sin(war.time * 0.7); hub.set(foot.x, high, foot.z);
    }
    if (this.state === 'rise') { war.jolt(0.18); if (this.t > 8) { this.state = 'storm'; for (const e of this.engines) e.target.alive = true; w.say('🌪️ IT MAKES THE STORM ITSELF! SHOOT THE ENGINES THAT FLY ROUND IT, AND KEEP OFF THE FUNNEL'); w.sound('howl', 1.2); this.rays.forEach((r, i) => { r.next = war.time + 3 + i * 2.4; }); this.next = war.time + 9; } }
    const dx = foot.x - me.x, dz = foot.z - me.z, far = hypot(dx, dz) || 1, pull = this.force * smoothstep(320, 60, far);
    if (pull > 0 && this.state !== 'dying') { me.x += ((dx / far) * 9 + (dz / far) * 15) * pull * dt; me.z += ((dz / far) * 9 - (dx / far) * 15) * pull * dt; me.y += sin(war.time * 3.1) * 5 * pull * dt; war.jolt(0.16 * pull); }
    if (living) {
      if (this.state === 'storm') {
        const land = war.city.shore(foot.x, foot.z) > 0; if (land && random() < dt * 5) war.scorch(foot.x + (random() - 0.5) * 50, foot.z + (random() - 0.5) * 50, true); if (land && !this.told) { this.told = true; w.say('🌪️ IT HAS COME ASHORE!'); }
        for (const l of war.city.landmarks) if (l.whole > 0 && hypot(l.at.x - foot.x, l.at.z - foot.z) < l.r + 40) war.harm(l, dt * 0.05 * this.force);
        for (let i = 0; i < 2; i++) { const a = random() * 7, r = 14 + random() * 26; war.puffs.add(land ? 'smoke' : 'spray', foot.x + sin(a) * r, 2, foot.z + cos(a) * r, cos(a) * 26, 8 + random() * 20, -sin(a) * 26, 1.8, 7, 26, land ? 0x7d7a74 : 0xb9c8ca, 0.3); }
      }
      const near = war.city.landmarks.filter((l) => l.worth && l.whole > 0).sort((a, b) => a.at.distanceTo(hub) - b.at.distanceTo(hub))[0] ?? war.city.landmarks[0], busy = this.rays.some((r) => r.state !== 'idle' && r.prey === 'me');
      for (const r of this.rays) if (r.state === 'idle' && war.time > r.next) { if (busy) r.next = war.time + 1; else war.choose(r, hub, near); break; }
      if (war.time > this.next && me.distanceTo(hub) < 600) { this.next = war.time + (this.state === 'open' ? 6 : 9); for (let k = 0; k < 14; k++) { const a = (k / 14) * PI * 2; A.set(hub.x + sin(a) * 84, hub.y - 4, hub.z + cos(a) * 84); war.bolt(A, D.copy(me).addScaledVector(war.forward, war.speed * 1.2).sub(A).normalize().addScaledVector(B.set(sin(a), 0, cos(a)), 0.12).normalize(), 130); } w.sound('zap', 0.8); }
      if (left) w.bar('THE STORM', this.engines.reduce((n, e) => n + (e.target.alive ? e.target.hp / e.target.max : 0), 0) / 6); else w.bar('ITS HEART', this.core.hp / this.core.max);
    } else if (this.state === 'dying') {
      this.d.uPower.value = max(0, 1.4 - this.t * 0.35) * (0.5 + random()); if (random() < dt * 9) { const a = random() * 7, r = random() * 70; war.blast(V(hub.x + sin(a) * r, hub.y, hub.z + cos(a) * r), 1.6 + random()); }
      if (this.t > 1.8) { const floor0 = war.city.level(hub.x, hub.z) + 12; this.fall += 26 * dt; hub.y = max(floor0, hub.y - this.fall * dt); if (hub.y <= floor0) { this.state = 'dead'; this.d.uPower.value = 0; const p = hub.clone(); war.blast(p, 7); war.light(p, 900, 0xd8ffb0, 5, 0.8); war.jolt(1); war.burst('smoke', p, 60, 60, 5, 14, 60, 0x8f9496, 0.9, 12); for (let i = 0; i < 6; i++) { const a = random() * 7, r = random() * 60; war.blaze(V(p.x + sin(a) * r, war.city.level(p.x, p.z) + 8, p.z + cos(a) * r), 15, 70); war.scorch(p.x + sin(a) * r * 1.3, p.z + cos(a) * r * 1.3, true); } war.soon(1.6, () => war.win()); } }
    }
    const tilt = this.state === 'dying' || this.state === 'dead' ? min(0.42, this.t * 0.07) : 0.05 * sin(war.time * 0.5), slow = this.state === 'dying' ? max(0, 1 - this.t / 4) : this.state === 'dead' ? 0 : 1; this.spun += dt * (0.5 + 0.8 * this.force) * slow;
    this.turn.setFromAxisAngle(A.set(1, 0, 0.4).normalize(), tilt).multiply(Q.setFromAxisAngle(UP, this.spun)); this.disc.position.copy(hub); this.disc.quaternion.copy(this.turn);
    this.core.at.set(hub.x, hub.y - 40, hub.z); this.heart.position.copy(this.core.at); this.heart.visible = this.state !== 'dead'; this.hd.uPower.value = this.core.alive ? 0.9 + 0.6 * sin(war.time * 5) ** 2 : 0.3;
    this.funnel.position.set(foot.x, war.city.level(foot.x, foot.z) - 1, foot.z); this.funnel.scale.y = max(0.05, (hub.y - 20) / TOP); this.funnel.visible = this.force > 0.03; for (const m of this.sheets) m.uniforms.uForce.value = this.force;
    for (const e of this.engines) if (e.mesh.visible) { e.a += dt * 0.42; const r = wide(e.y) * 1.05 + 46, y = (this.state === 'rise' ? hub.y - 240 + e.y : e.y) + 7 * sin(war.time * 0.9 + e.a); e.was.copy(e.target.at); e.target.at.set(foot.x + sin(e.a) * r, y, foot.z + cos(e.a) * r); if (dt > 0) e.target.vel.subVectors(e.target.at, e.was).divideScalar(dt); if (e.target.vel.lengthSq() > 4000) e.target.vel.setScalar(0); e.mesh.position.copy(e.target.at); e.mesh.rotation.y = e.a * 3; e.d.uPower.value = 0.9 + 0.4 * sin(war.time * 4 + e.y); if (e.target.alive && random() < dt * 5) { A.set(foot.x, e.y, foot.z); war.lines.add('beam', e.target.at, A, 0.7, 0.2, 0x9fe8b0, 0.7); } }
    this.bits.forEach((b, i) => { b.a += dt * b.v * (1.2 + 60 / (wide(b.y) * b.r + 20)) * this.force; b.y += dt * 9 * b.v * this.force - dt * 30 * (1 - this.force) * (b.y > 0 ? 1 : 0); if (b.y > 165) b.y = 2; const r = wide(b.y) * b.r + 6; M.compose(A.set(foot.x + sin(b.a) * r, max(-6, b.y), foot.z + cos(b.a) * r), Q.setFromAxisAngle(b.w, b.a * 2.3), S.setScalar(this.force > 0.08 ? b.s : 0.001)); this.waste.setMatrixAt(i, M); }); this.waste.instanceMatrix.needsUpdate = true;
    this.rays.forEach((r, i) => war.runRay(r, dt, A.set(hub.x + (i - 0.5) * 60, hub.y - 12, hub.z).clone(), this.turn, 22, living, this.d));
  }
  private spun = 0;

  solid(p: V3, r: number, out: V3, deep: number): number {
    const { hub, foot } = this, x = p.x - foot.x, z = p.z - foot.z, d = hypot(x, z) || 1;
    if (this.force > 0.3 && p.y < hub.y - 20) { const k = wide(p.y * (TOP / max(60, hub.y))) * 0.82 * this.force + r - d; if (k > deep) { deep = k; out.set(x / d, 0, z / d); } }
    const y = p.y - hub.y; if (abs(y) < 40) { const q = 76 + r - d, h = 9 + 16 * max(0, 1 - d / 34) + r - abs(y); if (q > 0 && h > 0) { const k = min(q, h); if (k > deep) { deep = k; if (q < h) out.set(x / d, 0, z / d); else out.set(0, y > 0 ? 1 : -1, 0); } } }
    return this.core.alive ? bone(p, r, C.set(hub.x, hub.y - 20, hub.z).clone(), D.set(hub.x, hub.y - 38, hub.z).clone(), 9, out, deep) : deep;
  }
  armour(p: V3, from: V3): boolean { const { hub } = this; for (let i = 0; i <= 2; i++) { A.copy(from).lerp(p, i / 2); const d = hypot(A.x - hub.x, A.z - hub.z), y = abs(A.y - hub.y); if (d < 74 && y < 7 + 16 * max(0, 1 - d / 34)) { if (random() < 0.05) this.war.world.sound('clack', 0); return true; } } return false; }
}
