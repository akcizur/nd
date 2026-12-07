# FOSS / CC0 asset register

The repository is designed around assets that can be redistributed from public sources with explicit permissive licensing.

| Source | License | Intended use |
| --- | --- | --- |
| Kenney Assets | CC0 / public domain | UI, environment, props |
| OpenGameArt — CC0 3D Characters | CC0 | player / NPC replacements |
| OpenGameArt — 3D Assets (CC0) | CC0 | environment / props |
| OpenGameArt — 3D Character Pack | CC0 | humanoid replacement |

The built-in procedural character remains as a fallback. The active player model is a GLB supplied by the user; its embedded metadata does not state a license, so it is recorded separately and must not be described as FOSS until its rights are confirmed.

## License review pending

| File | Source / title | Author | License | Use |
| --- | --- | --- | --- | --- |
| `public/assets/models/main_char.glb` | Supplied by the user from `C:\Users\ruzic\Desktop\main_char.glb`; title `main_char.glb` | Not stated in file metadata | Not stated in file metadata; redistribution not verified | Active third-person character; 152-joint skinned mesh, no embedded animation clips |

Before publishing or redistributing this model, confirm that the user owns it or has permission to redistribute it, then replace this pending entry with the confirmed author and license details.

References:
- https://kenney.nl/support
- https://opengameart.org/content/cc0-3d-characters
- https://opengameart.org/content/3d-assets-cc0
- https://opengameart.org/content/3d-character-pack

When adding an asset, record its exact source URL, title, author and license here. Never import Mixamo or other non-FOSS content into this repository without an explicit licensing review.
