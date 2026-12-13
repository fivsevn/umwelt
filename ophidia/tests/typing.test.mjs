import assert from 'node:assert/strict';
import test from 'node:test';
import {playJourney} from '../railway-case/player.mjs';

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
    reply: {view: 'normal', lines: [['snake', '奇怪。']], end: true},
  },
};

function setup(t, reduced) {
  const elements = new Map();
  function element(tag) {
    return {
      dataset: {}, children: [], classList: {add() {}, remove() {}, toggle() {}},
      setAttribute() {}, removeAttribute() {},
      append(child) { this.children.push(child); },
      replaceChildren() { this.children = []; },
      closest(selector) { return selector === tag ? this : null; },
      addEventListener(type, listener) { this[type] = listener; },
    };
  }
  function get(id) {
    if (!elements.has(id)) elements.set(id, element(id === 'continueButton' ? 'button' : 'div'));
    return elements.get(id);
  }

  const globals = {
    document: {documentElement: element('html'), getElementById: get, createElement: element, addEventListener() {}},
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
  dispose = playJourney('night', story, null, 'zh', () => {}, false);
  return get;
}

for (const reduced of [false, true]) {
  test(`dialogue types one character at a time and one tap only finishes the line (reduced motion: ${reduced})`, async t => {
    const get = setup(t, reduced);
    // A click on the arrow bubbles through the viewport, just like a click on the text.
    async function tap(id) {
      const target = get(id);
      target.click?.({target});
      get('viewport').click({target});
      await Promise.resolve();
    }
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

    get('choices').children[0].click();
    await Promise.resolve();
    assert.equal(text.textContent, '奇');
    t.mock.timers.tick(42);
    assert.equal(text.textContent, '奇怪');
    t.mock.timers.tick(42);
    assert.equal(text.textContent, '奇怪。');
    assert.equal(get('game').dataset.state, 'ending');
  });
}
