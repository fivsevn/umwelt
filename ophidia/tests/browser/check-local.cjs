// Read-only browser acceptance of the local playable build; no publishing.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium, webkit} = require('playwright');

const base = (process.env.BASE_URL || 'http://127.0.0.1:8788').replace(/\/$/, '');
const demoURL = `${base}/ophidia/?demo=1`;
const output = process.env.QA_OUTPUT || path.join(require('node:os').tmpdir(), 'ophidia-review', 'three-stories');
const homeOnly = process.argv.includes('--home-only');
const recoveryOnly = process.argv.includes('--recovery-only');
const withHome = homeOnly || process.argv.includes('--with-home');
const layouts = recoveryOnly ? [] : homeOnly ? [['desktop', 1440, 900]] : process.argv.includes('--portrait-only')
  ? [['desktop', 1440, 900], ['mobile', 390, 844]]
  : [['desktop', 1440, 900], ['mobile', 390, 844], ['small', 320, 568], ['landscape', 844, 390]];
const engineNames = (process.env.QA_BROWSERS || 'chromium,webkit').split(',');
const engines = {chromium, webkit};
const languages = ['zh', 'en', 'ja'];
fs.mkdirSync(output, {recursive: true});
let stories;
const results = [];
let activePage;

const state = page => page.locator('#game').getAttribute('data-state');
const isTyping = page => page.locator('#dialoguePanel').evaluate(node => node.classList.contains('is-typing'));
const assetURL = asset => new URL(asset, `${base}/ophidia/`).href;
const filename = asset => new URL(assetURL(asset)).pathname;

const frames = story => Object.values(story.assets).flatMap(poses => Object.values(poses));
const ticket = (page, id) => page.locator(`#ticketChoices button[data-story="${id}"]`);

