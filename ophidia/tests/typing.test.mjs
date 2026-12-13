import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {readLanguage} from '../railway-case/language.mjs';
import {playJourney} from '../railway-case/player.mjs';

const page = readFileSync(new URL('../railway-case/index.html', import.meta.url), 'utf8');
const panel = page.slice(page.indexOf('id="dialoguePanel"'), page.indexOf('id="coda"'));
const controls = panel.slice(panel.indexOf('id="settingsControl"'), panel.indexOf('id="dialogueText"'));

const story = {
  title: ['试读'],
  speakers: {snake: ['蛇']},
  images: {normal: 'scene.webp'},
  scenes: {
    opening: {
      view: 'normal',
      lines: [['snake', '请进。'], ['snake', '你敲门了？']],
      choices: [['没有。', 'reply']],
    },
    reply: {view: 'normal', lines: [['snake', '奇怪。']], set: 'visited', end: true},
  },
};

function setup(t, {reduced = false, fixture = story} = {}) {
  const elements = new Map();
  const get = id => elements.get(id);
  function element(tag, id) {
    return {
      dataset: {}, children: [], style: {}, classList: {add() {}, remove() {}, toggle() {}},
      setAttribute(name, value) { this[name] = value; }, removeAttribute(name) { delete this[name]; },
      append(child) { this.children.push(child); },
      replaceChildren() { this.children = []; },
      focus() { document.activeElement = this; },
      closest(selector) {
        if (selector === '.settings-control' && controls.includes('id="' + id + '"')) return this;
        return selector === tag ? this : null;
      },
      addEventListener(type, listener, options = {}) {
        if (type === 'click' && options.capture) this.captureClick = listener;
        else this[type] = listener;
      },
    };
  }
  for (const [, tag, id] of page.matchAll(/<(\w+)\b[^>]*\bid="([^"]+)"/g)) elements.set(id, element(tag, id));
  get('settingsMenu').querySelectorAll = () => ['currentLanguage', 'restartButton', 'returnTicketsButton', 'homeLink'].map(get);
  const returnTickets = t.mock.fn();
  let checkpoint;
  const globals = {
    document: {...element('document'), documentElement: element('html'), getElementById: get, createElement: element},
    sessionStorage: {setItem(key, value) { checkpoint = JSON.parse(value); }},
    location: {search: ''},
    localStorage: {getItem: () => 'en', setItem: t.mock.fn()},
    window: {matchMedia: () => ({matches: reduced})},
    Image: class { set src(value) { this.onload(); } },
  };
  let dispose;
  t.after(() => dispose?.());
  for (const [name, value] of Object.entries(globals)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, {value, configurable: true});
    t.after(() => old ? Object.defineProperty(globalThis, name, old) : delete globalThis[name]);
  }
  t.mock.timers.enable({apis: ['setTimeout']});
  dispose = playJourney('night', fixture, null, 'zh', returnTickets, false);

  // Document capture runs before the target handler. Only uncancelled taps bubble.
  async function tap(item) {
    const target = typeof item === 'string' ? get(item) : item;
    const event = {target, preventDefault() {}, stopPropagation() { this.stopped = true; }};
    document.captureClick?.(event);
    if (!event.stopped) {
      target.click?.(event);
      get('viewport').click(event);
    }
    await Promise.resolve();
  }
  function press(key, shiftKey = false) {
    document.keydown({key, shiftKey, target: document.activeElement, preventDefault() {}});
  }
  return {get, tap, press, returnTickets, saved: () => checkpoint};
}

