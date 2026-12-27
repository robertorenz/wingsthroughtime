import * as THREE from 'three';
import { Kit } from './scenery/kit';
import { makeMothership, makeRing, makeSkyWhale } from './scenery/ages';
import { makeBattleship, makeFlattop } from './scenery/carrier';
import { lavaDisc, makeColossus, makeFlareVent } from './scenery/strange';
import { halfSpan } from './wear';

export type BossKind = 'airship' | 'fortress' | 'battleship' | 'skywhale' | 'mothership' | 'colossus';

/** One thing on a boss that can be shot at. Until the guns are silenced the core is armoured. */
export interface Part { group: THREE.Group; hp: number; hitR: number; speed: number; armoured?: boolean }

export interface BossWorld<P extends Part> {
  scene: THREE.Scene;
  now(): number;
  plane(): THREE.Vector3;
  scroll(): number;
  /** Put a part among the enemies, where every weapon can find it. */
  part(group: THREE.Group, hp: number, hitR: number): P;
  gone(part: P): void;
  drop(o: THREE.Object3D): void;
  /** The heavy bomber of the day, for the giant built from it. */
  heavy(): { group: THREE.Group; animate(dt: number): void };
  fire(from: THREE.Vector3, dir: THREE.Vector3): void;
  explode(at: THREE.Vector3, count: number, size: number, ring?: boolean): void;
  smoke(at: THREE.Vector3, size: number): void;
  say(text: string): void;
  horn(): void;
  /** A gun has been knocked out. */
  silenced(at: THREE.Vector3): void;
  /** Health bar; null puts it away. */
  bar(state: { name: string; guns: number; left: number; health: number } | null): void;
  /** It sends out fighters of its own. */
  launch(from: THREE.Vector3): void;
  /** Something useful falls out of it. */
  spill(from: THREE.Vector3): void;
  over(beaten: boolean, at: THREE.Vector3): void;
}

/** `tough`: how much it takes. `wait`: how long it waits between shots. `abeam`: it holds off to port, for a gunship. */
export interface BossOrder { tough?: number; wait?: number; abeam?: boolean; name?: string; /** The ship is an aircraft carrier. */ carrier?: boolean; /** Seconds before it gives up and leaves. */ stay?: number }

const NAMES: Record<BossKind, string[]> = {
  airship: ['THE IRON WHALE', 'THE GREY LEVIATHAN', 'THUNDERHEAD'],
  fortress: ['THE GIANT', 'THE FLYING CITADEL', 'GOLIATH'],
  battleship: ['THE IRON DUCHESS', 'THE SEA WOLF', 'BLACK ADMIRAL'],
  skywhale: ['THE CLOTH WHALE'],
  mothership: ['THE MOTHERSHIP'],
  colossus: ['THE LORD OF THE MOUNTAIN'],
};
const GUN_HP = 15, CORE_HP = 80;
const STAY = 120;      // seconds before it gives up and leaves
const SPAN = 50;       // from the middle of the flying giant to its wingtip
const MOST = 4;        // the most that one hit from any weapon does
const ABEAM = 88;      // how far off to port it keeps from a gunship
const DYING = 2.8;
/** On the mothership's hull, behind the ring. */
const HULL_GUNS: [number, number, number][] = [[0, 9.6, 11], [-19, 5.2, 9], [19, 5.2, 9], [-12, -5.6, 14], [12, -5.6, 14]];

/** A gun turret, barrels along +z. */
export function makeTurret(size: number, barrels: number): THREE.Group {
  const k = new Kit(), DARK = 0x3d464d;
  k.ball('plain', 1.25, 1.05, 1.25, DARK, 0, 0, 0, 14).cyl('plain', 1.5, 1.4, 0.5, 0xa8402f, 0, -0.7, 0, 'y', 16);
  for (let i = 0; i < barrels; i++) k.cyl('plain', 0.17, 0.13, 2.6, 0x23292e, (i - (barrels - 1) / 2) * 0.62, 0.15, 2, 'z', 8);
  const g = k.build(), glow = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffa23a, transparent: true, opacity: 0, depthWrite: false }));
  glow.position.z = 3.2;
  g.add(glow);
  g.userData.glow = glow;
  g.scale.setScalar(size);
  return g;
}

