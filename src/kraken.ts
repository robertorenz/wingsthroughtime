import * as THREE from 'three';
import type { Target } from './hunter';
import { bone } from './queen';
import { Mason } from './scenery/mason';
import { dials, machineMat, type Dials } from './scenery/martian';
import type { Boss, Ray, War } from './war';

/** A machine with six arms that comes up under a bridge and takes hold of it. The arms it has left over are for whoever flies. */

const { PI, abs, atan2, cos, exp, floor, max, min, random, sin } = Math;
const { clamp, damp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const A = V(), B = V(), C = V(), D = V(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = V(0, 1, 0), LINKS = 17, HEIGHT = 30;

/** Its head: 52 metres across and 80 high, with an eye in front. Front is -z. */
function head(): THREE.BufferGeometry {
  const m = new Mason().coat('metal', 0x6f7a5c).turned(0, 0, 0, [[20, -34], [27, -22], [28, -8], [24, 6], [25, 20], [22, 36], [14, 50], [5, 58], [0, 60]], 26);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2 + 0.35; let was: [number, number, number] | null = null; for (const [r, y] of [[28, -24], [29, -8], [25.4, 6], [26.4, 20], [23.4, 36], [15, 51], [4, 61]]) { const p: [number, number, number] = [sin(a) * r, y, cos(a) * r]; if (was) m.coat('metal', 0xa88246).bar(was, p, 1.1, 6); was = p; } }
  m.coat('metal', 0x3c3a34).turned(0, 2, 0, [[25, -3], [27.4, -1], [27.4, 2], [24.6, 4]], 26);
  for (const e of [-1, 1]) m.coat('metal', 0x4a4438).ball(e * 17, 14, -17, 6, 6, 12).coat('glow', 0x7dff8a).ball(e * 18.6, 14.4, -19.6, 4.6, 4.6, 12).coat('metal', 0xa88246).bar([e * 12, 40, 2], [e * 30, 54, 12], 3.4, 8, 0.4);
  m.coat('metal', 0x3c3a34).ball(0, -4, -22, 11, 12, 16); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; m.coat('metal', 0xb0a890).bar([sin(a) * 11, -4 + cos(a) * 12, -25], [sin(a) * 8.6, -4 + cos(a) * 9.6, -34], 1.2, 6, 0.3); }
  return m.geometry();
}
const link = (): THREE.BufferGeometry => new Mason().coat('metal', 0x66705a).turned(0, 0, 0, [[0.86, 0], [1, 0.12], [1, 0.62], [0.82, 0.74], [0.8, 1.06]], 12).coat('metal', 0xa88246).turned(0, 0.3, 0, [[1, 0], [1.1, 0.04], [1.1, 0.12], [1, 0.16]], 12).coat('metal', 0xb0a890).cyl(0, 0.34, 1, 0.34, 0.2, 7).geometry();

interface Arm { a: number; /** What it holds on to, if anything. */ hold: V3 | null; tip: V3; aim: V3; joints: V3[]; state: 'sway' | 'wind' | 'strike' | 'back' | 'cut' | 'gone'; t: number; mesh: THREE.Mesh; d: Dials; target: Target; seed: number }

export class Kraken implements Boss {
  readonly hub = V(); readonly girth = 120; readonly under = false;
  readonly core: Target; readonly rays: Ray[];
  private d = dials(0.12); private hd = dials(4); private skull: THREE.Mesh; private eye: THREE.Mesh; private links: THREE.InstancedMesh; private arms: Arm[];
  private yaw = 0; private turn = new THREE.Quaternion(); private state: 'away' | 'rise' | 'fight' | 'open' | 'dying' | 'dead' = 'away'; private t = 0; private next = 0; private slap = 0; private count = 0;