async function ticketsReady(page, {checkClear = true} = {}) {
  await page.waitForFunction(() => document.querySelector('#game')?.dataset.state === 'tickets');
  await page.waitForFunction(() => [...document.querySelectorAll('#ticketChoices img')].length === 3
    && [...document.querySelectorAll('#ticketChoices img')].every(im => im.complete && im.naturalWidth > 0));
  assert.equal(await page.locator('#ticketPanel > nav#ticketChoices').count(), 1);
  assert.equal(await page.locator('#ticketChoices button[data-story]').count(), 3);
  assert.deepEqual(await page.locator('#ticketChoices button[data-story]').evaluateAll(nodes => nodes.map(n => n.dataset.story)), stories.map(s => s.id));
  assert.equal((await page.locator('#ticketPanel').innerText()).trim(), '', 'ticket page has image controls, no visible copy');
  assert.equal((await page.locator('body').innerText()).trim(), '', 'the ordinary ticket page has no visible copy elsewhere');
  assert.equal(await page.locator('button:visible').count(), 3);
  assert.equal(await page.locator('#settingsToggle').isVisible(), false, 'settings appears only inside a story');
  assert.equal(await page.locator('#dialoguePanel').isVisible(), false);
  assert.equal(await page.locator('#assetError').isVisible(), false);
  assert.equal(await page.locator('#startButton, #nextStoryButton, #storyMenu').count(), 0, 'obsolete launch/menu controls removed');
  const lang = await page.locator('html').getAttribute('data-language');
  for (const story of stories) {
    const button = ticket(page, story.id);
    const name = await button.getAttribute('aria-label');
    assert.ok(name?.includes(story.label[lang]), `${story.id}: translated accessible ticket name`);
    assert.equal(await button.locator('img').count(), 1);
  }
  const sizes = await page.locator('#ticketChoices img').evaluateAll(images => images.map(im => `${im.naturalWidth}x${im.naturalHeight}`));
  assert.equal(new Set(sizes).size, 3, 'three ticket graphics retain different native proportions');
  assert.deepEqual(sizes, stories.map(s => `${s.ticket.width}x${s.ticket.height}`));
  if (checkClear) {
    assert.equal(await page.locator('#dialogueText').innerText(), '');
    assert.equal(await page.locator('.choice-button').count(), 0);
    assert.equal(await isTyping(page), false);
  }
  assert.equal(await page.evaluate(() => location.hash.replace(/^#$/, '')), '', 'tickets are the bare entry URL');
  const overflow = await page.evaluate(() => ({x: document.documentElement.scrollWidth > innerWidth, y: document.documentElement.scrollHeight > innerHeight + 1}));
  assert.deepEqual(overflow, {x:false, y:false});
}
async function ready(page, id) {
  await page.waitForFunction(story => {
    const game = document.querySelector('#game'), image = document.querySelector('#sceneImage');
    return game?.dataset.story === story && game.dataset.state === 'dialogue'
      && !document.querySelector('#dialoguePanel').hidden && image.complete
      && image.naturalWidth === 360 && image.naturalHeight === 640;
  }, id);
  assert.equal(await page.locator('#ticketPanel').isVisible(), false);
  assert.equal(await page.locator('#settingsToggle').isVisible(), true);
}
async function chooseTicket(page, id) {
  await ticket(page, id).click();
  await ready(page, id);
}
async function reveal(page) {
  await page.waitForFunction(() => ['dialogue','choice','ending'].includes(document.querySelector('#game').dataset.state));
  if (await isTyping(page)) await page.locator('#continueButton').click();
  await page.waitForFunction(() => !document.querySelector('#dialoguePanel').classList.contains('is-typing'));
}
async function openSettings(page) {
  if (!(await page.locator('#settingsMenu').isVisible())) await page.locator('#settingsToggle').click();
}
async function returnToTickets(page) {
  await openSettings(page);
  assert.equal(await page.locator('#settingsMenu button[data-story]').count(), 0);
  await page.locator('#returnTicketsButton').click();
  await ticketsReady(page);
}
async function screenshot(page, name) {
  await page.screenshot({path: path.join(output, `${name}.png`)});
}
async function layoutAndImage(page, story, expectedShot, expectedPose) {
  await page.waitForFunction(() => {
    const image = document.querySelector('#sceneImage');
    return image.complete && image.naturalWidth === 360 && image.naturalHeight === 640;
  });
  const data = await page.evaluate(() => {
    const viewport = document.querySelector('#viewport').getBoundingClientRect();
    const image = document.querySelector('#sceneImage');
    return {
      viewport: {width: viewport.width, height: viewport.height},
      scrollX: document.documentElement.scrollWidth > innerWidth,
      scrollY: document.documentElement.scrollHeight > innerHeight + 1,
      src: image.currentSrc, shot: image.dataset.shot, pose: image.dataset.pose,
      dimensions: [image.naturalWidth, image.naturalHeight],
      styles: ['.scenery', '#sceneImage'].map(selector => {
        const css = getComputedStyle(document.querySelector(selector));
        return {selector, animation: css.animationName, transform: css.transform, filter: css.filter, rendering: css.imageRendering};
      }),
    };
  });
  assert.ok(Math.abs(data.viewport.width / data.viewport.height - 9 / 16) < .003);
  assert.equal(data.scrollX, false); assert.equal(data.scrollY, false);
  assert.deepEqual(data.dimensions, [360, 640]);
  assert.ok(frames(story).some(asset => filename(asset) === new URL(data.src).pathname), `${story.id}: wrong scene artwork`);
  if (expectedShot) {
    assert.equal(data.shot, expectedShot);
    assert.ok(['normal', 'curious', 'away'].includes(data.pose));
    if (expectedPose) assert.equal(data.pose, expectedPose);
    assert.equal(new URL(data.src).pathname, filename(story.assets[expectedShot][expectedPose || data.pose]));
  }
  for (const item of data.styles) {
    assert.equal(item.animation, 'none', `${item.selector}: static CG must not sway`);
    assert.equal(item.transform, 'none', `${item.selector}: no moving/scaled scene`);
    assert.equal(item.filter, 'none', `${item.selector}: no CSS blur`);
  }
  assert.ok(['pixelated', 'crisp-edges'].includes(data.styles[1].rendering));
  const textFits = await page.locator('#dialogueText').evaluate(node => node.scrollWidth <= node.clientWidth + 1 && node.scrollHeight <= node.clientHeight + 1);
  assert.ok(textFits, 'dialogue text is not internally clipped');
  return data;
}
async function fitAndHit(page, selector, width, height) {
  const boxes = await page.locator(selector).evaluateAll(nodes => nodes.map(node => {
    const r = node.getBoundingClientRect();
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return {x: r.x, y: r.y, right: r.right, bottom: r.bottom, width: r.width, height: r.height, reachable: hit === node || node.contains(hit)};
  }));
  assert.ok(boxes.length, `${selector}: expected controls`);
  for (const box of boxes) {
    assert.ok(box.width > 0 && box.height > 0 && box.x >= -.5 && box.y >= -.5 && box.right <= width + .5 && box.bottom <= height + .5, `${selector}: control outside viewport`);
    assert.ok(box.reachable, `${selector}: another layer covers the operation target`);
  }
}
async function fonts(page, language) {
  const actual = await page.evaluate(async lang => {
    await document.fonts.ready;
    const fusion = await document.fonts.load('16px FusionPixel', '渡轮车厢夜航温度 Thermoregulation');
    const japanese = await document.fonts.load('16px PixelMplus', '体温調節 窓辺の旅');
    return {fusionLoaded: fusion.some(face => face.status === 'loaded'), japaneseLoaded: japanese.some(face => face.status === 'loaded'),
      fusionCheck: document.fonts.check('16px FusionPixel', '渡轮车厢夜航'),
      japaneseCheck: document.fonts.check('16px PixelMplus', '体温調節'),
      family: getComputedStyle(document.body).fontFamily, language: document.documentElement.dataset.language};
  }, language);
  assert.ok(actual.fusionLoaded && actual.japaneseLoaded && actual.fusionCheck && actual.japaneseCheck, 'actual local font files must load');
  assert.equal(actual.language, language);
  assert.ok(actual.family.startsWith(language === 'ja' ? 'PixelMplus' : 'FusionPixel'));
  return actual;
}
async function menuChecks(page, story, language, width, height, name) {
  await reveal(page);
  const text = await page.locator('#dialogueText').innerText();
  await openSettings(page);
  assert.equal(await page.locator('#settingsMenu button[data-story], #storyMenu').count(), 0);
  assert.equal(await page.locator('#returnTicketsButton').isVisible(), true);
  assert.equal(await page.locator('#settingsToggle').getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('1');
  assert.equal(await page.locator('#dialogueText').innerText(), text);
  for (const lang of languages) {
    await page.locator(`.languages button[data-language="${lang}"]`).click();
    const expected = lang === 'en' ? 'Thermoregulation' : lang === 'ja' ? 'Thermoregulation / 体温調節' : 'Thermoregulation / 体温调节';
    assert.equal(await page.title(), expected);
    assert.equal(await page.locator('#viewport').getAttribute('aria-label'), story.scene[lang]);
    await fonts(page, lang);
  }
  await page.locator(`.languages button[data-language="${language}"]`).click();
  const menu = await page.locator('#settingsMenu').boundingBox();
  assert.ok(menu.x >= -.5 && menu.y >= -.5 && menu.x + menu.width <= width + .5 && menu.y + menu.height <= height + .5, 'menu stays on screen');
  // The short landscape menu may scroll, but every operation must remain reachable.
  const controls = page.locator('#settingsMenu button:not(:disabled), #settingsMenu a');
  for (let i = 0; i < await controls.count(); i++) {
    await controls.nth(i).scrollIntoViewIfNeeded();
    const accessible = await controls.nth(i).evaluate(node => {
      const r = node.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return (hit === node || node.contains(hit)) && r.y >= 0 && r.bottom <= innerHeight + .5;
    });
    assert.ok(accessible, `menu control ${i} is obscured or clipped`);
  }
  await controls.first().focus();
  for (let i = 0; i < await controls.count(); i++) {
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.querySelector('#settingsMenu').contains(document.activeElement)), true);
  }
  assert.equal(await controls.first().evaluate(node => node === document.activeElement), true, 'Tab loops in settings');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await controls.last().evaluate(node => node === document.activeElement), true);
  if (name) await screenshot(page, `${name}-settings`);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#settingsMenu').isVisible(), false);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'settingsToggle');
  const translated = await page.locator('#dialogueText').innerText();
  await openSettings(page);
  await page.locator('#viewport').click({position: {x: 2, y: 2}});
  assert.equal(await page.locator('#settingsMenu').isVisible(), false);
  assert.equal(await page.locator('#dialogueText').innerText(), translated, 'outside click only dismisses menu');
}
async function playRoute(page, story, language, selections, width, height, name) {
  let queue = [...story.opening], decisions = [], shot = 'main', pose = 'normal', steps = 0;
  const shotsSeen = new Set(), gesturesSeen = new Set();
  while (queue.length) {
    assert.ok(++steps < 200, 'browser route must terminate');
    const line = queue.shift();
    await reveal(page);
    assert.equal(await page.locator('#dialogueText').innerText(), line.text[language], `${story.id}: line ${steps}`);
    assert.equal(await page.locator('#game').getAttribute('data-story'), story.id);
    shot = line.shot ?? shot;
    pose = line.gesture ?? pose;
    await layoutAndImage(page, story, shot, pose);
    if ((!shotsSeen.has(shot) || !gesturesSeen.has(pose)) && name) await screenshot(page, `${name}-${shot}-${pose}`);
    shotsSeen.add(shot); gesturesSeen.add(pose);
    if (line.options) {
      assert.equal(await state(page), 'choice');
      assert.equal(await page.locator('.choice-button').count(), 2);
      await fitAndHit(page, '.choice-button', width, height);
      const selection = selections[decisions.length], chosen = line.options[selection];
      assert.equal(await page.locator('.choice-button').nth(selection).innerText(), chosen.text[language]);
      if (decisions.length === 0) {
        await page.locator('#dialogueText').dblclick();
        assert.equal(await page.evaluate(() => getSelection().toString()), '');
        if (name) await screenshot(page, `${name}-choice`);
      }
      if (decisions.length === 1) await page.keyboard.press(String(selection + 1));
      else await page.locator('.choice-button').nth(selection).click();
      decisions.push(chosen.value);
      queue = [...story.resolveChoice(chosen.value, [...decisions])];
    } else if (queue.length) {
      assert.equal(await state(page), 'dialogue');
      if (steps % 3 === 0) await page.keyboard.press('ArrowRight');
      else if (steps % 3 === 1) { await page.locator('#continueButton').focus(); await page.keyboard.press('Enter'); }
      else await page.locator('#viewport').click({position: {x: 2, y: 2}});
    } else {
      assert.equal(line.speaker, 'end');
      assert.equal(await state(page), 'ending');
      assert.equal(await page.locator('#continueButton').isVisible(), true, 'ending is read through the same continue control');
      assert.ok((await page.locator('#continueButton').innerText()).includes('▾'));
      assert.equal(await page.locator('#choices').isVisible(), false);
      assert.equal(await page.locator('#nextStoryButton').count(), 0);
      await fitAndHit(page, '#continueButton', width, height);
    }
  }
  assert.equal(decisions.length, 3);
  if (name) await screenshot(page, `${name}-ending`);
  return {decisions, steps, shotsSeen: [...shotsSeen], gesturesSeen: [...gesturesSeen]};
}
async function firstChoice(page) {
  for (let i = 0; i < 80; i++) {
    await reveal(page);
    if (await state(page) === 'choice') return;
    await page.locator('#continueButton').click();
  }
  throw new Error('First choice not reached');
}
async function assertFirstLine(page, story, language) {
  await ready(page, story.id); await reveal(page);
  assert.equal(await page.locator('#dialogueText').innerText(), story.opening[0].text[language]);
  assert.equal(await page.locator('.choice-button').count(), 0);
  await layoutAndImage(page, story, 'main', 'normal');
}
async function productionTickets(page, engine, layout) {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(`${base}/ophidia/`);
  await ticketsReady(page);
  for (const story of stories) {
    const file = story.id === 'red-eye' ? 'night' : story.id;
    const {scenes} = await import(`../../voyages/${file}.mjs`);
    const [first, second] = scenes.opening.lines;
    await ticket(page, story.id).click();
    await page.waitForURL(url => url.pathname.endsWith('/ophidia/railway-case/index.html')
      && url.searchParams.get('story') === story.id);
    const dialogue = page.locator(`#game[data-story="${story.id}"][data-state="dialogue"] #dialogueText`);
    await dialogue.filter({hasText: first[1]}).waitFor();
    await layoutAndImage(page, story);
    await page.locator('#continueButton').click();
    await dialogue.filter({hasText: second[1]}).waitFor();
    await page.goBack();
    await ticketsReady(page);
    results.push({engine, layout, story:story.id, scenario:'production-ticket-opens-and-advances', passed:true});
  }
  await page.emulateMedia({reducedMotion:'no-preference'});
}
async function homeChecks(page, expectedPrograms, name) {
  await page.goto(`${base}/`);
  const programs = await page.locator('.desktop-icon').evaluateAll(icons => icons.map(icon => ({
    id: new URL(icon.href).pathname.split('/').filter(Boolean)[0],
    program: [...icon.lastElementChild.childNodes].filter(node => node.nodeType === Node.TEXT_NODE).map(node => node.textContent).join('').trim(),
  })).sort((a, b) => a.id.localeCompare(b.id)));
  assert.deepEqual(programs, expectedPrograms);
  assert.equal(await page.locator('.ophidia-picture').evaluate(node => getComputedStyle(node).backgroundColor), 'rgb(154, 112, 84)');
  if (name) await screenshot(page, `${name}-home`);
}
async function resilience(browser) {
  // A blocked first frame keeps the tickets selectable. A later selection wins.
  const context = await browser.newContext({viewport: {width: 390, height: 844}});
  const page = await context.newPage(); activePage = page;
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  let release; const gate = new Promise(resolve => { release = resolve; });
  const held = new Set(frames(stories[1]).map(filename));
  await page.route('**/*', async route => {
    if (held.has(new URL(route.request().url()).pathname)) await gate;
    await route.continue();
  });
  try {
    await page.goto(demoURL); await ticketsReady(page);
    await ticket(page, 'railway').click();
    await page.waitForFunction(() => document.querySelector('#game').dataset.state === 'loading');
    assert.equal(await page.locator('#dialoguePanel').isVisible(), false);
    assert.equal(await page.locator('#settingsToggle').isVisible(), false);
    await ticket(page, 'red-eye').click(); await assertFirstLine(page, stories[2], 'zh');
    release(); await page.waitForLoadState('networkidle');
    await assertFirstLine(page, stories[2], 'zh');
    await page.unrouteAll({behavior:'wait'});
    await returnToTickets(page);
    // Return while the typewriter is active; its old timer must not revive text.
    await chooseTicket(page, 'ferry');
    await returnToTickets(page); await page.waitForTimeout(300);
    await ticketsReady(page);
    await chooseTicket(page, 'ferry'); await firstChoice(page);
    await page.locator('.choice-button').nth(1).click();
    await returnToTickets(page); await chooseTicket(page, 'ferry');
    await assertFirstLine(page, stories[0], 'zh');
    await firstChoice(page); await page.locator('.choice-button').first().click(); await reveal(page);
    const first = stories[0].opening.find(line => line.options).options[0].value;
    assert.equal(await page.locator('#dialogueText').innerText(), stories[0].resolveChoice(first, [first])[0].text.zh, 're-entry clears old decisions');
    await openSettings(page); await page.locator('#restartButton').click();
    await assertFirstLine(page, stories[0], 'zh');
    assert.deepEqual(errors, []);
    results.push({scenario:'late-success-race-typewriter-choice-and-restart-reset', passed:true});
  } finally { release(); await context.close(); }

  // An obsolete failing request must not replace the newly selected story.
  const staleContext = await browser.newContext();
  const stalePage = await staleContext.newPage(); activePage = stalePage;
  let releaseFailure; const failureGate = new Promise(resolve => {releaseFailure = resolve;});
  const stalePath = filename(stories[0].assets.main.normal);
  await stalePage.route('**/*', async route => {
    if (new URL(route.request().url()).pathname === stalePath) {
      await failureGate; await route.fulfill({status:503, body:'stale request test failure'}); return;
    }
    await route.continue();
  });
  try {
    await stalePage.goto(demoURL); await ticketsReady(stalePage);
    await ticket(stalePage,'ferry').click();
    await stalePage.waitForFunction(() => document.querySelector('#game').dataset.state === 'loading');
    await stalePage.keyboard.press('Escape'); await ticketsReady(stalePage);
    await ticket(stalePage,'railway').click(); await assertFirstLine(stalePage,stories[1],'zh');
    releaseFailure(); await stalePage.waitForLoadState('networkidle');
    await assertFirstLine(stalePage,stories[1],'zh');
    assert.equal(await stalePage.locator('#assetError').isVisible(),false);
    results.push({scenario:'late-failure-cannot-replace-new-ticket',passed:true});
  } finally {releaseFailure();await staleContext.close();}

  // Real production timeout; do not shorten the source's 15-second limit.
  const timeoutContext = await browser.newContext();
  const timeoutPage = await timeoutContext.newPage(); activePage = timeoutPage;
  let releaseTimeout; const timeoutGate = new Promise(resolve => {releaseTimeout=resolve;});
  let heldOnce = false;
  await timeoutPage.route('**/*', async route => {
    if (!heldOnce && new URL(route.request().url()).pathname === filename(stories[0].assets.main.normal)) {
      heldOnce=true; await timeoutGate;
    }
    await route.continue();
  });
  try {
    await timeoutPage.goto(demoURL,{waitUntil:'domcontentloaded'}); await ticketsReady(timeoutPage);
    await ticket(timeoutPage,'ferry').click();
    await timeoutPage.waitForFunction(() => document.querySelector('#game').dataset.state === 'error',null,{timeout:20000});
    assert.equal(await timeoutPage.locator('#assetError').isVisible(),true);
    assert.equal(await timeoutPage.locator('#dialoguePanel').isVisible(),false);
    releaseTimeout(); await timeoutPage.unrouteAll({behavior:'wait'});
    await timeoutPage.locator('#retryButton').click(); await assertFirstLine(timeoutPage,stories[0],'zh');
    results.push({scenario:'real-15-second-image-timeout-and-retry',passed:true});
  } finally {releaseTimeout();await timeoutContext.close();}

  const privateContext=await browser.newContext();
  await privateContext.addInitScript(() => {
    Storage.prototype.getItem=()=>{throw new Error('Storage unavailable in acceptance test');};
    Storage.prototype.setItem=()=>{throw new Error('Storage unavailable in acceptance test');};
  });
  const privatePage=await privateContext.newPage(); activePage=privatePage;
  try {
    await privatePage.goto(`${demoURL}#railway`); await assertFirstLine(privatePage,stories[1],'zh');
    results.push({scenario:'storage-unavailable-direct-story-link',passed:true});
  } finally {await privateContext.close();}
}

async function errorKeyboardRecovery(browser,engineName) {
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage(); activePage=page;
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const failedPath=filename(stories[0].assets.main.normal),requests=[];
  let fail=true;
  await page.route('**/*',async route=>{
    if(new URL(route.request().url()).pathname.endsWith('/visuals.mjs')) {
      const response=await route.fetch(), original=await response.text();
      const asset=stories[0].assets.main.normal;
      const quoted=new RegExp("([\"'])"+asset.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+"(?:\\?[^\"']*)?\\1",'g');
      const body=original.replace(quoted,(_match,quote)=>`${quote}${asset}?v=acceptance${quote}`);
      assert.notEqual(body,original,'fixture adds an existing asset version query');
      await route.fulfill({response,body}); return;
    }
    if(new URL(route.request().url()).pathname===failedPath){
      requests.push(route.request().url());
      if(fail){await route.fulfill({status:503,body:'acceptance test failure'});return;}
    }
    await route.continue();
  });
  try {
    await page.goto(demoURL);await ticketsReady(page);await ticket(page,'ferry').click();
    await page.waitForFunction(()=>document.querySelector('#game').dataset.state==='error');
    assert.equal(await page.locator('#settingsMenu').isVisible(),false);
    assert.equal(await page.locator('#ticketPanel').evaluate(node=>node.inert),true);
    assert.equal(await page.evaluate(()=>document.activeElement.id),'retryButton');
    await fitAndHit(page,'#retryButton, #cancelLoadButton',390,844);
    for(let i=0;i<3;i++){
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(()=>document.querySelector('#ticketChoices').contains(document.activeElement)),false,'Tab cannot enter tickets behind error');
    }
    await screenshot(page,`${engineName}-error-keyboard`);
    // Cancel returns to a clean, immediately usable ticket page.
    await page.locator('#cancelLoadButton').focus();await page.keyboard.press('Enter');await ticketsReady(page);
    assert.equal(await page.locator('#ticketPanel').evaluate(node=>node.inert),false);
    await ticket(page,'ferry').click();
    await page.waitForFunction(()=>document.querySelector('#game').dataset.state==='error');
    fail=false;await page.locator('#retryButton').focus();await page.keyboard.press('Enter');
    await assertFirstLine(page,stories[0],'zh');
    assert.ok(requests.some(url=>{const q=new URL(url).searchParams;return q.has('retry')&&q.get('v')==='acceptance';}),'retry bypasses the failed URL and preserves its existing query');
    assert.equal(await page.locator('#assetError').isVisible(),false);
    assert.deepEqual(errors,[]);
    results.push({engine:engineName,scenario:'failed-first-frame-cancel-and-keyboard-retry',passed:true});
  } finally {await context.close();}
}

