// ─── Modal ─────────────────────────────────────────────────────
// Reusable modal for Add Favorite and Rename.

export class Modal {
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

    this._cancel.addEventListener('click', () => this._dismiss());
    this._close.addEventListener('click',  () => this._dismiss());
    this._backdrop.addEventListener('click', () => this._dismiss());
    this._confirm.addEventListener('click', () => this._submit());

    this._el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this._dismiss();
      if (e.key === 'Enter')  this._submit();
    });

    // Auto-fill name from URL
    this._urlInput.addEventListener('blur', () => {
      if (!this._nameInput.value.trim() && this._urlInput.value.trim()) {
        try {
          const url = this._normalizeUrl(this._urlInput.value.trim());
          const domain = new URL(url).hostname.replace(/^www\./, '');
          const parts = domain.split('.');
          const name = parts[0];
          this._nameInput.value = name.charAt(0).toUpperCase() + name.slice(1);
        } catch { /* ignore */ }
      }
    });
  }

  // ── Public API ────────────────────────────────────────────────

  /**
   * Show "Add Favorite" mode.
   * Returns Promise<{ title, url } | null>
   */
  showAdd() {
    this._title.textContent = 'Add Favorite';
    this._confirm.textContent = 'Add';
    this._urlField.classList.remove('hidden');
    this._urlInput.value  = '';
    this._nameInput.value = '';
    return this._open(() => this._urlInput.focus());
  }

  /**
   * Show "Rename" mode with prefilled name.
   * Returns Promise<string | null>
   */
  showRename(currentName) {
    this._title.textContent = 'Rename';
    this._confirm.textContent = 'Save';
    this._urlField.classList.add('hidden');
    this._urlInput.value  = '';
    this._nameInput.value = currentName;
    return this._open(() => {
      this._nameInput.focus();
      this._nameInput.select();
    });
  }

  // ── Private ───────────────────────────────────────────────────

  _open(focusFn) {
    this._el.classList.remove('hidden');
    requestAnimationFrame(() => focusFn?.());
    return new Promise(resolve => { this._resolveFn = resolve; });
  }

  _close_el() {
    this._el.classList.add('hidden');
  }

  _dismiss() {
    this._close_el();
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

    // Add mode: also need URL
    if (!this._urlField.classList.contains('hidden')) {
      const rawUrl = this._urlInput.value.trim();
      if (!rawUrl) {
        this._urlInput.focus();
        this._urlInput.style.borderColor = '#ff453a';
        setTimeout(() => this._urlInput.style.borderColor = '', 1200);
        return;
      }
      this._close_el();
      this._resolveFn?.({ title: name, url: this._normalizeUrl(rawUrl) });
    } else {
      // Rename mode: just return name
      this._close_el();
      this._resolveFn?.(name);
    }
    this._resolveFn = null;
  }

  _normalizeUrl(url) {
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    return url;
  }
}
