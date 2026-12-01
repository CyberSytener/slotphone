# Pocket Beasts — test sprite batches

Date: 2026-12-01
Status: candidate art, not approved for production. The PNG archive was prepared in the ChatGPT conversation but binary upload is pending. This commit registers the intended paths and QA; it does **not** contain the PNG files.

## v0.1
Six original generated RGBA PNGs, 1086 × 1448 each:
- capybara_paladin.png
- turtle_guardian.png
- duck_mage.png
- fox_assassin.png
- owl_engineer.png
- hamster_berserker.png

## v0.2
- duck_hamster_original.png — original paired generation, 1774 × 887 RGBA.
- duck_mage.png — lossless crop, 790 × 887 RGBA.
- hamster_berserker.png — lossless crop, 984 × 887 RGBA.

## QA
All nine PNGs decoded successfully and contain transparent pixels. v0.1 duck has a translucent halo; v0.1 hamster is visually too similar to the capybara. Prefer v0.2 duck and hamster for subsequent review; their flatter shading/proportions still need harmonization. No animations, normalized pivots or in-engine tests. Preserve originals; do not use these files directly in production builds.

## Import
The archive `pocket_beasts_test_sprites_v01_v02.zip` supplied in the conversation contains both batches plus a SHA-256 manifest, with repository-relative paths beginning with saved/art/pocket-beasts/. Extract at the repository root, then commit the files using Git. Verify the manifest before promoting any candidate. No automatic production import.
