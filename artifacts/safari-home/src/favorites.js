// ─── Favorites ─────────────────────────────────────────────────
// Renders and manages the favorites grid with drag-and-drop, CRUD, and context menu.

import { Store } from './store.js';

// Fallback icon as a simple SVG data URL
const FALLBACK_ICON = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`
)}`;

export class Favorites {
  constructor(store, modal, contextMenu) {
    this._store       = store;
    this._modal       = modal;
    this._contextMenu = contextMenu;

    this._grid   = document.getElementById('favorites-grid');
    this._addBtn = document.getElementById('add-btn');

    // Drag state
    this._dragSrcId = null;

    // Wire add button
    this._addBtn.addEventListener('click', () => this._handleAdd());

    // Wire context menu actions
    this._contextMenu.onAction((action, id) => this._handleContextAction(action, id));
  }

  // ── Public ────────────────────────────────────────────────────

  render() {
    const favs = this._store.getFavorites();
    this._grid.innerHTML = '';
    favs.forEach((fav, i) => {
      const card = this._createCard(fav, i);
      this._grid.appendChild(card);
    });
  }

  // ── Create card DOM ───────────────────────────────────────────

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

    // ── Events ───────────────────────────────────────────────────

    // Click to open (but not if it was a drag)
    let didDrag = false;
    card.addEventListener('mousedown', () => { didDrag = false; });
    card.addEventListener('dragstart', () => { didDrag = true; });
    card.addEventListener('click', () => {
      if (!didDrag) window.location.href = fav.url;
    });

    // Keyboard activation
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        window.location.href = fav.url;
      }
    });

    // Right-click context menu
    card.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      this._contextMenu.show(e.clientX, e.clientY, fav.id);
    });

    // Long-press for touch (context menu)
    let pressTimer = null;
    card.addEventListener('touchstart', () => {
      pressTimer = setTimeout(() => {
        const rect = card.getBoundingClientRect();
        this._contextMenu.show(rect.left + rect.width / 2, rect.top, fav.id);
      }, 600);
    }, { passive: true });
    card.addEventListener('touchend', () => clearTimeout(pressTimer), { passive: true });
    card.addEventListener('touchmove', () => clearTimeout(pressTimer), { passive: true });

    // Drag and drop
    card.addEventListener('dragstart',  (e) => this._onDragStart(e, fav.id));
    card.addEventListener('dragover',   (e) => this._onDragOver(e, card));
    card.addEventListener('dragleave',  (e) => this._onDragLeave(e, card));
    card.addEventListener('drop',       (e) => this._onDrop(e, fav.id));
    card.addEventListener('dragend',    ()  => this._onDragEnd());

    return card;
  }

  // ── CRUD ──────────────────────────────────────────────────────

  async _handleAdd() {
    const result = await this._modal.showAdd();
    if (!result) return;

    const { title, url } = result;
    const favicon = Store.getFaviconUrl(url);
    this._store.addFavorite({ title, url, favicon });
    this.render();
  }

  async _handleContextAction(action, id) {
    const fav = this._store.getFavorites().find(f => f.id === id);
    if (!fav) return;

    switch (action) {
      case 'open':
        window.location.href = fav.url;
        break;

      case 'open-new':
        window.open(fav.url, '_blank', 'noopener,noreferrer');
        break;

      case 'rename': {
        const newName = await this._modal.showRename(fav.title);
        if (newName && newName !== fav.title) {
          this._store.updateFavorite(id, { title: newName });
          this.render();
        }
        break;
      }

      case 'delete':
        this._store.deleteFavorite(id);
        this._animateRemove(id);
        break;
    }
  }

  _animateRemove(id) {
    const card = this._grid.querySelector(`[data-id="${id}"]`);
    if (card) {
      card.style.transition = 'opacity 0.2s, transform 0.2s';
      card.style.opacity    = '0';
      card.style.transform  = 'scale(0.8)';
      setTimeout(() => this.render(), 220);
    } else {
      this.render();
    }
  }

  // ── Drag and Drop ─────────────────────────────────────────────

  _onDragStart(e, id) {
    this._dragSrcId = id;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
    const card = this._grid.querySelector(`[data-id="${id}"]`);
    if (card) {
      requestAnimationFrame(() => card.classList.add('dragging'));
    }
  }

  _onDragOver(e, card) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (card.dataset.id !== this._dragSrcId) {
      card.classList.add('drag-over');
    }
  }

  _onDragLeave(e, card) {
    card.classList.remove('drag-over');
  }

  _onDrop(e, targetId) {
    e.preventDefault();
    const srcId = this._dragSrcId;
    if (!srcId || srcId === targetId) return;

    // Get the current ordered ids
    const cards  = [...this._grid.querySelectorAll('.fav-card')];
    const ids    = cards.map(c => c.dataset.id);
    const srcIdx = ids.indexOf(srcId);
    const tgtIdx = ids.indexOf(targetId);
    if (srcIdx === -1 || tgtIdx === -1) return;

    // Reorder
    ids.splice(srcIdx, 1);
    ids.splice(tgtIdx, 0, srcId);

    this._store.reorderFavorites(ids);
    this.render();
  }

  _onDragEnd() {
    this._dragSrcId = null;
    this._grid.querySelectorAll('.fav-card').forEach(c => {
      c.classList.remove('dragging', 'drag-over');
    });
  }
}
