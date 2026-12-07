import * as THREE from 'three';

export class ThirdPersonCamera {
  yaw = 0;
  pitch = 0.17;
  distance = 4.8;
  height = 0.85;
  minPitch = -0.22;
  maxPitch = 0.68;
  sensitivity = 0.0028;
  touchTurnSpeed = 2.2;
  minDistance = 2.8;
  maxDistance = 10.5;

  private current = new THREE.Vector3();
  private desired = new THREE.Vector3();
  private target = new THREE.Vector3();
  private desiredTarget = new THREE.Vector3();
  private offset = new THREE.Vector3();
  private raycaster = new THREE.Raycaster();
  private direction = new THREE.Vector3();
  private initialized = false;

  constructor(readonly camera: THREE.PerspectiveCamera) {}

  lookDelta(dx: number, dy: number, dt = 1 / 60, source: 'mouse' | 'touch' = 'mouse') {
    const scale = source === 'mouse' ? this.sensitivity : this.touchTurnSpeed * dt;
    // Positive horizontal input must orbit to the right, not invert the mouse.
    this.yaw -= dx * scale;
    this.pitch -= dy * scale;
    this.pitch = THREE.MathUtils.clamp(this.pitch, this.minPitch, this.maxPitch);
  }

  zoom(amount: number) {
    this.distance = THREE.MathUtils.clamp(this.distance + amount, this.minDistance, this.maxDistance);
  }

  update(dt: number, subject: THREE.Object3D, scene?: THREE.Scene, velocity?: THREE.Vector3) {
    this.desiredTarget.copy(subject.position);
    if (velocity) this.desiredTarget.addScaledVector(velocity, 0.14);
    this.desiredTarget.y = subject.position.y + this.height;

    const cp = Math.cos(this.pitch);
    const sp = Math.sin(this.pitch);
    // At yaw=0 the camera sits behind the character (+Z), looking toward -Z.
    this.offset.set(Math.sin(this.yaw) * cp, sp, Math.cos(this.yaw) * cp).multiplyScalar(this.distance);
    this.desired.copy(this.desiredTarget).add(this.offset);

    if (scene) {
      this.direction.subVectors(this.desired, this.desiredTarget);
      const distance = this.direction.length();
      this.raycaster.set(this.desiredTarget, this.direction.clone().normalize());
      this.raycaster.far = distance;
      const hit = this.raycaster.intersectObjects(scene.children, true).find(hit => {
        let node: THREE.Object3D | null = hit.object;
        while (node) {
          if (node === subject) return false;
          node = node.parent;
        }
        return hit.object.name !== 'Ground';
      });
      if (hit) this.desired.copy(this.desiredTarget).addScaledVector(this.direction, Math.max(1.15, hit.distance - 0.25));
    }

    if (!this.initialized) {
      this.current.copy(this.desired);
      this.target.copy(this.desiredTarget);
      this.initialized = true;
    } else {
      this.current.lerp(this.desired, 1 - Math.exp(-dt * 12));
      this.target.lerp(this.desiredTarget, 1 - Math.exp(-dt * 14));
    }
    const speed = velocity ? Math.hypot(velocity.x, velocity.z) : 0;
    const targetFov = 55 + THREE.MathUtils.clamp((speed - 2.2) / 2.6, 0, 1) * 4;
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 4, dt);
    this.camera.updateProjectionMatrix();
    this.camera.position.copy(this.current);
    this.camera.lookAt(this.target);
  }
}
