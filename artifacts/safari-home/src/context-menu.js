// ─── ContextMenu ───────────────────────────────────────────────
// Right-click context menu for favorite cards.

export class ContextMenu {
  constructor() {
    this._el       = document.getElementById('context-menu');
    this._targetId = null;
    this._actionCb = null;

    // Wire up item clicks
    this._el.querySelectorAll('.ctx-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const action = btn.dataset.action;
        this.hide();
        this._actionCb?.(action, this._targetId);
      });
    });

    // Close on window scroll
    window.addEventListener('scroll', () => this.hide(), { passive: true });
  }

  /**
   * Show the context menu at (x, y) for the given favorite id.
   */
  show(x, y, favId) {
    this._targetId = favId;
    this._el.classList.remove('hidden');

    // Reset transform-origin before positioning
    this._el.style.top  = '-9999px';
    this._el.style.left = '-9999px';

    // Let the browser paint so we can measure
    requestAnimationFrame(() => {
      const rect   = this._el.getBoundingClientRect();
      const vw     = window.innerWidth;
      const vh     = window.innerHeight;
      const margin = 8;

      let left = x;
      let top  = y;

      if (left + rect.width + margin > vw)  left = vw - rect.width - margin;
      if (top  + rect.height + margin > vh) top  = vh - rect.height - margin;
      if (left < margin) left = margin;
      if (top  < margin) top  = margin;

      this._el.style.left = `${left}px`;
      this._el.style.top  = `${top}px`;
    });
  }

  hide() {
    this._el.classList.add('hidden');
    this._targetId = null;
  }

  /**
   * Register action handler: fn(action, favId)
   * action: 'open' | 'open-new' | 'rename' | 'delete'
   */
  onAction(fn) {
    this._actionCb = fn;
  }
}
