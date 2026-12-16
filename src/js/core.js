/* Public Figures — shared UI, formatting, fetch, and SVG helpers */

export const DATA_BASE = 'https://data.inthegame.blog';

export function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function fmtInt(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return '—';
  return Math.round(Number(n)).toLocaleString('en-AU');
}

export function fmtDec(n, digits = 1) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return '—';
  return Number(n).toLocaleString('en-AU', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function fmtPct(n, digits = 1) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return '—';
  return `${fmtDec(n, digits)}%`;
}

export function fmtAud(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return '—';
  const v = Number(n);
  const abs = Math.abs(v);
  const sign = v < 0 ? '-' : '';
  if (abs >= 1e9) return `${sign}A$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}A$${(abs / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${sign}A$${Math.round(abs).toLocaleString('en-AU')}`;
  return `${sign}A$${abs.toFixed(0)}`;
}

export function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
  return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
}

export async function fetchJson(path) {
  const url = path.startsWith('http') ? path : `${DATA_BASE}/${path.replace(/^\//, '')}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
  return res.json();
}

export function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

export function initChrome() {
  if (document.documentElement.dataset.chromeReady) return;
  document.documentElement.dataset.chromeReady = '1';
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    const syncLabel = () => {
      const dark = document.documentElement.dataset.theme === 'dark';
      themeBtn.textContent = dark ? 'Paper' : 'Dark';
      themeBtn.setAttribute('aria-pressed', String(dark));
    };
    syncLabel();
    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('publicfigures-theme', next); } catch (_) {}
      syncLabel();
    });
  }

  const navBtn = document.getElementById('nav-toggle');
  const nav = document.getElementById('mast-nav');
  if (navBtn && nav) {
    navBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      navBtn.setAttribute('aria-expanded', String(open));
    });
  }

  // Dropdown section menus (click/tap toggle + Escape & outside-click dismissal)
  const dropItems = Array.from(document.querySelectorAll('.nav-item.has-drop'));
  const closeAllDrops = (except = null) => {
    for (const item of dropItems) {
      if (item === except) continue;
      item.classList.remove('is-open');
      item.querySelector('.nav-top-btn')?.setAttribute('aria-expanded', 'false');
    }
  };
  for (const item of dropItems) {
    const btn = item.querySelector('.nav-top-btn');
    if (!btn) continue;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !item.classList.contains('is-open');
      closeAllDrops(item);
      item.classList.toggle('is-open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  }
  document.addEventListener('click', (e) => {
    if (!e.target?.closest?.('.nav-item.has-drop')) closeAllDrops();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllDrops();
  });

  // Keep sticky table column headers aligned cleanly beneath the sticky masthead
  const mast = document.querySelector('.masthead');
  const syncMastHeight = () => {
    if (mast) {
      document.documentElement.style.setProperty('--masthead-h', `${Math.round(mast.getBoundingClientRect().height)}px`);
    }
  };
  syncMastHeight();
  window.addEventListener('resize', syncMastHeight, { passive: true });
  if (mast && typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(syncMastHeight).observe(mast);
  }

  initTooltips();
}

export function initTooltips() {
  if (document.getElementById('or-tip')) return;
  const tip = document.createElement('div');
  tip.id = 'or-tip';
  tip.className = 'or-tip';
  tip.setAttribute('role', 'tooltip');
  document.body.appendChild(tip);

  let activeEl = null;
  const show = (el) => {
    const text = el.getAttribute('data-tip');
    if (!text) return;
    activeEl = el;
    const explicitTitle = el.getAttribute('data-tip-title');
    const autoTitle =
      explicitTitle ||
      (el.tagName === 'TH' || el.classList.contains('or-term') || el.classList.contains('ql-scope-tag')
        ? el.textContent.replace(/[▲▼]/g, '').trim().slice(0, 44)
        : '');
    tip.innerHTML = autoTitle
      ? `<div class="or-tip-k">${esc(autoTitle)}</div><div class="or-tip-b">${esc(text)}</div>`
      : `<div class="or-tip-b">${esc(text)}</div>`;
    tip.classList.remove('is-below');
    tip.classList.add('is-on');
    const r = el.getBoundingClientRect();
    const tw = tip.offsetWidth || 270;
    const th = tip.offsetHeight || 56;
    let left = r.left + r.width / 2 - tw / 2;
    left = Math.max(10, Math.min(window.innerWidth - tw - 10, left));
    let top = r.top - th - 12;
    let below = false;
    if (top < 10) {
      top = r.bottom + 12;
      below = true;
    }
    tip.classList.toggle('is-below', below);
    const arrowLeft = Math.max(16, Math.min(tw - 16, r.left + r.width / 2 - left));
    tip.style.setProperty('--tip-arrow-x', `${arrowLeft}px`);
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  };
  const hide = () => {
    activeEl = null;
    tip.classList.remove('is-on');
  };

  document.addEventListener('mouseover', (e) => {
    const target = e.target?.closest?.('[data-tip]');
    if (target) show(target);
    else if (activeEl) hide();
  });
  document.addEventListener('mouseout', (e) => {
    if (activeEl && !e.relatedTarget?.closest?.('[data-tip]')) hide();
  });
  document.addEventListener('focusin', (e) => {
    const target = e.target?.closest?.('[data-tip]');
    if (target) show(target);
  });
  document.addEventListener('focusout', () => hide());
  window.addEventListener('scroll', hide, { passive: true });
}

export function initTabs(container = document, onSelect = null) {
  const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
  if (!tabs.length) return;
  const activate = (tab) => {
    const targetId = tab.getAttribute('aria-controls');
    for (const t of tabs) {
      const active = t === tab;
      t.setAttribute('aria-selected', String(active));
      const p = document.getElementById(t.getAttribute('aria-controls'));
      if (p) p.hidden = !active;
    }
    if (onSelect) onSelect(targetId, tab);
  };
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      activate(tab);
      const slug = tab.dataset.tab;
      if (slug) {
        try {
          window.history.replaceState(null, '', `${location.pathname}${location.search}#${slug}`);
        } catch (_) {}
      }
    });
  }
  const applyHash = () => {
    const hash = location.hash.replace(/^#/, '');
    if (!hash) return;
    const match = tabs.find((t) => t.dataset.tab === hash || t.getAttribute('aria-controls') === hash);
    if (match) activate(match);
  };
  applyHash();
  window.addEventListener('hashchange', applyHash);
}