/** A rigid airship 92 m long, nose towards -z. */
export function makeAirship(): THREE.Group {
  const k = new Kit(), SKIN = 0xa9afb3, RIB = 0x868d93, DARK = 0x4a5258, RED = 0xa8402f;
  const outline: [number, number][] = [[0, -46], [2.6, -44.5], [5.4, -40], [8, -32], [9.6, -20], [10, -6], [9.9, 8], [9, 22], [6.8, 34], [3.6, 43], [0.8, 47]];
  // The profile is turned about the long axis; flat-shaded panels show its frames.
  const lathe = new THREE.LatheGeometry(outline.map(([r, z]) => new THREE.Vector2(r, z)), 20);
  k.add('plain', lathe, SKIN, 0, 0, 0, Math.PI / 2);
  for (const [r, z] of outline.slice(2, 9)) k.add('plain', new THREE.TorusGeometry(r + 0.05, 0.16, 5, 28), RIB, 0, 0, z);
  for (const s of [-1, 1]) {
    k.box('plain', 11, 0.6, 12, SKIN, s * 8, -0.3, 36).box('plain', 3.4, 0.7, 11, RED, s * 12, -0.35, 37);
    // Black crosses on white, amidships.
    k.box('plain', 0.3, 6, 6, 0xe8e9e6, s * 9.95, -3, -4).box('plain', 0.34, 5, 1.5, 0x22272b, s * 9.98, -2.5, -4).box('plain', 0.34, 1.5, 5, 0x22272b, s * 9.98, -0.75, -4);
    for (const z of [-20, 18]) {
      k.ball('plain', 1.9, 1.7, 4.4, DARK, s * 10, -8.4, z, 14).cyl('plain', 0.14, 0.14, 4, RIB, s * 8.8, -6, z - 1.5).cyl('plain', 0.14, 0.14, 4, RIB, s * 8.8, -6, z + 1.5);
      k.box('plain', 0.2, 5, 0.4, 0x5d4a35, s * 10, -10.9, z + 4.6);
    }
  }
  k.box('plain', 0.6, 10, 12, SKIN, 0, 4.6, 36).box('plain', 0.7, 3.4, 11, RED, 0, 11.4, 37).box('plain', 0.6, 8, 11, SKIN, 0, -13, 36);
  k.box('plain', 3.4, 2.4, 14, DARK, 0, -12.4, -27).box('lit', 3.5, 0.9, 11, 0xffffff, 0, -11.4, -28).box('plain', 1, 1, 34, DARK, 0, -10.8, 2);
  return k.build();
}

/** A huge enemy that keeps pace ahead of the player. Its guns have to go before it will. */
export class Boss<P extends Part> {
  private hull: THREE.Group | null = null;
  private kind: BossKind = 'airship';
  private name = '';
  private guns: { part: P; at: THREE.Vector3; fires: number; /** The part of it they turn with. */ on?: THREE.Object3D }[] = [];
  /** The mothership's ring of guns, until it is broken; then what is still to come. */
  private ring: THREE.Group | null = null;
  private hidden = 0;
  /** The lava that a giant stands in. */
  private pool: THREE.Object3D | null = null;
  private tough = 1;
  private wait = 1;
  private stay = STAY;
  private fanAt = 0;
  private launchAt = 0;
  private count = 0;
  private core: P | null = null;
  private coreAt = new THREE.Vector3();
  private full = 1;
  private t = 0;
  private x = 0;
  private z = 0;
  private dying = 0;
  private leaving = false;
  private nextShotAt = 0;
  private volleyAt = 0;
  private nextPuffAt = 0;
  private toldAt = 0;
  private animate: (dt: number) => void = () => {};
  /** Holds off to port, where a gunship can reach it. */
  private abeam = false;
  private flat = false;

  constructor(private world: BossWorld<P>) {}

  get active(): boolean {
    return !!this.hull;
  }

  /** It is a ship, so bombs reach it. */
  get afloat(): boolean {
    return !!this.hull && this.kind === 'battleship';
  }

