# Pocket Beasts (Slotphone)

Mobile-first cute fantasy animal collection autobattler with slot-based hero deployment. Pocket Beasts is the selected working direction; Slotphone remains the repository name. See the [Mini-GDD v0.2](docs/GAME-DESIGN.md).

Core loop: select owned heroes → spin → deploy → automatic combat → earn credits → upgrade and unlock heroes.

## Play the experimental preview (Windows)

1. Clone or download and extract the complete repository.
2. Double-click **[PLAY-PREVIEW.bat](PLAY-PREVIEW.bat)** in the root.
3. Keep the launcher window open while playing. It opens Whispering Grove v3 in your default browser via a local-only server if Python 3 is available. No npm install or Godot required.

Alternative: `python saved/experiments/core-v01/launch-preview.py`, then open http://127.0.0.1:8000/preview-grove-v3.html. Without Python, open [preview-grove-v3.html](saved/experiments/core-v01/preview-grove-v3.html) locally; browser file:// storage may be restricted. If port 8000 is busy, close the previous server or use --port 8001 (different save origin).

The preview is a test candidate, not a production build or an EXE. All SVG enemy/environment assets are checked in. Hero PNGs remain optional from the separate M5 archive; without them the preview uses placeholders. Browser saves are origin-specific (127.0.0.1, localhost, different ports, and file:// are separate). Use one tab.

Launcher validation: Python HTTP server tested on Linux with temporary fixture HTML/SVG files, including missing entry and occupied port. Windows batch execution and graphical browser playtest are not yet verified.

## Repository layout

- [AGENTS.md](AGENTS.md): development and approval rules.
- [docs/GAME-DESIGN.md](docs/GAME-DESIGN.md): approved direction and proposed mechanics.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): proposed offline mobile architecture, domain contracts and validation plan.
- [docs/architecture/IMPLEMENTATION-PLAN.md](docs/architecture/IMPLEMENTATION-PLAN.md): staged Codex implementation tasks.
- [docs/ROADMAP.md](docs/ROADMAP.md): prototype milestones.
- [docs/ECONOMY.md](docs/ECONOMY.md): economy hypotheses.
- [docs/ART-DIRECTION.md](docs/ART-DIRECTION.md): visual direction.
- [docs/research/](docs/research/): research and external references, not binding specifications.
- [game/](game/): game source code.
- [assets/](assets/): approved production assets.
- [tests/](tests/): automated tests.
- [saved/](saved/): unapproved files, concepts, drafts and experiments; never automatically imported into production.

Status: pre-production. Engine and numerical balance are not finalized.