export function sortBy(rows, key, dir = 'desc') {
  const mult = dir === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const va = a?.[key];
    const vb = b?.[key];
    if (va === null || va === undefined || va === '') return 1;
    if (vb === null || vb === undefined || vb === '') return -1;
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * mult;
    return String(va).localeCompare(String(vb), 'en-AU') * mult;
  });
}

export function bindSortHeaders(tableEl, state, onChange) {
  const ths = tableEl.querySelectorAll('thead th[data-sort]');
  const paint = () => {
    ths.forEach((th) => {
      const k = th.dataset.sort;
      const base = th.dataset.label || th.textContent.replace(/[▲▼]\s*$/, '').trim();
      th.dataset.label = base;
      if (k === state.sortKey) {
        th.textContent = `${base} ${state.sortDir === 'asc' ? '▲' : '▼'}`;
        th.setAttribute('aria-sort', state.sortDir === 'asc' ? 'ascending' : 'descending');
      } else {
        th.textContent = base;
        th.removeAttribute('aria-sort');
      }
    });
  };
  ths.forEach((th) => {
    th.classList.add('is-sortable');
    th.addEventListener('click', () => {
      const k = th.dataset.sort;
      if (state.sortKey === k) {
        state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortKey = k;
        state.sortDir = th.dataset.defaultDir || 'desc';
      }
      paint();
      onChange();
    });
  });
  paint();
}

/* Boot shared masthead controls automatically on every page */
initChrome();
