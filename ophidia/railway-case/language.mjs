import { gameDocumentTitle } from '../../shared/games.mjs';

export const languages = ['zh', 'en', 'ja'];

export function readLanguage() {
  const requested = new URLSearchParams(location.search).get('lang');
  if (languages.includes(requested)) return requested;
  try {
    for (const key of ['umwelt-ophidia-language','isopoda-ui-language-v1']) {
      const saved = localStorage.getItem(key);
      if (languages.includes(saved)) return saved;
    }
  } catch { /* Reading without persistent storage is supported. */ }
  return 'zh';
}

export function setLocale(language, title) {
  const index = languages.indexOf(language);
  document.documentElement.lang = ['zh-CN', 'en', 'ja'][index];
  document.documentElement.dataset.language = language;
  document.title = title || gameDocumentTitle('ophidia', language);
}
