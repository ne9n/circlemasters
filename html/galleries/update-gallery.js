#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');

const galleryRoot = __dirname;
const configPath = path.join(galleryRoot, 'galleries-config.json');
const imageExtensions = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg']);

function updateGallery(directory, title) {
  const root = fs.realpathSync(galleryRoot);
  const imageDirectory = fs.realpathSync(path.resolve(root, directory));
  const relativeDirectory = path.relative(root, imageDirectory);
  if (!relativeDirectory || relativeDirectory === '..' || relativeDirectory.startsWith(`..${path.sep}`) || path.isAbsolute(relativeDirectory)) {
    throw new Error('The image directory must be a folder inside the galleries directory.');
  }
  if (!fs.statSync(imageDirectory).isDirectory()) {
    throw new Error('The image path must be a directory.');
  }

  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  if (!Array.isArray(config.galleries)) {
    throw new Error('The configuration must contain a galleries array.');
  }
  const matches = config.galleries.filter(gallery => gallery.title === title);
  if (matches.length !== 1) {
    throw new Error(`Expected exactly one gallery titled "${title}"; found ${matches.length}.`);
  }
  const gallery = matches[0];
  if (gallery.isExternal || !Array.isArray(gallery.media)) {
    throw new Error('The selected gallery must be local and have a media array.');
  }

  const filenames = fs.readdirSync(imageDirectory, { withFileTypes: true })
    .filter(entry => entry.isFile() && imageExtensions.has(path.extname(entry.name).toLowerCase()))
    .map(entry => entry.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (filenames.length === 0) {
    throw new Error('No supported images were found in the directory.');
  }

  const directoryParts = relativeDirectory.split(path.sep);
  let added = 0;
  for (const filename of filenames) {
    const parts = [...directoryParts, filename];
    const rawPath = parts.join('/');
    const src = parts.map(encodeURIComponent).join('/');
    if (gallery.media.some(item => item.src === src || item.src === rawPath)) continue;
    const alt = path.parse(filename).name.replace(/[-_]+/g, ' ').replace(/[<>&"']/g, ' ').trim() || 'Gallery image';
    gallery.media.push({ src, alt, type: 'image' });
    added++;
  }

  if (added > 0) {
    fs.writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
  }
  return added;
}

if (process.argv.length !== 4) {
  console.error('Usage: node update-gallery.js <directory> <gallery title>');
  process.exitCode = 1;
} else {
  try {
    const added = updateGallery(process.argv[2], process.argv[3]);
    console.log(`Added ${added} image(s) to "${process.argv[3]}".`);
  } catch (error) {
    console.error(`Could not update gallery: ${error.message}`);
    process.exitCode = 1;
  }
}
