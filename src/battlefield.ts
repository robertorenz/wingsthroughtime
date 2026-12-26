import * as THREE from 'three';
import type { Airframe } from './aircraft/types';
import type { Fight, Prop } from './battles';
import { BLOCK } from './scenery/peace';
import * as B from './scenery/battles';

/** Everything on a battlefield that is not a target: the scenery, the friends alongside, and the state of what is being guarded. */

export interface Craft { group: THREE.Group; animate: (dt: number) => void; gone: () => void }
/** An attacker still on its way in. */
export interface Raider { group: THREE.Group }

export interface FieldWorld {
  now(): number;
  plane(): THREE.Vector3;
  /** How far the ground moves in a second. */
  scroll(): number;
  /** Where the waterline is. */
  shore(z: number): number;
  /** Free ground there, clear of roads, rivers and runways. */
  room(x: number, z: number, r: number): boolean;
  put(group: THREE.Group, x: number, z: number): void;
  craft(airframe?: Airframe): Craft;
  raiders(): readonly Raider[];
  /** Anything in the air to shoot at. */
  targets(): readonly { group: THREE.Group }[];
  tracer(from: THREE.Vector3, vel: THREE.Vector3): void;
  puff(at: THREE.Vector3, color: number, size: number, life: number): void;
  smoke(at: THREE.Vector3, scale: number): void;
  flying(): boolean;
  /** Something well done. */
  feat(points: number, text: string): void;
}

const R = Math.random;
const FAR = -560;
/** Where wingmen keep station, and where the bombers under escort do. */
const WING: [number, number, number][] = [[-15, 1.5, 13], [16, 2.5, 17]];
const CHARGE: [number, number, number][] = [[-34, 4, -26], [36, 6, -34], [-52, 8, -52]];

interface Friend extends Craft { at: [number, number, number]; big: boolean; next: number; hurt: number; t: number }

export class Battlefield {
  private fight: Fight | null = null;
  private friends: Friend[] = [];
  private live: THREE.Group[] = [];
  private due: { prop: Prop; at: number }[] = [];
  /** The last piece of cliff or row of streets that was laid. */
  private last: THREE.Group | null = null;
  private rows = 0;
  private bridges: THREE.Group[] = [];
  private nextFlakAt = 0;
  private nextSmokeAt = 0;
  /** Attackers that have reached what they came for. */
  through = 0;

  constructor(private world: FieldWorld) {}

  reset(): void {
    for (const f of this.friends) f.gone();
    this.friends = [];
    this.live = [];
    this.due = [];
    this.bridges = [];
    this.last = null;
    this.rows = this.through = 0;
    this.fight = null;
  }

  begin(fight: Fight): void {
    const now = this.world.now(), p = this.world.plane();
    this.fight = fight;
    this.due = (fight.props ?? []).map((prop, i) => ({ prop, at: now + 400 + i * 900 }));
    const join = (at: [number, number, number], big: boolean, airframe?: Airframe): void => {
      const craft = this.world.craft(airframe);
      craft.group.position.set(p.x + at[0], p.y + at[1], p.z + at[2] + 40);
      this.friends.push({ ...craft, at, big, next: now + 2000 + R() * 2000, hurt: 0, t: R() * 6 });
    };
    for (let i = 0; i < (fight.wing ?? 0); i++) join(WING[i], false);
    // A Superfortress shows up from a long way off; anything smaller keeps closer in.
    const near = fight.charge === 'b29' ? 1 : 0.62;
    if (fight.charge) for (const [x, y, z] of CHARGE.slice(0, 2)) join([x * near, y, z * near], true, fight.charge);
  }

  /** One more has got past. */
  hit(): void {
    this.through++;
    const big = this.friends.filter((f) => f.big);
    if (big.length) big[this.through % big.length].hurt = Math.min(2, big[this.through % big.length].hurt + 1);
  }

  /** What the attackers are after, and how it is doing. */
  get text(): string {
    const raid = this.fight?.raid;
    return raid ? `🛡 ${raid.guard}: ${this.through} OF ${raid.bear} THROUGH` : '';
  }

  get lost(): boolean {
    const raid = this.fight?.raid;
    return !!raid && this.through >= raid.bear;
  }

  update(dt: number): void {
    const fight = this.fight;
    if (!fight) return;
    if (fight.scene === 'cliffs') this.layCliffs();
    else if (fight.scene) this.layStreets(fight.scene === 'blitz');
    this.layProps();
    this.escort(dt);
    this.flak(fight);
    this.burn();
    this.underBridges();
  }

