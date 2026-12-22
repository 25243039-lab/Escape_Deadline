/* ============================================================
   Escape the Deadline — interactive puzzle overlays (DOM modal)
   Types: keypad | quiz | match | order | clue | confirm
   ============================================================ */
window.ETD = window.ETD || {};

(function (ETD) {
  'use strict';

  const U = ETD.U;

  /* ---------------- puzzle definitions (by key) ---------------- */
  const Defs = {
    lockbox: {
      type: 'keypad',
      title: 'NUMBER LOCK',
      length: 3,
      code: '472',
      text: 'A heavy 3-digit lock guards the study key box. Enter the code.',
      hint: 'Search the room for a hidden clue.'
    },
    logicGate: {
      type: 'quiz',
      title: 'LOGIC QUESTION',
      text: 'Every student who plans ahead passes. <em>Mia planned ahead.</em> What must be true?',
      options: ['Mia passes', 'Mia fails', 'Nothing can be concluded'],
      answer: 0,
      hint: 'Planned ahead → passes. Now apply it to Mia.',
      explain: 'Planned ahead ⇒ passes. Mia planned ahead, so Mia passes.'
    },
    matchTerms: {
      type: 'match',
      title: 'MATCH THE ANSWERS',
      text: 'Match each report term to its meaning.',
      hint: 'Tap a term on the left, then its meaning on the right.',
      pairs: [
        ['Claim', 'The main argument'],
        ['Evidence', 'Facts that back it up'],
        ['Citation', 'Credit to the source'],
        ['Conclusion', 'The final wrap-up']
      ]
    },
    miniChallenge: {
      type: 'quiz',
      title: 'MINI CHALLENGE',
      rounds: [
        { text: 'Spell check 1/3 — which word is correct?', options: ['Recieve', 'Receive', 'Receeve'], answer: 1 },
        { text: 'Spell check 2/3 — which word is correct?', options: ['Separate', 'Seperate', 'Separete'], answer: 0 },
        { text: 'Spell check 3/3 — which word is correct?', options: ['Definately', 'Definitly', 'Definitely'], answer: 2 }
      ],
      hint: 'Three quick rounds. Pick the correctly spelled word each time.'
    },
    orderReport: {
      type: 'order',
      title: 'ARRANGE THE REPORT',
      text: 'Put the report sections in the correct order, first at the top.',
      hint: 'Tap a card to drop it into the next slot — tap a filled slot to take it back.',
      items: ['Conclusion', 'Title', 'Results', 'Introduction', 'Methods'],
      correct: ['Title', 'Introduction', 'Methods', 'Results', 'Conclusion']
    },
    noticeBoard: {
      type: 'clue',
      title: 'SUBMISSION NOTICE',
      text: 'A pinned notice from the course portal:',
      clue: 'Student ID: <b>2024-39-27</b><br>Submit your report on the laptop whose number matches the <b>last two digits</b> of your ID.',
      hint: 'Your student ID ends in 27.',
      button: 'GOT IT'
    },
    submitConfirm: {
      type: 'confirm',
      title: 'SUBMIT ASSIGNMENT?',
      text: 'This will submit your final report and lock in your grade. Ready?',
      confirmLabel: 'SUBMIT NOW',
      cancelLabel: 'NOT YET',
      hint: 'No backing out after you press submit!'
    }
  };

  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined && html !== null) e.innerHTML = html;
    return e;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  const Puzzles = {
    isOpen: false,
    defId: null,
    def: null,
    hooks: null,
    modal: null,
    card: null,
    titleEl: null,
    bodyEl: null,
    fbEl: null,
    _keyHandler: null,
    _state: null,

    init() {
      this.modal = document.getElementById('puzzle-modal');
      this.card = document.getElementById('puzzle-card');
      this.titleEl = document.getElementById('puzzle-title');
      this.bodyEl = document.getElementById('puzzle-body');
      this.fbEl = document.getElementById('puzzle-feedback');
      const closeBtn = document.getElementById('puzzle-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          this._sfx('click');
          this.close(true);
        });
      }
      this._keyHandler = (e) => {
        if (!this.isOpen) return;
        const t = this.def && this.def.type;
        if (e.key === 'Escape') {
          e.preventDefault();
          this._sfx('click');
          this.close(true);
          return;
        }
        if (t === 'keypad') {
          if (/^[0-9]$/.test(e.key)) {
            e.preventDefault();
            this._padDigit(e.key);
          } else if (e.key === 'Backspace' || e.key === 'Delete') {
            e.preventDefault();
            this._padDigit('C');
          } else if (e.key === 'Enter') {
            e.preventDefault();
            this._padDigit('OK');
          }
        }
      };
      window.addEventListener('keydown', this._keyHandler);
    },

    _sfx(name) {
      if (this.hooks && typeof this.hooks.sfx === 'function') this.hooks.sfx(name);
      else if (ETD.Audio) ETD.Audio.sfx(name);
    },

    feedback(text, kind) {
      if (!this.fbEl) return;
      this.fbEl.textContent = text || '';
      this.fbEl.style.color = kind === 'good' ? '#7dffb0' : (kind === 'bad' ? '#ff9ab0' : '#e6dcff');
    },

    shake() {
      if (!this.card) return;
      this.card.classList.remove('shake');
      // force reflow to restart the animation
      void this.card.offsetWidth;
      this.card.classList.add('shake');
    },

    open(defId, hooks) {
      const def = typeof defId === 'string' ? Defs[defId] : defId;
      if (!def) return false;
      if (!this.modal) this.init();
      this.defId = typeof defId === 'string' ? defId : null;
      // per-opening copy so dynamic hints do not leak between sessions
      this.def = Object.assign({}, def, {
        hint: (hooks && hooks.hint !== undefined) ? hooks.hint : def.hint
      });
      this.hooks = hooks || {};
      this.isOpen = true;
      this._state = {};
      this.titleEl.textContent = this.def.title || 'PUZZLE';
      this.feedback('');
      clear(this.bodyEl);
      this.modal.classList.remove('hidden');

      switch (this.def.type) {
        case 'keypad': this._buildKeypad(); break;
        case 'quiz': this._buildQuiz(); break;
        case 'match': this._buildMatch(); break;
        case 'order': this._buildOrder(); break;
        case 'clue': this._buildClue(); break;
        case 'confirm': this._buildConfirm(); break;
        default: this.feedback('Unknown puzzle type.', 'bad');
      }
      return true;
    },

    close(cancelled) {
      if (!this.isOpen) return;
      this.isOpen = false;
      if (this.modal) this.modal.classList.add('hidden');
      clear(this.bodyEl);
      const hooks = this.hooks;
      this.hooks = null;
      this.def = null;
      this._state = null;
      if (cancelled && hooks && typeof hooks.onClose === 'function') hooks.onClose();
    },

    _solved(payload) {
      const hooks = this.hooks;
      this.isOpen = false;
      if (this.modal) this.modal.classList.add('hidden');
      clear(this.bodyEl);
      this.hooks = null;
      this.def = null;
      this._state = null;
      if (hooks && typeof hooks.onSolved === 'function') hooks.onSolved(payload || {});
    },

    _wrong(msg) {
      this.feedback(msg || 'Not quite — try again!', 'bad');
      this.shake();
      this._sfx('wrong');
      if (this.hooks && typeof this.hooks.onWrong === 'function') this.hooks.onWrong();
    },

    addHint(text) {
      if (!text) return;
      this.bodyEl.appendChild(el('p', 'puzzle-hint', 'HINT: ' + text));
    },

    /* ---------------- keypad ---------------- */
    _buildKeypad() {
      const d = this.def;
      const len = d.length || 3;
      this._state.entry = '';
      this.bodyEl.appendChild(el('p', 'puzzle-text', d.text || ''));

      const display = el('div', 'keypad-display');
      for (let i = 0; i < len; i++) display.appendChild(el('span', 'keypad-digit', '&bull;'));
      this.bodyEl.appendChild(display);
      this._state.display = display;

      const grid = el('div', 'keypad-grid');
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
      keys.forEach((k) => {
        const b = el('button', 'key-btn' + (k === 'OK' ? ' enter' : '') + (k === 'C' ? ' clear' : ''), k === 'OK' ? '&#10003;' : k);
        b.type = 'button';
        b.setAttribute('data-key', k);
        b.addEventListener('click', () => this._padDigit(k));
        grid.appendChild(b);
      });
      this.bodyEl.appendChild(grid);
      this.addHint(d.hint);
    },

    _padDigit(k) {
      if (!this.isOpen || !this.def || this.def.type !== 'keypad') return;
      const st = this._state;
      const len = this.def.length || 3;
      if (k === 'C') {
        st.entry = '';
        this._sfx('click');
      } else if (k === 'OK') {
        if (st.entry.length < len) {
          this.feedback('Enter all ' + len + ' digits first.', 'bad');
          this.shake();
          return;
        }
        if (st.entry === String(this.def.code)) {
          this.feedback('CLICK! The lock opens.', 'good');
          this._sfx('unlock');
          const self = this;
          setTimeout(() => { if (self.def === null) self._solved({}); }, 380);
          // mark solved immediately so closing state is deterministic
          this._state.entry = '';
        } else {
          st.entry = '';
          this._renderPad();
          this._wrong('Wrong code! The lock buzzes.');
        }
        this._renderPad();
        return;
      } else if (st.entry.length < len) {
        st.entry += k;
        this._sfx('key');
      } else {
        this._sfx('error');
      }
      this._renderPad();
    },

    _renderPad() {
      const st = this._state;
      if (!st || !st.display) return;
      const len = this.def ? (this.def.length || 3) : 3;
      const cells = st.display.children;
      for (let i = 0; i < len; i++) {
        const ch = st.entry[i];
        cells[i].textContent = ch ? ch : '\u2022';
        if (ch) cells[i].classList.add('filled'); else cells[i].classList.remove('filled');
      }
    },

    /* ---------------- quiz (single or multi-round) ---------------- */
    _buildQuiz() {
      const d = this.def;
      this._state.rounds = d.rounds ? d.rounds.slice() : [{ text: d.text, options: d.options, answer: d.answer }];
      this._state.round = 0;
      this._state.wrongPicks = 0;
      this._renderRound();
    },

    _renderRound() {
      const d = this.def;
      const st = this._state;
      clear(this.bodyEl);
      const round = st.rounds[st.round];
      this.bodyEl.appendChild(el('p', 'puzzle-text', round.text || ''));
      if (st.rounds.length > 1) {
        this.bodyEl.appendChild(el('p', 'puzzle-hint', 'Round ' + (st.round + 1) + ' of ' + st.rounds.length + ' — ' + (d.hint || '')));
      } else {
        this.addHint(d.hint);
      }
      const opts = el('div', 'options');
      round.options.forEach((label, i) => {
        const b = el('button', 'option-btn', label);
        b.type = 'button';
        b.addEventListener('click', () => {
          if (b.disabled) return;
          if (i === round.answer) {
            b.classList.add('correct');
            this._sfx('correct');
            const self = this;
            const btns = opts.querySelectorAll('.option-btn');
            for (let j = 0; j < btns.length; j++) btns[j].disabled = true;
            if (st.round < st.rounds.length - 1) {
              st.round++;
              setTimeout(() => { if (self._state) self._renderRound(); }, 520);
            } else {
              const explain = this.def.explain || '';
              this.feedback(explain ? 'Correct! ' + explain : 'Correct!', 'good');
              setTimeout(() => { if (self._state) self._solved({}); }, 560);
            }
          } else {
            b.classList.add('wrong');
            b.disabled = true;
            st.wrongPicks++;
            this._wrong('Nope — think it through and try again.');
          }
        });
        opts.appendChild(b);
      });
      this.bodyEl.appendChild(opts);
    },

    /* ---------------- matching pairs ---------------- */
    _buildMatch() {
      const d = this.def;
      const st = this._state;
      st.matched = 0;
      st.total = d.pairs.length;
      st.selLeft = null;
      st.selRight = null;
      st.busy = false;

      this.bodyEl.appendChild(el('p', 'puzzle-text', d.text || ''));
      this.addHint(d.hint);

      const wrap = el('div', 'match-wrap');
      const colL = el('div', 'match-col');
      const colR = el('div', 'match-col');
      colL.appendChild(el('h4', '', 'TERM'));
      colR.appendChild(el('h4', '', 'MEANING'));

      const leftOrder = U.shuffle(d.pairs.map((p, i) => ({ i: i, text: p[0] })));
      const rightOrder = U.shuffle(d.pairs.map((p, i) => ({ i: i, text: p[1] })));

      leftOrder.forEach((item) => {
        const b = el('button', 'match-btn', item.text);
        b.type = 'button';
        b.setAttribute('data-side', 'L');
        b.setAttribute('data-idx', item.i);
        b.addEventListener('click', () => this._matchPick('L', item.i, b));
        colL.appendChild(b);
      });
      rightOrder.forEach((item) => {
        const b = el('button', 'match-btn', item.text);
        b.type = 'button';
        b.setAttribute('data-side', 'R');
        b.setAttribute('data-idx', item.i);
        b.addEventListener('click', () => this._matchPick('R', item.i, b));
        colR.appendChild(b);
      });
      wrap.appendChild(colL);
      wrap.appendChild(colR);
      this.bodyEl.appendChild(wrap);
    },

    _matchPick(side, idx, btn) {
      const st = this._state;
      if (!st || st.busy || btn.classList.contains('matched')) return;
      if (st[side === 'L' ? 'selLeft' : 'selRight'] === btn) {
        btn.classList.remove('selected');
        st[side === 'L' ? 'selLeft' : 'selRight'] = null;
        this._sfx('click');
        return;
      }
      // clear other selection of same side
      const prev = st[side === 'L' ? 'selLeft' : 'selRight'];
      if (prev) prev.classList.remove('selected');
      st[side === 'L' ? 'selLeft' : 'selRight'] = btn;
      btn.classList.add('selected');
      this._sfx('key');

      if (st.selLeft && st.selRight) {
        const a = st.selLeft;
        const b = st.selRight;
        if (parseInt(a.getAttribute('data-idx'), 10) === parseInt(b.getAttribute('data-idx'), 10)) {
          a.classList.remove('selected');
          b.classList.remove('selected');
          a.classList.add('matched');
          b.classList.add('matched');
          a.disabled = true;
          b.disabled = true;
          st.selLeft = null;
          st.selRight = null;
          st.matched++;
          this._sfx('pickup');
          this.feedback('Matched ' + st.matched + ' of ' + st.total + '.', 'good');
          if (st.matched >= st.total) {
            this._sfx('correct');
            this.feedback('All matched!', 'good');
            const self = this;
            setTimeout(() => { if (self._state) self._solved({}); }, 480);
          }
        } else {
          st.busy = true;
          a.classList.add('wrong');
          b.classList.add('wrong');
          this._wrong('Those two do not match.');
          const self = this;
          setTimeout(() => {
            if (!self._state) return;
            a.classList.remove('wrong', 'selected');
            b.classList.remove('wrong', 'selected');
            self._state.selLeft = null;
            self._state.selRight = null;
            self._state.busy = false;
          }, 460);
        }
      }
    },

    /* ---------------- sequencing / ordering ---------------- */
    _buildOrder() {
      const d = this.def;
      const st = this._state;
      st.items = d.items.slice();
      st.order = d.correct.slice();
      st.slots = new Array(d.correct.length).fill(null);

      this.bodyEl.appendChild(el('p', 'puzzle-text', d.text || ''));
      this.addHint(d.hint);

      const slotsEl = el('div', 'seq-slots');
      const poolEl = el('div', 'seq-pool');
      st.slotsEl = slotsEl;
      st.poolEl = poolEl;

      for (let i = 0; i < st.slots.length; i++) {
        const s = el('button', 'seq-slot');
        s.type = 'button';
        s.setAttribute('data-slot', i);
        s.appendChild(el('span', 'num', String(i + 1)));
        s.appendChild(el('span', 'seq-text', 'Drop a section here'));
        s.addEventListener('click', () => this._slotClick(i));
        slotsEl.appendChild(s);
      }
      this.bodyEl.appendChild(slotsEl);
      this.bodyEl.appendChild(poolEl);
      this._renderOrder();
    },

    _renderOrder() {
      const st = this._state;
      if (!st) return;
      // slots
      for (let i = 0; i < st.slots.length; i++) {
        const s = st.slotsEl.children[i];
        const textEl = s.querySelector('.seq-text');
        if (st.slots[i]) {
          s.classList.add('filled');
          textEl.textContent = st.slots[i];
        } else {
          s.classList.remove('filled');
          textEl.textContent = 'Drop a section here';
        }
      }
      // pool
      clear(st.poolEl);
      const used = st.slots.filter(Boolean);
      st.items.forEach((it) => {
        const count = used.filter((x) => x === it).length;
        // items are unique; only show if not placed
        if (count === 0) {
          const c = el('button', 'seq-chip', it);
          c.type = 'button';
          c.addEventListener('click', () => this._placeChip(it));
          st.poolEl.appendChild(c);
        }
      });
    },

    _placeChip(text) {
      const st = this._state;
      if (!st) return;
      const idx = st.slots.indexOf(null);
      if (idx === -1) {
        this.feedback('All slots are full — tap a slot to take a card back.', 'bad');
        this.shake();
        return;
      }
      st.slots[idx] = text;
      this._sfx('key');
      this.feedback('');
      this._renderOrder();
      if (st.slots.indexOf(null) === -1) this._checkOrder();
    },

    _slotClick(i) {
      const st = this._state;
      if (!st || st.busy) return;
      if (!st.slots[i]) return;
      st.slots[i] = null;
      this._sfx('click');
      this.feedback('');
      this._renderOrder();
    },

    _checkOrder() {
      const st = this._state;
      const correct = st.slots.every((v, i) => v === st.order[i]);
      if (correct) {
        this._sfx('correct');
        this.feedback('Perfect order!', 'good');
        const self = this;
        setTimeout(() => { if (self._state) self._solved({}); }, 500);
      } else {
        this._wrong('Not the right order yet. The report reads oddly...');
      }
    },

    /* ---------------- hidden clue ---------------- */
    _buildClue() {
      const d = this.def;
      this.bodyEl.appendChild(el('p', 'puzzle-text', d.text || ''));
      this.bodyEl.appendChild(el('div', 'clue-paper', d.clue || ''));
      this.addHint(d.hint);
      const btn = el('button', 'btn btn-primary btn-wide', d.button || 'GOT IT');
      btn.type = 'button';
      btn.id = 'puzzle-clue-ok';
      btn.addEventListener('click', () => {
        this._sfx('correct');
        this._solved({});
      });
      this.bodyEl.appendChild(el('div', 'panel-buttons'));
      this.bodyEl.lastChild.appendChild(btn);
    },

    /* ---------------- confirm ---------------- */
    _buildConfirm() {
      const d = this.def;
      this.bodyEl.appendChild(el('p', 'puzzle-text', d.text || ''));
      this.addHint(d.hint);
      const row = el('div', 'stack-buttons');
      const yes = el('button', 'btn btn-green btn-xl', d.confirmLabel || 'CONFIRM');
      yes.type = 'button';
      yes.id = 'puzzle-confirm-yes';
      yes.addEventListener('click', () => {
        this._sfx('submit');
        this._solved({});
      });
      const no = el('button', 'btn btn-ghost btn-wide', d.cancelLabel || 'CANCEL');
      no.type = 'button';
      no.id = 'puzzle-confirm-no';
      no.addEventListener('click', () => {
        this._sfx('click');
        this.close(true);
      });
      row.appendChild(yes);
      row.appendChild(no);
      this.bodyEl.appendChild(row);
    }
  };

  Puzzles.Defs = Defs;
  ETD.Puzzles = Puzzles;
})(window.ETD);
