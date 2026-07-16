// ─── SearchBar ─────────────────────────────────────────────────
// Handles search form submission and engine badge display.

const ENGINES = {
  google:     { label: 'G', url: 'https://www.google.com/search?q=' },
  bing:       { label: 'B', url: 'https://www.bing.com/search?q=' },
  duckduckgo: { label: 'D', url: 'https://duckduckgo.com/?q=' },
};

export class SearchBar {
  constructor(store) {
    this._store  = store;
    this._form   = document.getElementById('search-form');
    this._input  = document.getElementById('search-input');
    this._badge  = document.getElementById('engine-badge');
  }

  init() {
    this._updateBadge();

    this._form.addEventListener('submit', (e) => {
      e.preventDefault();
      this._search();
    });

    // Press Enter without submit fires keydown
    this._input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this._search();
      }
    });

    // Global keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      const active = document.activeElement;
      const isTyping = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA');

      // '/' focuses search (when not already in an input)
      if (e.key === '/' && !isTyping) {
        e.preventDefault();
        this._input.focus();
        this._input.select();
        return;
      }

      // Ctrl+K or Cmd+K focuses search
      if (e.key === 'k' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        this._input.focus();
        this._input.select();
        return;
      }

      // Escape blurs search
      if (e.key === 'Escape' && document.activeElement === this._input) {
        this._input.blur();
        this._input.value = '';
      }
    });
  }

  updateEngine() {
    this._updateBadge();
  }

  _search() {
    const query = this._input.value.trim();
    if (!query) return;

    // If it looks like a URL, navigate directly
    if (this._looksLikeUrl(query)) {
      const url = /^https?:\/\//i.test(query) ? query : 'https://' + query;
      window.location.href = url;
      return;
    }

    const engine = this._store.getSetting('searchEngine') || 'google';
    const base   = ENGINES[engine]?.url ?? ENGINES.google.url;
    window.location.href = base + encodeURIComponent(query);
  }

  _looksLikeUrl(q) {
    // Has dots and no spaces, or starts with http
    return /^https?:\/\//i.test(q) || (/\./.test(q) && !/\s/.test(q) && q.length > 3);
  }

  _updateBadge() {
    const engine = this._store.getSetting('searchEngine') || 'google';
    this._badge.textContent = ENGINES[engine]?.label ?? 'G';
  }
}
