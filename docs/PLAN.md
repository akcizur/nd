# Project plan

Keep the prototype focused on responsive third-person movement in a readable test environment. Update this plan together with implementation changes; priorities do not imply delivery dates.

## Priorities

1. **Finish character animation.** Validate the supplied rig's bone axes and add distinct idle, walk, run, jump, and landing poses. Add authored clips if they become available.
2. **Tune the movement loop.** Verify acceleration, stopping distance, camera-relative steering, crouch clearance, jump timing, and collision response in browser gameplay.
3. **Improve the test arena.** Add a few varied traversal obstacles and a clear spawn area without obstructing the follow camera.
4. **Check desktop and touch.** Verify pointer capture, camera orbit, pause/reset, multi-touch sticks, and responsive layout.
5. **Resolve model provenance.** Confirm the author and redistribution license for `main_char.glb`; update `FOSS_ASSETS.md` before sharing a public build.
6. **Keep the code maintainable.** Expand compact modules and add focused automated tests for movement and input after their interfaces settle.

## Known limits

- `main_char.glb` has a skinned humanoid rig but no embedded animation clips. Locomotion poses are applied procedurally to selected bones and need visual tuning.
- License and redistribution rights for the user-supplied model are not present in the file metadata.
- The active model is loaded asynchronously; the built-in procedural character is shown if loading fails.
- `PhaserOverlay` exists but current HUD and menus use HTML/CSS.
- The project has type-check and production-build checks but no dedicated automated gameplay tests.

## Documentation rules

- Add fixes, gameplay changes, and removed behavior to `CHANGELOG.md` under `Unreleased`.
- Update the README in the same change when controls, commands, dependencies, architecture, or deployment change.
- Update this plan when a priority is completed, reordered, or replaced.
- Record exact source, title, author, and license for each new asset. Mark unknown provenance explicitly; do not infer a license.
