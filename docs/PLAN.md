# Project plan

Keep the prototype focused on responsive third-person movement in a readable test environment. Update this plan together with implementation changes; priorities do not imply delivery dates.

## Priorities

1. **Validate movement and animation.** Tune acceleration, stopping distance, camera-relative steering, crouch clearance, jump timing, landing recovery, and platform collision in browser gameplay. `bun run validate:parkour` confirms sequential landings on all three platform tops and their footprints; verify the same route through browser input when available.
2. **Expand traversal.** Add varied platform heights and preserve a clear route from spawn to the jump course.
4. **Check desktop and touch.** Verify pointer capture, camera orbit, pause/reset, multi-touch sticks, and responsive layout.
5. **Resolve model provenance.** Confirm the author and redistribution license for `Superhero_Male_FullBody`; update `FOSS_ASSETS.md` before sharing a public build.
6. **Keep the code maintainable.** Expand compact modules and add focused automated tests for movement and input after their interfaces settle.

## Known limits

- The active superhero GLTF has no embedded animation clips; matching clips are loaded from the separate 65-joint CC0 library.
- License and redistribution rights for the user-supplied character model are not present in its archive or file metadata.
- The model and animation files are served locally; the character textures currently use the supplied full-resolution image files.
- The active model is loaded asynchronously; the built-in procedural character is shown if loading fails.
- `PhaserOverlay` exists but current HUD and menus use HTML/CSS.
- The project has type-check and production-build checks but no dedicated automated gameplay tests. Platform jumps and collision response still need browser validation after the new course is added.

## Documentation rules

- Add fixes, gameplay changes, and removed behavior to `CHANGELOG.md` under `Unreleased`.
- Update the README in the same change when controls, commands, dependencies, architecture, or deployment change.
- Update this plan when a priority is completed, reordered, or replaced.
- Record exact source, title, author, and license for each new asset. Mark unknown provenance explicitly; do not infer a license.
