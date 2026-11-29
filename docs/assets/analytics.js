(() => {
  'use strict';

  // Only the published personal homepage contributes to the real GA4 property.
  if (location.protocol !== 'https:' || location.hostname !== 'zzyzhangzhuoye.github.io' ||
      window.zzLanguageRedirecting || window.zzAnalyticsLoaded) return;

  const measurementId = 'G-RTBFN5HEGB';
  if (window['ga-disable-' + measurementId]) return;
  window.zzAnalyticsLoaded = true;

  // Treat the two homepage URLs consistently; omit local search and anchor state.
  const page = new URL(location.href);
  if (page.pathname === '/index.html') page.pathname = '/';
  page.hash = '';
  const campaignKeys = new Set(['utm_source', 'utm_medium', 'utm_campaign',
    'utm_id', 'utm_content', 'utm_term']);
  for (const key of [...page.searchParams.keys()]) {
    if (!campaignKeys.has(key)) page.searchParams.delete(key);
  }

  let referrer = document.referrer;
  try {
    const entry = JSON.parse(sessionStorage.getItem('zz-analytics-referrer') || 'null');
    sessionStorage.removeItem('zz-analytics-referrer');
    const age = entry ? Date.now() - entry.timestamp : -1;
    if (entry && entry.destination === location.pathname && age >= 0 && age < 60000) {
      referrer = entry.referrer;
    }
  } catch (_) { /* Fall back to the browser-provided referrer. */ }
  try {
    const source = new URL(referrer);
    referrer = /^https?:$/.test(source.protocol) ? source.origin + source.pathname : '';
  } catch (_) { referrer = ''; }

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    send_page_view: true,
    page_location: page.href,
    page_referrer: referrer,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  // GA4 measures engagement automatically; no additional timers or duplicate hits.
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.appendChild(tag);
})();
