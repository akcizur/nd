# Changelog

The Git history remains the complete commit record. This file summarizes user-visible and structural changes; dates are included only when known.

## Unreleased

### Gameplay
- Reworked the practice area with a broad blue-gray gridded floor, walk-through training bay, ramp, and spaced collision-enabled blocks.
- Tuned the chase camera and movement speeds for a clearer third-person view.
- Replaced the placeholder and the earlier mismatched rig with the supplied `Superhero_Male_FullBody` model, automatically sized and aligned to the gameplay floor.
- Added direct idle, walk, sprint, jump start/loop/landing, crouch idle, and crouch movement clips from Quaternius's matching 65-joint Universal Animation Library rig; retained the procedural fallback.
- Corrected two image paths in the supplied GLTF so its normal maps load from the files present in the archive.
- Lowered the third-person camera target to keep the full body inside the gameplay frame.
- Attached the player capsule to a kinematic Rapier body so character-controller movement and obstacle queries use the supported body type.
- Added three progressive jump platforms and tuned their true collider heights to 0.6 m, 0.96 m, and 1.1 m. Added a reusable Rapier parkour validation command that checks each landing's height and footprint.
- Extended the Rapier validation command to check that a wall blocks the kinematic player capsule at the expected boundary.
- Added a reset synchronization check to ensure the kinematic body and capsule collider return to the spawn together.
- Smoothed gait playback speed against measured movement speed, added a short run-state hysteresis, and matched jump/landing playback to the measured clip lengths so quick speed changes and recovery do not snap or truncate the motion.
- Improved chase-camera tracking with a smoothed look target, slight travel lead, collision checks, and a speed-linked sprint field of view; collision-corrected movement now also drives gait speed and camera lead.
- Reduced ground acceleration and braking to give starts, stops, and walk-to-sprint changes more travel time; sprint animation now waits until the player has built up speed.
- Added `bun run validate:movement` to exercise the actual third-person controller's acceleration, sprint, facing, braking, jump, and landing behavior in Rapier.
- Fixed crouch clearance checks so the capsule can pass under a low ceiling but cannot stand back up until there is room above it.
- Reset now clears grounded and landing state and restores the character's standing visual scale.
- Added drag-to-orbit as a fallback when an embedded browser cannot grant pointer lock.

### Documentation
- Added this changelog, a project plan, and a current setup and controls guide.
- Recorded the user-supplied character as pending license review and added the bundled CC0 1.0 animation license to the repository.
