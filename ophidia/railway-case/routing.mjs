import { languages, readLanguage, setLocale } from './language.mjs';
import { playJourney } from './player.mjs';

const labels = {
  ferry: ['渡轮票', 'Ferry ticket', 'フェリーの切符'],
  railway: ['车厢票', 'Carriage ticket', '列車の切符'],
  'red-eye': ['夜航票', 'Night flight ticket', '夜間飛行の切符'],
};

export function openJourneys(routes, tickets) {
  const $ = id => document.getElementById(id);
  const offline = document.documentElement.hasAttribute('data-offline');
  const collection = document.documentElement.hasAttribute('data-collection');
  $('homeLink').hidden = offline;
  const language = readLanguage();
  const locale = languages.indexOf(language);
  const query = new URLSearchParams(location.search);
  const keys = Object.keys(routes);
  let cleanup = () => {};
  let generation = 0;
  const lastTicketKey = 'umwelt-ophidia-offline-' + (collection ? 'three' : 'railway');

  function visitOffline(id) {
    let fixedAddress = false;
    try {
      if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    } catch { fixedAddress = true; }
    try {
      // Some embedded file readers keep a fixed address across every chapter.
      if (fixedAddress) sessionStorage.setItem(lastTicketKey, id);
      else sessionStorage.removeItem(lastTicketKey);
    } catch { /* Optional. */ }
    route(false, id);
  }

  function returnTickets() {
    if (offline) visitOffline('tickets');
    else {
      const url = new URL('../index.html', location.href);
      if (languages.includes(query.get('lang'))) url.searchParams.set('lang', query.get('lang'));
      location.replace(url.href);
    }
  }

  function chooseTicket(id) {
    if (offline) visitOffline(id);
    else {
      const url = new URL(location.href);
      url.searchParams.set('story', id);
      if (url.href === location.href) location.reload();
      else location.replace(url.href);
    }
  }

  function showTickets() {
    setLocale(language);
    $('game').dataset.state = 'tickets';
    delete $('game').dataset.story;
    const nav = $('ticketChoices');
    nav.setAttribute('aria-label', ['选择一张票', 'Choose a ticket', '切符を選ぶ'][locale]);
    nav.replaceChildren();
    for (const [index, id] of keys.entries()) {
      const art = tickets[id];
      const ticket = document.createElement('button');
      ticket.type = 'button';
      ticket.className = 'ticket';
      ticket.dataset.story = id;
      ticket.style.setProperty('--ticket-width', (art.width / 360 * 100) + '%');
      ticket.setAttribute('aria-label', labels[id][locale]);
      ticket.setAttribute('aria-keyshortcuts', String(index + 1));
      const image = document.createElement('img');
      image.alt = '';
      image.draggable = false;
      image.width = art.width;
      image.height = art.height;
      image.src = art.src.startsWith('data:') ? art.src : new URL('../' + art.src, location.href).href;
      ticket.append(image);
      ticket.addEventListener('click', () => chooseTicket(id));
      nav.append(ticket);
    }
    $('ticketPanel').hidden = false;
  }

  async function route(resume = false, selected) {
    const token = ++generation;
    cleanup();
    cleanup = () => {};
    $('ticketPanel').hidden = true;
    const hash = location.hash.slice(1);
    let requested = selected || (offline && hash) || query.get('story');
    if (offline && resume && !requested) {
      try { requested = sessionStorage.getItem(lastTicketKey); } catch { /* Optional. */ }
    }
    const journey = Object.hasOwn(routes, requested) ? requested : null;
    if (offline && !journey && (requested === 'tickets' || collection)) {
      showTickets();
      return;
    }
    const key = journey || 'railway';
    const [loadStory, loadEN, loadJA] = routes[key];
    const translated = language === 'en' ? loadEN : language === 'ja' ? loadJA : null;
    try {
      const [story, lines] = await Promise.all([loadStory(), translated ? translated() : null]);
      if (token !== generation) return;
      cleanup = playJourney(key, story, lines?.default, language, returnTickets, resume);
    } catch (error) {
      if (token !== generation) return;
      console.error(error);
      showTickets();
    }
  }

  document.addEventListener('keydown', event => {
    if ($('ticketPanel').hidden || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    if (!/^[1-3]$/.test(event.key)) return;
    const ticket = $('ticketChoices').children[Number(event.key) - 1];
    if (ticket) {
      event.preventDefault();
      ticket.click();
    }
  });
  window.addEventListener('hashchange', () => route());
  route(performance.getEntriesByType('navigation')[0]?.type === 'reload');
}
