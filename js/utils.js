/* ============================================================
   Escape the Deadline — shared utilities
   ============================================================ */
window.ETD = window.ETD || {};

(function (ETD) {
  'use strict';

  const TAU = Math.PI * 2;

  const U = {
    TAU: TAU,

    clamp(v, a, b) {
      return v < a ? a : (v > b ? b : v);
    },

    lerp(a, b, t) {
      return a + (b - a) * t;
    },

    // Frame-rate independent smoothing.
    damp(a, b, lambda, dt) {
      return a + (b - a) * (1 - Math.exp(-lambda * dt));
    },

    rand(a, b) {
      return a + Math.random() * (b - a);
    },

    randInt(a, b) {
      return Math.floor(a + Math.random() * (b - a + 1));
    },

    pick(arr) {
      return arr[Math.floor(Math.random() * arr.length)];
    },

    dist(ax, ay, bx, by) {
      return Math.hypot(ax - bx, ay - by);
    },

    dist2(ax, ay, bx, by) {
      const dx = ax - bx, dy = ay - by;
      return dx * dx + dy * dy;
    },

    rectsOverlap(a, b) {
      return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    },

    pointInRect(px, py, r) {
      return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
    },

    fmtTime(totalSeconds) {
      const s = Math.max(0, Math.ceil(totalSeconds));
      const m = Math.floor(s / 60);
      const sec = s % 60;
      return m + ':' + String(sec).padStart(2, '0');
    },

    // Short time text for scores, e.g. 7:42
    fmtTimeLong(totalSeconds) {
      const s = Math.max(0, Math.round(totalSeconds));
      const m = Math.floor(s / 60);
      const sec = s % 60;
      return m + ' min ' + String(sec).padStart(2, '0') + 's';
    },

    easeOut(t) {
      return 1 - Math.pow(1 - t, 3);
    },

    easeInOut(t) {
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    },

    easeOutBack(t) {
      const c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },

    sign(n) {
      return n < 0 ? -1 : (n > 0 ? 1 : 0);
    },

    shuffle(arr) {
      const out = arr.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = out[i];
        out[i] = out[j];
        out[j] = tmp;
      }
      return out;
    },

    // Deterministic-ish pseudo random from a seed (used for stable decor).
    seeded(seed) {
      let s = seed % 2147483647;
      if (s <= 0) s += 2147483646;
      return function () {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
    }
  };

  ETD.U = U;
})(window.ETD);
