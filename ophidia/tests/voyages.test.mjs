import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';

const languages = ['zh', 'en', 'ja'];
const voyages = new URL('../voyages/', import.meta.url);

function text(value, where) {
  assert.equal(typeof value, 'string', where);
  assert.ok(value.trim() && !/^(?:null|undefined)$/.test(value.trim()), where);
}

function label(values, where) {
  assert.ok(Array.isArray(values), where);
  assert.equal(values.length, languages.length, where);
  for (const [index, lang] of languages.entries()) text(values[index], `${where}.${lang}`);
}

function destinations(scene, where) {
  const exits = ['next', 'choices', 'look', 'end'].filter(key => Object.hasOwn(scene, key));
  assert.equal(exits.length, 1, `${where}: expected one exit type, got ${exits}`);
  if (exits[0] === 'end') {
    assert.equal(scene.end, true, where);
    return [];
  }
  if (exits[0] === 'next') return [scene.next];

  const looking = exits[0] === 'look';
  const options = looking ? scene.look.targets : scene.choices;
  assert.ok(Array.isArray(options) && options.length >= (looking ? 1 : 2), `${where}: empty branch`);
  const labels = new Set();
  return options.map(([caption, target]) => {
    text(caption, `${where}: branch label`);
    assert.ok(!labels.has(caption), `${where}: repeated label or hotspot ${caption}`);
    labels.add(caption);
    return target;
  });
}

for (const [name, minimumEndings] of Object.entries({ferry: 2, railway: 2, night: 3})) {
  const {scenes, title, images, objects, objectNames, speakers, codas} =
    await import(new URL(`${name}.mjs`, voyages));
  const ids = Object.keys(scenes).sort();

  test(`${name}: all routes from opening terminate at a reachable coda`, () => {
    const active = new Set(), complete = new Set(), endings = [];
    function visit(id, from) {
      text(id, `${from}: target`);
      assert.ok(Object.hasOwn(scenes, id), `${from}: missing scene ${id}`);
      assert.ok(!active.has(id), `${from}: cycle back to ${id}`);
      if (complete.has(id)) return;

      active.add(id);
      const targets = destinations(scenes[id], id);
      if (!targets.length) endings.push(id);
      for (const next of targets) visit(next, id);
      active.delete(id);
      complete.add(id);
    }
    visit('opening', name);
    assert.deepEqual([...complete].sort(), ids, 'unreachable scenes');
    assert.deepEqual(endings.sort(), Object.keys(codas).sort(), 'endings and codas must match');
    assert.ok(endings.length >= minimumEndings, 'missing endings');
  });

  test(`${name}: titles, speaker names, object labels and codas cover all languages`, () => {
    label(title, 'title');
    for (const [id, names] of Object.entries(speakers)) label(names, `speakers.${id}`);
    for (const [id, names] of Object.entries(objectNames)) label(names, `objectNames.${id}`);
    for (const [id, coda] of Object.entries(codas)) {
      assert.deepEqual(Object.keys(coda).sort(), [...languages].sort(), id);
      for (const lang of languages) text(coda[lang], `codas.${id}.${lang}`);
    }
    for (const [id, {lines}] of Object.entries(scenes)) {
      assert.ok(Array.isArray(lines) && lines.length, `${id}: missing dialogue`);
      for (const [i, [speaker, line]] of lines.entries()) {
        assert.ok(Object.hasOwn(speakers, speaker), `${id}[${i}]: unknown speaker ${speaker}`);
        text(line, `${id}[${i}].zh`);
      }
    }
  });

  for (const lang of languages.slice(1)) {
    test(`${name}.${lang}: each scene has dialogue followed by its choice captions`, async () => {
      const {default: translations} = await import(new URL(`${name}.${lang}.mjs`, voyages));
      assert.deepEqual(Object.keys(translations).sort(), ids, 'translated scene keys');
      for (const [id, {lines, choices = []}] of Object.entries(scenes)) {
        const translated = translations[id];
        assert.ok(Array.isArray(translated), id);
        assert.equal(translated.length, lines.length + choices.length, `${id}: dialogue and choices`);
        for (const [i, line] of translated.entries()) text(line, `${id}[${i}]`);
        const captions = translated.slice(lines.length);
        assert.equal(new Set(captions).size, choices.length, `${id}: repeated choice`);
        for (const caption of captions) {
          assert.ok(!Object.hasOwn(scenes, caption), `${id}: scene key used as caption: ${caption}`);
        }
      }
    });
  }

  test(`${name}: images exist and each inspection target has a labelled, visible hotspot`, () => {
    for (const [view, path] of Object.entries(images)) {
      assert.match(path, /^\.\.\/assets\/(?:[\w-]+\/)*[\w-]+\.(?:webp|png|jpe?g|avif)$/, view);
      const file = statSync(new URL(path, voyages));
      assert.ok(file.isFile() && file.size > 32, `${view}: empty image ${path}`);
    }
    for (const [view, regions] of Object.entries(objects)) {
      assert.ok(Object.hasOwn(images, view), `unknown hotspot view ${view}`);
      for (const [key, rect] of Object.entries(regions)) {
        const where = `${view}.${key}`;
        assert.ok(Object.hasOwn(objectNames, key), `${where}: missing label`);
        assert.ok(Array.isArray(rect) && [4, 5].includes(rect.length) && rect.every(Number.isFinite), where);
        const [x, y, w, h, z = 1] = rect;
        assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 100 && y + h <= 100, where);
        assert.ok(Number.isInteger(z) && z >= 0, `${where}: invalid stacking order`);
      }
    }
    for (const [id, {view, look, lines, shots}] of Object.entries(scenes)) {
      assert.ok(Object.hasOwn(images, view), `${id}: unknown view ${view}`);
      for (const [index, insert] of Object.entries(shots ?? {})) {
        assert.ok(Object.hasOwn(lines, index), `${id}: invalid insert line ${index}`);
        assert.ok(Object.hasOwn(images, insert), `${id}: unknown insert ${insert}`);
      }
      if (!look) continue;
      assert.ok(Object.hasOwn(objects, look.view), `${id}: missing hotspots for ${look.view}`);
      for (const [key] of look.targets) {
        assert.ok(Object.hasOwn(objects[look.view], key), `${id}: missing ${look.view}.${key}`);
      }
    }
  });
}
