# Project plan

Keep the prototype focused on responsive third-person movement in a readable test environment. Update this plan together with implementation changes; priorities do not imply delivery dates.

## Priorities

1. **Tune responsive locomotion and camera.** Review acceleration, stopping distance, turn response, sprint transitions, gait playback, chase-camera lead, sprint field of view, and collision response against actual movement; compare keyboard and touch input. `bun run validate:movement` checks the real controller's walk/sprint ramps, turning, braking, jump/landing, and crouch clearance.
2. **Validate traversal in gameplay.** Test crouch clearance, camera framing, platform route, wall response, and reset in a browser. `bun run validate:parkour` confirms the three platform landings, wall collision, and reset body/collider synchronization.
3. **Check desktop and touch.** Verify pointer capture, camera orbit, pause/reset, multi-touch sticks, and responsive layout.
4. **Resolve model provenance.** Confirm the author and redistribution license for `Superhero_Male_FullBody`; update `FOSS_ASSETS.md` before sharing a public build.
5. **Keep the code maintainable.** Expand compact modules and add focused automated tests for movement and input after their interfaces settle.

## Known limits

- The active superhero GLTF has no embedded animation clips; matching clips are loaded from the separate 65-joint CC0 library.
- License and redistribution rights for the user-supplied character model are not present in its archive or file metadata.
- The model and animation files are served locally; the character textures currently use the supplied full-resolution image files.
- The active model is loaded asynchronously; the built-in procedural character is shown if loading fails.
- Rendered locomotion, camera framing, and touch controls still need direct browser playtesting; the deterministic validators cover controller physics, not visual animation quality.
- `PhaserOverlay` exists but current HUD and menus use HTML/CSS.
- The Rapier controller and parkour validators cover deterministic input and collision behavior, but they do not render the model or animations. Camera framing, animation quality, and touch controls still need direct browser playtesting.

## Documentation rules

- Add fixes, gameplay changes, and removed behavior to `CHANGELOG.md` under `Unreleased`.
- Update the README in the same change when controls, commands, dependencies, architecture, or deployment change.
- Update this plan when a priority is completed, reordered, or replaced.
- Record exact source, title, author, and license for each new asset. Mark unknown provenance explicitly; do not infer a license.
