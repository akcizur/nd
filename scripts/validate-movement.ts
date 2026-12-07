import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import { ThirdPersonController } from '../src/character/ThirdPersonController';
import type { Input } from '../src/input/Input';
import type { ThirdPersonCamera } from '../src/camera/ThirdPersonCamera';
import { GameState } from '../src/core/GameState';
import { createPhysicsWorld } from '../src/physics/PhysicsWorld';

const world = await createPhysicsWorld();
world.createCollider(RAPIER.ColliderDesc.cuboid(30, 0.15, 30).setTranslation(0, -0.15, 0));
world.createCollider(RAPIER.ColliderDesc.cuboid(2, 0.1, 2).setTranslation(12, 1.45, 0));

let jumpQueued = false;
const input = {
  move: new THREE.Vector2(0, 1),
  run: false,
  crouch: false,
  consumeJump: () => { const queued = jumpQueued; jumpQueued = false; return queued; },
} as unknown as Input;
const camera = { yaw: 0 } as ThirdPersonCamera;
const player = new ThirdPersonController(world, input, camera, new GameState(), null);
const tick = (frames: number) => {
  for (let frame = 0; frame < frames; frame++) {
    player.update(1 / 60);
    world.step();
  }
};
const check = (condition: boolean, message: string) => {
  if (!condition) throw new Error(message);
};
const speed = () => Math.hypot(player.velocity.x, player.velocity.z);

tick(6);
const earlyWalkSpeed = speed();
tick(39);
const walkSpeed = speed();
check(earlyWalkSpeed > 0.1 && earlyWalkSpeed < 1.8, `Walk acceleration snapped too quickly: ${earlyWalkSpeed.toFixed(2)} m/s`);
check(Math.abs(walkSpeed - player.walkSpeed) < 0.12, `Walk did not settle at its target speed: ${walkSpeed.toFixed(2)} m/s`);

input.run = true;
tick(60);
const sprintSpeed = speed();
check(player.state === 'RUN', `Expected RUN after accelerating, got ${player.state}`);
check(Math.abs(sprintSpeed - player.runSpeed) < 0.15, `Sprint did not settle at its target speed: ${sprintSpeed.toFixed(2)} m/s`);

input.move.set(1, 0);
tick(30);
check(Math.abs(player.humanoid.visuals.rotation.y + Math.PI / 2) < 0.08, `Character did not turn toward rightward travel: ${player.humanoid.visuals.rotation.y.toFixed(2)} rad`);

input.run = false;
input.move.set(0, 1);
tick(60);
check(player.state === 'WALK', `Sprint did not blend back to WALK as speed fell: ${player.state}`);
check(speed() > 1.9 && speed() < 2.4, `Walk/run transition produced an unexpected speed: ${speed().toFixed(2)} m/s`);

input.move.set(0, 0);
tick(60);
check(player.state === 'IDLE' && speed() < 0.1, `Braking did not settle to idle: ${player.state} at ${speed().toFixed(2)} m/s`);

jumpQueued = true;
tick(30);
check(player.object.position.y > 2.0, `Jump did not reach a clear apex: y=${player.object.position.y.toFixed(2)} m`);
tick(45);
check(player.grounded && player.state === 'LAND', `Landing recovery did not engage: grounded=${player.grounded}, state=${player.state}`);

player.reset();
world.step();
input.move.set(1, 0);
input.run = true;
tick(180);
const blockedAt = player.object.position.x;
check(blockedAt > 8.5 && blockedAt < 10, `Standing character did not stop at the low ceiling: x=${blockedAt.toFixed(2)} m`);

input.crouch = true;
tick(120);
const crouchedTravel = player.object.position.x - blockedAt;
check(player.crouched && crouchedTravel > 1, `Crouched character could not pass under the low ceiling: moved ${crouchedTravel.toFixed(2)} m`);
input.crouch = false;
tick(1);
check(player.crouched, 'Character stood up while still under the low ceiling');
tick(120);
input.move.set(0, 0);
input.run = false;
tick(100);
check(!player.crouched, 'Character could not stand after clearing the low ceiling');

console.log(`Validated walk ramp (${earlyWalkSpeed.toFixed(2)} → ${walkSpeed.toFixed(2)} m/s), sprint ${sprintSpeed.toFixed(2)} m/s, turn, braking, jump, landing and crouch clearance`);
world.free();
