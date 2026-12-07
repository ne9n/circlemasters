const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

function fixture(t, galleries) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'circlemasters-gallery-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.copyFileSync(path.join(__dirname, 'update-gallery.js'), path.join(root, 'update-gallery.js'));
  fs.writeFileSync(path.join(root, 'galleries-config.json'), JSON.stringify({ galleries }));
  return root;
}

function run(root, directory, title) {
  return spawnSync(process.execPath, [path.join(root, 'update-gallery.js'), directory, title], { encoding: 'utf8' });
}

test('adds images without changing existing media and can be rerun', t => {
  const existing = { src: 'photos/old photo.jpg', alt: 'Custom description', type: 'image' };
  const video = { src: 'video.mp4', alt: 'Video', type: 'video' };
  const root = fixture(t, [{ title: 'My Gallery', isExternal: false, media: [existing, video] }]);
  fs.mkdirSync(path.join(root, 'photos'));
  for (const name of ['old photo.jpg', 'new #2.JPG', 'new 10.png', 'notes.txt']) {
    fs.writeFileSync(path.join(root, 'photos', name), '');
  }
  const first = run(root, 'photos', 'My Gallery');
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.stdout, /Added 2 image/);
  const configPath = path.join(root, 'galleries-config.json');
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  assert.deepEqual(config.galleries[0].media, [
    existing,
    video,
    { src: 'photos/new%20%232.JPG', alt: 'new #2', type: 'image' },
    { src: 'photos/new%2010.png', alt: 'new 10', type: 'image' }
  ]);
  const content = fs.readFileSync(configPath, 'utf8');
  const second = run(root, 'photos', 'My Gallery');
  assert.equal(second.status, 0, second.stderr);
  assert.match(second.stdout, /Added 0 image/);
  assert.equal(fs.readFileSync(configPath, 'utf8'), content);
});

test('rejects invalid targets and leaves the configuration unchanged', t => {
  const root = fixture(t, [
    { title: 'External', isExternal: true, url: 'https://example.com' },
    { title: 'Duplicate', isExternal: false, media: [] },
    { title: 'Duplicate', isExternal: false, media: [] }
  ]);
  fs.mkdirSync(path.join(root, 'photos'));
  fs.writeFileSync(path.join(root, 'photos', 'picture.jpg'), '');
  const configPath = path.join(root, 'galleries-config.json');
  const original = fs.readFileSync(configPath, 'utf8');
  for (const [directory, title] of [
    ['photos', 'External'],
    ['photos', 'Duplicate'],
    ['photos', 'Missing'],
    ['..', 'Duplicate']
  ]) {
    const result = run(root, directory, title);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Could not update gallery:/);
    assert.equal(fs.readFileSync(configPath, 'utf8'), original);
  }
});

test('rejects an empty image directory', t => {
  const root = fixture(t, [{ title: 'Gallery', isExternal: false, media: [] }]);
  fs.mkdirSync(path.join(root, 'photos'));
  const result = run(root, 'photos', 'Gallery');
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /No supported images/);
});
