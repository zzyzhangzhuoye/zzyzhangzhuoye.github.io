(() => {
  'use strict';
  const lang = document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
  const anchors = [...document.querySelectorAll('main section, .publication, .timeline-item, .news-item, .talk-list > li, .conference-list > li, .project-item, .award-list > li')];
  const details = [...document.querySelectorAll('details')];
  document.querySelectorAll('[data-language]').forEach(link => {
    link.addEventListener('click', event => {
      // Preserve normal new-tab and keyboard-modifier behavior.
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const target = link.dataset.language;
      if (target === lang) { event.preventDefault(); return; }
      const header = document.querySelector('.site-header').getBoundingClientRect().height + 16;
      const visible = anchors.map((el,index) => ({el,index,rect:el.getBoundingClientRect()}))
        .filter(item => item.rect.height > 0 && item.rect.bottom > header);
      const anchor = visible.sort((a,b) => Math.abs(a.rect.top-header)-Math.abs(b.rect.top-header))[0];
      const url = new URL(link.getAttribute('href'), location.href);
      const category = document.querySelector('[data-filter][aria-pressed="true"]')?.dataset.filter || 'journal';
      const query = document.getElementById('publication-search').value;
      if (category !== 'journal') url.searchParams.set('category', category);
      if (query) url.searchParams.set('q', query);
      const section = anchor?.el.closest('section');
      url.hash = section ? section.id : location.hash;
      link.href = url.href;
      try {
        localStorage.setItem('zz-language',target);
        sessionStorage.setItem('zz-language-position',JSON.stringify({target,anchor:anchor?.index,top:anchor?.rect.top,open:details.map(el=>el.open)}));
      } catch (_) {}
    });
  });
  let position;
  try {
    position = JSON.parse(sessionStorage.getItem('zz-language-position') || 'null');
    if (position?.target === lang) sessionStorage.removeItem('zz-language-position');
  } catch (_) {}
  if (position?.target === lang) {
    details.forEach((el,index)=>{ el.open = Boolean(position.open?.[index]); });
    const restore = () => {
      const anchor=anchors[position.anchor];
      if (!anchor || anchor.hidden) return;
      const top=anchor.getBoundingClientRect().top+window.scrollY-(Number(position.top)||0);
      const saved=document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior='auto';
      window.scrollTo({top,behavior:'auto'});
      document.documentElement.style.scrollBehavior=saved;
    };
    const ready=()=>Promise.resolve(document.fonts?.ready).then(()=>requestAnimationFrame(restore));
    if(document.readyState==='complete') ready(); else window.addEventListener('load',ready,{once:true});
  }
})();
