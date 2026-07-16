// ─── Settings ──────────────────────────────────────────────────
// Manages the settings panel: wallpaper, blur, accent, engine, data.

import { WALLPAPERS } from './wallpaper.js';

const ACCENT_COLORS = [
  '#0a84ff', // Blue (default)
  '#30d158', // Green
  '#bf5af2', // Purple
  '#ff9f0a', // Orange
  '#ff375f', // Red/Pink
  '#5ac8fa', // Teal
  '#ffd60a', // Yellow
  '#ac8e68', // Brown/Sand
];

const ENGINES = {
  google:     'Google',
  bing:       'Bing',
  duckduckgo: 'DuckDuckGo',
};

export class Settings {
  constructor(store, wallpaper, dataManager, searchBar) {
    this._store       = store;
    this._wallpaper   = wallpaper;
    this._dataManager = dataManager;
    this._searchBar   = searchBar;

    this._panel   = document.getElementById('settings-panel');
    this._overlay = document.getElementById('panel-overlay');
    this._openBtn = document.getElementById('settings-btn');
    this._closeBtn= document.getElementById('settings-close');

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
    // Sync UI to current store values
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

  isOpen() {
    return this._panel.getAttribute('aria-hidden') === 'false';
  }

  // ── Build grids ───────────────────────────────────────────────

  _buildWallpaperGrid() {
    this._wpGrid.innerHTML = '';
    WALLPAPERS.forEach(wp => {
      const btn = document.createElement('button');
      btn.className = 'wp-thumb';
      btn.dataset.id = wp.id;
      btn.title = wp.name;
      btn.style.background = wp.css;
      btn.setAttribute('aria-label', wp.name);
      btn.addEventListener('click', () => {
        this._wallpaper.setGradient(wp.id);
        this._syncWallpaperGrid();
      });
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
      btn.addEventListener('click', () => {
        this._store.setSetting('accentColor', color);
        this._applyAccent(color);
        this._syncAccentGrid();
      });
      this._accentGrid.appendChild(btn);
    });
  }

  _buildEngineGrid() {
    this._engineGrid.innerHTML = '';
    Object.entries(ENGINES).forEach(([key, label]) => {
      const btn = document.createElement('button');
      btn.className = 'engine-btn';
      btn.dataset.engine = key;
      btn.textContent = label;
      btn.addEventListener('click', () => {
        this._store.setSetting('searchEngine', key);
        this._syncEngineGrid();
        this._searchBar?.updateEngine();
      });
      this._engineGrid.appendChild(btn);
    });
  }

  // ── Sync UI to store ──────────────────────────────────────────

  _syncWallpaperGrid() {
    const active = this._wallpaper.getActiveId();
    this._wpGrid.querySelectorAll('.wp-thumb').forEach(el => {
      el.classList.toggle('selected', el.dataset.id === active);
    });
  }

  _syncAccentGrid() {
    const active = this._store.getSetting('accentColor') || '#0a84ff';
    this._accentGrid.querySelectorAll('.accent-swatch').forEach(el => {
      el.classList.toggle('selected', el.dataset.color === active);
    });
  }

  _syncEngineGrid() {
    const active = this._store.getSetting('searchEngine') || 'google';
    this._engineGrid.querySelectorAll('.engine-btn').forEach(el => {
      el.classList.toggle('selected', el.dataset.engine === active);
    });
  }

  _syncBlur() {
    const blur = this._store.getSetting('blur') ?? 20;
    this._blurSlider.value   = blur;
    this._blurValue.textContent = blur;
  }

  // ── Apply accent to CSS var ────────────────────────────────────

  _applyAccent(color) {
    document.documentElement.style.setProperty('--accent', color);
    // Derive a slightly lighter hover
    document.documentElement.style.setProperty('--accent-hover', color);
  }

  // ── Event binding ─────────────────────────────────────────────

  _bindEvents() {
    this._openBtn.addEventListener('click', () => {
      this.isOpen() ? this.close() : this.open();
    });
    this._closeBtn.addEventListener('click', () => this.close());
    this._overlay.addEventListener('click', () => this.close());

    // Blur slider
    this._blurSlider.addEventListener('input', () => {
      const val = parseInt(this._blurSlider.value, 10);
      this._blurValue.textContent = val;
      this._wallpaper.setBlur(val);
    });

    // Wallpaper upload
    this._wpUpload.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      await this._wallpaper.setCustomImage(file);
      this._syncWallpaperGrid();
      e.target.value = ''; // reset so same file can be re-selected
    });

    // Export
    this._exportBtn.addEventListener('click', () => {
      this._dataManager.exportData();
    });

    // Import
    this._importBtn.addEventListener('click', () => {
      this._importInput.click();
    });
    this._importInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        await this._dataManager.importData(file);
        this._syncWallpaperGrid();
        this._syncAccentGrid();
        this._syncEngineGrid();
        this._syncBlur();
        const color = this._store.getSetting('accentColor') || '#0a84ff';
        this._applyAccent(color);
        this._searchBar?.updateEngine();
      } catch {
        alert('Failed to import — invalid file.');
      }
      e.target.value = '';
    });

    // Reset
    this._resetBtn.addEventListener('click', () => {
      this._dataManager.reset();
      this._syncWallpaperGrid();
      this._syncAccentGrid();
      this._syncEngineGrid();
      this._syncBlur();
      this._applyAccent('#0a84ff');
      this._searchBar?.updateEngine();
      this.close();
    });
  }
}
