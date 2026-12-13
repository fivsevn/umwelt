import {gameTitle, gameDocumentTitle} from '../shared/games.mjs';
import {stories} from './stories.mjs';

const query = new URLSearchParams(location.search);
const $ = id => document.getElementById(id);
const languages = ['zh', 'en', 'ja'];
let language = 'zh';
try {
  const saved = localStorage.getItem('umwelt-ophidia-language');
  const inherited = localStorage.getItem('isopoda-ui-language-v1');
  if (languages.includes(saved)) language = saved;
  else if (languages.includes(inherited)) language = inherited;
} catch { /* Language storage is optional. */ }
if (languages.includes(query.get('lang'))) language = query.get('lang');
const copy = {
  zh: {error:'图像未能加载。', retry:'重试', next:'继续', restart:'重新开始', home:'返回主页', settings:'设置', language:'语言', tickets:'选择一张票', returnTickets:'返回选票', dialogue:'对话', choices:'选择', you:'你', snake:'蛇'},
  en: {error:'The images could not load.', retry:'Try again', next:'Continue', restart:'Start again', home:'Home', settings:'Settings', language:'Language', tickets:'Choose a ticket', returnTickets:'Back to the tickets', dialogue:'Conversation', choices:'Choose', you:'YOU', snake:'SNAKE'},
  ja: {error:'画像を読み込めませんでした。', retry:'再試行', next:'つづく', restart:'最初から', home:'ホームへ', settings:'設定', language:'言語', tickets:'切符を選ぶ', returnTickets:'切符に戻る', dialogue:'会話', choices:'選択', you:'あなた', snake:'蛇'},
};
let activeStory = stories[0];
let started = false;
let current = null;
let queue = [];
let decisions = [];
let typingTimer = null;
let typing = false;
let settingsOpen = false;
let currentShot = 'main';
let currentPose = 'normal';
let imageUrls = {};
let loadGeneration = 0;
let retryCount = 0;
let errorTarget = 'story';
const loadedImages = new Map();
const pendingImages = new Map();
let viewGeneration = 0;
let viewPending = false;

