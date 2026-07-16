// Safari Homepage — script.js
// Pure vanilla JS, no frameworks, no build tools.
// All classes are defined in dependency order so this file works as a plain <script>.

// ─── Store ─────────────────────────────────────────────────────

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

class Store {
  constructor() {
    this._data = this._load();
  }

  _load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return this._deepClone(DEFAULTS);
      const parsed = JSON.parse(raw);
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

  _deepClone(val) { return JSON.parse(JSON.stringify(val)); }

  _generateId() { return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`; }

  getFavorites() {
    return [...this._data.favorites].sort((a, b) => a.order - b.order);
  }

  addFavorite({ title, url, favicon }) {
    const orders = this._data.favorites.map(f => f.order);
    const maxOrder = orders.length ? Math.max(...orders) : -1;
    const entry = { id: this._generateId(), title: title.trim(), url: this._normalizeUrl(url), favicon, order: maxOrder + 1 };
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

  getSetting(key) { return this._data.settings[key]; }

  setSetting(key, value) {
    this._data.settings[key] = value;
    this._save();
  }

  getSettings() { return { ...this._data.settings }; }

  exportData() { return this._deepClone(this._data); }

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

  _normalizeUrl(url) {
    url = url.trim();
    if (!url) return '';
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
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

// ─── Clock ─────────────────────────────────────────────────────

const DAYS   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];

class Clock {
  constructor() {
    this._clockEl = document.getElementById('clock');
    this._dateEl  = document.getElementById('date-display');
    this._timer   = null;
  }

  start() {
    this._tick();
    const now   = new Date();
    const delay = 1000 - now.getMilliseconds();
    setTimeout(() => {
      this._tick();
      this._timer = setInterval(() => this._tick(), 1000);
    }, delay);
  }

  stop() {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
  }

  _tick() {
    const now     = new Date();
    const timeStr = `${this._pad(now.getHours())}:${this._pad(now.getMinutes())}`;
    const dateStr = `${DAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`;
    if (this._clockEl.textContent !== timeStr) this._clockEl.textContent = timeStr;
    if (this._dateEl.textContent  !== dateStr) this._dateEl.textContent  = dateStr;
  }

  _pad(n) { return String(n).padStart(2, '0'); }
}

// ─── Modal ─────────────────────────────────────────────────────

class Modal {
  constructor() {
    this._el       = document.getElementById('modal');
    this._title    = document.getElementById('modal-title');
    this._urlField = document.getElementById('modal-url-field');
    this._urlInput = document.getElementById('modal-url');
    this._nameInput= document.getElementById('modal-name');
    this._confirm  = document.getElementById('modal-confirm');
    this._cancel   = document.getElementById('modal-cancel');
    this._close    = document.getElementById('modal-close');
    this._backdrop = this._el.querySelector('.modal-backdrop');
    this._resolveFn = null;

    this._cancel.addEventListener('click',   () => this._dismiss());
    this._close.addEventListener('click',    () => this._dismiss());
    this._backdrop.addEventListener('click', () => this._dismiss());
    this._confirm.addEventListener('click',  () => this._submit());

    this._el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this._dismiss();
      if (e.key === 'Enter')  this._submit();
    });

    this._urlInput.addEventListener('blur', () => {
      if (!this._nameInput.value.trim() && this._urlInput.value.trim()) {
        try {
          const url    = this._normalizeUrl(this._urlInput.value.trim());
          const domain = new URL(url).hostname.replace(/^www\./, '');
          const name   = domain.split('.')[0];
          this._nameInput.value = name.charAt(0).toUpperCase() + name.slice(1);
        } catch { /* ignore */ }
      }
    });
  }

  showAdd() {
    this._title.textContent   = 'Add Favorite';
    this._confirm.textContent = 'Add';
    this._urlField.classList.remove('hidden');
    this._urlInput.value  = '';
    this._nameInput.value = '';
    return this._open(() => this._urlInput.focus());
  }

  showRename(currentName) {
    this._title.textContent   = 'Rename';
    this._confirm.textContent = 'Save';
    this._urlField.classList.add('hidden');
    this._urlInput.value  = '';
    this._nameInput.value = currentName;
    return this._open(() => { this._nameInput.focus(); this._nameInput.select(); });
  }

  _open(focusFn) {
    this._el.classList.remove('hidden');
    requestAnimationFrame(() => focusFn?.());
    return new Promise(resolve => { this._resolveFn = resolve; });
  }

  _closeEl() { this._el.classList.add('hidden'); }

  _dismiss() {
    this._closeEl();
    this._resolveFn?.(null);
    this._resolveFn = null;
  }

  _submit() {
    const name = this._nameInput.value.trim();
    if (!name) {
      this._nameInput.focus();
      this._nameInput.style.borderColor = '#ff453a';
      setTimeout(() => this._nameInput.style.borderColor = '', 1200);
      return;
    }
    if (!this._urlField.classList.contains('hidden')) {
      const rawUrl = this._urlInput.value.trim();
      if (!rawUrl) {
        this._urlInput.focus();
        this._urlInput.style.borderColor = '#ff453a';
        setTimeout(() => this._urlInput.style.borderColor = '', 1200);
        return;
      }
      this._closeEl();
      this._resolveFn?.({ title: name, url: this._normalizeUrl(rawUrl) });
    } else {
      this._closeEl();
      this._resolveFn?.(name);
    }
    this._resolveFn = null;
  }

  _normalizeUrl(url) {
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    return url;
  }
}

// ─── ContextMenu ───────────────────────────────────────────────

class ContextMenu {
  constructor() {
    this._el       = document.getElementById('context-menu');
    this._targetId = null;
    this._actionCb = null;

    this._el.querySelectorAll('.ctx-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        this.hide();
        this._actionCb?.(action, this._targetId);
      });
    });

    window.addEventListener('scroll', () => this.hide(), { passive: true });
  }

  show(x, y, favId) {
    this._targetId = favId;
    this._el.classList.remove('hidden');
    this._el.style.top  = '-9999px';
    this._el.style.left = '-9999px';

    requestAnimationFrame(() => {
      const rect   = this._el.getBoundingClientRect();
      const margin = 8;
      let left = x, top = y;
      if (left + rect.width  + margin > window.innerWidth)  left = window.innerWidth  - rect.width  - margin;
      if (top  + rect.height + margin > window.innerHeight) top  = window.innerHeight - rect.height - margin;
      if (left < margin) left = margin;
      if (top  < margin) top  = margin;
      this._el.style.left = `${left}px`;
      this._el.style.top  = `${top}px`;
    });
  }

  hide() { this._el.classList.add('hidden'); this._targetId = null; }

  onAction(fn) { this._actionCb = fn; }
}

// ─── SearchBar ─────────────────────────────────────────────────

const SEARCH_ENGINES = {
  google:     { label: 'G', url: 'https://www.google.com/search?q=' },
  bing:       { label: 'B', url: 'https://www.bing.com/search?q=' },
  duckduckgo: { label: 'D', url: 'https://duckduckgo.com/?q=' },
};

class SearchBar {
  constructor(store) {
    this._store = store;
    this._form  = document.getElementById('search-form');
    this._input = document.getElementById('search-input');
    this._badge = document.getElementById('engine-badge');
  }

  init() {
    this._updateBadge();
    this._form.addEventListener('submit', (e) => { e.preventDefault(); this._search(); });
    this._input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); this._search(); } });

    document.addEventListener('keydown', (e) => {
      const isTyping = document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA');
      if (e.key === '/' && !isTyping) { e.preventDefault(); this._input.focus(); this._input.select(); return; }
      if (e.key === 'k' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this._input.focus(); this._input.select(); return; }
      if (e.key === 'Escape' && document.activeElement === this._input) { this._input.blur(); this._input.value = ''; }
    });
  }

  updateEngine() { this._updateBadge(); }

  _search() {
    const query = this._input.value.trim();
    if (!query) return;
    if (/^https?:\/\//i.test(query) || (/\./.test(query) && !/\s/.test(query) && query.length > 3)) {
      window.location.href = /^https?:\/\//i.test(query) ? query : 'https://' + query;
      return;
    }
    const engine = this._store.getSetting('searchEngine') || 'google';
    window.location.href = (SEARCH_ENGINES[engine]?.url ?? SEARCH_ENGINES.google.url) + encodeURIComponent(query);
  }

  _updateBadge() {
    const engine = this._store.getSetting('searchEngine') || 'google';
    this._badge.textContent = SEARCH_ENGINES[engine]?.label ?? 'G';
  }
}

// ─── WallpaperManager ──────────────────────────────────────────

const WALLPAPERS = [
  { id: 'gradient-1', name: 'Deep Space', css: 'linear-gradient(160deg, #04000f 0%, #0d0030 35%, #000d30 65%, #001520 100%)' },
  { id: 'gradient-2', name: 'Aurora',     css: 'linear-gradient(155deg, #010f07 0%, #002b15 28%, #001835 55%, #15003a 82%, #050010 100%)' },
  { id: 'gradient-3', name: 'Dusk',       css: 'linear-gradient(160deg, #100005 0%, #380010 30%, #3a0d00 58%, #120400 100%)' },
  { id: 'gradient-4', name: 'Midnight',   css: 'linear-gradient(160deg, #060607 0%, #10101f 50%, #08080f 100%)' },
  { id: 'gradient-5', name: 'Ocean',      css: 'linear-gradient(155deg, #000810 0%, #001230 35%, #003050 65%, #00152a 100%)' },
  { id: 'gradient-6', name: 'Forest',     css: 'linear-gradient(155deg, #010803 0%, #001a08 40%, #003010 70%, #000d04 100%)' },
];

class WallpaperManager {
  constructor(store) {
    this._store = store;
    this._el    = document.getElementById('wallpaper');
  }

  apply() {
    const id   = this._store.getSetting('wallpaper');
    const blur = this._store.getSetting('blur') ?? 0;
    if (id === 'custom') {
      const dataUrl = this._store.getSetting('wallpaperCustom');
      if (dataUrl) {
        this._el.style.background = 'none';
        this._el.style.backgroundImage    = `url(${dataUrl})`;
        this._el.style.backgroundSize     = 'cover';
        this._el.style.backgroundPosition = 'center';
      } else {
        this._applyGradient(WALLPAPERS[0]);
      }
    } else {
      this._applyGradient(WALLPAPERS.find(w => w.id === id) ?? WALLPAPERS[0]);
    }
    this._applyBlur(blur);
  }

  setGradient(id) { this._store.setSetting('wallpaper', id); this.apply(); }

  async setCustomImage(file) {
    const dataUrl = await this._fileToDataUrl(file);
    this._store.setSetting('wallpaper', 'custom');
    this._store.setSetting('wallpaperCustom', dataUrl);
    this.apply();
  }

  setBlur(amount) { this._store.setSetting('blur', amount); this._applyBlur(amount); }

  getActiveId() { return this._store.getSetting('wallpaper') ?? 'gradient-1'; }

  _applyGradient(wp) { this._el.style.backgroundImage = 'none'; this._el.style.background = wp.css; }

  _applyBlur(amount) {
    document.documentElement.style.setProperty('--wallpaper-blur', `${amount}px`);
    if (this._store.getSetting('wallpaper') === 'custom') {
      this._el.style.filter    = amount > 0 ? `blur(${amount * 0.25}px)` : 'none';
      this._el.style.transform = amount > 0 ? 'scale(1.05)' : 'scale(1)';
    } else {
      this._el.style.filter    = 'none';
      this._el.style.transform = 'none';
    }
  }

  _fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload  = e => resolve(e.target.result);
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }
}

// ─── DataManager ───────────────────────────────────────────────

class DataManager {
  constructor(store, favorites, wallpaper) {
    this._store     = store;
    this._favorites = favorites;
    this._wallpaper = wallpaper;
  }

  exportData() {
    const json = JSON.stringify(this._store.exportData(), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `safari-home-backup-${this._dateStamp()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async importData(file) {
    const data = JSON.parse(await file.text());
    this._store.importData(data);
    this._favorites.render();
    this._wallpaper.apply();
  }

  reset() {
    if (!confirm('Reset all settings and favorites? This cannot be undone.')) return;
    this._store.reset();
    this._favorites.render();
    this._wallpaper.apply();
  }

  _dateStamp() {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  }
}

// ─── Settings ──────────────────────────────────────────────────

const ACCENT_COLORS = ['#0a84ff','#30d158','#bf5af2','#ff9f0a','#ff375f','#5ac8fa','#ffd60a','#ac8e68'];

const ENGINE_LABELS = { google: 'Google', bing: 'Bing', duckduckgo: 'DuckDuckGo' };

class Settings {
  constructor(store, wallpaper, dataManager, searchBar) {
    this._store       = store;
    this._wallpaper   = wallpaper;
    this._dataManager = dataManager;
    this._searchBar   = searchBar;

    this._panel      = document.getElementById('settings-panel');
    this._overlay    = document.getElementById('panel-overlay');
    this._openBtn    = document.getElementById('settings-btn');
    this._closeBtn   = document.getElementById('settings-close');
    this._blurSlider = document.getElementById('blur-slider');
    this._blurValue  = document.getElementById('blur-value');
    this._wpGrid     = document.getElementById('wallpaper-grid');
    this._accentGrid = document.getElementById('accent-grid');
    this._engineGrid = document.getElementById('engine-grid');
    this._wpUpload    = document.getElementById('wallpaper-upload');
    this._exportBtn   = document.getElementById('export-btn');
    this._importBtn   = document.getElementById('import-btn');
    this._importInput = document.getElementById('import-input');
    this._resetBtn    = document.getElementById('reset-btn');
  }

  init() {
    this._buildWallpaperGrid();
    this._buildAccentGrid();
    this._buildEngineGrid();
    this._syncBlur();
    this._bindEvents();
    this._applyAccent(this._store.getSetting('accentColor') || '#0a84ff');
  }

  open() {
    this._panel.setAttribute('aria-hidden', 'false');
    this._overlay.classList.remove('hidden');
    this._openBtn.classList.add('active');
    this._syncWallpaperGrid();
    this._syncAccentGrid();
    this._syncEngineGrid();
    this._syncBlur();
  }

  close() {
    this._panel.setAttribute('aria-hidden', 'true');
    this._overlay.classList.add('hidden');
    this._openBtn.classList.remove('active');
  }

  isOpen() { return this._panel.getAttribute('aria-hidden') === 'false'; }

  _buildWallpaperGrid() {
    this._wpGrid.innerHTML = '';
    WALLPAPERS.forEach(wp => {
      const btn = document.createElement('button');
      btn.className = 'wp-thumb';
      btn.dataset.id = wp.id;
      btn.title = wp.name;
      btn.style.background = wp.css;
      btn.setAttribute('aria-label', wp.name);
      btn.addEventListener('click', () => { this._wallpaper.setGradient(wp.id); this._syncWallpaperGrid(); });
      this._wpGrid.appendChild(btn);
    });
  }

  _buildAccentGrid() {
    this._accentGrid.innerHTML = '';
    ACCENT_COLORS.forEach(color => {
      const btn = document.createElement('button');
      btn.className = 'accent-swatch';
      btn.dataset.color = color;
      btn.title = color;
      btn.style.background = color;
      btn.setAttribute('aria-label', `Accent: ${color}`);
      btn.addEventListener('click', () => { this._store.setSetting('accentColor', color); this._applyAccent(color); this._syncAccentGrid(); });
      this._accentGrid.appendChild(btn);
    });
  }

  _buildEngineGrid() {
    this._engineGrid.innerHTML = '';
    Object.entries(ENGINE_LABELS).forEach(([key, label]) => {
      const btn = document.createElement('button');
      btn.className = 'engine-btn';
      btn.dataset.engine = key;
      btn.textContent = label;
      btn.addEventListener('click', () => { this._store.setSetting('searchEngine', key); this._syncEngineGrid(); this._searchBar?.updateEngine(); });
      this._engineGrid.appendChild(btn);
    });
  }

  _syncWallpaperGrid() {
    const active = this._wallpaper.getActiveId();
    this._wpGrid.querySelectorAll('.wp-thumb').forEach(el => el.classList.toggle('selected', el.dataset.id === active));
  }

  _syncAccentGrid() {
    const active = this._store.getSetting('accentColor') || '#0a84ff';
    this._accentGrid.querySelectorAll('.accent-swatch').forEach(el => el.classList.toggle('selected', el.dataset.color === active));
  }

  _syncEngineGrid() {
    const active = this._store.getSetting('searchEngine') || 'google';
    this._engineGrid.querySelectorAll('.engine-btn').forEach(el => el.classList.toggle('selected', el.dataset.engine === active));
  }

  _syncBlur() {
    const blur = this._store.getSetting('blur') ?? 20;
    this._blurSlider.value = blur;
    this._blurValue.textContent = blur;
  }

  _applyAccent(color) { document.documentElement.style.setProperty('--accent', color); }

  _bindEvents() {
    this._openBtn.addEventListener('click', () => this.isOpen() ? this.close() : this.open());
    this._closeBtn.addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', () => this.close());

    this._blurSlider.addEventListener('input', () => {
      const val = parseInt(this._blurSlider.value, 10);
      this._blurValue.textContent = val;
      this._wallpaper.setBlur(val);
    });

    this._wpUpload.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      await this._wallpaper.setCustomImage(file);
      this._syncWallpaperGrid();
      e.target.value = '';
    });

    this._exportBtn.addEventListener('click', () => this._dataManager.exportData());
    this._importBtn.addEventListener('click', () => this._importInput.click());

    this._importInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        await this._dataManager.importData(file);
        this._syncWallpaperGrid(); this._syncAccentGrid(); this._syncEngineGrid(); this._syncBlur();
        this._applyAccent(this._store.getSetting('accentColor') || '#0a84ff');
        this._searchBar?.updateEngine();
      } catch { alert('Failed to import — invalid file.'); }
      e.target.value = '';
    });

    this._resetBtn.addEventListener('click', () => {
      this._dataManager.reset();
      this._syncWallpaperGrid(); this._syncAccentGrid(); this._syncEngineGrid(); this._syncBlur();
      this._applyAccent('#0a84ff');
      this._searchBar?.updateEngine();
      this.close();
    });
  }
}

