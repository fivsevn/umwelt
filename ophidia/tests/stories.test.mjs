import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {stories} from '../stories.mjs';

const languages = ['zh', 'en', 'ja'];
const shots = ['main', 'close'];
const gestures = ['normal', 'curious', 'away'];
const storyRoot = new URL('../', import.meta.url);

function translated(value, where) {
  assert.ok(value && typeof value === 'object', `${where}: translation map`);
  for (const lang of languages) {
    assert.equal(typeof value[lang], 'string', `${where}.${lang}: string`);
    assert.ok(value[lang].trim(), `${where}.${lang}: nonempty`);
    assert.ok(!/\b(?:undefined|null)\b/.test(value[lang]), `${where}.${lang}: unresolved value`);
  }
}

function checkLine(line, story, where) {
  assert.ok(line && typeof line === 'object', `${where}: line object`);
  assert.ok(['you', 'snake', 'scene', 'end'].includes(line.speaker), `${where}: speaker`);
  assert.equal(typeof line.pose, 'string', `${where}: pose metadata`);
  assert.ok(line.pose.trim(), `${where}: nonempty pose metadata`);
  translated(line.text, `${where}.text`);
  if (line.shot !== undefined) {
    assert.ok(shots.includes(line.shot), `${where}: unknown shot ${line.shot}`);
    assert.ok(story.assets[line.shot], `${where}: missing shot resource`);
  }
  if (line.gesture !== undefined) {
    assert.ok(gestures.includes(line.gesture), `${where}: unsupported physical gesture ${line.gesture}`);
  }
  if (line.options) {
    assert.equal(line.options.length, 2, `${where}: two keyboard-addressable options`);
    assert.equal(new Set(line.options.map(option => option.value)).size, 2, `${where}: unique option values`);
    for (const option of line.options) {
      assert.equal(typeof option.value, 'string', `${where}: option value`);
      assert.ok(option.value.trim(), `${where}: nonempty option value`);
      translated(option.text, `${where}.${option.value}`);
    }
    assert.notEqual(line.speaker, 'end', `${where}: ending cannot ask another choice`);
  }
}

function route(story, choices) {
  let queue = [...story.opening];
  const decisions = [], lines = [], shotTrace = [], gestureTrace = [];
  let shot = 'main', gesture = 'normal';
  while (queue.length) {
    assert.ok(lines.length < 200, `${story.id}: route must terminate`);
    const line = queue.shift();
    checkLine(line, story, `${story.id}/${choices.join('')}/${lines.length}`);
    lines.push(line);
    shot = line.shot ?? shot;
    shotTrace.push(shot);
    gesture = line.gesture ?? gesture;
    gestureTrace.push(gesture);
    assert.ok(story.assets[shot]?.[gesture], `${story.id}: unresolved ${shot}/${gesture} frame`);
    if (line.options) {
      assert.equal(queue.length, 0, `${story.id}: choice must finish its segment; no silently discarded continuation`);
      assert.ok(decisions.length < 3, `${story.id}: unexpected fourth choice`);
      const value = line.options[choices[decisions.length]].value;
      decisions.push(value);
      const supplied = [...decisions];
      queue = story.resolveChoice(value, supplied);
      assert.deepEqual(supplied, decisions, `${story.id}: resolver must not append the already supplied choice`);
      assert.ok(Array.isArray(queue) && queue.length, `${story.id}: branch must return its continuation`);
      queue = [...queue];
    } else if (line.speaker === 'end') {
      assert.equal(queue.length, 0, `${story.id}: ending must be the final line`);
    }
  }
  assert.equal(decisions.length, 3, `${story.id}: every route has three choices`);
  assert.equal(lines.at(-1)?.speaker, 'end', `${story.id}: explicit final speaker`);
  assert.equal(shotTrace[0], 'main', `${story.id}: begin with the establishing view`);
  assert.ok(shotTrace.includes('close'), `${story.id}: route includes a conversation close view`);
  // An immediate A -> B -> A cut is usually an accidentally omitted shot field.
  for (let i = 2; i < shotTrace.length; i++) {
    assert.ok(!(shotTrace[i] === shotTrace[i - 2] && shotTrace[i] !== shotTrace[i - 1]),
      `${story.id}: one-line camera bounce at line ${i + 1}`);
  }
  return {lines, decisions, shotTrace, gestureTrace};
}

