import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('.', import.meta.url));
const output = process.argv[2] && resolve(process.argv[2]);
if (!output || existsSync(output)) {
  console.error('Usage: node build-slice.mjs <new output directory>');
  process.exit(1);
}

const repository = resolve(source, '../../..');
const files = [
  'launch-preview.py',
  'grove-assets/environment/forest.svg',
  'grove-assets/enemies/mushroom.svg',
  'grove-assets/enemies/thorn_slime.svg',
  'grove-assets/enemies/spriggan.svg',
  'grove-assets/enemies/mushroom_lord.svg',
];
const hasCandidateArt = existsSync(join(source, 'preview-assets'));
if (hasCandidateArt) {
  await import('./validate-preview-assets.mjs');
  const contract = JSON.parse(readFileSync(join(source, 'asset-contract.json'), 'utf8'));
  files.push('preview-assets/manifest.json', ...contract.files.map(file => 'preview-assets/' + file.path));
}

mkdirSync(dirname(output), { recursive: true });
const staging = mkdtempSync(output + '.staging-');
try {
  for (const file of files) {
    const target = join(staging, file);
    mkdirSync(dirname(target), { recursive: true });
    cpSync(join(source, file), target);
  }
  cpSync(join(repository, 'Fantasy Game Role Icon Set-6.png'), join(staging, 'role-icons.png'));
  cpSync(join(source, 'slice.css'), join(staging, 'slice.css'));
  const preview = readFileSync(join(source, 'preview-grove-v3.html'), 'utf8');
  function replaceOnce(html, before, after) {
    if (html.split(before).length !== 2) throw Error('Preview assembly anchor changed: ' + before);
    return html.replace(before, () => after);
  }
  const styled = replaceOnce(preview, '</style>', '</style><link rel="stylesheet" href="./slice.css">');
  const assetsReady = replaceOnce(styled, 'const artwork=(id,kind,fallback)=>', 'const artwork=(id,kind,fallback)=>' + hasCandidateArt + '&&');
  const badge = replaceOnce(assetsReady, '${artwork(id,kind,icon)}', '${artwork(id,kind,roleIcon(id))}');
  const icons = replaceOnce(badge, '  const badge=', '  const roleIcon=id=>`<span aria-hidden="true" class="role-icon role-${id}"></span>`;\n  const badge=');
  const ready = replaceOnce(icons, '<span>${i?"🌙":"🌲"}</span>', '');
  writeFileSync(join(staging, 'preview-grove-v3.html'), ready);
  if (existsSync(output)) throw Error('Output directory already exists: ' + output);
  renameSync(staging, output);
} finally {
  if (existsSync(staging) && dirname(realpathSync(staging)) === realpathSync(dirname(output))) {
    rmSync(staging, { recursive: true, force: true });
  }
}
console.log('Built Pocket Beasts preview: ' + output);
console.log('Hero art: ' + (hasCandidateArt ? 'verified M5 candidate assets' : 'UI placeholders'));
console.log('Run python "' + join(output, 'launch-preview.py') + '" --port 0');