async function ticketFailureAndFreshGesture(browser, engineName) {
  const context = await browser.newContext({viewport:{width:390,height:844}});
  const page = await context.newPage(); activePage = page;
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  const ticketPath = filename(stories[0].ticket.src);
  await page.route('**/*', async route => {
    if (new URL(route.request().url()).pathname === ticketPath) {
      await route.fulfill({status:404, body:'missing ticket acceptance test'}); return;
    }
    await route.continue();
  });
  try {
    await page.goto(demoURL,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(() => document.querySelector('#game').dataset.state === 'error');
    await page.locator('#cancelLoadButton').click();
    await page.waitForFunction(() => document.querySelector('#game').dataset.state === 'tickets');
    await page.waitForTimeout(500);
    assert.equal(await state(page),'tickets','cancelling a failed ticket must not immediately reload it and reopen error');
    assert.equal(await page.locator('#assetError').isVisible(),false);
    assert.equal((await page.locator('#ticketPanel').innerText()).trim(),'');
    await page.waitForFunction(() => {const im=document.querySelector('#ticketChoices button[data-story="railway"] img');return im.complete&&im.naturalWidth===264;});
    await fitAndHit(page,'#ticketChoices button[data-story="railway"]',390,844);
    await ticket(page,'railway').click();await assertFirstLine(page,stories[1],'zh');
    assert.deepEqual(errors,[]);
    results.push({engine:engineName,scenario:'missing-ticket-cancel-keeps-surviving-tickets-usable',passed:true});
  } finally {await context.close();}

  const gestureContext=await browser.newContext({viewport:{width:390,height:844}});
  const gesturePage=await gestureContext.newPage();activePage=gesturePage;
  try {
    const story=stories[2];await gesturePage.goto(`${demoURL}#red-eye`);await ready(gesturePage,story.id);
    let shot='main',pose='normal',seen=false;
    for(const line of story.opening){
      await reveal(gesturePage);assert.equal(await gesturePage.locator('#dialogueText').innerText(),line.text.zh);
      shot=line.shot??shot;pose=line.gesture??pose;
      await layoutAndImage(gesturePage,story,shot,pose);
      if(line.speaker==='snake'&&line.gesture==='curious'){
        seen=true;await screenshot(gesturePage,`${engineName}-red-eye-curious-response`);break;
      }
      assert.ok(!line.options,'night opening reaches its curious reply before first choice');
      await gesturePage.locator('#continueButton').click();
    }
    assert.ok(seen,'native curious frame is actually reached by the pillow reply');
    results.push({engine:engineName,scenario:'red-eye-pillow-reply-displays-native-curious-frame',passed:true});
  } finally {await gestureContext.close();}
}

(async () => {
  const {GAMES} = await import(pathToFileURL(path.resolve(__dirname, '../../../shared/games.mjs')).href);
  if (!homeOnly) ({stories} = await import(pathToFileURL(path.resolve(__dirname, '../../stories.mjs')).href));
  const expectedPrograms = Object.entries(GAMES).map(([id, {program}]) => ({id, program})).sort((a, b) => a.id.localeCompare(b.id));
  for (const engineName of engineNames) {
    assert.ok(engines[engineName], `Unknown browser ${engineName}`);
    const browser = await engines[engineName].launch({headless: true});
    try {
      for (const [label, width, height] of layouts) {
        const context = await browser.newContext({viewport: {width, height}, deviceScaleFactor: 1, hasTouch: label !== 'desktop', isMobile: label !== 'desktop'});
        const page = await context.newPage(); activePage = page;
        const errors = [], bad = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('response', response => { if (response.status() >= 400) bad.push(response.url()); });
        try {
          if (!homeOnly) {
            await productionTickets(page, engineName, label);
            await page.goto(demoURL); await ticketsReady(page);
            await fitAndHit(page,'#ticketChoices button',width,height);
            await screenshot(page,`${engineName}-${label}-tickets`);
            for (const [index,story] of stories.entries()) {
              const name=`${engineName}-${label}-${story.id}`;
              const detailedShots=engineName==='chromium'&&['desktop','mobile'].includes(label);
              await chooseTicket(page,story.id);
              await menuChecks(page,story,languages[index],width,height,detailedShots?name:null);
              const route=await playRoute(page,story,languages[index],[index%2,(index+1)%2,index%2],width,height,detailedShots?name:null);
              if(index===0) await page.locator('#continueButton').click();
              else if(index===1){await page.locator('#continueButton').focus();await page.keyboard.press('Enter');}
              else await page.keyboard.press('ArrowRight');
              await ticketsReady(page);
              // Re-enter the same ticket: first sentence, default pose, no prior choices.
              await chooseTicket(page,story.id);await assertFirstLine(page,story,languages[index]);
              await firstChoice(page);await page.locator('.choice-button').nth(1).click();
              await openSettings(page);await page.locator('#restartButton').click();
              await assertFirstLine(page,story,languages[index]);
              for(const preference of ['reduce','no-preference']){
                await page.emulateMedia({reducedMotion:preference});await page.mouse.move(width/2,height/2);
                await layoutAndImage(page,story,'main','normal');
              }
              await returnToTickets(page);
              results.push({engine:engineName,layout:label,story:story.id,language:languages[index],width,height,...route,settings:true,restart:true,endingReturnsToTickets:true,reentryReset:true,staticCG:true});
            }
            await page.reload();await ticketsReady(page);
            assert.equal(await page.locator('html').getAttribute('data-language'),'ja','language persists on ticket page');
            if(label==='desktop'){
              for(const story of stories){
                await page.goto(`${demoURL}#${story.id}`);await assertFirstLine(page,story,'ja');
                await returnToTickets(page);
                results.push({engine:engineName,scenario:'direct-ticket-link-opens-first-line',story:story.id,passed:true});
              }
            }
          }
          if (withHome) { await homeChecks(page, expectedPrograms, `${engineName}-${label}`); results.push({engine: engineName, layout: label, homepage: true}); }
          assert.deepEqual(errors, []); assert.deepEqual(bad, []);
        } catch (error) {
          await screenshot(page, `${engineName}-${label}-FAILURE`).catch(() => {});
          throw error;
        } finally { await context.close(); }
      }
      if (!homeOnly && !recoveryOnly && engineName === 'chromium') await resilience(browser);
      if (!homeOnly) {
        await errorKeyboardRecovery(browser, engineName);
        await ticketFailureAndFreshGesture(browser, engineName);
      }
    } finally { await browser.close(); }
  }
  fs.writeFileSync(path.join(output, 'local-check.json'), JSON.stringify({passed: true, base, results}, null, 2) + '\n');
  console.log(`Passed: ${results.length} story/layout and resilience checks. ${withHome ? 'Includes homepage integration.' : 'Standalone game acceptance; homepage integration is opt-in.'}`);
})().catch(async error => {
  if (activePage && !activePage.isClosed()) await screenshot(activePage, 'FAILURE').catch(() => {});
  fs.writeFileSync(path.join(output, 'local-check.json'), JSON.stringify({passed: false, base, error: error.stack, completed: results}, null, 2) + '\n');
  console.error(error); process.exitCode = 1;
});