  reset(): void {
    if (this.hull) this.world.drop(this.hull);
    if (this.pool) this.world.drop(this.pool);
    this.hull = this.core = this.ring = this.pool = null; // the parts go with the other enemies
    this.guns = [];
    this.hidden = 0;
    this.world.bar(null);
  }

  start(kind: BossKind, { tough = 1, wait = 1, abeam = false, name, carrier = false, stay = STAY * (kind === 'battleship' ? 1.3 : 1) }: BossOrder = {}): void {
    this.reset();
    this.tough = tough;
    this.wait = wait;
    this.stay = stay;
    const w = this.world, p = w.plane();
    this.kind = kind;
    this.abeam = abeam;
    this.flat = carrier;
    this.name = name ?? NAMES[kind][Math.floor(Math.random() * NAMES[kind].length)];
    this.animate = () => {};
    let spots: [number, number, number][], size = 1.7, barrels = 2, ons: (THREE.Object3D | undefined)[] = [];
    if (kind === 'airship') {
      this.hull = makeAirship();
      spots = [[0, 11, -20], [0, 10.6, 16], [-10, -10.6, -20], [10, -10.6, -20], [-10, -10.6, 18], [10, -10.6, 18]];
      this.coreAt.set(0, 0, 0);
    } else if (kind === 'skywhale') {
      this.hull = makeSkyWhale();
      spots = [[0, 8.4, -5], [-1.8, -12.4, -18], [1.8, -12.4, 14.5], [0, 4.6, 32]];
      size = 1.5;
      barrels = 1;
      this.coreAt.set(0, 0, 0);
    } else if (kind === 'mothership') {
      this.hull = makeMothership();
      this.ring = makeRing();
      this.hull.add(this.ring);
      spots = Array.from({ length: 6 }, (_, i): [number, number, number] => [Math.sin(i * Math.PI / 3) * 46, 2.6, Math.cos(i * Math.PI / 3) * 46]);
      size = 2;
      this.hidden = HULL_GUNS.length;
      this.coreAt.set(0, -8, 0);
    } else if (kind === 'colossus') {
      this.hull = makeColossus();
      const pool = lavaDisc(44), arms = ['left', 'right'].map((n) => this.hull!.getObjectByName(n)!);
      pool.name = 'pool';
      w.scene.add(pool);
      this.pool = pool;
      spots = [[-22, 19, 5], [22, 19, 5], [0, 26, 14], [-9, -8, 27], [9, -8, 27]];
      ons = [undefined, undefined, undefined, ...arms];
      size = 1.9;
      this.coreAt.set(0, 3.5, 14);
    } else if (kind === 'battleship') {
      this.hull = carrier ? makeFlattop() : makeBattleship();
      spots = carrier ? [-14, 14, 28].flatMap((z): [number, number, number][] => [[-10.2, 5, z], [10.2, 5, z]]) : [[0, 5.2, -31], [0, 6.4, -20], [0, 5.2, 19], [0, 5.2, 30], [-5.4, 7.4, -2], [5.4, 7.4, -2]];
      size = carrier ? 1.6 : 2;
      barrels = carrier ? 2 : 3;
      this.coreAt.set(0, carrier ? 6 : 8.5, carrier ? 2 : -4);
    } else {
      const { group, animate } = w.heavy();
      this.hull = new THREE.Group().add(group);
      this.animate = animate;
      group.rotation.y = 0;
      group.scale.multiplyScalar(SPAN / Math.max(1, halfSpan(group)));
      this.hull.updateMatrixWorld(true);
      // Find where wings and fuselage are by feeling for them from above and below.
      const ray = new THREE.Raycaster(), up = new THREE.Vector3(0, 1, 0);
      const feel = (x: number, below = false): THREE.Vector3[] => {
        const hits: THREE.Vector3[] = [];
        for (let z = -90; z <= 90; z += 2) {
          ray.set(new THREE.Vector3(x, below ? -90 : 90, z), below ? up : up.clone().negate());
          const hit = ray.intersectObject(group, true).find((h) => h.object.visible);
          if (hit) hits.push(hit.point);
        }
        return hits;
      };
      const mid = (a: THREE.Vector3[], f: number): THREE.Vector3 => a[Math.min(a.length - 1, Math.floor(a.length * f))] ?? new THREE.Vector3();
      const spine = feel(0.6), keel = feel(0.6, true), l = mid(feel(-19), 0.5), r = mid(feel(19), 0.5), L = mid(feel(-34), 0.5), Rt = mid(feel(34), 0.5);
      const tail = mid(spine, 0.96);
      spots = [
        [0, mid(spine, 0.5).y + 0.6, mid(spine, 0.5).z], [0, mid(keel, 0.55).y - 0.6, mid(keel, 0.55).z], [0, Math.min(tail.y, mid(spine, 0.5).y), tail.z + 1.5],
        [-19, l.y + 0.8, l.z], [19, r.y + 0.8, r.z], [-34, L.y + 0.8, L.z], [34, Rt.y + 0.8, Rt.z],
      ];
      size = 2;
      this.coreAt.set(0, (mid(spine, 0.4).y + mid(keel, 0.4).y) / 2, mid(spine, 0.4).z);
    }
    w.scene.add(this.hull);
    this.t = this.dying = 0;
    this.leaving = false;
    this.x = abeam ? p.x - ABEAM : THREE.MathUtils.clamp(p.x, -120, 120);
    this.z = kind === 'battleship' ? -520 : kind === 'colossus' ? -290 : -480;
    // The core first: a round that could strike either is taken by the gun.
    this.core = w.part(new THREE.Group(), Math.round(CORE_HP * tough * (kind === 'battleship' ? 0.75 : 1)), kind === 'battleship' ? 7 : 9);
    this.core.armoured = true;
    this.guns = spots.map((s, i) => ({ part: w.part(kind === 'colossus' ? makeFlareVent(size) : makeTurret(size, barrels), Math.round(GUN_HP * tough * (kind === 'battleship' ? 0.75 : 1)), kind === 'battleship' ? 4.2 : 3.6), at: new THREE.Vector3(...s), fires: 0, on: this.ring ?? ons[i] }));
    this.count = this.guns.length;
    this.full = this.core.hp + this.guns.reduce((n, g) => n + g.part.hp, 0) + this.hidden * Math.round(GUN_HP * tough);
    this.fanAt = w.now() + 14000;
    this.launchAt = w.now() + 16000;
    this.nextShotAt = w.now() + 5500;
    this.volleyAt = w.now() + 11000;
    this.place();
    w.say(`⚠ BOSS: ${this.name}`);
    w.horn();
  }

