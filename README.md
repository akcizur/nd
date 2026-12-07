# ND — Third-person movement playground

Browser-based third-person gameplay prototype focused on camera-relative movement, an orbit camera, and a collision-enabled practice arena. The active player is the supplied `Superhero_Male_FullBody` GLTF, animated with matching 65-joint clips from Quaternius's Universal Animation Library. A procedural humanoid remains available if either asset fails to load.

Movement eases into and out of motion, carries momentum through run changes, and turns smoothly toward the camera-relative travel direction. Walk, sprint, and crouch gait playback follows the character's measured speed; jumping and landing blend into the locomotion clips. The chase camera eases its follow target, leads slightly into actual travel, avoids nearby geometry, and widens its field of view while sprinting.

## Run locally

Requirements: Node.js 24 and Bun or npm.

```bash
bun install
bun run dev
```

Useful checks:

```bash
bun run check
bun run build
bun run validate:parkour
bun run validate:movement
bun run preview
```

`npm run dev`, `npm run check`, and `npm run build` are also defined. The GitHub Actions workflows currently use npm.

## Controls

- **WASD / arrows:** move relative to the camera
- **Shift:** run
- **Space:** jump (with landing recovery)
- **C:** toggle crouch (with crouch idle and movement clips)
- **R:** reset position
- **Esc:** pause or resume
- **Mouse:** drag to orbit (pointer capture is used where available); wheel to zoom
- **Touch:** left stick moves, right stick orbits; on-screen buttons run, jump, and crouch

## Project layout

- `src/core`: scene lifecycle, frame loop, and game state
- `src/character`: movement controller and player visual
- `src/camera`: third-person orbit camera
- `src/input`: keyboard, mouse, and touch input
- `src/physics`: Rapier world and collider helpers
- `src/world`: collision-enabled practice arena
- `public/assets/models`: locally served character rig, textures, and animation library

The production Vite base path is `/nd/` for GitHub Pages; development uses `/`. Type checking and production build run in `.github/workflows/ci.yml`; deployment is defined in `.github/workflows/deploy.yml`.

## Asset and documentation policy

The active `Superhero_Male_FullBody` model was supplied by the user without license metadata; its redistribution status is pending in [FOSS_ASSETS.md](FOSS_ASSETS.md). The animation library is CC0 1.0, with its bundled license preserved in [docs/licenses/UAL-License.txt](docs/licenses/UAL-License.txt). Check the asset register before publishing or redistributing the model.

Record behavior changes in [CHANGELOG.md](CHANGELOG.md). Keep this README accurate when controls, commands, dependencies, architecture, or deployment change. Maintain priorities and known limits in [docs/PLAN.md](docs/PLAN.md). Record the exact source, title, author, and license for every new third-party asset.