  // ------------------------------------------------------------ the ground

  private put(group: THREE.Group, x: number, z: number): void {
    this.world.put(group, x, z);
    if (group.userData.flames || group.userData.beam || group.getObjectByName('barrel')) this.live.push(group);
  }

  private layProps(): void {
    const w = this.world, now = w.now();
    for (const d of this.due) {
      if (now < d.at) continue;
      const { prop } = d, shore = w.shore(FAR), cliffs = this.fight?.scene === 'cliffs';
      let x = 0, ok = false;
      for (let i = 0; i < 6 && !ok; i++) {
        x = prop.sea ? shore - 34 - R() * 95 : prop.near && cliffs ? shore + prop.r + 38 + R() * prop.near : prop.near ? THREE.MathUtils.clamp(w.plane().x + (R() - 0.5) * 2 * prop.near, -200, 200) : (R() - 0.5) * 400;
        // Cliffs fall away inland, and nothing stands on the slope.
        ok = (prop.sea || !shore || x > shore + prop.r + (cliffs ? 36 : 0) || shore > 300) && w.room(x, FAR, prop.sea ? -prop.r : prop.r);
      }
      d.at = now + (ok ? prop.every * 1000 * (0.75 + R() * 0.5) : 700);
      if (!ok) continue;
      const g = prop.make();
      if (!prop.level) g.rotation.y = R() * Math.PI * 2;
      this.put(g, x, FAR);
    }
  }

  /** Chalk along the waterline, turned to follow it. */
  private layCliffs(): void {
    const w = this.world;
    let z = this.last ? this.last.position.z - B.CLIFF : -230;
    for (; z > -600; z -= B.CLIFF) {
      const x = w.shore(z), on = [z - 6, z + 6].map((q) => w.shore(q)), g = B.makeCliff();
      if (x < -400) break; // no country laid there yet
      const slope = Math.abs(on[0] - on[1]) < 12 ? (on[0] - on[1]) / 12 : 0;
      g.rotation.y = Math.atan(-slope);
      g.scale.z = Math.hypot(1, slope) * 1.04;
      w.put(g, x + 5, z);
      this.last = g;
    }
  }

