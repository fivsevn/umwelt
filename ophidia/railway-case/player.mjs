import { gameTitle } from '../../shared/games.mjs';
import { languages, setLocale } from './language.mjs';

const $ = id => document.getElementById(id);

export function playJourney(journey, story, translated, language, returnTickets, resume) {
  const { scenes, images, objects, objectNames, speakers, codas } = story;
  const locale = languages.indexOf(language);
  setLocale(language, story.title[locale] + ' · ' + gameTitle('ophidia', language));
  $('game').dataset.story = journey;
  $('continueButton').setAttribute('aria-label', ['继续', 'Continue', 'つづく'][locale]);
  $('codaReturn').textContent = ['返回车票', 'Back to the tickets', '切符に戻る'][locale];
  const resumeKey = 'umwelt-ophidia-voyages-v2-' + journey;
  const events = new AbortController();
  const menu = $('settingsMenu');
  const toggle = $('settingsToggle');
  let inCoda = false;
  let id = 'opening',
    line = 0,
    looking = false;
  const flags = new Set();

  function remember() {
    const checkpoint = { id, line, looking, inCoda, flags: [...flags] };
    try {
      sessionStorage.setItem(resumeKey, JSON.stringify(checkpoint));
    } catch {
      try {
        history.replaceState({ ...history.state, [resumeKey]: checkpoint }, '');
      } catch { /* The page remains playable in a restricted file viewer. */ }
    }
  }
  function restoreAfterReload() {
    if (!resume) return;
    try {
      let saved;
      try {
        saved = JSON.parse(sessionStorage.getItem(resumeKey));
      } catch { /* The current history entry can also hold the checkpoint. */ }
      saved ??= history.state?.[resumeKey];
      const node = saved && Object.hasOwn(scenes, saved.id) && scenes[saved.id];
      if (!node || !Number.isInteger(saved.line) || saved.line < 0 || saved.line >= node.lines.length)
        return;
      if (!Array.isArray(saved.flags) || saved.flags.some((flag) => typeof flag !== 'string')) return;
      id = saved.id;
      line = saved.line;
      looking = Boolean(saved.looking && node.look && line === node.lines.length - 1);
      inCoda = Boolean(saved.inCoda && node.end && line === node.lines.length - 1);
      saved.flags.forEach((flag) => flags.add(flag));
    } catch {
      /* A stale save starts at the window. */
    }
  }
  function resolve(target) {
    while (typeof target !== 'string') target = flags.has(target.flag) ? target.yes : target.no;
    return target;
  }

  let letterTimer;
  let typing = false;
  let generation = 0;
  let pending = false;
  let retryFrame = null;
  const decoded = new Map();
  function loadPicture(view) {
    if (!decoded.has(view)) {
      const picture = new Image();
      const promise = new Promise((done, fail) => {
        picture.onload = () => done(picture);
        picture.onerror = () => fail(new Error(view));
      });
      decoded.set(view, promise);
      picture.src = images[view];
      promise.catch(() => decoded.delete(view));
    }
    return decoded.get(view);
  }
  function stopTyping() {
    clearTimeout(letterTimer);
    typing = false;
    $('dialoguePanel').classList.remove('is-typing');
  }
  function localLine() {
    return translated ? translated[id][line] : scenes[id].lines[line][1];
  }
  function enter(target) {
    id = resolve(target);
    line = 0;
    looking = false;
    if (scenes[id].set) flags.add(scenes[id].set);
    remember();
    paint();
  }
  function showChoices() {
    const node = scenes[id];
    const answers = line === node.lines.length - 1 ? node.choices : null;
    $('continueButton').hidden = Boolean(answers);
    $('choices').replaceChildren();
    $('choices').hidden = !answers;
    $('dialoguePanel').classList.toggle('has-choices', Boolean(answers));
    $('game').dataset.state = answers
      ? 'choice'
      : node.end && line === node.lines.length - 1
        ? 'ending'
        : 'dialogue';
    for (const [i, [reply, target]] of (answers || []).entries()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'choice-button';
      button.textContent = translated ? translated[id][node.lines.length + i] : reply;
      button.setAttribute('aria-keyshortcuts', String(i + 1));
      button.addEventListener('click', () => enter(target), { once: true });
      $('choices').append(button);
    }
  }
  function finishLine() {
    stopTyping();
    $('dialogueText').textContent = localLine();
    showChoices();
  }
  function speak() {
    const node = scenes[id];
    $('inspectLayer').replaceChildren();
    $('inspectLayer').hidden = true;
    $('dialoguePanel').hidden = false;
    $('dialoguePanel').classList.remove('has-choices');
    $('choices').replaceChildren();
    $('choices').hidden = true;
    $('continueButton').hidden = false;
    $('speaker').textContent = speakers[node.lines[line][0]][locale];
    const text = localLine();
    $('spokenText').textContent = $('speaker').textContent + (language === 'en' ? '. ' : '。') + text;
    $('game').dataset.state = 'dialogue';
    // Match the demo's reading rhythm. Reduced motion still disables CSS effects.
    const characters = Array.from(text);
    $('dialoguePanel').classList.add('is-typing');
    typing = true;
    let count = 0;
    const tick = () => {
      if (!typing) return;
      count++;
      $('dialogueText').textContent = characters.slice(0, count).join('');
      if (count >= characters.length) {
        finishLine();
        return;
      }
      const delay = /[。！？.!?]/.test(characters[count - 1]) ? 190 : language === 'en' ? 21 : 42;
      letterTimer = setTimeout(tick, delay);
    };
    tick();
  }
  function showPictureOnly() {
    const search = scenes[id].look;
    $('dialoguePanel').hidden = true;
    $('dialogueText').textContent = '';
    $('speaker').textContent = '';
    $('spokenText').textContent = '';
    $('choices').replaceChildren();
    const layer = $('inspectLayer');
    layer.replaceChildren();
    for (const [object, target] of search.targets) {
      const [left, top, width, height, z = 1] = objects[search.view][object];
      const hit = document.createElement('button');
      hit.type = 'button';
      hit.dataset.object = object;
      hit.setAttribute('aria-label', objectNames[object][locale]);
      Object.assign(hit.style, {
        left: left + '%',
        top: top + '%',
        width: width + '%',
        height: height + '%',
        zIndex: String(z),
      });
      hit.addEventListener('click', () => enter(target), { once: true });
      layer.append(hit);
    }
    layer.hidden = false;
    $('game').dataset.state = 'look';
  }
  async function paint() {
    stopTyping();
    const token = ++generation;
    const node = scenes[id];
    const view = looking ? node.look.view : (node.shots?.[line] ?? node.view);
    pending = true;
    retryFrame = null;
    $('choices').hidden = true;
    $('inspectLayer').hidden = true;
    if (looking) $('dialoguePanel').hidden = true;
    try {
      await loadPicture(view);
    } catch {
      if (token !== generation) return;
      // A tap retries the same frame, keeping the reader at the same line.
      pending = false;
      retryFrame = paint;
      return;
    }
    if (token !== generation) return;
    pending = false;
    const image = $('sceneImage');
    if (image.dataset.view !== view) {
      image.src = images[view];
      image.dataset.view = view;
    }
    if (inCoda) showCoda();
    else if (looking) showPictureOnly();
    else speak();
  }
  function showCoda() {
    inCoda = true;
    remember();
    $('inspectLayer').hidden = true;
    $('dialoguePanel').hidden = true;
    $('spokenText').textContent = '';
    $('codaText').textContent = codas[id][language];
    $('coda').hidden = false;
    $('game').dataset.state = 'coda';
    $('codaText').focus({preventScroll:true});
  }
  function advance() {
    if (inCoda || !menu.hidden) return;
    if (retryFrame) {
      retryFrame();
      return;
    }
    if (looking || pending) return;
    if (typing) {
      finishLine();
      return;
    }
    const node = scenes[id];
    if (line + 1 < node.lines.length) {
      line++;
      remember();
      paint();
      return;
    }
    if (node.choices) return;
    if (node.look) {
      looking = true;
      remember();
      paint();
      return;
    }
    if (node.end) {
      showCoda();
      return;
    }
    enter(node.next);
  }
  function setSettingsOpen(open, restoreFocus = false) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) $('currentLanguage').focus();
    else if (restoreFocus) toggle.focus({preventScroll:true});
  }
  setSettingsOpen(false);
  toggle.addEventListener('click', () => setSettingsOpen(menu.hidden, true), {signal:events.signal});
  $('restartButton').addEventListener('click', () => {
    setSettingsOpen(false);
    flags.clear();
    enter('opening');
    $('continueButton').hidden = false;
    $('continueButton').focus({preventScroll:true});
  }, {signal:events.signal});
  $('returnTicketsButton').addEventListener('click', returnTickets, {signal:events.signal});
  // Catch the dismissing tap before it reaches an answer or the continue arrow.
  document.addEventListener('click', (event) => {
    if (menu.hidden || event.target.closest('.settings-control')) return;
    event.preventDefault();
    event.stopPropagation();
    setSettingsOpen(false, true);
  }, {capture:true, signal:events.signal});
  $('codaReturn').addEventListener('click', returnTickets, {signal:events.signal});
  $('continueButton').addEventListener('click', advance, {signal:events.signal});
  $('viewport').addEventListener('click', (event) => {
    if (event.target.closest('.settings-control')) return;
    if (!event.target.closest('button')) advance();
  }, {signal:events.signal});
  document.addEventListener('keydown', (event) => {
    if (!menu.hidden) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setSettingsOpen(false, true);
      } else if (event.key === 'Tab') {
        event.preventDefault();
        const controls = [...menu.querySelectorAll('button:not(:disabled), a:not([hidden])')];
        const index = controls.indexOf(document.activeElement);
        const next = (index + (event.shiftKey ? -1 : 1) + controls.length) % controls.length;
        controls[next].focus();
      }
      return;
    }
    if (inCoda || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    if (looking && !retryFrame) {
      if (event.key === 'Escape') {
        looking = false;
        remember();
        paint();
      }
      return;
    }
    if (
      !typing &&
      !pending &&
      !looking &&
      /^[1-9]$/.test(event.key) &&
      !$('choices').hidden
    ) {
      const reply = $('choices').children[Number(event.key) - 1];
      if (reply) {
        event.preventDefault();
        reply.click();
      }
      return;
    }
    if (!['Enter', ' ', 'ArrowRight'].includes(event.key)) return;
    if (event.target.closest?.('button') && event.key !== 'ArrowRight') return;
    event.preventDefault();
    advance();
  }, {signal:events.signal});
  restoreAfterReload();
  remember();
  paint();
  return () => {
    ++generation;
    events.abort();
    setSettingsOpen(false);
    stopTyping();
    $('coda').hidden = true;
    $('dialoguePanel').hidden = true;
    $('inspectLayer').replaceChildren();
    $('inspectLayer').hidden = true;
    $('choices').replaceChildren();
    $('sceneImage').removeAttribute('src');
    delete $('sceneImage').dataset.view;
  };
}
