# Pocket Beasts (Slotphone)

Mobile-first cute fantasy animal collection autobattler with slot-based hero deployment. Pocket Beasts is the selected working direction; Slotphone remains the repository name. See the [Mini-GDD v0.2](docs/GAME-DESIGN.md).

Core loop: select owned heroes → spin → deploy → automatic combat → earn credits → upgrade and unlock heroes.

## Stage 1 — Place and verify the candidate artwork

The M5 package `pocket_beasts_m5_assets.zip` is supplied separately in chat; its 22 PNG files are not yet in GitHub. Download it to your local repository root, then run:

```sh
python place-preview-assets.py --archive pocket_beasts_m5_assets.zip
python place-preview-assets.py --check
git add -- saved/experiments/core-v01/preview-assets/
git commit -m "art: place verified M5 candidate assets"
git push origin main
```

Do not run the game until placement is checked. The script checks the exact archive SHA-256, all 22 RGBA PNG hashes and dimensions, and the manifest; it refuses to overwrite different existing files. It does not launch the game or commit/push. Tested on Linux: real archive placement, verification, repeat placement, corrupt local file rejection, refusal to overwrite, and invalid archive rejection. Windows execution remains untested. Candidate files remain isolated in saved/; production approval is separate. Do not commit the ZIP itself. Confirm the remote contains 22 PNGs and manifest.json before proceeding.

## Stage 2 — Play the experimental preview (Windows)

1. Clone or download and extract the complete repository.
2. Double-click **[PLAY-PREVIEW.bat](PLAY-PREVIEW.bat)** in the root.
3. Keep the launcher window open while playing. With Node.js installed, it assembles the browser slice, then opens it via a local server using Python 3. Without Node.js it opens the earlier Grove v3 candidate. No npm install or Godot required.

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

## Изолированная браузерная сборка

Из корня репозитория выполните:

```sh
node saved/experiments/core-v01/build-slice.mjs <новая-папка>
python <новая-папка>/launch-preview.py --port 0
```

Сборка упаковывает существующий Grove v3, локальный запуск, существующий PNG со значками ролей и используемые SVG. При отсутствии пакета M5 интерфейс показывает заглушки. Если пакет установлен, сборка проверяет его по контракту до копирования. Баланс и технология остаются экспериментальными. [Список графики](saved/experiments/core-v01/ART-BACKLOG.md).
