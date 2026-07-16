// ─── Clock ─────────────────────────────────────────────────────
// Updates the clock and date display every second.

const DAYS   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];

export class Clock {
  constructor() {
    this._clockEl = document.getElementById('clock');
    this._dateEl  = document.getElementById('date-display');
    this._timer   = null;
  }

  start() {
    this._tick();
    // Align to next full second
    const now  = new Date();
    const delay = 1000 - now.getMilliseconds();
    setTimeout(() => {
      this._tick();
      this._timer = setInterval(() => this._tick(), 1000);
    }, delay);
  }

  stop() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  }

  _tick() {
    const now     = new Date();
    const h       = now.getHours();
    const m       = now.getMinutes();
    const hours   = this._pad(h);
    const minutes = this._pad(m);
    const timeStr = `${hours}:${minutes}`;
    const day     = DAYS[now.getDay()];
    const month   = MONTHS[now.getMonth()];
    const date    = now.getDate();
    const dateStr = `${day}, ${month} ${date}`;

    if (this._clockEl.textContent !== timeStr) {
      this._clockEl.textContent = timeStr;
    }
    if (this._dateEl.textContent !== dateStr) {
      this._dateEl.textContent = dateStr;
    }
  }

  _pad(n) {
    return String(n).padStart(2, '0');
  }
}