// ─── Favorites ─────────────────────────────────────────────────

const FALLBACK_ICON = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`
)}`;

class Favorites {
  constructor(store, modal, contextMenu) {
    this._store       = store;
    this._modal       = modal;
    this._contextMenu = contextMenu;
    this._grid        = document.getElementById('favorites-grid');
    this._addBtn      = document.getElementById('add-btn');
    this._dragSrcId   = null;

    this._addBtn.addEventListener('click', () => this._handleAdd());
    this._contextMenu.onAction((action, id) => this._handleContextAction(action, id));
  }

  render() {
    const favs = this._store.getFavorites();
    this._grid.innerHTML = '';
    favs.forEach((fav, i) => this._grid.appendChild(this._createCard(fav, i)));
  }

  _createCard(fav, index) {
    const card = document.createElement('div');
    card.className = 'fav-card';
    card.dataset.id = fav.id;
    card.draggable = true;
    card.style.animationDelay = `${index * 0.04}s`;
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', fav.title);

    const iconWrapper = document.createElement('div');
    iconWrapper.className = 'fav-icon-wrapper';

    const img = document.createElement('img');
    img.className = 'fav-icon';
    img.src = fav.favicon || Store.getFaviconUrl(fav.url);
    img.alt = '';
    img.loading = 'lazy';
    img.onerror = () => { img.src = FALLBACK_ICON; };
    iconWrapper.appendChild(img);

    const title = document.createElement('span');
    title.className = 'fav-title';
    title.textContent = fav.title;

    card.appendChild(iconWrapper);
    card.appendChild(title);

    let didDrag = false;
    card.addEventListener('mousedown', () => { didDrag = false; });
    card.addEventListener('dragstart', () => { didDrag = true; });
    card.addEventListener('click', () => { if (!didDrag) window.location.href = fav.url; });
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); window.location.href = fav.url; } });
    card.addEventListener('contextmenu', (e) => { e.preventDefault(); this._contextMenu.show(e.clientX, e.clientY, fav.id); });

    let pressTimer = null;
    card.addEventListener('touchstart', () => { pressTimer = setTimeout(() => { const r = card.getBoundingClientRect(); this._contextMenu.show(r.left + r.width/2, r.top, fav.id); }, 600); }, { passive: true });
    card.addEventListener('touchend',  () => clearTimeout(pressTimer), { passive: true });
    card.addEventListener('touchmove', () => clearTimeout(pressTimer), { passive: true });

    card.addEventListener('dragstart', (e) => this._onDragStart(e, fav.id));
    card.addEventListener('dragover',  (e) => this._onDragOver(e, card));
    card.addEventListener('dragleave', ()  => card.classList.remove('drag-over'));
    card.addEventListener('drop',      (e) => this._onDrop(e, fav.id));
    card.addEventListener('dragend',   ()  => this._onDragEnd());

    return card;
  }

  async _handleAdd() {
    const result = await this._modal.showAdd();
    if (!result) return;
    this._store.addFavorite({ title: result.title, url: result.url, favicon: Store.getFaviconUrl(result.url) });
    this.render();
  }

  async _handleContextAction(action, id) {
    const fav = this._store.getFavorites().find(f => f.id === id);
    if (!fav) return;
    switch (action) {
      case 'open':     window.location.href = fav.url; break;
      case 'open-new': window.open(fav.url, '_blank', 'noopener,noreferrer'); break;
      case 'rename': {
        const newName = await this._modal.showRename(fav.title);
        if (newName && newName !== fav.title) { this._store.updateFavorite(id, { title: newName }); this.render(); }
        break;
      }
      case 'delete':
        this._store.deleteFavorite(id);
        const card = this._grid.querySelector(`[data-id="${id}"]`);
        if (card) { card.style.transition = 'opacity 0.2s, transform 0.2s'; card.style.opacity = '0'; card.style.transform = 'scale(0.8)'; setTimeout(() => this.render(), 220); }
        else this.render();
        break;
    }
  }

  _onDragStart(e, id) {
    this._dragSrcId = id;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
    const card = this._grid.querySelector(`[data-id="${id}"]`);
    if (card) requestAnimationFrame(() => card.classList.add('dragging'));
  }

  _onDragOver(e, card) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (card.dataset.id !== this._dragSrcId) card.classList.add('drag-over');
  }

  _onDrop(e, targetId) {
    e.preventDefault();
    const srcId = this._dragSrcId;
    if (!srcId || srcId === targetId) return;
    const ids    = [...this._grid.querySelectorAll('.fav-card')].map(c => c.dataset.id);
    const srcIdx = ids.indexOf(srcId);
    const tgtIdx = ids.indexOf(targetId);
    if (srcIdx === -1 || tgtIdx === -1) return;
    ids.splice(srcIdx, 1);
    ids.splice(tgtIdx, 0, srcId);
    this._store.reorderFavorites(ids);
    this.render();
  }

  _onDragEnd() {
    this._dragSrcId = null;
    this._grid.querySelectorAll('.fav-card').forEach(c => c.classList.remove('dragging', 'drag-over'));
  }
}

// ─── App ───────────────────────────────────────────────────────

class App {
  constructor() {
    this.store       = new Store();
    this.modal       = new Modal();
    this.contextMenu = new ContextMenu();
    this.wallpaper   = new WallpaperManager(this.store);
    this.clock       = new Clock();
    this.search      = new SearchBar(this.store);
    this.favorites   = new Favorites(this.store, this.modal, this.contextMenu);
    this.dataManager = new DataManager(this.store, this.favorites, this.wallpaper);
    this.settings    = new Settings(this.store, this.wallpaper, this.dataManager, this.search);

    this.wallpaper.apply();
    document.documentElement.style.setProperty('--accent', this.store.getSetting('accentColor') || '#0a84ff');
    this.clock.start();
    this.search.init();
    this.favorites.render();
    this.settings.init();

    document.addEventListener('click', (e) => {
      const menu = document.getElementById('context-menu');
      if (!menu.classList.contains('hidden') && !menu.contains(e.target)) this.contextMenu.hide();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.settings.isOpen()) this.settings.close();
    });
  }
}

document.addEventListener('DOMContentLoaded', () => new App());
