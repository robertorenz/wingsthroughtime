import * as THREE from 'three';
import type { Target } from './hunter';
import { bone } from './queen';
import { Mason } from './scenery/mason';
import { dials, machineMat, type Dials } from './scenery/martian';
import type { Boss, Ray, War } from './war';

/** A feathered serpent of metal, two hundred metres long, that was under the great square all the time. Seven suns along its back keep it in the air. */

const { PI, cos, floor, hypot, max, min, random, sin } = Math;
const { clamp } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const A = V(), B = V(), C = V(), D = V(), X = V(), Y = V(), Z = V(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(), UP = V(0, 1, 0), BODY = 30, GAP = 7.6, SUNS = 7, JADE = 0x3f8a6e, GOLD = 0xc8963a, RED = 0xa83a2a;
const size = (i: number): number => (i < 3 ? 0.8 + i * 0.1 : i < 18 ? 1.05 : 1.05 - (i - 18) * 0.068);

function head(): THREE.BufferGeometry {
  const m = new Mason().coat('metal', JADE).box(0, 1, 2, 11, 8, 14, { top: 0.82 }).box(0, 1.4, -9, 9, 5.4, 12, { top: 0.7 }).coat('metal', GOLD).box(0, 6, -13, 5, 2.6, 4, { top: 0.6 }).box(0, 0.4, -9.4, 9.8, 1.2, 12.6);
  for (const e of [-1, 1]) { m.coat('glow', 0x8affb0).ball(e * 4.6, 6.4, -3.4, 1.9, 1.7, 10).coat('metal', GOLD).bar([e * 5.4, 8.6, 0], [e * 3.6, 9, -7], 1, 6, 0.5).coat('metal', 0xe8e0c8); for (const z of [-14.4, -11, -7.6]) m.bar([e * 3.8, 0.6, z], [e * 3.5, -2.8, z - 0.5], 0.7, 6, 0.06); }
  // A collar of feathers.
  for (let i = 0; i < 17; i++) { const a = (i / 16 - 0.5) * PI * 1.5, s = sin(a), c = cos(a), L = 15 + 4 * (i % 2); m.coat('metal', i % 3 === 0 ? RED : i % 3 === 1 ? JADE : GOLD); const p = (r: number, w: number, z: number): [number, number, number] => [s * r + c * w, 4 + c * r - s * w, z], q: [number, number, number][] = [p(5, -1.2, 7), p(5, 1.2, 7), p(L, 1.9, 13), p(L, -1.9, 13)]; m.quad(q[0], q[1], q[2], q[3]).quad(q[3], q[2], q[1], q[0]).coat('glow', 0xffc45a).ball(s * (L - 1), 4 + c * (L - 1), 12.6, 0.8, 0.8, 6); }
  return m.geometry();
}
const jaw = (): THREE.BufferGeometry => { const m = new Mason().coat('metal', JADE).box(0, -1.6, -7, 8, 2.2, 14, { top: 1.1 }).coat('metal', RED).box(0, 0.6, -7, 5, 0.5, 12); for (const e of [-1, 1]) for (const z of [-12.6, -9, -5.4]) m.coat('metal', 0xe8e0c8).bar([e * 3.2, 0.4, z], [e * 3, 3, z], 0.6, 6, 0.06); return m.geometry(); };
const ring = (): THREE.BufferGeometry => {
  const m = new Mason(); for (const [z, r, c] of [[-4.4, 5.4, 0x35745c], [-1.4, 6, JADE], [1.6, 5.6, 0x35745c]] as const) m.coat('metal', c).bar([0, 0, z], [0, 0, z + 3], r, 14, r * 0.9); m.coat('metal', GOLD).bar([0, 0, -4.8], [0, 0, -3.8], 6.3, 14).coat('metal', 0xd8c89a).bar([0, -2.2, -4.4], [0, -2.2, 4.6], 4.6, 10);
  for (const [a, c, l] of [[0, RED, 9], [0.5, GOLD, 8], [-0.5, GOLD, 8], [1.1, JADE, 10], [-1.1, JADE, 10]] as const) { const s = sin(a), k = cos(a), p = (r: number, w: number, z: number): [number, number, number] => [s * r, k * r + w * 0, z + w]; const q = [p(5, -2.4, 0), p(5, 2.4, 0), p(5 + l, 1.4, 6), p(5 + l, -1.2, 6)]; m.coat('metal', c).quad(q[0], q[1], q[2], q[3]).quad(q[3], q[2], q[1], q[0]); } return m.geometry();
};

interface Sun { mesh: THREE.Mesh; d: Dials; target: Target; i: number }

export class Serpent implements Boss {
  readonly hub = V(0, -60, 0); readonly girth = 46; readonly under = false; readonly core: Target; readonly rays: Ray[];
  private d = dials(3); private hd = dials(4); private skull: THREE.Mesh; private chin: THREE.Mesh; private throat: THREE.Mesh; private links: THREE.InstancedMesh; private tail: THREE.Mesh; private suns: Sun[]; private trail: V3[] = []; private joints: V3[] = Array.from({ length: BODY + 1 }, () => V(0, -200, 0));
  private fwd = V(0, 1, 0); private roll = 0; private state: 'away' | 'rise' | 'fight' | 'open' | 'dying' | 'dead' = 'away'; private t = 0; private next = 0; private gape = 0; private orbit = 0; private strike = 0; private nextStrike = 0; private fall = 0; private beat = 0; private turn = new THREE.Quaternion();

  constructor(private war: War, private hole: readonly [number, number], private middle: readonly [number, number]) {
    this.skull = war.machine(head(), this.d); this.chin = war.machine(jaw(), this.d); this.throat = war.machine(new Mason().coat('glow', 0xff7a3a).ball(0, 0, 0, 3.4, 2.6, 12).geometry(), this.hd); this.tail = war.machine(new Mason().coat('metal', GOLD).bar([0, 0, -3], [0, 0, 9], 2.2, 10, 0.3).coat('glow', 0xffc45a).ball(0, 0, 3, 2.6, 2.2, 8).ball(0, 0, 7, 1.7, 1.5, 8).geometry(), this.d);
    this.links = new THREE.InstancedMesh(ring(), machineMat(this.d), BODY); this.links.castShadow = true; this.links.frustumCulled = false; this.links.visible = false; war.city.root.add(this.links);
    const g = new Mason().coat('glow', 0xffa640).ball(0, 0, 0, 5, 3.4, 14).coat('metal', GOLD).turned(0, -2, 0, [[5.2, 0], [7.4, 1], [7.4, 2], [5, 2.6]], 16); for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; g.bar([sin(a) * 6.6, -0.6, cos(a) * 6.6], [sin(a) * 9.6, 0.4, cos(a) * 9.6], 0.9, 5, 0.08); } const face = g.geometry();
    this.suns = Array.from({ length: SUNS }, (_, i) => { const d = dials(4), l: Sun = { mesh: war.machine(face, d), d, i: 2 + i * 3, target: war.aim('SUN', 9.5, 18, true, (n: number) => this.hurt(l, n)) }; l.target.alive = false; l.target.plain = l.target.soft = true; return l; });
    this.core = war.aim('ITS THROAT', 12, 70, true, (n) => this.hurtHeart(n)); this.core.alive = false; this.core.soft = true; this.rays = [0, 1].map((k) => war.makeRay(this.d, 22, k));
  }
  get up(): boolean { return this.skull.visible; }
  get dying(): boolean { return this.state === 'dying'; }
  private get left(): number { return this.suns.filter((l) => l.target.alive).length; }
  text(): string { return this.state === 'rise' ? 'OUT OF THE ZÓCALO' : this.state === 'fight' ? `${this.left} SUNS LEFT` : this.state === 'open' ? 'SHOOT INTO ITS OPEN JAWS' : 'IT IS FALLING'; }
  start(): void { const [x, z] = this.hole; this.state = 'rise'; this.t = 0; this.hub.set(x, -40, z); this.trail = Array.from({ length: 260 }, (_, i) => V(x, -40 - i, z)); for (const o of [this.skull, this.chin, this.throat, this.links, this.tail, ...this.suns.map((l) => l.mesh), ...this.rays.map((r) => r.mesh)]) o.visible = true; const p = V(x, 4, z); this.war.blast(p, 5); this.war.jolt(0.9); this.war.burst('smoke', p, 50, 44, 5, 12, 46, 0x9a8a70, 0.9, 20); this.war.world.sound('howl', 1.3); }

  private hurt(l: Sun, n: number): void {
    const { war } = this; l.target.hp -= n; l.d.uFlash.value = 1; if (l.target.hp > 0) return; l.target.alive = false; l.mesh.visible = false; war.blast(l.target.at.clone(), 2.6); war.jolt(0.35); war.world.sound('howl', 1); this.d.uHurt.value = min(0.75, this.d.uHurt.value + 0.1);
    const left = this.left; war.world.earn(1500, left ? `💥 A SUN HAS GONE OUT, ${left} LEFT  +1500` : '💥 ALL THE SUNS ARE OUT! NOW INTO ITS JAWS  +1500', 'lungs'); if (left === 4) { war.drop(); for (let i = 0; i < 3; i++) war.hatch(l.target.at.clone().add(V((i - 1) * 24, 20, 0)), A.set((i - 1) * 0.6, 0.6, 0.5).normalize().clone()); } if (!left) { this.state = 'open'; this.t = 0; this.core.alive = true; this.strike = 0; this.nextStrike = war.time + 2; war.drop(); }
  }
  private hurtHeart(n: number): void { const { war } = this; this.core.hp -= n; this.hd.uFlash.value = 1; this.d.uHurt.value = 0.5 + 0.5 * (1 - this.core.hp / this.core.max); if (this.core.hp > 0) return; this.core.alive = false; this.state = 'dying'; this.t = 0; this.fall = 0; war.world.bar(null, 0); war.world.sound('howl', 1.4); war.world.earn(10000, '🐍 THE SERPENT IS FALLING!  +10 000', 'queens'); for (const m of war.mantas) if (m.target.alive) war.hurtManta(m, 99); }

  run(dt: number): void {
    const { war, hub, fwd } = this, w = war.world, me = w.at; if (this.state === 'away') return; this.t += dt; for (const d of [this.d, this.hd, ...this.suns.map((l) => l.d)]) d.uFlash.value = max(0, d.uFlash.value - dt * 6);
    const living = this.state === 'fight' || this.state === 'open', was = A.copy(fwd).clone(); let speed = this.state === 'rise' ? 38 : this.strike > 0 ? 62 : this.state === 'open' ? 40 : 46; const want = B.set(0, 1, 0);
    if (this.state === 'rise') { if (this.t > 3.4) want.set(0.5, 0.5, 1).normalize(); if (random() < 0.7) war.burst('smoke', V(this.hole[0], 3, this.hole[1]), 1, 30, 3, 8, 30, 0x9a8a70, 0.8, 14); if (this.t > 6) { this.state = 'fight'; for (const l of this.suns) l.target.alive = true; w.say('🐍 IT WAS UNDER THE ZÓCALO ALL THE TIME! SHOOT THE SEVEN SUNS ON ITS BACK'); this.rays.forEach((r, i) => { r.next = war.time + 4 + i * 3; }); this.next = war.time + 8; this.nextStrike = war.time + 12; } }
    else if (living) {
      // Great loops over the middle of the town, and now and then straight at whoever flies.
      this.orbit += dt * 0.13; const o = this.orbit; C.set(this.middle[0] + 340 * sin(o), 168 + 46 * sin(o * 2.3) + 18 * sin(war.time * 0.9), this.middle[1] + 270 * sin(o * 2) * 0.9 + 40 * cos(o)); if (hub.distanceTo(C) > 420) this.orbit -= dt * 0.1;
      if (this.strike > 0) { this.strike -= dt; C.copy(me).addScaledVector(war.forward, war.speed * 0.5); if (hub.distanceTo(me) < 46) this.strike = 0; } else if (war.time > this.nextStrike && hub.distanceTo(me) < 520) { this.strike = this.state === 'open' ? 6 : 4.5; this.nextStrike = war.time + (this.state === 'open' ? 9.5 : 15); w.sound('howl', 0.7); w.say('🐍 IT IS COMING AT YOU!'); }
      want.subVectors(C, hub).normalize(); const roofs = max(war.city.top(hub.x + fwd.x * 90, hub.z + fwd.z * 90), war.city.top(hub.x + fwd.x * 45, hub.z + fwd.z * 45)); if (hub.y < roofs + 34) want.y = max(want.y, 0.5); want.normalize();
    } else if (this.state === 'dying') { this.fall = min(1, this.t / 4); want.set(fwd.x + 0.5 * sin(this.t * 2), -1.3 * this.fall, fwd.z + 0.5 * cos(this.t * 2)).normalize(); speed = 46 + 26 * this.fall; this.d.uPower.value = max(0, 1.4 - this.t * 0.25) * (0.5 + random()); if (random() < dt * 10) war.blast(this.joints[floor(random() * BODY)].clone(), 1.4 + random()); }
    if (this.state !== 'dead') {
      const cosine = clamp(fwd.dot(want), -1, 1), off = Math.acos(cosine), rate = (this.state === 'rise' ? 0.9 : this.strike > 0 ? 0.95 : 0.7) * dt; if (off > 1e-3) { if (cosine < -0.95) want.add(X.set(0.4, 0.2, 0)); fwd.lerp(want, min(1, rate / off)).normalize(); } if (fwd.y > 0.96 && this.state !== 'rise') fwd.setY(0.9).normalize(); hub.addScaledVector(fwd, speed * dt);
      const side = was.x * fwd.z - was.z * fwd.x; this.roll += (clamp(side / max(dt, 1e-3) * 0.9, -0.7, 0.7) - this.roll) * min(1, dt * 2);
      for (let n = 0; n < 6 && this.trail[0].distanceTo(hub) >= 1; n++) { const last = this.trail[0]; this.trail.unshift(last.clone().addScaledVector(C.subVectors(hub, last).normalize(), 1)); if (this.trail.length > 300) this.trail.pop(); }
      if (this.state === 'dying' && hub.y < war.city.level(hub.x, hub.z) + 8) { this.state = 'dead'; this.d.uPower.value = 0; this.t = 0; const p = hub.clone(); war.blast(p, 7); war.light(p, 900, 0xd8ffb0, 5, 0.8); war.jolt(1); war.burst('smoke', p, 60, 50, 5, 14, 60, 0x9a8a70, 0.9, 12); war.soon(2.4, () => war.win()); }
    } else { for (const p of this.trail) { const g = war.city.level(p.x, p.z) + 5; if (p.y > g) p.y = max(g, p.y - (20 + this.t * 46) * dt); } if (this.t < 4 && random() < dt * 9) { const p = this.joints[floor(random() * BODY)]; war.blast(p.clone(), 1.6); war.scorch(p.x, p.z, true); war.blaze(p.clone(), 12, 60); } }
    if (living) {
      const near = war.city.landmarks.filter((l) => l.worth && l.whole > 0).sort((a, b) => a.at.distanceTo(hub) - b.at.distanceTo(hub))[0] ?? war.city.landmarks[0], busy = this.rays.some((r) => r.state !== 'idle' && r.prey === 'me'); for (const r of this.rays) if (r.state === 'idle' && war.time > r.next) { if (busy) r.next = war.time + 1; else war.choose(r, hub, near); break; }
      if (near.whole > 0 && hypot(near.at.x - hub.x, near.at.z - hub.z) < near.r + 90) war.harm(near, dt * 0.012);
      if (war.time > this.next && me.distanceTo(hub) < 560) { this.next = war.time + 7; for (let i = 3; i < BODY; i += 3) { const p = this.joints[i]; war.bolt(p, D.copy(me).addScaledVector(war.forward, war.speed * 1.2).sub(p).normalize().addScaledVector(Y.set(random() - 0.5, random() - 0.5, random() - 0.5), 0.14).normalize(), 130); } w.sound('zap', 0.8); }
      if (this.left) w.bar('THE FEATHERED SERPENT', this.suns.reduce((n, l) => n + (l.target.alive ? l.target.hp / l.target.max : 0), 0) / SUNS); else w.bar('ITS THROAT', this.core.hp / this.core.max); if (random() < dt * 8) { const p = this.joints[floor(random() * BODY)]; war.puffs.add('glow', p.x, p.y, p.z, 0, 0, 0, 0.7, 5, 1, 0x8affb0); }
    }
    this.draw(dt, living);
  }

  private basis(ahead: V3, roll: number): THREE.Quaternion { Z.copy(ahead).negate(); X.crossVectors(UP, Z); if (X.lengthSq() < 1e-4) X.set(1, 0, 0); X.normalize(); Y.crossVectors(Z, X); return Q.setFromRotationMatrix(M.makeBasis(X, Y, Z)).multiply(this.turn.setFromAxisAngle(A.set(0, 0, 1), roll)); }
  private draw(dt: number, living: boolean): void {
    const { war, hub } = this, past = (s: number): V3 => this.trail[min(this.trail.length - 1, max(0, floor(s)))], q0 = this.basis(this.fwd, this.roll).clone(); this.beat += dt * (this.state === 'dead' ? 0 : 3.2);
    this.skull.position.copy(hub); this.skull.quaternion.copy(q0); const want = this.state === 'open' ? 0.55 + 0.12 * sin(war.time * 4) : this.strike > 0 ? 0.6 : this.rays.some((r) => r.state !== 'idle') ? 0.34 : 0.08; this.gape += (want - this.gape) * min(1, dt * 3); this.chin.position.copy(A.set(0, -1.4, 0).applyQuaternion(q0).add(hub)); this.chin.quaternion.copy(q0).multiply(this.turn.setFromAxisAngle(X.set(1, 0, 0), -this.gape)); this.core.at.set(0, -0.4, -5).applyQuaternion(q0).add(hub); this.core.vel.copy(this.fwd).multiplyScalar(46); this.throat.position.copy(this.core.at); this.hd.uPower.value = this.core.alive ? 1 + 0.6 * sin(war.time * 5) ** 2 : 0.4;
    for (let i = 0; i <= BODY; i++) { const p = past(9 + i * GAP), wave = (living || this.state === 'dying' ? 1 : 0) * min(1, i / 5); this.joints[i].copy(p); this.joints[i].y += sin(this.beat - i * 0.55) * 2.6 * wave; }
    for (let i = 0; i < BODY; i++) { const p = this.joints[i], ahead = C.subVectors(i ? this.joints[i - 1] : hub, this.joints[i + 1]); if (ahead.lengthSq() < 1e-4) ahead.set(0, 1, 0); const k = size(i), q = this.basis(ahead.normalize(), this.roll * 0.6); M.compose(p, q, S.set(k, k, 1)); this.links.setMatrixAt(i, M); const l = this.suns.find((u) => u.i === i); if (l) { D.set(0, 8.4 * k, 0).applyQuaternion(q).add(p); if (dt > 0) l.target.vel.subVectors(D, l.target.at).divideScalar(dt); if (l.target.vel.lengthSq() > 8000) l.target.vel.setScalar(0); l.target.at.copy(D); l.mesh.position.copy(D); l.mesh.quaternion.copy(q); l.d.uPower.value = 0.9 + 0.4 * sin(war.time * 4 + i); } if (i === BODY - 1) { this.tail.position.copy(this.joints[BODY]); this.tail.quaternion.copy(q); } }
    this.links.instanceMatrix.needsUpdate = true; this.rays.forEach((r, i) => war.runRay(r, dt, A.set((i - 0.5) * 9.2, 6.4, -5).applyQuaternion(q0).add(hub).clone(), q0, 14, living, this.d));
  }
  solid(p: V3, r: number, out: V3, deep: number): number { if (this.state === 'dead') return deep; deep = bone(p, r, A.copy(this.hub).addScaledVector(this.fwd, 12).clone(), B.copy(this.hub).addScaledVector(this.fwd, -6).clone(), 5.5, out, deep); for (let i = 0; i < BODY; i++) { const a = this.joints[i]; if (a.distanceToSquared(p) < 700) deep = bone(p, r, a, this.joints[i + 1], 5.6 * size(i), out, deep); } return deep; }
  armour(p: V3): boolean { for (let i = 0; i < BODY; i++) if (this.joints[i].distanceToSquared(p) < (5 * size(i)) ** 2) { if (random() < 0.05) this.war.world.sound('clack', 0); return true; } return false; }
}
