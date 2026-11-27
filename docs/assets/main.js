(() => {
  'use strict';
  const root = document.documentElement;
  const chinese = root.lang.startsWith('zh');
  const themeButton = document.querySelector('.theme-toggle');
  const updateThemeLabel = () => {
    const dark = root.dataset.theme === 'dark';
    const label = chinese ? (dark ? '切换至浅色模式' : '切换至深色模式') : `Switch to ${dark ? 'light' : 'dark'} theme`;
    themeButton.setAttribute('aria-label', label);
    themeButton.title = label;
  };
  updateThemeLabel();
  themeButton.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = theme;
    try { localStorage.setItem('zz-theme', theme); } catch (_) {}
    updateThemeLabel();
  });

  const navigation = document.getElementById('main-navigation');
  const menuButton = document.querySelector('.menu-toggle');
  const closeMenu = () => {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', chinese ? '打开导航' : 'Open navigation');
  };
  menuButton.addEventListener('click', () => {
    const open = navigation.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', chinese ? (open ? '关闭导航' : '打开导航') : `${open ? 'Close' : 'Open'} navigation`);
  });
  navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  document.addEventListener('click', event => { if (!event.target.closest('.site-header')) closeMenu(); });
  window.matchMedia('(min-width: 1241px)').addEventListener('change', closeMenu);

  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  const papers = [...document.querySelectorAll('.publication')];
  filterButtons.forEach(button => {
    button.querySelector('span').textContent = papers.filter(paper => paper.dataset.kind === button.dataset.filter).length;
  });
  const search = document.getElementById('publication-search');
  const params = new URLSearchParams(location.search);
  let category = ['journal','review','working'].includes(params.get('category')) ? params.get('category') : 'journal';
  search.value = params.get('q') || '';
  const categoryHeadings = chinese ? {journal:'期刊论文', review:'审稿中', working:'工作论文'} : {journal: 'Journal Articles', review: 'Under Review', working: 'Working Papers'};
  const filterPapers = () => {
    document.getElementById('publication-category-heading').textContent = categoryHeadings[category];
    const query = search.value.toLocaleLowerCase().trim();
    let count = 0;
    papers.forEach(paper => {
      const searchable = `${paper.textContent} ${paper.dataset.search || ''}`.toLocaleLowerCase();
      const match = paper.dataset.kind === category && (!query || searchable.includes(query));
      paper.hidden = !match;
      if (match) count++;
    });
    document.getElementById('no-results').hidden = count !== 0;
  };
  document.querySelector('.publication-tools').hidden = false;
  filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
  filterButtons.forEach(button => button.addEventListener('click', () => {
    category = button.dataset.filter;
    filterButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    filterPapers();
  }));
  search.addEventListener('input', filterPapers);
  filterPapers();

  const navLinks = [...navigation.querySelectorAll('a')];
  const sections = navLinks.map(link => document.querySelector(link.getAttribute('href')));
  let scheduled = false;
  const setActiveNavigation = () => {
    const offset = Math.min(180, window.innerHeight * .25);
    let current = sections[0];
    sections.forEach(section => { if (section.getBoundingClientRect().top <= offset) current = section; });
    navLinks.forEach(link => {
      const active = link.getAttribute('href') === `#${current.id}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    scheduled = false;
  };
  window.addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; window.requestAnimationFrame(setActiveNavigation); }
  }, {passive: true});
  setActiveNavigation();
  document.getElementById('copyright-year').textContent = new Date().getFullYear();
})();
