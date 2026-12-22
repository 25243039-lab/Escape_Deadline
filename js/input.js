/* ============================================================
   Escape the Deadline — keyboard, touch and on-screen input
   ============================================================ */
window.ETD = window.ETD || {};

(function (ETD) {
  'use strict';

  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    Space: 'interact', Enter: 'interact', KeyE: 'interact',
    Escape: 'pause', KeyP: 'pause',
    KeyM: 'mute'
  };

  const Input = {
    actions: { up: false, down: false, left: false, right: false, interact: false },
    just: { interact: false, pause: false, mute: false },
    attach() {
      if (this._attached) return;
      this._attached = true;

      window.addEventListener('keydown', (e) => {
        const a = KEYMAP[e.code];
        if (!a) return;
        if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName || '')) return;
        e.preventDefault();
        if (a === 'interact' || a === 'pause' || a === 'mute') {
          if (!e.repeat) this.just[a] = true;
          if (a === 'interact') this.actions.interact = true;
        } else {
          this.actions[a] = true;
        }
      }, { passive: false });

      window.addEventListener('keyup', (e) => {
        const a = KEYMAP[e.code];
        if (!a) return;
        if (a !== 'pause' && a !== 'mute') this.actions[a] = false;
      });

      window.addEventListener('blur', () => this.reset());

      // On-screen D-pad
      const pads = document.querySelectorAll('[data-move]');
      for (let i = 0; i < pads.length; i++) {
        const btn = pads[i];
        const dir = btn.getAttribute('data-move');
        const down = (e) => {
          e.preventDefault();
          this.actions[dir] = true;
          btn.classList.add('pressed');
        };
        const up = (e) => {
          if (e) e.preventDefault();
          this.actions[dir] = false;
          btn.classList.remove('pressed');
        };
        btn.addEventListener('pointerdown', down);
        btn.addEventListener('pointerup', up);
        btn.addEventListener('pointercancel', up);
        btn.addEventListener('pointerleave', up);
      }

      const useBtn = document.getElementById('touch-interact');
      if (useBtn) {
        const down = (e) => {
          e.preventDefault();
          this.actions.interact = true;
          this.just.interact = true;
          useBtn.classList.add('pressed');
        };
        const up = (e) => {
          if (e) e.preventDefault();
          this.actions.interact = false;
          useBtn.classList.remove('pressed');
        };
        useBtn.addEventListener('pointerdown', down);
        useBtn.addEventListener('pointerup', up);
        useBtn.addEventListener('pointercancel', up);
        useBtn.addEventListener('pointerleave', up);
      }
    },

    reset() {
      this.actions.up = this.actions.down = this.actions.left = this.actions.right = this.actions.interact = false;
      this.just.interact = this.just.pause = this.just.mute = false;
    },

    clearJust() {
      this.just.interact = false;
      this.just.pause = false;
      this.just.mute = false;
    },

    // Movement vector, normalised.
    moveVector() {
      let x = 0, y = 0;
      if (this.actions.left) x -= 1;
      if (this.actions.right) x += 1;
      if (this.actions.up) y -= 1;
      if (this.actions.down) y += 1;
      if (x !== 0 && y !== 0) {
        const inv = 1 / Math.sqrt(2);
        x *= inv;
        y *= inv;
      }
      return { x: x, y: y };
    }
  };

  ETD.Input = Input;
})(window.ETD);
