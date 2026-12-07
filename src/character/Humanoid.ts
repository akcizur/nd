import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { PlayerState } from '../core/GameState';

export interface HumanoidRig {
  root: THREE.Group;
  visuals: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  torso: THREE.Mesh;
  head: THREE.Mesh;
  update: (dt: number, state: PlayerState, speed: number) => void;
  resetPose: () => void;
  useModel: (model: THREE.Object3D, clips?: THREE.AnimationClip[]) => void;
}

const material = (color: number, roughness = 0.78) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.08 });

function makeLimb(
  parent: THREE.Group,
  x: number,
  hipY: number,
  upperLength: number,
  lowerLength: number,
  upperRadius: number,
  lowerRadius: number,
  upperMaterial: THREE.Material,
  lowerMaterial: THREE.Material,
  footMaterial?: THREE.Material,
) {
  const hip = new THREE.Group();
  hip.position.set(x, hipY, 0);
  parent.add(hip);

  const upper = new THREE.Mesh(new THREE.CapsuleGeometry(upperRadius, upperLength - upperRadius * 2, 6, 10), upperMaterial);
  upper.position.y = -upperLength / 2;
  upper.castShadow = true;
  upper.receiveShadow = true;
  hip.add(upper);

  const knee = new THREE.Group();
  knee.position.y = -upperLength;
  hip.add(knee);

  const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(upperRadius * 0.88, 12, 10), upperMaterial);
  elbowJoint.position.y = -upperLength;
  elbowJoint.castShadow = true;
  hip.add(elbowJoint);

  const lower = new THREE.Mesh(new THREE.CapsuleGeometry(lowerRadius, lowerLength - lowerRadius * 2, 6, 10), lowerMaterial);
  lower.position.y = -lowerLength / 2;
  lower.castShadow = true;
  lower.receiveShadow = true;
  knee.add(lower);

  if (footMaterial) {
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.17, 4, 8), footMaterial);
    foot.rotation.x = Math.PI / 2;
    foot.position.set(0, -lowerLength + 0.07, -0.07);
    foot.scale.z = 1.18;
    foot.castShadow = true;
    foot.receiveShadow = true;
    knee.add(foot);
  } else {
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), lowerMaterial);
    hand.position.y = -lowerLength + 0.015;
    hand.castShadow = true;
    hand.receiveShadow = true;
    knee.add(hand);
  }

  return { hip, knee };
}