function speakerName(speaker) {
  return activeStory.speakers[speaker]?.[language] || copy[language][speaker];
}
for (const [index, story] of stories.entries()) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'ticket';
  button.dataset.story = story.id;
  button.setAttribute('aria-keyshortcuts', String(index + 1));
  button.style.setProperty('--ticket-width', `${story.ticket.width / 360 * 100}%`);
  const image = document.createElement('img');
  image.width = story.ticket.width;
  image.height = story.ticket.height;
  image.alt = '';
  image.draggable = false;
  button.append(image);
  button.addEventListener('click', () => enterStory(story.id));
  $('ticketChoices').append(button);
}
function applyLanguage(next, updateLine = true) {
  if (!languages.includes(next)) return;
  language = next;
  const ui = copy[language];
  document.documentElement.lang = {zh:'zh-CN', en:'en', ja:'ja'}[language];
  document.documentElement.dataset.language = language;
  document.title = gameDocumentTitle('ophidia', language);
  $('game').setAttribute('aria-label', gameTitle('ophidia', language));
  $('viewport').setAttribute('aria-label', started ? activeStory.scene[language] : ui.tickets);
  $('ticketPanel').setAttribute('aria-label', ui.tickets);
  $('ticketChoices').setAttribute('aria-label', ui.tickets);
  $('dialoguePanel').setAttribute('aria-label', ui.dialogue);
  $('choices').setAttribute('aria-label', ui.choices);
  $('assetErrorText').textContent = ui.error;
  $('retryButton').textContent = ui.retry;
  $('cancelLoadButton').textContent = ui.returnTickets;
  $('continueButton').setAttribute('aria-label', $('game').dataset.state === 'ending' ? ui.returnTickets : ui.next);
  $('restartButton').textContent = ui.restart;
  $('returnTicketsButton').textContent = ui.returnTickets;
  $('homeLink').textContent = ui.home;
  $('settingsToggle').title = ui.settings;
  $('settingsToggle').setAttribute('aria-label', ui.settings);
  $('settingsMenu').setAttribute('aria-label', ui.settings);
  $('languageLabel').textContent = ui.language;
  document.querySelectorAll('.ticket').forEach(button => {
    const story = stories.find(item => item.id === button.dataset.story);
    button.setAttribute('aria-label', {zh:`${story.label.zh}票`, en:`${story.label.en} ticket`, ja:`${story.label.ja}の切符`}[language]);
  });
  document.querySelectorAll('.languages button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
  try { localStorage.setItem('umwelt-ophidia-language', language); } catch { /* Optional. */ }
  if (current && updateLine) renderCurrent(false);
}
function imageURL(source, retry = 0) {
  if (!retry) return source;
  const url = new URL(source, document.baseURI);
  url.searchParams.set('retry', String(retry));
  return url.href;
}
function loadImage(source, dimensions, retry = 0, priority = 'high') {
  const url = imageURL(source, retry);
  if (loadedImages.has(url)) return Promise.resolve(url);
  if (pendingImages.has(url)) {
    const pending = pendingImages.get(url);
    if (priority === 'high') pending.image.fetchPriority = 'high';
    return pending.promise;
  }
  const image = new Image();
  image.fetchPriority = priority;
  const promise = new Promise((resolve, reject) => {
    let settled = false;
    const finish = error => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      image.onload = image.onerror = null;
      pendingImages.delete(url);
      if (error) reject(error);
      else { loadedImages.set(url, image); resolve(url); }
    };
    const timeout = setTimeout(() => finish(new Error(`Timed out: ${source}`)), 15000);
    image.onload = () => finish(image.naturalWidth === dimensions[0] && image.naturalHeight === dimensions[1] ? null : new Error(`Unexpected image dimensions: ${source}`));
    image.onerror = () => finish(new Error(`Could not load: ${source}`));
  });
  pendingImages.set(url, {image, promise});
  image.src = url;
  return promise;
}
function showError(target, error) {
  errorTarget = target;
  console.warn(error.message);
  setSettingsOpen(false);
  $('ticketPanel').inert = true;
  $('dialoguePanel').inert = true;
  $('loadingStatus').textContent = '';
  $('assetError').hidden = false;
  $('game').dataset.state = 'error';
  $('retryButton').focus({preventScroll:true});
}
async function loadTickets(retry = false) {
  const generation = loadGeneration;
  try {
    await Promise.all(stories.map(async story => {
      const url = await loadImage(story.ticket.src, [story.ticket.width, story.ticket.height], retry ? ++retryCount : 0);
      $('ticketChoices').querySelector(`[data-story="${story.id}"] img`).src = url;
    }));
  } catch (error) {
    if (generation === loadGeneration && !started) showError('tickets', error);
  }
}
async function enterStory(id, retry = false) {
  const story = stories.find(item => item.id === id);
  if (!story) return;
  if (query.get('demo') !== '1') {
    const casePage = new URL('./railway-case/index.html', location.href);
    casePage.searchParams.set('story', id);
    if (query.has('lang')) casePage.searchParams.set('lang', language);
    if (location.hash === '#' + id) location.replace(casePage.href);
    else location.assign(casePage.href);
    return;
  }
  clearStory();
  activeStory = story;
  const generation = ++loadGeneration;
  const attempt = retry ? ++retryCount : 0;
  $('game').dataset.story = story.id;
  $('game').dataset.state = 'loading';
  $('ticketPanel').hidden = false;
  $('ticketPanel').inert = false;
  $('assetError').hidden = true;
  $('loadingStatus').textContent = `${story.loading[language]}···`;
  document.querySelectorAll('.ticket').forEach(button => button.setAttribute('aria-busy', String(button.dataset.story === id)));
  history.replaceState(null, '', `#${id}`);
  try {
    // The other poses must not hold the first visible frame behind their downloads.
    const entries = Object.entries(story.assets).flatMap(([shot, poses]) => Object.entries(poses).map(([pose, src]) => [`${shot}/${pose}`, imageURL(src, attempt)]));
    const first = `${story.opening[0].shot || 'main'}/${story.opening[0].gesture || 'normal'}`;
    const urls = Object.fromEntries(entries);
    await loadImage(urls[first], [360, 640]);
    if (generation !== loadGeneration) return;
    imageUrls = urls;
    $('loadingStatus').textContent = '';
    startStory();
    // Keep failures local to prefetch. A frame becomes required only when used.
    for (const [key, url] of entries) {
      if (key !== first) loadImage(url, [360, 640], 0, 'low').catch(() => {});
    }
  } catch (error) {
    if (generation === loadGeneration) showError('story', error);
  }
}
function stopTyping() {
  clearTimeout(typingTimer);
  typingTimer = null;
  typing = false;
  $('dialoguePanel').classList.remove('is-typing');
}
function setView(shot, pose) {
  currentShot = shot || currentShot;
  currentPose = pose || currentPose;
  const source = imageUrls[`${currentShot}/${currentPose}`];
  if ($('sceneImage').getAttribute('src') !== source) $('sceneImage').src = source;
  $('sceneImage').dataset.shot = currentShot;
  $('sceneImage').dataset.pose = currentPose;
}
function finishTyping() {
  stopTyping();
  if (!current) return;
  $('dialogueText').textContent = current.text[language];
  showActions();
}
function showActions() {
  const isEnding = !queue.length && !current.options;
  $('continueButton').hidden = Boolean(current.options);
  $('continueButton').setAttribute('aria-label', isEnding ? copy[language].returnTickets : copy[language].next);
  $('choices').replaceChildren();
  $('choices').hidden = !current.options;
  $('dialoguePanel').classList.toggle('has-choices', Boolean(current.options));
  $('dialoguePanel').classList.toggle('is-ending', isEnding);
  $('game').dataset.state = isEnding ? 'ending' : current.options ? 'choice' : 'dialogue';
  for (const [index, option] of (current.options || []).entries()) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'choice-button';
    button.textContent = option.text[language];
    button.setAttribute('aria-keyshortcuts', String(index + 1));
    button.addEventListener('click', () => selectOption(option.value));
    $('choices').append(button);
  }
}
async function renderCurrent(animate = true, retry = false) {
  stopTyping();
  if (!current) return false;
  const line = current;
  const generation = loadGeneration;
  const view = ++viewGeneration;
  const shot = line.shot || currentShot;
  const pose = line.gesture || currentPose;
  const key = `${shot}/${pose}`;
  const source = imageUrls[key];
  if (retry || !loadedImages.has(source)) {
    viewPending = true;
    $('continueButton').hidden = true;
    $('choices').hidden = true;
    $('game').dataset.state = 'loading';
    $('loadingStatus').textContent = `${activeStory.loading[language]}···`;
    try {
      const url = await loadImage(source, [360, 640], retry ? ++retryCount : 0);
      if (generation !== loadGeneration || view !== viewGeneration || current !== line) return false;
      imageUrls[key] = url;
    } catch (error) {
      if (generation === loadGeneration && view === viewGeneration && current === line) {
        viewPending = false;
        showError('frame', error);
      }
      return false;
    }
  }
  viewPending = false;
  $('loadingStatus').textContent = '';
  $('dialoguePanel').inert = false;
  setView(shot, pose);
  $('speaker').textContent = speakerName(current.speaker);
  $('choices').hidden = true;
  $('continueButton').hidden = false;
  $('game').dataset.state = 'dialogue';
  $('dialoguePanel').classList.remove('is-ending', 'has-choices');
  $('spokenText').textContent = `${speakerName(current.speaker)}: ${current.text[language]}`;
  if (!animate) { finishTyping(); return true; }
  const characters = Array.from(current.text[language]);
  let index = 0;
  $('dialogueText').textContent = '';
  typing = true;
  $('dialoguePanel').classList.add('is-typing');
  const nextCharacter = () => {
    if (!typing) return;
    index += 1;
    $('dialogueText').textContent = characters.slice(0, index).join('');
    if (index >= characters.length) { finishTyping(); return; }
    const delay = /[。！？.!?]/.test(characters[index - 1]) ? 190 : language === 'en' ? 21 : 42;
    typingTimer = setTimeout(nextCharacter, delay);
  };
  nextCharacter();
  return true;
}
function advance() {
  if (settingsOpen || viewPending || !started || !current) return;
  if (typing) { finishTyping(); return; }
  if (current.options) return;
  if (!queue.length) { returnToTickets(); return; }
  current = queue.shift();
  renderCurrent();
}
function selectOption(value) {
  if (settingsOpen || viewPending || typing || !current?.options?.some(option => option.value === value)) return;
  decisions.push(value);
  queue = activeStory.resolveChoice(value, decisions);
  current = queue.shift();
  renderCurrent();
}
function startStory() {
  stopTyping();
  setSettingsOpen(false);
  started = true;
  currentShot = 'main'; currentPose = 'normal';
  decisions = [];
  queue = [...activeStory.opening];
  current = queue.shift();
  $('ticketPanel').hidden = true;
  $('scenery').hidden = false;
  $('glassShade').hidden = false;
  $('dialoguePanel').hidden = false;
  applyLanguage(language, false);
  renderCurrent().then(visible => {
    if (visible) $('continueButton').focus({preventScroll:true});
  });
}
function clearStory() {
  stopTyping(); setSettingsOpen(false);
  ++viewGeneration; viewPending = false; imageUrls = {};
  started = false; current = null; queue = []; decisions = [];
  currentShot = 'main'; currentPose = 'normal';
  $('scenery').hidden = true; $('glassShade').hidden = true;
  $('spokenText').textContent = ''; $('dialogueText').textContent = '';
  $('choices').replaceChildren(); $('choices').hidden = true;
  $('dialoguePanel').hidden = true;
  $('dialoguePanel').inert = false;
}
function returnToTickets(focus = true, reloadTickets = true) {
  ++loadGeneration; clearStory();
  $('game').dataset.state = 'tickets'; delete $('game').dataset.story;
  $('ticketPanel').hidden = false; $('ticketPanel').inert = false;
  $('assetError').hidden = true; $('loadingStatus').textContent = '';
  document.querySelectorAll('.ticket').forEach(button => button.setAttribute('aria-busy', 'false'));
  history.replaceState(null, '', location.pathname + location.search);
  applyLanguage(language);
  if (reloadTickets) loadTickets();
  if (focus) $('ticketChoices').querySelector(`[data-story="${activeStory.id}"]`).focus({preventScroll:true});
}
function setSettingsOpen(open, restoreFocus = false) {
  settingsOpen = open;
  $('settingsMenu').hidden = !open;
  $('settingsToggle').setAttribute('aria-expanded', String(open));
  if (open) document.querySelector('.languages button[aria-pressed="true"]').focus({preventScroll:true});
  else if (restoreFocus) $('settingsToggle').focus({preventScroll:true});
}
$('restartButton').addEventListener('click', startStory);
$('returnTicketsButton').addEventListener('click', () => returnToTickets());
$('continueButton').addEventListener('click', advance);
$('cancelLoadButton').addEventListener('click', () => returnToTickets(true, errorTarget !== 'tickets'));
$('retryButton').addEventListener('click', () => {
  if (errorTarget === 'tickets') {
    ++loadGeneration; $('ticketPanel').inert = false; $('assetError').hidden = true;
    $('game').dataset.state = 'tickets'; loadTickets(true);
    $('ticketChoices').querySelector('button').focus({preventScroll:true});
  } else if (errorTarget === 'frame') {
    $('assetError').hidden = true;
    $('dialoguePanel').inert = false;
    renderCurrent(true, true).then(visible => {
      if (visible) $('continueButton').focus({preventScroll:true});
    });
  } else enterStory(activeStory.id, true);
});
$('settingsToggle').addEventListener('click', () => setSettingsOpen(!settingsOpen, settingsOpen));
document.querySelectorAll('.languages button').forEach(button => button.addEventListener('click', () => applyLanguage(button.dataset.language)));
$('viewport').addEventListener('click', event => {
  if (event.target.closest('.settings-control')) return;
  if (settingsOpen) { setSettingsOpen(false, true); return; }
  if (event.target.closest('button, a') || !$('assetError').hidden) return;
  if (started) advance();
});
document.addEventListener('keydown', event => {
  if (settingsOpen) {
    if (event.key === 'Escape') { event.preventDefault(); setSettingsOpen(false, true); }
    if (event.key === 'Tab') {
      const controls = [...$('settingsMenu').querySelectorAll('button:not(:disabled), a')];
      const index = controls.indexOf(document.activeElement);
      const next = (index + (event.shiftKey ? -1 : 1) + controls.length) % controls.length;
      event.preventDefault(); controls[next].focus({preventScroll:true});
    }
    return;
  }
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || !$('assetError').hidden) return;
  if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
  if (event.key === 'Escape' && viewPending) { event.preventDefault(); returnToTickets(); return; }
  if (!started) {
    if (['1', '2', '3'].includes(event.key)) { event.preventDefault(); enterStory(stories[Number(event.key) - 1].id); }
    else if (event.key === 'Escape' && $('game').dataset.state === 'loading') { event.preventDefault(); returnToTickets(); }
    return;
  }
  if (!typing && current?.options && ['1', '2'].includes(event.key)) {
    const selected = current.options[Number(event.key) - 1];
    if (selected) { event.preventDefault(); selectOption(selected.value); }
    return;
  }
  if (![' ', 'Enter', 'ArrowRight'].includes(event.key)) return;
  if (event.target.closest('button, a') && event.key !== 'ArrowRight') return;
  event.preventDefault(); advance();
});
document.addEventListener('click', event => {
  if (settingsOpen && !$('settingsControl').contains(event.target)) setSettingsOpen(false, true);
});
for (const eventName of ['selectstart', 'dragstart', 'contextmenu']) $('game').addEventListener(eventName, event => event.preventDefault());
window.addEventListener('hashchange', () => {
  const story = stories.find(item => `#${item.id}` === location.hash);
  if (story) enterStory(story.id);
  else returnToTickets();
});
const initialStory = stories.find(story => `#${story.id}` === location.hash);
applyLanguage(language);
if (initialStory) { loadTickets(); enterStory(initialStory.id); }
else returnToTickets(false);