test('three independent story entries and complete translated interface', () => {
  assert.deepEqual(stories.map(story => story.id), ['ferry', 'railway', 'red-eye']);
  for (const story of stories) {
    for (const key of ['label', 'title', 'subtitle', 'loading', 'scene']) {
      translated(story[key], `${story.id}.${key}`);
    }
    for (const key of ['scene', 'end']) translated(story.speakers[key], `${story.id}.speakers.${key}`);
    assert.equal(typeof story.resolveChoice, 'function');
    assert.ok(Array.isArray(story.opening) && story.opening.length);
  }
});

test('each story owns two cameras with three distinct native pose frames', () => {
  const owners = new Map();
  for (const story of stories) {
    assert.deepEqual(Object.keys(story.assets).sort(), [...shots].sort());
    const all = [];
    for (const shot of shots) {
      assert.deepEqual(Object.keys(story.assets[shot]).sort(), [...gestures].sort());
      for (const gesture of gestures) {
        const asset = story.assets[shot][gesture];
        assert.equal(typeof asset, 'string');
        assert.ok(/^\.\/assets\/.+\.(?:webp|png)$/.test(asset), `${story.id}/${shot}/${gesture}: relative asset`);
        assert.ok(!asset.includes('..') && !/[?#]/.test(asset), `${story.id}: plain portable source path`);
        const path = fileURLToPath(new URL(asset, storyRoot));
        assert.ok(existsSync(path), `${story.id}/${shot}/${gesture}: image exists (${path})`);
        assert.ok(readFileSync(path).length > 32, `${story.id}: image has content`);
        assert.ok(!owners.has(path), `${story.id}: reused frame owned by ${owners.get(path)}`);
        owners.set(path, `${story.id}/${shot}/${gesture}`);
        all.push(asset);
      }
    }
    assert.equal(new Set(all).size, 6, `${story.id}: six separately rendered frames`);
  }
});

test('three differently sized local ticket illustrations', () => {
  const sizes = new Set(), paths = new Set();
  for (const story of stories) {
    assert.ok(story.ticket && typeof story.ticket.src === 'string');
    assert.ok(Number.isInteger(story.ticket.width) && story.ticket.width > 0);
    assert.ok(Number.isInteger(story.ticket.height) && story.ticket.height > 0);
    assert.ok(/^\.\/assets\/tickets\/.+\.webp$/.test(story.ticket.src));
    const path = fileURLToPath(new URL(story.ticket.src, storyRoot));
    assert.ok(existsSync(path) && readFileSync(path).length > 32);
    sizes.add(`${story.ticket.width}x${story.ticket.height}`); paths.add(path);
  }
  assert.equal(sizes.size, 3); assert.equal(paths.size, 3);
});

for (const story of stories) {
  const reachedShots = new Set(), reachedGestures = new Set();
  for (let mask = 0; mask < 8; mask++) {
    const choices = [mask >> 2 & 1, mask >> 1 & 1, mask & 1];
    test(`${story.id}: route ${choices.map(value => value + 1).join('-')} ends in all three languages`, () => {
      const result = route(story, choices);
      for (const shot of result.shotTrace) reachedShots.add(shot);
      for (const gesture of result.gestureTrace) reachedGestures.add(gesture);
      for (const lang of languages) {
        assert.ok(result.lines.every(line => line.text[lang].trim()));
        assert.ok(result.lines.at(-1).text[lang].trim());
      }
      // Running another route must not corrupt the reusable opening/branch arrays.
      assert.deepEqual(route(story, choices), result);
    });
  }
  test(`${story.id}: both cameras and all three physical gestures are reachable`, () => {
    assert.deepEqual([...reachedShots].sort(), [...shots].sort());
    assert.deepEqual([...reachedGestures].sort(), [...gestures].sort());
  });
}