export function createHumanoid(): HumanoidRig {
  const root = new THREE.Group();
  const visuals = new THREE.Group();
  const placeholder = new THREE.Group();
  root.add(visuals);
  visuals.add(placeholder);

  // Muted graphite training suit with restrained cool highlights for silhouette readability.
  const suit = material(0x46525b, 0.68);
  const suitDark = material(0x252f37, 0.76);
  const joint = material(0x77848c, 0.6);
  const visor = material(0x202c34, 0.28);
  const accent = material(0x89a6b0, 0.5);
  const shoe = material(0x171d22, 0.84);

  const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(0.235, 0.2, 5, 10), suitDark);
  pelvis.position.y = 1.12;
  pelvis.castShadow = true;
  placeholder.add(pelvis);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.47, 7, 12), suit);
  torso.scale.set(1, 1, 0.78);
  torso.position.y = 1.64;
  torso.castShadow = true;
  torso.receiveShadow = true;
  placeholder.add(torso);

  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.35, 0.06), suitDark);
  chestPlate.position.set(0, 1.7, -0.226);
  chestPlate.castShadow = true;
  placeholder.add(chestPlate);

  const chestMark = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.035, 0.018), accent);
  chestMark.position.set(0, 1.78, -0.263);
  placeholder.add(chestMark);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.12, 0.17, 12), joint);
  neck.position.y = 2.03;
  neck.castShadow = true;
  placeholder.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.205, 20, 16), suitDark);
  head.scale.set(0.92, 1.18, 0.9);
  head.position.y = 2.23;
  head.castShadow = true;
  head.receiveShadow = true;
  placeholder.add(head);

  const faceplate = new THREE.Mesh(new THREE.SphereGeometry(0.162, 16, 12), visor);
  faceplate.scale.set(1, 0.44, 0.44);
  faceplate.position.set(0, 2.255, -0.111);
  placeholder.add(faceplate);

  const shoulder = new THREE.SphereGeometry(0.145, 12, 10);
  for (const side of [-1, 1]) {
    const cap = new THREE.Mesh(shoulder, suitDark);
    cap.position.set(side * 0.355, 1.88, 0);
    cap.castShadow = true;
    placeholder.add(cap);
  }

  const leftArmParts = makeLimb(placeholder, -0.38, 1.84, 0.38, 0.38, 0.105, 0.082, suitDark, suit);
  const rightArmParts = makeLimb(placeholder, 0.38, 1.84, 0.38, 0.38, 0.105, 0.082, suitDark, suit);
  leftArmParts.hip.rotation.z = -0.035;
  rightArmParts.hip.rotation.z = 0.035;

  const leftLegParts = makeLimb(placeholder, -0.145, 1.14, 0.49, 0.48, 0.12, 0.09, suitDark, suit, shoe);
  const rightLegParts = makeLimb(placeholder, 0.145, 1.14, 0.49, 0.48, 0.12, 0.09, suitDark, suit, shoe);

  for (const side of [-1, 1]) {
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.102, 12, 10), joint);
    knee.position.set(side * 0.145, 0.65, -0.035);
    knee.castShadow = true;
    placeholder.add(knee);
  }

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 28),
    new THREE.MeshBasicMaterial({ color: 0x12212a, transparent: true, opacity: 0.22, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.012;
  placeholder.add(shadow);

  const leftArm = leftArmParts.hip;
  const rightArm = rightArmParts.hip;
  const leftLeg = leftLegParts.hip;
  const rightLeg = rightLegParts.hip;
  const leftKnee = leftLegParts.knee;
  const rightKnee = rightLegParts.knee;
  let phase = 0;
  const animatedBones = new Map<string, { bone: THREE.Object3D; rest: THREE.Quaternion }>();
  let animationMixer: THREE.AnimationMixer | null = null;
  const animationActions = new Map<PlayerState, THREE.AnimationAction>();
  let activeAction: THREE.AnimationAction | null = null;

  const useModel = (model: THREE.Object3D, clips?: THREE.AnimationClip[]) => {
    // The exported Blender character faces +Z while gameplay forward is -Z.
    model.rotation.y = Math.PI;
    model.updateMatrixWorld(true);
    const sourceBounds = new THREE.Box3().setFromObject(model);
    const sourceSize = sourceBounds.getSize(new THREE.Vector3());
    if (!Number.isFinite(sourceSize.y) || sourceSize.y < 0.1) {
      throw new Error('The character model has no measurable height.');
    }

    model.scale.multiplyScalar(2.18 / sourceSize.y);
    model.updateMatrixWorld(true);
    const fittedBounds = new THREE.Box3().setFromObject(model);
    const fittedCenter = fittedBounds.getCenter(new THREE.Vector3());
    model.position.x -= fittedCenter.x;
    model.position.y -= fittedBounds.min.y;
    model.position.z -= fittedCenter.z;
    model.updateMatrixWorld(true);

    let targetMesh: THREE.SkinnedMesh | null = null;
    model.traverse(object => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
      if (object instanceof THREE.SkinnedMesh && !targetMesh) targetMesh = object;
      if (/^(upper_arm|forearm|thigh|shin|foot|spine)(\.|$)/.test(object.name)) {
        animatedBones.set(object.name, { bone: object, rest: object.quaternion.clone() });
      }
    });

    if (targetMesh && clips?.length) {
      // The supplied superhero rig and the CC0 animation rig share the same 65 joint names.
      // Playing the clips directly avoids retargeting offsets that distort this character.
      animationMixer = new THREE.AnimationMixer(model);
      const desiredClips: Partial<Record<PlayerState, string>> = {
        IDLE: 'Idle_Loop',
        WALK: 'Walk_Loop',
        RUN: 'Sprint_Loop',
        JUMP: 'Jump_Start',
        FALL: 'Jump_Loop',
        LAND: 'Jump_Land',
        CROUCH: 'Crouch_Idle_Loop',
        CROUCH_WALK: 'Crouch_Fwd_Loop',
      };
      for (const [state, clipName] of Object.entries(desiredClips) as [PlayerState, string][]) {
        const clip = clips.find(candidate => candidate.name === clipName);
        if (!clip) continue;
        const action = animationMixer.clipAction(clip);
        if (state === 'JUMP' || state === 'LAND') {
          action.setLoop(THREE.LoopOnce, 1);
          action.clampWhenFinished = true;
        }
        animationActions.set(state, action);
      }
    }

    placeholder.visible = false;
    visuals.add(model);
  };

  const resetPose = () => {
    leftLeg.rotation.set(0, 0, 0);
    rightLeg.rotation.set(0, 0, 0);
    leftArm.rotation.set(0, 0, 0);
    rightArm.rotation.set(0, 0, 0);
    leftKnee.rotation.set(0, 0, 0);
    rightKnee.rotation.set(0, 0, 0);
    torso.position.y = 1.64;
    head.position.y = 2.23;
    animatedBones.forEach(({ bone, rest }) => bone.quaternion.copy(rest));
    animationMixer?.stopAllAction();
    activeAction = null;
    phase = 0;
  };

  const update = (dt: number, state: PlayerState, speed: number) => {
    if (animationMixer && animationActions.size) {
      const nextAction = animationActions.get(state) ?? animationActions.get('IDLE');
      if (nextAction && nextAction !== activeAction) {
        activeAction?.fadeOut(0.18);
        if (state === 'JUMP') nextAction.timeScale = 2.5;
        else if (state === 'LAND') nextAction.timeScale = 1.8;
        nextAction.reset().fadeIn(0.18).play();
        activeAction = nextAction;
      }
      if (activeAction) {
        const gaitSpeed = state === 'RUN' ? 4.8 : state === 'CROUCH_WALK' ? 1.33 : state === 'WALK' ? 2.15 : 1;
        const targetRate = state === 'JUMP' ? 2.5 : state === 'LAND' ? 1.8
          : state === 'RUN' || state === 'WALK' || state === 'CROUCH_WALK'
            ? THREE.MathUtils.clamp(speed / gaitSpeed, 0.28, 1.35)
            : 1;
        activeAction.timeScale = THREE.MathUtils.damp(activeAction.timeScale, targetRate, 7, dt);
      }
      animationMixer.update(dt);
      return;
    }

    const moving = state === 'WALK' || state === 'RUN' || state === 'CROUCH_WALK';
    const run = state === 'RUN';
    const gaitSpeed = run ? 10.5 : 7.4;
    if (moving) phase += dt * gaitSpeed * THREE.MathUtils.clamp(speed / (run ? 3.5 : 1.8), 0.25, 1.4);

    const stride = moving ? Math.sin(phase) * (run ? 0.62 : 0.39) : 0;
    leftLeg.rotation.x = stride;
    rightLeg.rotation.x = -stride;
    leftKnee.rotation.x = moving ? Math.max(0, Math.sin(phase + Math.PI)) * (run ? 0.62 : 0.35) : 0;
    rightKnee.rotation.x = moving ? Math.max(0, Math.sin(phase)) * (run ? 0.62 : 0.35) : 0;
    leftArm.rotation.x = -stride * 0.62;
    rightArm.rotation.x = stride * 0.62;
    torso.position.y = 1.64 + (moving ? Math.abs(Math.sin(phase)) * (run ? 0.025 : 0.012) : 0);
    head.position.y = 2.23 + (moving ? Math.abs(Math.sin(phase)) * 0.012 : 0);

    let walkArm = moving ? -stride * 0.78 : 0;
    let walkLeg = moving ? stride * 0.85 : 0;
    if (state === 'JUMP') {
      walkArm = -0.42;
      walkLeg = -0.2;
    } else if (state === 'FALL') {
      walkArm = 0.32;
      walkLeg = 0.1;
    }
    const applyBone = (name: string, rotationX: number) => {
      const entry = animatedBones.get(name);
      if (!entry) return;
      entry.bone.quaternion.copy(entry.rest).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), rotationX));
    };
    applyBone('upper_arm.L', walkArm);
    applyBone('upper_arm.R', -walkArm);
    applyBone('forearm.L', state === 'JUMP' ? -0.22 : moving ? Math.max(0, stride) * 0.24 : 0);
    applyBone('forearm.R', state === 'JUMP' ? -0.22 : moving ? Math.max(0, -stride) * 0.24 : 0);
    applyBone('thigh.L', walkLeg);
    applyBone('thigh.R', -walkLeg);
    applyBone('shin.L', moving ? Math.max(0, -stride) * 0.48 : 0);
    applyBone('shin.R', moving ? Math.max(0, stride) * 0.48 : 0);

    if (state === 'JUMP') {
      leftArm.rotation.x = -0.62;
      rightArm.rotation.x = -0.62;
      leftLeg.rotation.x = -0.22;
      rightLeg.rotation.x = -0.22;
    } else if (state === 'FALL') {
      leftArm.rotation.x = 0.42;
      rightArm.rotation.x = 0.42;
      leftLeg.rotation.x = 0.12;
      rightLeg.rotation.x = 0.12;
    }
  };

  return { root, visuals, leftArm, rightArm, leftLeg, rightLeg, torso, head, update, resetPose, useModel };
}

export async function loadCharacterModel(url: string, animationUrl: string) {
  const loader = new GLTFLoader();
  const [character, animationLibrary] = await Promise.all([loader.loadAsync(url), loader.loadAsync(animationUrl)]);
  return { model: character.scene, clips: animationLibrary.animations };
}
