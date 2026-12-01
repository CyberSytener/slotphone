"""Place and verify the exact M5 candidate PNG package. Does not launch the game."""
import argparse
import hashlib
import json
from pathlib import Path
import struct
import zipfile

ROOT = Path(__file__).resolve().parent
PREFIX = 'saved/experiments/core-v01/preview-assets/'
ZIP_SHA = '87df68effd3040e28c79d879e60b1effa1e0445f64f6a086a96e7a4a172be8b7'
MANIFEST_SHA = 'e5dc1783d9070d964a0eb0b24e1aa7a91065c91edb8574003023754b5c61823f'
HEROES = ('capybara_paladin', 'turtle_guardian', 'duck_mage', 'fox_assassin', 'owl_engineer', 'hamster_berserker')
EXPECTED = {f'heroes/{hero}/{kind}.png': dims for hero in HEROES for kind, dims in [('battle', (256, 256)), ('portrait', (256, 320)), ('reel', (128, 128))]}
EXPECTED.update({f'frames/{rarity}.png': (320, 480) for rarity in ('common', 'rare', 'epic', 'legendary')})


def sha(data):
    return hashlib.sha256(data).hexdigest()


def require(condition, message):
    if not condition:
        raise ValueError(message)


def validate(read):
    raw = read('manifest.json')
    require(sha(raw) == MANIFEST_SHA, 'Manifest SHA-256 mismatch')
    manifest = json.loads(raw)
    rows = manifest['assets']
    require(manifest['status'] == 'candidate_only' and len(rows) == 22 and {r['path'] for r in rows} == set(EXPECTED), 'Unexpected manifest inventory')
    files = {'manifest.json': raw}
    for row in rows:
        name = row['path']
        data = read(name)
        require(sha(data) == row['sha256'] and len(data) == row['bytes'], f'Hash/size mismatch: {name}')
        require(len(data) >= 33 and data[:8] == b'\x89PNG\r\n\x1a\n' and data[12:16] == b'IHDR' and data[25] == 6, f'Invalid RGBA PNG: {name}')
        require(struct.unpack('>II', data[16:24]) == EXPECTED[name] == (row['width'], row['height']), f'Geometry mismatch: {name}')
        files[name] = data
    return files


def destination(name):
    path = ROOT / PREFIX / name
    for part in [path, *path.parents]:
        if part == ROOT:
            break
        require(not part.is_symlink(), f'Symlink rejected: {part}')
    return path


def check():
    files = validate(lambda name: destination(name).read_bytes())
    print(f'PASS: {len(files)-1} PNGs and exact manifest verified. No game launched.')


def place(archive):
    require(sha(archive.read_bytes()) == ZIP_SHA, 'Wrong archive or damaged ZIP (SHA-256 mismatch)')
    with zipfile.ZipFile(archive) as z:
        names = z.namelist()
        expected = {PREFIX + n for n in [*EXPECTED, 'manifest.json']}
        require(len(names) == len(expected) and set(names) == expected, 'Unexpected archive members')
        files = validate(lambda name: z.read(PREFIX + name))
    for name, data in files.items():
        target = destination(name)
        require(not target.exists() or target.is_file() and target.read_bytes() == data, f'Existing different file, refusing overwrite: {target}')
    for name, data in files.items():
        target = destination(name)
        if not target.exists():
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open('xb') as f:
                f.write(data)
    check()
    print('Placement complete. Files are local; commit/push separately. No Git changes made by this script.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument('--archive', type=Path)
    group.add_argument('--check', action='store_true')
    args = parser.parse_args()
    try:
        check() if args.check else place(args.archive)
    except (OSError, ValueError, KeyError, zipfile.BadZipFile) as exc:
        parser.exit(1, f'PLACEMENT FAILED: {exc}\n')