  /** `holds` are the places on the bridge that it takes hold of. */
  constructor(private war: War, private at: readonly [number, number], holds: readonly V3[], private prey: string) {
    this.skull = war.machine(head(), this.d); this.eye = war.machine(new Mason().coat('glow', 0xff7a3a).ball(0, 0, 0, 8.4, 8.4, 16).coat('glow', 0xfff0b0).ball(0, 0, -5.4, 3.6, 3.6, 10).geometry(), this.hd);
    const bulb = new Mason().coat('glow', 0xffa640).ball(0, 0, 0, 5.6, 5.6, 14).coat('metal', 0x5b5548).turned(0, -6, 0, [[6.4, 0], [7.6, 2.4], [6, 4]], 14).turned(0, 2, 0, [[6, 0], [7.4, 1.4], [5, 3.6]], 14).geometry();
    this.links = new THREE.InstancedMesh(link(), machineMat(this.d), LINKS * 6); this.links.castShadow = true; this.links.frustumCulled = false; this.links.visible = false; war.city.root.add(this.links);
    this.arms = Array.from({ length: 6 }, (_, i) => { const d = dials(4), a: Arm = { a: (i / 6) * PI * 2 + 0.3, hold: holds[i] ?? null, tip: V(), aim: V(), joints: Array.from({ length: LINKS + 1 }, () => V()), state: 'sway', t: 0, mesh: war.machine(bulb, d), d, seed: i * 1.7, target: war.aim('ARM', 9, 22, true, (n: number) => this.hurt(a, n)) }; a.target.alive = false; a.target.plain = a.target.soft = true; return a; });
    this.core = war.aim('ITS EYE', 11, 95, true, (n) => this.hurtEye(n)); this.core.alive = false; this.core.soft = true; this.rays = [0, 1].map((k) => war.makeRay(this.d, 22, k));
  }
  get up(): boolean { return this.skull.visible; }
  get dying(): boolean { return this.state === 'dying'; }
  private get left(): number { return this.arms.filter((a) => a.target.alive).length; }
  text(): string { return this.state === 'rise' ? 'IT IS COMING UP' : this.state === 'fight' ? `${this.left} ARMS LEFT` : this.state === 'open' ? 'SHOOT IT IN THE EYE' : 'IT IS SINKING'; }
  start(): void { const { war } = this; this.state = 'rise'; this.t = 0; this.hub.set(this.at[0], -62, this.at[1]); this.yaw = atan2(-(war.world.at.x - this.hub.x), -(war.world.at.z - this.hub.z)); for (const a of this.arms) a.tip.set(this.hub.x + sin(a.a) * 40, -20, this.hub.z + cos(a.a) * 40); for (const o of [this.skull, this.links, ...this.arms.map((a) => a.mesh), ...this.rays.map((r) => r.mesh)]) o.visible = true; war.world.sound('howl', 1.3); }

  private hurt(a: Arm, n: number): void {
    const { war } = this; a.target.hp -= n; a.d.uFlash.value = 1; if (a.target.hp > 0) return;
    a.target.alive = false; a.mesh.visible = false; a.state = 'cut'; a.t = 0; war.blast(a.target.at.clone(), 2.8); war.jolt(0.4); war.world.sound('howl', 1); this.d.uHurt.value = min(0.8, this.d.uHurt.value + 0.13);
    const left = this.left; war.world.earn(1500, left ? `💥 ${a.hold ? 'IT HAS LET GO WITH ONE' : 'AN ARM IS GONE'}, ${left} LEFT  +1500` : '💥 NO ARMS LEFT! ITS EYE IS OPEN  +1500', 'lungs');
    if (left === 4 || left === 2) for (let i = 0; i < 3; i++) war.hatch(a.target.at.clone().add(V((i - 1) * 20, 14 + i * 6, 0)), A.set((i - 1) * 0.5, 0.6, 0.6).normalize().clone());
    if (!left) { this.state = 'open'; this.t = 0; this.core.alive = true; this.eye.visible = true; war.drop(); }
  }
  private hurtEye(n: number): void {
    const { war } = this; this.core.hp -= n; this.hd.uFlash.value = 1; this.d.uHurt.value = 0.5 + 0.5 * (1 - this.core.hp / this.core.max); if (this.core.hp > 0) return;
    this.core.alive = false; this.state = 'dying'; this.t = 0; war.world.bar(null, 0); war.world.sound('howl', 1.3); war.world.earn(10000, '🐙 BACK TO THE BOTTOM WITH IT!  +10 000', 'queens'); for (const m of war.mantas) if (m.target.alive) war.hurtManta(m, 99);
  }

