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
- Added drag-to-orbit as a fallback when an embedded browser cannot grant pointer lock.

### Documentation
- Added this changelog, a project plan, and a current setup and controls guide.
- Recorded the user-supplied character as pending license review and added the bundled CC0 1.0 animation license to the repository.
