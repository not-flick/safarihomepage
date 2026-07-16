// ─── App ───────────────────────────────────────────────────────
// Main application controller. Wires all modules together.

import { Store }       from './store.js';
import { Clock }       from './clock.js';
import { SearchBar }   from './search.js';
import { Favorites }   from './favorites.js';
import { Settings }    from './settings.js';
import { WallpaperManager } from './wallpaper.js';
import { Modal }       from './modal.js';
import { ContextMenu } from './context-menu.js';
import { DataManager } from './data-manager.js';

class App {
  constructor() {
    // Core state
    this.store = new Store();

    // UI primitives
    this.modal       = new Modal();
    this.contextMenu = new ContextMenu();

    // Features
    this.wallpaper   = new WallpaperManager(this.store);
    this.clock       = new Clock();
    this.search      = new SearchBar(this.store);
    this.favorites   = new Favorites(this.store, this.modal, this.contextMenu);
    this.dataManager = new DataManager(this.store, this.favorites, this.wallpaper);
    this.settings    = new Settings(
      this.store,
      this.wallpaper,
      this.dataManager,
      this.search,
    );

    this._init();
  }

  _init() {
    // Apply wallpaper first (no flash)
    this.wallpaper.apply();

    // Restore accent color immediately
    const accent = this.store.getSetting('accentColor') || '#0a84ff';
    document.documentElement.style.setProperty('--accent', accent);

    // Start clock
    this.clock.start();

    // Init search shortcuts
    this.search.init();

    // Render favorites
    this.favorites.render();

    // Init settings panel (builds grids etc.)
    this.settings.init();

    // Global events
    this._bindGlobalEvents();
  }

  _bindGlobalEvents() {
    // Close context menu on any click outside it
    document.addEventListener('click', (e) => {
      const menu = document.getElementById('context-menu');
      if (!menu.classList.contains('hidden') && !menu.contains(e.target)) {
        this.contextMenu.hide();
      }
    });

    // Escape closes panels/modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.settings.isOpen()) {
          this.settings.close();
        }
      }
    });
  }
}

// Boot
document.addEventListener('DOMContentLoaded', () => new App());