for (const reduced of [false, true]) {
  test(`dialogue types one character at a time and one tap only finishes the line (reduced motion: ${reduced})`, async t => {
    const {get, tap} = setup(t, {reduced});
    await Promise.resolve();
    const text = get('dialogueText');
    assert.equal(text.textContent, '请');
    t.mock.timers.tick(42);
    assert.equal(text.textContent, '请进');

    await tap('continueButton');
    assert.equal(text.textContent, '请进。');
    t.mock.timers.tick(1000);
    assert.equal(text.textContent, '请进。');
    assert.equal(get('choices').hidden, true);

    await tap('dialogueText');
    assert.equal(text.textContent, '你');
    assert.equal(get('choices').hidden, true);
    assert.equal(get('choices').children.length, 0);
    await tap('dialogueText');
    assert.equal(text.textContent, '你敲门了？');
    assert.equal(get('choices').hidden, false);
    assert.deepEqual(get('choices').children.map(item => item.textContent), ['没有。']);

    await tap(get('choices').children[0]);
    assert.equal(text.textContent, '奇');
    t.mock.timers.tick(42);
    assert.equal(text.textContent, '奇怪');
    t.mock.timers.tick(42);
    assert.equal(text.textContent, '奇怪。');
    assert.equal(get('game').dataset.state, 'ending');
  });
}

test('journeys keep Chinese dialogue and leave stored language preferences alone', t => {
  setup(t);
  assert.match(controls, /data-language="zh"[^>]*aria-pressed="true"/);
  for (const lang of ['en', 'ja']) {
    assert.match(controls, new RegExp('data-language="' + lang + '"[^>]*disabled'));
  }
  assert.equal(readLanguage(), 'zh', 'ignore the stored English preference');
  location.search = '?lang=ja';
  assert.equal(readLanguage(), 'zh', 'ignore an unavailable language in the URL');
  assert.equal(localStorage.setItem.mock.callCount(), 0);
});

test('settings isolate input, restart the story and return to the ticket screen', async t => {
  const {get, tap, press, saved, returnTickets} = setup(t);
  await Promise.resolve();
  const menu = get('settingsMenu');
  const toggle = get('settingsToggle');
  assert.match(controls, /<a [^>]*href="\.\.\/\.\.\/"/);
  await tap(toggle);
  assert.equal(menu.hidden, false);
  assert.equal(toggle['aria-expanded'], 'true');
  assert.equal(document.activeElement, get('currentLanguage'));
  press('Tab', true);
  assert.equal(document.activeElement, get('homeLink'));
  press('Tab');
  assert.equal(document.activeElement, get('currentLanguage'));
  press('ArrowRight');
  await tap('continueButton');
  assert.equal(menu.hidden, true);
  assert.equal(get('dialogueText').textContent, '请');

  await tap('continueButton');
  await tap('dialogueText');
  await tap('dialogueText');
  const answer = get('choices').children[0];
  await tap(toggle);
  press('1');
  await tap(answer);
  assert.equal(menu.hidden, true);
  assert.equal(get('game').dataset.state, 'choice');
  await tap(answer);
  assert.deepEqual(saved().flags, ['visited']);

  await tap(toggle);
  press('Escape');
  assert.equal(menu.hidden, true);
  assert.equal(document.activeElement, toggle);
  await tap(toggle);
  await tap('restartButton');
  assert.equal(menu.hidden, true);
  assert.equal(get('dialogueText').textContent, '请');
  assert.deepEqual(saved().flags, []);
  assert.equal(document.activeElement, get('continueButton'));
  await tap(toggle);
  await tap('returnTicketsButton');
  assert.equal(returnTickets.mock.callCount(), 1);
});

test('inspection hides the dialogue and its settings until an object is selected', async t => {
  const fixture = {
    ...story,
    objects: {normal: {window: [0, 0, 20, 20]}},
    objectNames: {window: ['窗']},
    scenes: {
      opening: {view: 'normal', lines: [['snake', '看。']], look: {view: 'normal', targets: [['window', 'reply']]}},
      reply: story.scenes.reply,
    },
  };
  const {get, tap} = setup(t, {fixture});
  await Promise.resolve();
  await tap('continueButton');
  await tap('continueButton');
  assert.equal(get('game').dataset.state, 'look');
  assert.equal(get('dialoguePanel').hidden, true);
  assert.equal(get('settingsMenu').hidden, true);
  await tap(get('inspectLayer').children[0]);
  assert.equal(get('dialoguePanel').hidden, false);
  await tap('settingsToggle');
  assert.equal(get('settingsMenu').hidden, false);
});
