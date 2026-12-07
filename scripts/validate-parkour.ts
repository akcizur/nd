import RAPIER from '@dimforge/rapier3d-compat';
import { PARKOUR_PLATFORMS } from '../src/world/TestWorld';

await RAPIER.init();
const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
world.timestep = 1 / 60;
world.createCollider(RAPIER.ColliderDesc.cuboid(30, 0.15, 30).setTranslation(0, -0.15, 0));
for (const platform of PARKOUR_PLATFORMS) {
  world.createCollider(RAPIER.ColliderDesc.cuboid(platform.hx, platform.hy, platform.hz).setTranslation(platform.x, platform.hy, platform.z));
}
const controller = world.createCharacterController(0.015);
controller.setUp({ x: 0, y: 1, z: 0 });
controller.setMaxSlopeClimbAngle(Math.PI / 4);
controller.setMinSlopeSlideAngle(Math.PI / 3);
controller.enableAutostep(0.28, 0.18, true);
controller.setSlideEnabled(true);
const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, 0.9, 0));
const collider = world.createCollider(RAPIER.ColliderDesc.capsule(0.58, 0.32), body);
const jumpSpeed = Math.sqrt(2 * 9.81 * 1.35);
const jumpAtZ = [-2.2, -6, -9.4];
let verticalSpeed = 0;
let grounded = false;
let jumpIndex = 0;
const landings: Array<{ platform: number; z: number; y: number }> = [];

for (let frame = 0; frame < 360; frame++) {
  const position = body.translation();
  if (grounded && jumpIndex < PARKOUR_PLATFORMS.length && position.z < jumpAtZ[jumpIndex]) {
    verticalSpeed = jumpSpeed;
    grounded = false;
    jumpIndex++;
  }
  if (grounded) verticalSpeed = 0;
  else verticalSpeed += -9.81 / 60;
  const moveForward = landings.length < PARKOUR_PLATFORMS.length ? -4.8 : 0;
  controller.computeColliderMovement(collider, { x: 0, y: verticalSpeed / 60, z: moveForward / 60 });
  const movement = controller.computedMovement();
  body.setNextKinematicTranslation({ x: position.x + movement.x, y: position.y + movement.y, z: position.z + movement.z });
  world.step();
  grounded = controller.computedGrounded();
  if (grounded && verticalSpeed < 0) {
    verticalSpeed = 0;
    if (landings.length < jumpIndex) {
      const landed = body.translation();
      landings.push({ platform: landings.length + 1, z: landed.z, y: landed.y });
    }
  }
}

if (landings.length !== PARKOUR_PLATFORMS.length) {
  throw new Error(`Expected ${PARKOUR_PLATFORMS.length} platform landings, got ${landings.length}: ${JSON.stringify(landings)}`);
}
for (const [index, landing] of landings.entries()) {
  const platform = PARKOUR_PLATFORMS[index];
  const expectedCenterY = platform.hy * 2 + 0.9;
  const insidePlatformDepth = landing.z >= platform.z - platform.hz - 0.32 && landing.z <= platform.z + platform.hz + 0.32;
  if (!insidePlatformDepth) {
    throw new Error(`Landing ${index + 1} missed the platform footprint: platform z=${platform.z}, landing z=${landing.z}`);
  }
  if (Math.abs(landing.y - expectedCenterY) > 0.08) {
    throw new Error(`Landing ${index + 1} was not on platform top: expected y=${expectedCenterY}, got ${landing.y}`);
  }
}
console.log(`Validated landings: ${landings.map(item => `${item.platform}@y${item.y.toFixed(2)}`).join(', ')}`);

const collisionWorld = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
collisionWorld.timestep = 1 / 60;
collisionWorld.createCollider(RAPIER.ColliderDesc.cuboid(30, 0.15, 30).setTranslation(0, -0.15, 0));
collisionWorld.createCollider(RAPIER.ColliderDesc.cuboid(0.5, 1, 2).setTranslation(1.5, 1, 0));
const collisionController = collisionWorld.createCharacterController(0.015);
collisionController.setUp({ x: 0, y: 1, z: 0 });
const collisionBody = collisionWorld.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, 0.9, 0));
const collisionCollider = collisionWorld.createCollider(RAPIER.ColliderDesc.capsule(0.58, 0.32), collisionBody);
for (let frame = 0; frame < 60; frame++) {
  const position = collisionBody.translation();
  collisionController.computeColliderMovement(collisionCollider, { x: 4.8 / 60, y: 0, z: 0 });
  const movement = collisionController.computedMovement();
  collisionBody.setNextKinematicTranslation({ x: position.x + movement.x, y: position.y + movement.y, z: position.z + movement.z });
  collisionWorld.step();
}
const blockedAt = collisionBody.translation().x;
if (blockedAt < 0.2 || blockedAt > 0.7) {
  throw new Error(`Wall collision did not stop the character at the expected boundary: x=${blockedAt}`);
}
console.log(`Validated wall collision at x=${blockedAt.toFixed(2)}`);

collisionBody.setTranslation({ x: 0, y: 0.9, z: 0 }, true);
collisionWorld.step();
const resetBody = collisionBody.translation();
const resetCollider = collisionCollider.translation();
const resetError = Math.hypot(resetBody.x - resetCollider.x, resetBody.y - resetCollider.y, resetBody.z - resetCollider.z);
if (resetError > 0.001 || Math.abs(resetBody.x) > 0.001 || Math.abs(resetBody.y - 0.9) > 0.001 || Math.abs(resetBody.z) > 0.001) {
  throw new Error(`Character reset did not synchronize the body and collider at spawn: ${JSON.stringify({ resetBody, resetCollider })}`);
}
console.log('Validated reset body/collider synchronization');









