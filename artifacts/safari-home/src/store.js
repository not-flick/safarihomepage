// ─── Store ─────────────────────────────────────────────────────
// Manages all persistent state via localStorage.

const KEY = 'safari-home';

const DEFAULTS = {
  favorites: [
    { id: '1', title: 'Google',    url: 'https://google.com',    favicon: 'https://www.google.com/s2/favicons?domain=google.com&sz=64',    order: 0 },
    { id: '2', title: 'GitHub',    url: 'https://github.com',    favicon: 'https://www.google.com/s2/favicons?domain=github.com&sz=64',    order: 1 },
    { id: '3', title: 'YouTube',   url: 'https://youtube.com',   favicon: 'https://www.google.com/s2/favicons?domain=youtube.com&sz=64',   order: 2 },
    { id: '4', title: 'Reddit',    url: 'https://reddit.com',    favicon: 'https://www.google.com/s2/favicons?domain=reddit.com&sz=64',    order: 3 },
    { id: '5', title: 'Wikipedia', url: 'https://wikipedia.org', favicon: 'https://www.google.com/s2/favicons?domain=wikipedia.org&sz=64', order: 4 },
    { id: '6', title: 'X',         url: 'https://x.com',         favicon: 'https://www.google.com/s2/favicons?domain=x.com&sz=64',         order: 5 },
  ],
  settings: {
    wallpaper: 'gradient-1',
    wallpaperCustom: null,
    blur: 20,
    accentColor: '#0a84ff',
    searchEngine: 'google',
  },
};

export class Store {
  constructor() {
    this._data = this._load();
  }

  // ── Private ──────────────────────────────────────────────────

  _load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return this._deepClone(DEFAULTS);
      const parsed = JSON.parse(raw);
      // Merge so new default keys are always present
      return {
        favorites: parsed.favorites ?? this._deepClone(DEFAULTS.favorites),
        settings: { ...DEFAULTS.settings, ...(parsed.settings ?? {}) },
      };
    } catch {
      return this._deepClone(DEFAULTS);
    }
  }

  _save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this._data));
    } catch (e) {
      console.warn('Store: failed to persist data', e);
    }
  }

  _deepClone(val) {
    return JSON.parse(JSON.stringify(val));
  }

  _generateId() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }

  // ── Favorites ─────────────────────────────────────────────────

  getFavorites() {
    return [...this._data.favorites].sort((a, b) => a.order - b.order);
  }

  addFavorite({ title, url, favicon }) {
    const orders = this._data.favorites.map(f => f.order);
    const maxOrder = orders.length ? Math.max(...orders) : -1;
    const entry = {
      id: this._generateId(),
      title: title.trim(),
      url: this._normalizeUrl(url),
      favicon,
      order: maxOrder + 1,
    };
    this._data.favorites.push(entry);
    this._save();
    return entry;
  }

  updateFavorite(id, fields) {
    const idx = this._data.favorites.findIndex(f => f.id === id);
    if (idx === -1) return;
    this._data.favorites[idx] = { ...this._data.favorites[idx], ...fields };
    this._save();
  }

  deleteFavorite(id) {
    this._data.favorites = this._data.favorites.filter(f => f.id !== id);
    this._save();
  }

  reorderFavorites(orderedIds) {
    orderedIds.forEach((id, index) => {
      const fav = this._data.favorites.find(f => f.id === id);
      if (fav) fav.order = index;
    });
    this._save();
  }

  // ── Settings ──────────────────────────────────────────────────

  getSetting(key) {
    return this._data.settings[key];
  }

  setSetting(key, value) {
    this._data.settings[key] = value;
    this._save();
  }

  getSettings() {
    return { ...this._data.settings };
  }

  // ── Export / Import / Reset ───────────────────────────────────

  exportData() {
    return this._deepClone(this._data);
  }

  importData(data) {
    if (!data || typeof data !== 'object') throw new Error('Invalid data');
    this._data = {
      favorites: Array.isArray(data.favorites) ? data.favorites : this._deepClone(DEFAULTS.favorites),
      settings: { ...DEFAULTS.settings, ...(data.settings ?? {}) },
    };
    this._save();
  }

  reset() {
    this._data = this._deepClone(DEFAULTS);
    this._save();
  }

  // ── Helpers ───────────────────────────────────────────────────

  _normalizeUrl(url) {
    url = url.trim();
    if (!url) return '';
    if (!/^https?:\/\//i.test(url)) {
      url = 'https://' + url;
    }
    return url;
  }

  static getFaviconUrl(url) {
    try {
      const domain = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
    } catch {
      return '';
    }
  }
}