  /** `calm`: the player is on the ground or on a deck, so it holds its fire. */
  update(dt: number, calm: boolean): void {
    const hull = this.hull, core = this.core, w = this.world, p = w.plane();
    if (!hull) return;
    this.t += dt;
    this.animate(dt);
    if (this.dying > 0) return this.sink(dt, hull);
    if (!core) return;
    if (this.t > this.stay && !this.leaving) {
      this.leaving = true;
      w.say(`${this.name} GOT AWAY`);
    }
    const ease = 1 - Math.exp(-0.9 * dt);
    if (this.leaving) {
      this.z -= 75 * dt;
      if (this.kind !== 'battleship') hull.userData.lift = (hull.userData.lift ?? 0) + (this.kind === 'colossus' ? -22 : 7) * dt;
      if (this.z < -560) {
        for (const g of this.guns) w.gone(g.part);
        w.gone(core);
        this.reset();
        w.over(false, hull.position);
        return;
      }
    } else if (this.kind === 'battleship') {
      // She drops back beneath the player and draws ahead again, so there is time for guns and for bombs.
      this.z += (-88 + Math.sin(this.t * 0.33 - 1.6) * 62 - this.z) * ease;
      this.x += (THREE.MathUtils.clamp(p.x, -150, 150) * 0.35 + Math.sin(this.t * 0.21) * 22 - this.x) * ease * 0.5;
    } else if (this.abeam) {
      this.z += (p.z - 6 + Math.sin(this.t * 0.4) * 12 - this.z) * ease;
      this.x += (p.x - ABEAM - this.x) * ease;
    } else {
      this.z += (-178 + Math.sin(this.t * 0.3) * 22 - this.z) * ease;
      this.x += (THREE.MathUtils.clamp(p.x, -140, 140) * 0.45 + Math.sin(this.t * 0.24) * 30 - this.x) * ease * 0.6;
    }
    if (this.ring) this.ring.rotation.y += 0.17 * dt;
    this.place();

    // Hold station: weapons that lead their target allow for a drift this cancels out.
    const drift = -w.scroll() * 0.35;
    core.speed = drift;
    const now = w.now(), near = this.z > -330 && !this.leaving && !calm;
    if (calm) this.nextShotAt = Math.max(this.nextShotAt, now + 1500);
    for (const g of this.guns) {
      g.part.speed = drift;
      g.part.group.lookAt(p);
      const glow = g.part.group.userData.glow as THREE.Mesh, wait = g.fires - now;
      (glow.material as THREE.MeshBasicMaterial).opacity = g.fires && wait < 600 ? 1 - wait / 600 : 0;
      if (!g.fires || wait > 0) continue;
      g.fires = 0;
      // A ship's guns cannot follow an aircraft right over her.
      if (near && g.part.group.position.distanceTo(p) > (this.kind === 'battleship' ? 50 : 0)) this.shoot(g.part.group.position, 0);
    }
    if (near && now > this.nextShotAt) {
      if (this.guns.length) {
        this.nextShotAt = now + (1150 + Math.random() * 600 + (this.count - this.guns.length) * 60) * (this.abeam ? 1.7 : 1) * this.wait;
        const idle = this.guns.filter((g) => !g.fires);
        if (idle.length) idle[Math.floor(Math.random() * idle.length)].fires = now + 600;
        if (now > this.volleyAt) {
          this.volleyAt = now + 9000 * this.wait;
          this.guns.forEach((g, i) => { if (!this.abeam || i % 2) g.fires = now + 600 + i * 90; });
        }
      } else {
        // The last few still at their posts.
        this.nextShotAt = now + 1700 * this.wait;
        if (core.group.position.distanceTo(p) > 50) for (const s of [-1, 0, 1]) this.shoot(core.group.position, s * 0.1);
      }
    }
    if (this.kind === 'mothership') this.command(near, now, core);
    else if (this.kind === 'colossus') this.rage(near, now, core);
    if (now > this.nextPuffAt) {
      this.nextPuffAt = now + 110;
      for (const s of hull.userData.stumps as THREE.Vector3[] ?? []) if (Math.random() < 0.5) w.smoke(hull.localToWorld(s.clone()), 1);
      if (!core.armoured) w.smoke(core.group.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 8, 4, (Math.random() - 0.5) * 8)), 1.8);
    }
    this.show();
  }

  /** The mothership's own tricks: fighters, and once the ring is gone a fan of fire from its heart, which swells beforehand. */
  private command(near: boolean, now: number, core: P): void {
    const heart = this.hull!.getObjectByName('core')!, due = this.fanAt - now;
    heart.scale.setScalar(1 + (!this.ring && due < 900 && due > 0 ? (1 - due / 900) * 0.35 : Math.sin(this.t * 3) * 0.03));
    heart.scale.y *= 0.62;
    if (!near) return;
    if (now > this.launchAt) {
      this.launchAt = now + 13000;
      this.world.launch(core.group.position);
    }
    if (due > 0) return;
    this.fanAt = now + 6500;
    if (!this.ring) for (let i = -3; i <= 3; i++) this.shoot(core.group.position, i * 0.085);
  }

  /** The giant swings its arms as it wades, and roars before it spits a fan of fire. */
  private rage(near: boolean, now: number, core: P): void {
    const hull = this.hull!, due = this.fanAt - now, wind = due < 1200 && due > 0 ? 1 - due / 1200 : 0;
    for (const [name, s] of [['left', 1], ['right', -1]] as const) {
      const arm = hull.getObjectByName(name)!;
      arm.rotation.x = -0.35 + Math.sin(this.t * 0.9 + s) * 0.3 - wind * 0.9;
      arm.rotation.z = s * wind * 0.25;
    }
    hull.getObjectByName('core')!.scale.setScalar(1 + Math.sin(this.t * (core.armoured ? 3 : 8)) * 0.08 + wind * 0.3);
    if (Math.random() < 0.3) this.world.smoke(hull.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 60, 0, (Math.random() - 0.5) * 30)).setY(1), 1.2);
    if (due > 0) return;
    this.fanAt = now + 7500 * this.wait;
    if (!near) return;
    const from = hull.localToWorld(new THREE.Vector3(0, 16, 16));
    for (let i = -2; i <= 2; i++) this.shoot(from, i * 0.11);
    this.world.explode(from, 10, 7);
  }

  /** All the ring's guns are gone: it breaks away, and the hull shows its own. */
  private shed(hull: THREE.Group): void {
    const w = this.world, ring = this.ring!;
    for (let i = 0; i < 9; i++) w.explode(ring.localToWorld(new THREE.Vector3(Math.sin(i * 0.698) * 46, 0, Math.cos(i * 0.698) * 46)), 18, 13, i % 3 === 0);
    hull.remove(ring);
    w.drop(ring);
    hull.userData.stumps = [];
    this.ring = null;
    this.hidden = 0;
    this.guns = HULL_GUNS.map((s) => ({ part: w.part(makeTurret(2.2, 3), Math.round(GUN_HP * this.tough), 4), at: new THREE.Vector3(...s), fires: 0 }));
    this.count = this.guns.length;
    this.nextShotAt = w.now() + 3500;
    this.volleyAt = w.now() + 8000;
    this.fanAt = w.now() + 6000;
    this.place();
    w.spill(hull.position);
    w.say('THE RING IS BROKEN! NOW THE GUNS ON ITS HULL');
    w.horn();
  }

  private place(): void {
    const hull = this.hull!, ship = this.kind === 'battleship';
    const station = this.kind === 'mothership';
    const giant = this.kind === 'colossus', up = Math.min(1, this.t / 4.5);
    hull.position.set(this.x, ship ? 0.1 : giant ? 7 - (1 - up) ** 2 * 66 + Math.sin(this.t * 0.8) * 1.2 + (hull.userData.lift ?? 0) : (station ? 26 : 20) + Math.sin(this.t * 0.5) * 2.5 + (hull.userData.lift ?? 0), this.z);
    hull.rotation.set(
      station ? 0.24 : 0, // leaning towards the player, so that the whole ring shows
      this.abeam || station ? 0 : ship ? Math.sin(this.t * 0.21) * 0.3 : Math.sin(this.t * 0.27) * (this.kind === 'airship' || this.kind === 'skywhale' ? 0.95 : 0.3),
      this.kind === 'fortress' ? Math.sin(this.t * 0.27) * 0.12 : Math.sin(this.t * 0.6) * (ship ? 0.006 : 0.02),
    );
    hull.updateMatrixWorld(true);
    for (const g of this.guns) g.part.group.position.copy(g.at).applyMatrix4((g.on ?? hull).matrixWorld);
    this.core?.group.position.copy(this.coreAt).applyMatrix4(hull.matrixWorld);
    this.pool?.position.set(this.x, 0.55, this.z);
  }

  private shoot(from: THREE.Vector3, aside: number): void {
    const dir = this.world.plane().clone().sub(from).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), aside);
    this.world.fire(from.clone().addScaledVector(dir, 4), dir);
  }

  private show(): void {
    const hp = this.guns.reduce((n, g) => n + g.part.hp, 0) + (this.core?.hp ?? 0) + this.hidden * Math.round(GUN_HP * this.tough);
    this.world.bar({ name: this.name, guns: this.count, left: this.guns.length, health: Math.max(0, hp / this.full) });
  }

  /** A hit on one of its parts, from any weapon. */
  damage(part: P, amount: number, at: THREE.Vector3): void {
    const w = this.world, hull = this.hull;
    if (!hull || this.dying) return;
    if (part.armoured) {
      w.explode(at, 2, 1.6);
      if (w.now() > this.toldAt) {
        this.toldAt = w.now() + 9000;
        w.say(this.kind === 'colossus' ? 'SOLID ROCK! PUT OUT ITS FIRES FIRST' : 'ARMOURED! KNOCK OUT ITS GUNS FIRST');
      }
      return;
    }
    part.hp -= Math.min(MOST, amount);
    w.explode(at, 4, 3.5);
    if (part.hp > 0) return;
    if (part === this.core) {
      this.dying = this.kind === 'mothership' ? DYING * 1.7 : DYING;
      w.gone(part);
      this.core = null;
      w.bar(null);
      return;
    }
    const i = this.guns.findIndex((g) => g.part === part);
    if (i < 0) return;
    const [gun] = this.guns.splice(i, 1);
    if (!gun.on) (hull.userData.stumps ??= []).push(gun.at);
    w.explode(part.group.position.clone(), 26, 9);
    w.silenced(part.group.position);
    w.gone(part);
    if (this.guns.length) w.say(`${this.kind === 'colossus' ? 'FIRE OUT' : 'GUN DOWN'}! ${this.guns.length} LEFT`);
    else if (this.ring) this.shed(hull);
    else if (this.core) {
      this.core.armoured = false;
      w.say(this.kind === 'battleship' ? 'ALL GUNS SILENCED! SINK HER' : this.kind === 'mothership' || this.kind === 'colossus' ? 'ITS HEART IS OPEN! FINISH IT' : 'ALL GUNS SILENCED! BRING IT DOWN');
    }
  }

  /** A burst on the water beside a ship, or on her deck. */
  blast(at: THREE.Vector3, reach: number, amount: number): void {
    if (!this.afloat || this.dying) return;
    const struck = [...this.guns.map((g) => g.part), ...(this.core ? [this.core] : [])]
      .filter((q) => !q.armoured && Math.hypot(q.group.position.x - at.x, q.group.position.z - at.z) < reach + q.hitR * 0.5);
    for (const q of struck) for (let left = amount; left > 0 && q.hp > 0; left -= MOST) this.damage(q, left, q.group.position.clone());
  }

  /** What bombs can be guided onto. */
  marks(): { group: THREE.Group }[] {
    if (!this.afloat || this.dying) return [];
    return this.guns.length ? this.guns.map((g) => g.part) : this.core ? [this.core] : [];
  }

  /** The player has flown into it. */
  struck(p: THREE.Vector3): boolean {
    if (!this.afloat || this.dying) return false;
    const q = this.hull!.worldToLocal(p.clone());
    // A carrier is flat, with her island to one side.
    if (this.flat) return Math.abs(q.z) < 42 && Math.abs(q.x) < 9.5 && p.y < (Math.abs(q.x - 8.7) < 3 && Math.abs(q.z + 9) < 5 ? 12 : 5);
    return Math.abs(q.z) < 44 && Math.abs(q.x) < 7 && p.y < (Math.abs(q.z + 4) < 8 ? 13 : 4.5);
  }

  private sink(dt: number, hull: THREE.Group): void {
    const w = this.world, ship = this.kind === 'battleship';
    this.dying -= dt;
    hull.position.y -= (ship ? 2.6 : 3 + (DYING - this.dying) * 5) * dt;
    hull.position.z += w.scroll() * (ship ? 0.25 : 0.12) * dt;
    if (this.kind === 'colossus') hull.position.y -= 9 * dt;
    this.pool?.position.setZ(hull.position.z);
    hull.rotation.z += (ship ? 0.16 : 0.1) * dt;
    hull.rotation.x += (ship ? 0.05 : -0.16) * dt;
    if (w.now() > this.nextPuffAt) {
      this.nextPuffAt = w.now() + 130;
      const along = hull.localToWorld(new THREE.Vector3((Math.random() - 0.5) * 10, ship ? 5 : 0, (Math.random() - 0.5) * 76));
      w.explode(along, 14, 9);
      w.smoke(along, 3);
    }
    if (this.dying > 0) return;
    const at = hull.position.clone();
    for (const z of [-30, 0, 30]) w.explode(hull.localToWorld(new THREE.Vector3(0, 2, z)), 40, 22, true);
    if (this.kind === 'mothership') for (const x of [-26, 26]) w.explode(hull.localToWorld(new THREE.Vector3(x, 2, 0)), 40, 34, true);
    this.reset();
    w.over(true, at);
  }
}
