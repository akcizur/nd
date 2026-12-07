# FOSS / CC0 asset register

The repository is designed around assets that can be redistributed from public sources with explicit permissive licensing.

| Source | License | Intended use |
| --- | --- | --- |
| Kenney Assets | CC0 / public domain | UI, environment, props |
| OpenGameArt — CC0 3D Characters | CC0 | player / NPC replacements |
| OpenGameArt — 3D Assets (CC0) | CC0 | environment / props |
| OpenGameArt — 3D Character Pack | CC0 | humanoid replacement |

The built-in procedural character remains as a fallback. The active player model was supplied by the user without license metadata, so its redistribution status is pending and it must not be described as FOSS until its rights are confirmed. The animation library has a bundled CC0 license, preserved at `docs/licenses/UAL-License.txt`.

## Verified permissive assets

| Files | Source / title | Author | License | Use |
| --- | --- | --- | --- | --- |
| `public/assets/models/UAL1_Standard.glb`, `docs/licenses/UAL-License.txt` | Supplied archive `Universal Animation Library[Standard].zip`; [Quaternius Animation Viewer](https://quaternius.com/animviewer.html) | @Quaternius | CC0 1.0 Universal, stated in the archive's `License.txt` | Idle, locomotion, jump, landing, and crouch clips; non-`_RM` variant has root motion disabled per archive README |

## License review pending

| File | Source / title | Author | License | Use |
| --- | --- | --- | --- | --- |
| `public/assets/models/superhero/Superhero_Male_FullBody.gltf` and companion `.bin` / textures | Supplied archive `C:\Users\ruzic\Desktop\Godot - UE\Superhero_Male_FullBody.zip`; title `Superhero_Male_FullBody` | Not stated in archive or model metadata | Not stated in archive or model metadata; redistribution not verified | Active third-person skinned character; 65-joint rig matches the animation library |

Before publishing or redistributing this model, confirm that the user owns it or has permission to redistribute it, then replace this pending entry with the confirmed author and license details.

References:
- https://kenney.nl/support
- https://opengameart.org/content/cc0-3d-characters
- https://opengameart.org/content/3d-assets-cc0
- https://opengameart.org/content/3d-character-pack

When adding an asset, record its exact source URL, title, author and license here. Never import Mixamo or other non-FOSS content into this repository without an explicit licensing review.
