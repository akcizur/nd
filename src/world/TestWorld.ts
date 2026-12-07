import * as THREE from 'three';
import type { PhysicsWorldHandle } from '../physics/PhysicsWorld';
import { addStaticBox } from '../physics/PhysicsWorld';

const ARENA_HALF_SIZE = 30;
export const PARKOUR_PLATFORMS = [
  { x: 0, z: -7.5, hx: 1.65, hy: 0.3, hz: 1.5, material: 1 },
  { x: 0, z: -11.2, hx: 1.65, hy: 0.48, hz: 1.5, material: 0 },
  { x: 0, z: -15, hx: 1.65, hy: 0.55, hz: 1.5, material: 2 },
] as const;

export class TestWorld {
  readonly group = new THREE.Group();
  private readonly groundMaterial = new THREE.MeshStandardMaterial({ color: 0x527f98, roughness: 0.88 });
  private readonly wallMaterial = new THREE.MeshStandardMaterial({ color: 0xc3d0d0, roughness: 0.92 });
  private readonly blockMaterials = [
    new THREE.MeshStandardMaterial({ color: 0xa77b59, roughness: 0.84 }),
    new THREE.MeshStandardMaterial({ color: 0x899aa1, roughness: 0.88 }),
    new THREE.MeshStandardMaterial({ color: 0xb18a65, roughness: 0.86 }),
  ];

  constructor(private readonly physics: PhysicsWorldHandle) {
    this.group.name = 'World';
    this.lights();
    this.ground();
    this.obstacles();
    this.architecture();
    this.grid();
  }

  private lights() {
    this.group.add(new THREE.HemisphereLight(0xe4f4ff, 0x536773, 2.05));

    const sun = new THREE.DirectionalLight(0xfff3df, 2.7);
    sun.position.set(7, 18, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -20;
    sun.shadow.camera.right = 20;
    sun.shadow.camera.top = 20;
    sun.shadow.camera.bottom = -20;
    sun.shadow.normalBias = 0.035;
    this.group.add(sun);
  }

  private ground() {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(ARENA_HALF_SIZE * 2, ARENA_HALF_SIZE * 2), this.groundMaterial);
    floor.name = 'Arena floor';
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.group.add(floor);
    addStaticBox(this.physics, 0, -0.15, 0, ARENA_HALF_SIZE, 0.15, ARENA_HALF_SIZE);

    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 240),
      new THREE.MeshBasicMaterial({ color: 0x77b1c9, toneMapped: false }),
    );
    water.name = 'Horizon';
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -0.48, 0);
    this.group.add(water);
  }

  private box(name: string, x: number, y: number, z: number, hx: number, hy: number, hz: number, material: THREE.Material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(hx * 2, hy * 2, hz * 2), material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.group.add(mesh);
    addStaticBox(this.physics, x, y, z, hx, hy, hz);
    return mesh;
  }

  private obstacles() {
    const blocks = [
      ...PARKOUR_PLATFORMS,
      { x: 5.2, z: -10.5, hx: 1.2, hy: 1.05, hz: 1.1, material: 0 },
      { x: 10.4, z: -13.8, hx: 1.35, hy: 1.3, hz: 1.25, material: 2 },
      { x: -5.2, z: -15.5, hx: 1.2, hy: 0.95, hz: 1.05, material: 1 },
      { x: 1.6, z: -20.5, hx: 1.55, hy: 1.15, hz: 1.2, material: 2 },
      { x: 8.4, z: 8.5, hx: 1.45, hy: 0.8, hz: 1.2, material: 1 },
      { x: -9.4, z: 8.3, hx: 1.2, hy: 1.25, hz: 1.2, material: 0 },
    ];

    blocks.forEach((block, index) => {
      this.box(
        `Practice block ${index + 1}`,
        block.x,
        block.hy,
        block.z,
        block.hx,
        block.hy,
        block.hz,
        this.blockMaterials[block.material],
      );
    });

    const ramp = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.32, 7.2), this.blockMaterials[1]);
    ramp.name = 'Practice ramp';
    ramp.position.set(-1.5, 0.63, 8.5);
    ramp.rotation.x = -0.3;
    ramp.castShadow = true;
    ramp.receiveShadow = true;
    this.group.add(ramp);
    const rotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(ramp.rotation.x, ramp.rotation.y, ramp.rotation.z));
    addStaticBox(this.physics, ramp.position.x, ramp.position.y, ramp.position.z, 2.2, 0.16, 3.6, {
      x: rotation.x,
      y: rotation.y,
      z: rotation.z,
      w: rotation.w,
    });
  }

  private architecture() {
    // A broad, walk-through training bay echoes the simple blockout in the reference.
    const left = this.box('Training bay left wall', -14, 3.5, -4.5, 0.65, 3.5, 7.5, this.wallMaterial);
    const right = this.box('Training bay right wall', -4.5, 3.5, -4.5, 0.65, 3.5, 7.5, this.wallMaterial);
    const back = this.box('Training bay back wall', -9.25, 3.5, -11.2, 5.4, 3.5, 0.55, this.wallMaterial);
    const lintel = this.box('Training bay lintel', -9.25, 6.2, -4.5, 5.4, 0.8, 0.65, this.wallMaterial);

    for (const wall of [left, right, back, lintel]) {
      wall.material = this.wallMaterial;
    }

    const innerBlock = this.box('Training bay obstacle', -9.2, 0.75, -8.1, 1.25, 0.75, 0.85, this.blockMaterials[1]);
    innerBlock.castShadow = true;

    // Low perimeter rails make the play area legible without enclosing the camera.
    const edgeMaterial = new THREE.MeshStandardMaterial({ color: 0x95c6d7, roughness: 0.8 });
    this.box('Arena edge north', 0, 0.16, -ARENA_HALF_SIZE + 0.14, ARENA_HALF_SIZE, 0.16, 0.12, edgeMaterial);
    this.box('Arena edge south', 0, 0.16, ARENA_HALF_SIZE - 0.14, ARENA_HALF_SIZE, 0.16, 0.12, edgeMaterial);
    this.box('Arena edge east', ARENA_HALF_SIZE - 0.14, 0.16, 0, 0.12, 0.16, ARENA_HALF_SIZE, edgeMaterial);
    this.box('Arena edge west', -ARENA_HALF_SIZE + 0.14, 0.16, 0, 0.12, 0.16, ARENA_HALF_SIZE, edgeMaterial);
  }

  private grid() {
    const grid = new THREE.GridHelper(ARENA_HALF_SIZE * 2, 60, 0x9bc4d1, 0x799db0);
    grid.name = 'Floor grid';
    grid.position.y = 0.008;
    grid.material.transparent = true;
    grid.material.opacity = 0.27;
    this.group.add(grid);
  }
}
