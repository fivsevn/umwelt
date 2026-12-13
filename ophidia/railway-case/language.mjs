import { gameDocumentTitle } from '../../shared/games.mjs';

export const languages = ['zh', 'en', 'ja'];

// Keep preferences intact while the new dialogue is available only in Chinese.
const availableLanguages = ['zh'];

export function readLanguage() {
  if (availableLanguages.length === 1) return availableLanguages[0];
  const requested = new URLSearchParams(location.search).get('lang');
  if (availableLanguages.includes(requested)) return requested;
  try {
    for (const key of ['umwelt-ophidia-language','isopoda-ui-language-v1']) {
      const saved = localStorage.getItem(key);
      if (availableLanguages.includes(saved)) return saved;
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