  run(dt: number): void {
    const { war, hub } = this, w = war.world, me = w.at; if (this.state === 'away' || this.state === 'dead') return; this.t += dt; for (const d of [this.d, this.hd, ...this.arms.map((a) => a.d)]) d.uFlash.value = max(0, d.uFlash.value - dt * 6);
    const living = this.state === 'fight' || this.state === 'open', bob = sin(war.time * 0.8) * 2.4;
    if (this.state === 'rise') {
      hub.y = -62 + (62 + HEIGHT) * smoothstep(this.t, 0, 7.5); war.jolt(0.25 * exp(-me.distanceTo(hub) / 900)); for (let i = 0; i < 4; i++) { const a = random() * 7, r = 24 + random() * 30; war.puffs.add('spray', hub.x + sin(a) * r, -2, hub.z + cos(a) * r, sin(a) * 9, 24 + random() * 30, cos(a) * 9, 2.2, 7, 24, 0xa9bcc0); }
      if (this.t > 7.6) { this.state = 'fight'; for (const a of this.arms) a.target.alive = true; w.say('🐙 IT HAS HOLD OF THE BRIDGE! SHOOT THE AMBER BULBS ON ITS ARMS'); w.sound('howl', 1.2); this.rays.forEach((r, i) => { r.next = war.time + 3 + i * 2; }); this.next = war.time + 9; this.slap = war.time + 4; }
    } else if (living) {
      hub.y = HEIGHT + bob; const l = war.landmark(this.prey), grips = this.arms.filter((a) => a.hold && a.target.alive).length; if (grips && l.whole > 0) war.harm(l, dt * 0.0024 * grips);
      const to = atan2(-(me.x - hub.x), -(me.z - hub.z)); this.yaw += clamp(atan2(sin(to - this.yaw), cos(to - this.yaw)), -0.5 * dt, 0.5 * dt);
      const busy = this.rays.some((r) => r.state !== 'idle' && r.prey === 'me'); for (const r of this.rays) if (r.state === 'idle' && war.time > r.next) { if (busy) r.next = war.time + 1; else war.choose(r, hub, l.whole > 0 ? l : war.city.landmarks[0]); break; }
      if (war.time > this.next && me.distanceTo(hub) < 600) { this.next = war.time + (this.state === 'open' ? 6 : 9); const from = this.place(0, 44, -18, V()), dir = A.copy(me).addScaledVector(war.forward, war.speed * 1.1).sub(from).normalize().clone(), r = V(-dir.z, 0, dir.x).normalize(), u = r.clone().cross(dir); for (let k = 0; k < 10; k++) { const a = (k / 10) * PI * 2; war.bolt(from, D.copy(dir).addScaledVector(r, sin(a) * 0.1).addScaledVector(u, cos(a) * 0.1).normalize(), 130); } w.sound('zap', 0.8); }
      if (this.state === 'fight') w.bar('THE KRAKEN', this.arms.reduce((n, a) => n + (a.target.alive ? a.target.hp / a.target.max : 0), 0) / 6); else w.bar('ITS EYE', this.core.hp / this.core.max);
      // An arm with nothing to hold strikes at whoever comes near.
      if (war.time > this.slap && me.distanceTo(hub) < 240) { const free = this.arms.filter((a) => !a.hold && a.state === 'sway'); if (free.length) { const a = free[floor(random() * free.length)]; a.state = 'wind'; a.t = 0; this.slap = war.time + 4.5; w.sound('zap', 0.35); } }
    } else if (this.state === 'dying') {
      this.d.uPower.value = max(0, 1.4 - this.t * 0.3) * (0.5 + random()); hub.y = HEIGHT - max(0, this.t - 2) ** 2 * 3; if (random() < dt * 9 && hub.y > -40) war.blast(V(hub.x + (random() - 0.5) * 50, max(4, hub.y + random() * 50), hub.z + (random() - 0.5) * 50), 1.8 + random());
      for (let i = 0; i < 3; i++) { const a = random() * 7; war.puffs.add('spray', hub.x + sin(a) * 30, -2, hub.z + cos(a) * 30, sin(a) * 10, 20 + random() * 26, cos(a) * 10, 2, 7, 22, 0xa9bcc0); }
      if (this.t > 7.6) { this.state = 'dead'; for (const o of [this.skull, this.eye, this.links, ...this.rays.map((r) => r.mesh)]) o.visible = false; const p = V(hub.x, 6, hub.z); war.blast(p, 6); war.light(p, 900, 0xd8ffb0, 5, 0.8); war.jolt(0.8); for (let i = 0; i < 60; i++) { const a = random() * 7, r = random() * 46; war.puffs.add('spray', p.x + sin(a) * r, 0, p.z + cos(a) * r, sin(a) * 22, 34 + random() * 50, cos(a) * 22, 3, 9, 28, 0xa9bcc0); } war.soon(1.4, () => war.win()); return; }
    }
    this.turn.setFromAxisAngle(UP, this.yaw); this.skull.position.copy(hub); this.skull.quaternion.copy(this.turn); this.skull.rotation.z += 0.03 * sin(war.time * 0.6);
    this.place(0, -4, -27, this.core.at); this.eye.position.copy(this.core.at); this.eye.quaternion.copy(this.turn); this.hd.uPower.value = 0.8 + 0.6 * sin(war.time * 5) ** 2;
    this.bendArms(dt); this.rays.forEach((r, i) => war.runRay(r, dt, this.place((i - 0.5) * 46, 24, -12, A), this.turn, 22, living, this.d));
  }
  private place(x: number, y: number, z: number, out: V3): V3 { return out.set(x, y, z).applyQuaternion(this.turn).add(this.hub); }