  /** London, row by row, with the river down the middle. */
  private layStreets(night: boolean): void {
    let z = this.last ? this.last.position.z - BLOCK : -200;
    for (; z > -610; z -= BLOCK) {
      const row = B.makeThamesRow(), n = this.rows++, free = new Set([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
      this.world.put(row, 0, z);
      this.last = row;
      const stand = (col: number, g: THREE.Group, turn = false): void => {
        if (!free.delete(col)) return;
        if (turn && R() < 0.5) g.rotation.y = Math.PI;
        g.position.y = 0.3;
        this.put(g, col * BLOCK, z);
      };
      const set = n % 12;
      if (set === 2) stand(1, B.makeStPauls());
      else if (set === 5) for (const s of [-1, 1] as const) {
        const t = B.makeBridgeTower(s);
        this.put(t, s * 10, z);
        if (s === 1) this.bridges.push(t);
      }
      else if (set === 8) stand(-1, B.makeWestminster());
      else if (set === 11) stand(R() < 0.5 ? 1 : 2, B.makeBattersea());
      if (R() < 0.3) stand(pickCol(), B.makeBarrage());
      if (night) {
        if (R() < 0.75) stand(pickCol(), B.makeSearchlight());
        if (R() < 0.6) stand(pickCol(), B.makeInferno());
      }
      for (const col of [...free]) {
        const r = R(), river = Math.abs(col) === 1;
        if (r < 0.3) continue; // squares and gardens
        stand(col, river && r < 0.6 ? B.makeDock() : r < 0.72 ? B.makeTerraces() : r < 0.95 ? B.makeOffices() : B.makeGasholder(), true);
      }
    }
  }

  private underBridges(): void {
    const p = this.world.plane();
    this.bridges = this.bridges.filter((t) => {
      if (t.position.z < p.z) return true;
      if (Math.abs(p.x) < 6.2 && p.y < 15.5 && this.world.flying()) this.world.feat(500, '🌉 THROUGH TOWER BRIDGE!  +500');
      return false;
    });
  }

  /** Fires, searchlights and turrets keep moving. */
  private burn(): void {
    const w = this.world, now = w.now(), p = w.plane(), t = now * 0.0006, smoke = now > this.nextSmokeAt;
    if (smoke) this.nextSmokeAt = now + 170;
    this.live = this.live.filter((g) => g.parent && g.position.z < 130);
    for (const g of this.live) {
      const flames = g.userData.flames as THREE.Mesh[] | undefined, beam = g.userData.beam as THREE.Group | undefined;
      flames?.forEach((m, i) => m.scale.set(0.85 + R() * 0.3, 0.8 + 0.3 * Math.sin(now * 0.012 + i * 2) + R() * 0.2, 0.85 + R() * 0.3));
      if (flames && smoke && R() < 0.4) w.smoke(new THREE.Vector3(g.position.x, g.userData.smokeFrom as number, g.position.z), 1.2);
      if (!beam) continue;
      // Each light follows a raider if there is one near enough, and searches if not.
      const seen = w.raiders().find((e) => Math.hypot(e.group.position.x - g.position.x, e.group.position.z - g.position.z) < 80);
      if (seen) beam.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), seen.group.position.clone().sub(g.position).normalize()), 0.08);
      else beam.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(t * 1.3 + g.position.x) * 0.5, 0, Math.cos(t + g.position.x * 2) * 0.55)), 0.04);
    }
    void p;
  }

  // ------------------------------------------------------------ friends

  private escort(dt: number): void {
    const w = this.world, p = w.plane(), now = w.now();
    for (const f of this.friends) {
      f.t += dt;
      const g = f.group.position, ease = f.big ? 0.5 : 1.5;
      const low = !w.flying(); // on the runway they go round overhead
      const x = f.big ? p.x * 0.7 + f.at[0] : p.x + f.at[0], y = f.big ? 17 + f.at[1] : Math.max(9, low ? 24 : p.y + f.at[1]), z = p.z + f.at[2];
      const dx = THREE.MathUtils.damp(g.x, x, ease, dt) - g.x;
      g.x += dx;
      g.y = THREE.MathUtils.damp(g.y, y, ease, dt) + Math.sin(f.t * 1.1) * 0.012;
      g.z = THREE.MathUtils.damp(g.z, z, 1.2, dt);
      f.group.rotation.set(0, 0, THREE.MathUtils.damp(f.group.rotation.z, THREE.MathUtils.clamp((-dx / Math.max(dt, 0.001)) * 0.016, -0.5, 0.5), 4, dt));
      f.animate(dt);
      if (f.hurt && now > f.next) {
        f.next = now + 110;
        w.puff(g.clone().add(new THREE.Vector3(3, 1, 3)), f.hurt > 1 ? 0x24211f : 0x6a6a6a, f.hurt > 1 ? 2.6 : 1.7, 1.3);
      } else if (!f.big && !low && now > f.next) {
        const foe = w.targets().find((e) => {
          const d = e.group.position;
          return d.z > -330 && d.z < g.z - 40 && Math.abs(d.x - g.x) < 26;
        });
        f.next = now + (foe ? 210 : 400);
        if (!foe || Math.sin(now * 0.0009 + f.at[0]) < 0.35) continue; // short bursts, and mostly wide
        const from = g.clone().add(new THREE.Vector3(0, 0.6, -4)), to = foe.group.position.clone().add(new THREE.Vector3((R() - 0.5) * 26, (R() - 0.5) * 18, 25));
        w.tracer(from, to.sub(from).normalize().multiplyScalar(230));
      }
    }
  }

  /** Our own guns below put up black puffs around the raiders. */
  private flak(fight: Fight): void {
    const w = this.world, now = w.now();
    if (!fight.home || now < this.nextFlakAt) return;
    this.nextFlakAt = now + 260 + R() * 300;
    const seen = w.raiders().filter((e) => e.group.position.z > -420 && e.group.position.z < -90);
    if (!seen.length) return;
    const at = seen[Math.floor(R() * seen.length)].group.position.clone().add(new THREE.Vector3((R() - 0.5) * 30, (R() - 0.5) * 14, (R() - 0.5) * 24));
    w.puff(at, 0xffb45a, 1.3, 0.16);
    w.puff(at, 0x1f1f21, 2.1, 1.5);
  }
}

const pickCol = (): number => (R() < 0.5 ? -1 : 1) * (1 + Math.floor(R() * 5));
