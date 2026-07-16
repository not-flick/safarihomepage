// ─── DataManager ───────────────────────────────────────────────
// Handles import / export / reset of all app data.

export class DataManager {
  constructor(store, favorites, wallpaper) {
    this._store     = store;
    this._favorites = favorites;
    this._wallpaper = wallpaper;
  }

  /** Export all data as a downloaded JSON file. */
  exportData() {
    const data = this._store.exportData();
    const json = JSON.stringify(data, null, 2);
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

  /** Import data from a File object. Returns a promise. */
  async importData(file) {
    const text = await file.text();
    const data = JSON.parse(text);
    this._store.importData(data);
    this._favorites.render();
    this._wallpaper.apply();
  }

  /** Reset everything to defaults. */
  reset() {
    if (!confirm('Reset all settings and favorites? This cannot be undone.')) return;
    this._store.reset();
    this._favorites.render();
    this._wallpaper.apply();
  }

  // ── Private ───────────────────────────────────────────────────

  _dateStamp() {
    const d = new Date();
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0'),
    ].join('-');
  }
}
