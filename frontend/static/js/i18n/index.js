(function (global) {
  'use strict';

  const SUPPORTED_LANGUAGES = [
    { code: 'en', native: 'English', dir: 'ltr' },
    { code: 'hi', native: 'हिन्दी', dir: 'ltr' },
    { code: 'te', native: 'తెలుగు', dir: 'ltr' },
    { code: 'ta', native: 'தமிழ்', dir: 'ltr' },
    { code: 'kn', native: 'ಕನ್ನಡ', dir: 'ltr' },
    { code: 'ml', native: 'മലയാളം', dir: 'ltr' },
    { code: 'bn', native: 'বাংলা', dir: 'ltr' },
    { code: 'mr', native: 'मराठी', dir: 'ltr' },
    { code: 'gu', native: 'ગુજરાતી', dir: 'ltr' },
    { code: 'pa', native: 'ਪੰਜਾਬੀ', dir: 'ltr' },
    { code: 'or', native: 'ଓଡ଼ିଆ', dir: 'ltr' },
    { code: 'as', native: 'অসমীয়া', dir: 'ltr' },
    { code: 'ur', native: 'اردو', dir: 'rtl' }
  ];

  const LOCALES = (global.UDYAMSETU_LOCALES = global.UDYAMSETU_LOCALES || {});
  const GUEST_LANG_KEY = 'udyamsetu_guest_lang';

  let currentLang = (() => {
    try {
      const saved = localStorage.getItem(GUEST_LANG_KEY);
      if (saved && SUPPORTED_LANGUAGES.some(l => l.code === saved)) return saved;
    } catch (_) {}
    return 'en';
  })();

  function getLangMeta(code) {
    return SUPPORTED_LANGUAGES.find(l => l.code === code) || SUPPORTED_LANGUAGES[0];
  }

  function applyDocumentDirection(code) {
    const meta = getLangMeta(code);
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
  }

  function setLanguage(code, persistGuest = true) {
    const meta = getLangMeta(code);
    currentLang = meta.code;
    applyDocumentDirection(currentLang);
    if (persistGuest) {
      try { localStorage.setItem(GUEST_LANG_KEY, currentLang); } catch (_) {}
    }
    return currentLang;
  }

  function getLanguage() {
    return currentLang;
  }

  function t(key, params) {
    const dict = LOCALES[currentLang] || LOCALES.en || {};
    const fallback = LOCALES.en || {};
    let str = dict[key] !== undefined ? dict[key] : (fallback[key] !== undefined ? fallback[key] : key);
    if (params && typeof str === 'string') {
      Object.keys(params).forEach(k => {
        str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), String(params[k]));
      });
    }
    return str;
  }

  function tStatus(status) {
    return t('status.' + status) !== ('status.' + status) ? t('status.' + status) : status;
  }

  function tRole(role) {
    return t('role.' + role) !== ('role.' + role) ? t('role.' + role) : role;
  }

  applyDocumentDirection(currentLang);

  global.UdyamI18n = {
    SUPPORTED_LANGUAGES,
    LOCALES,
    getLanguage,
    setLanguage,
    getLangMeta,
    applyDocumentDirection,
    t,
    tStatus,
    tRole
  };
})(window);