  private bendArms(dt: number): void {
    const { war, hub } = this, me = war.world.at, t = war.time; this.count = 0;
    for (const a of this.arms) {
      if (a.state === 'gone') continue; a.t += dt; const base = A.set(hub.x + sin(a.a) * 21, min(-2, hub.y - 30), hub.z + cos(a.a) * 21), down = this.state === 'dying' || a.state === 'cut';
      if (down) { a.tip.lerp(B.set(base.x + sin(a.a) * 60, -40, base.z + cos(a.a) * 60), min(1, dt * 0.9)); if (a.t > 5 && a.state === 'cut') a.state = 'gone'; }
      else if (this.state === 'rise') a.tip.lerp(a.hold && this.t > 5 ? B.copy(a.hold) : B.set(base.x + sin(a.a) * 46, 60 + this.t * 6, base.z + cos(a.a) * 46), min(1, dt * 1.4));
      else if (a.hold) a.tip.lerp(B.copy(a.hold).add(C.set(0, sin(t * 1.1 + a.seed) * 2, 0)), min(1, dt * 3));
      else if (a.state === 'wind') { a.tip.lerp(B.set(base.x + sin(a.a) * 20, 150, base.z + cos(a.a) * 20), min(1, dt * 3)); if (a.t > 1.1) { a.state = 'strike'; a.t = 0; a.aim.copy(me).addScaledVector(war.forward, war.speed * 0.45).sub(base); a.aim.multiplyScalar(min(1, 175 / a.aim.length())).add(base); a.aim.y = max(6, a.aim.y); } }
      else if (a.state === 'strike') { a.tip.lerp(a.aim, min(1, dt * 7)); if (a.t > 0.8) { a.state = 'sway'; a.t = 0; } }
      else { const q = a.a + 0.5 * sin(t * 0.4 + a.seed); a.tip.lerp(B.set(base.x + sin(q) * (70 + 20 * sin(t * 0.7 + a.seed)), 78 + 26 * sin(t * 0.9 + a.seed * 2), base.z + cos(q) * (70 + 20 * cos(t * 0.6 + a.seed))), min(1, dt * 1.6)); }
      // A curve from the foot to the tip, with a wave running along it.
      const rise = 74 + 12 * sin(t * 0.8 + a.seed), b1 = B.set(base.x + sin(a.a) * 34, base.y + rise, base.z + cos(a.a) * 34), b2 = C.copy(a.tip).add(D.set(sin(a.a) * 16, a.hold ? 34 : 20, cos(a.a) * 16));
      for (let i = 0; i <= LINKS; i++) { const k = i / LINKS, n = 1 - k; a.joints[i].set(0, 0, 0).addScaledVector(base, n * n * n).addScaledVector(b1, 3 * n * n * k).addScaledVector(b2, 3 * n * k * k).addScaledVector(a.tip, k * k * k); const s = 3.4 * sin(k * PI) * sin(t * 2 - k * 9 + a.seed); a.joints[i].x += cos(a.a) * s; a.joints[i].z -= sin(a.a) * s; }
      for (let i = 0; i < LINKS; i++) { const p = a.joints[i], d = D.subVectors(a.joints[i + 1], p), l = d.length() || 1, r = 6.8 * (1 - (i / LINKS) * 0.82); Q.setFromUnitVectors(UP, d.divideScalar(l)); this.links.setMatrixAt(this.count++, M.compose(p, Q, B.set(r, l, r))); }
      const p = a.joints[10]; a.target.at.copy(p).y += 3; a.mesh.position.copy(a.target.at); a.target.vel.set(0, 0, 0); a.d.uPower.value = 0.9 + 0.4 * sin(t * 4 + a.seed);
      if (a.hold && a.target.alive && random() < dt * 2) war.burst('spark', a.hold, 5, 26, 0.8, 1.1, 0.2, 0xffd890, 0, 4);
      a.d.uHurt.value = damp(a.d.uHurt.value, 0, 1, dt);
    }
    this.links.count = this.count; this.links.instanceMatrix.needsUpdate = true;
  }

  solid(p: V3, r: number, out: V3, deep: number): number {
    if (this.hub.distanceTo(p) > 260) return deep;
    for (const a of this.arms) if (a.state !== 'gone' && a.state !== 'cut') for (let i = 0; i < LINKS; i++) { const n = 6 * (1 - (i / LINKS) * 0.82); if (abs(a.joints[i].x - p.x) + abs(a.joints[i].z - p.z) < 40) deep = bone(p, r, a.joints[i], a.joints[i + 1], n, out, deep); }
    return bone(p, r, C.copy(this.hub).setY(this.hub.y - 30).clone(), D.copy(this.hub).setY(this.hub.y + 34).clone(), 25, out, deep);
  }
  armour(p: V3, from: V3): boolean { const { hub } = this; if (hub.distanceToSquared(p) > 8100) return false; for (let i = 0; i <= 2; i++) { A.copy(from).lerp(p, i / 2); const y = A.y - hub.y; if (y > -40 && y < 58 && Math.hypot(A.x - hub.x, A.z - hub.z) < 24) { if (random() < 0.05) this.war.world.sound('clack', 0); return true; } } return false; }
}
