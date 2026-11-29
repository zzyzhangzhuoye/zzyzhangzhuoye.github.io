(() => {
  'use strict';
  // Keep direct Chinese links explicit; a fresh visit uses the saved preference.
  try {
    const url = new URL(location.href);
    const requested = url.searchParams.get('lang');
    const current = document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
    const explicit = requested === 'en' || requested === 'zh';
    const chosen = explicit ? requested : current === 'zh' ? 'zh' : localStorage.getItem('zz-language') || 'en';
    if (explicit || current === 'zh') localStorage.setItem('zz-language', chosen);
    if (chosen !== current) {
      const target = new URL(chosen === 'zh' ? 'zh.html' : 'index.html', url);
      target.search = url.search;
      target.searchParams.set('lang', chosen);
      target.hash = url.hash;
      // Count only the destination page and retain its original traffic source.
      window.zzLanguageRedirecting = true;
      try {
        sessionStorage.setItem('zz-analytics-referrer', JSON.stringify({
          referrer: document.referrer,
          destination: target.pathname,
          timestamp: Date.now()
        }));
      } catch (_) { /* Language switching also works without session storage. */ }
      location.replace(target.href);
    }
  } catch (_) { /* Both static language pages remain usable without storage. */ }
})();
