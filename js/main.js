(function () {
  const STORAGE_KEY = 'tpn_theme';

  function setTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }

  function getPreferredTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return 'light';
  }

  function initThemeToggle() {
    const button = document.querySelector('[data-theme-toggle]');
    if (!button) return;

    const initial = getPreferredTheme();
    setTheme(initial);
    button.setAttribute('aria-pressed', initial === 'dark' ? 'true' : 'false');
    button.textContent = initial === 'dark' ? 'Tryb: ciemny' : 'Tryb: jasny';

    button.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const next = isDark ? 'light' : 'dark';
      localStorage.setItem(STORAGE_KEY, next);
      setTheme(next);
      button.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
      button.textContent = next === 'dark' ? 'Tryb: ciemny' : 'Tryb: jasny';
    });
  }

  function slugify(text) {
    return text
      .toLowerCase()
      .trim()
      .replace(/[\s]+/g, '-')
      .replace(/[ąćęłńóśżź]/g, (ch) => ({
        'ą': 'a',
        'ć': 'c',
        'ę': 'e',
        'ł': 'l',
        'ń': 'n',
        'ó': 'o',
        'ś': 's',
        'ż': 'z',
        'ź': 'z'
      }[ch]))
      .replace(/[^a-z0-9\-]/g, '')
      .replace(/\-+/g, '-');
  }

  function ensureHeadingIds(headings) {
    const used = new Set();
    headings.forEach((h) => {
      if (h.id) {
        used.add(h.id);
        return;
      }
      const base = slugify(h.textContent || 'sekcja') || 'sekcja';
      let id = base;
      let i = 2;
      while (used.has(id) || document.getElementById(id)) {
        id = `${base}-${i++}`;
      }
      h.id = id;
      used.add(id);
    });
  }

  function initTOC() {
    const tocRoot = document.querySelector('[data-toc]');
    const contentRoot = document.querySelector('[data-toc-content]');
    if (!tocRoot || !contentRoot) return;

    const headings = Array.from(contentRoot.querySelectorAll('h2, h3'));
    if (headings.length < 2) {
      tocRoot.hidden = true;
      return;
    }

    ensureHeadingIds(headings);

    const list = document.createElement('ol');
    headings.forEach((h) => {
      const li = document.createElement('li');
      if (h.tagName.toLowerCase() === 'h3') {
        li.style.marginLeft = '12px';
      }
      const a = document.createElement('a');
      a.href = `#${h.id}`;
      a.textContent = h.textContent || '';
      li.appendChild(a);
      list.appendChild(li);
    });

    const target = tocRoot.querySelector('[data-toc-list]');
    if (target) {
      target.innerHTML = '';
      target.appendChild(list);
    }
  }

  function initBackToTop() {
    const button = document.querySelector('[data-back-to-top]');
    if (!button) return;

    function update() {
      if (window.scrollY > 500) button.classList.add('show');
      else button.classList.remove('show');
    }

    window.addEventListener('scroll', update, { passive: true });
    update();

    button.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function initAriaCurrent() {
    const current = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('nav.site-nav a').forEach((a) => {
      const href = a.getAttribute('href');
      if (!href) return;
      if (href === current) a.setAttribute('aria-current', 'page');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initTOC();
    initBackToTop();
    initAriaCurrent();
  });
})();
