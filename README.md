# ND — Third-person movement playground

Browser-based third-person gameplay prototype focused on a controllable character, orbit camera, and a small collision-enabled test arena. The current player model is supplied as `main_char.glb`; a procedural humanoid remains available as a loading fallback.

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
bun run preview
```

`npm run dev`, `npm run check`, and `npm run build` are also defined. The GitHub Actions workflows currently use npm.

## Controls

- **WASD / arrows:** move relative to the camera
- **Shift:** run
- **Space:** jump
- **C:** toggle crouch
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
- `public/assets/models`: locally served character models

The production Vite base path is `/nd/` for GitHub Pages; development uses `/`. Type checking and production build run in `.github/workflows/ci.yml`; deployment is defined in `.github/workflows/deploy.yml`.

## Asset and documentation policy

`main_char.glb` was supplied by the user. The file contains a 152-joint humanoid rig but no animation clips or license metadata. Its license and redistribution rights are therefore marked as pending in [FOSS_ASSETS.md](FOSS_ASSETS.md). Confirm the rights before publishing or redistributing it.

Record behavior changes in [CHANGELOG.md](CHANGELOG.md). Keep this README accurate when controls, commands, dependencies, architecture, or deployment change. Maintain priorities and known limits in [docs/PLAN.md](docs/PLAN.md). Record the exact source, title, author, and license for every new third-party asset.
