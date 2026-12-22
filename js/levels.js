/* ============================================================
   Escape the Deadline — level definitions (5 escape rooms)
   Each level is plain data consumed by js/game.js.
   ============================================================ */
window.ETD = window.ETD || {};

(function (ETD) {
  'use strict';

  function p(prop, x, y, w, opts) {
    const o = { prop: prop, x: x, y: y, w: w, d: 46 };
    if (opts) Object.assign(o, opts);
    return o;
  }

  function wp(prop, x, y, w, h, opts) {
    const o = { prop: prop, x: x, y: y, w: w, h: h };
    if (opts) Object.assign(o, opts);
    return o;
  }

  function pk(id, item, name, x, y, opts) {
    const o = { id: id, item: item, name: name, x: x, y: y, r: 38, color: '#ffd23f' };
    if (opts) Object.assign(o, opts);
    return o;
  }

  function dist(type, x, y, radius, label, opts) {
    const o = { type: type, x: x, y: y, radius: radius, label: label, penalty: 10 };
    if (opts) Object.assign(o, opts);
    return o;
  }

  function station(id, kind, x, y, r, label, opts) {
    const o = { id: id, kind: kind, x: x, y: y, r: r, label: label };
    if (opts) Object.assign(o, opts);
    return o;
  }

  const LEVELS = [

    /* ============================================================
       LEVEL 1 — MESSY ROOM
       ============================================================ */
    {
      id: 'messy-room',
      name: 'Messy Room',
      icon: '\uD83D\uDECF\uFE0F',
      desc: 'Find 3 books and 2 notes in the chaos, then exit to the hall.',
      world: { w: 1560, h: 960 },
      floor: { x: 0, y: 180, w: 1560, h: 780 },
      theme: { floorA: '#a9764f', floorB: '#96653f', wallA: '#6c5aa8', wallB: '#54448a', trim: '#3b2d66' },
      mood: 'play',
      start: { x: 230, y: 880, facing: 'up' },
      banner: 'Find your study gear before the clock bites!',
      completeTitle: 'Out of the Mess!',
      completeSub: 'Books and notes secured. Next stop: the Puzzle Room.',
      lights: [
        { x: 640, y: 430, r: 420, color: '#ffe9a8' },
        { x: 1250, y: 640, r: 380, color: '#ffd9f0' },
        { x: 300, y: 820, r: 320, color: '#bfe9ff' }
      ],
      walls: [],
      props: [
        p('rug', 700, 620, 320, { d: 190, pass: true }),
        p('bed', 250, 340, 240, { d: 110 }),
        p('desk', 520, 470, 190, { d: 60 }),
        p('chair', 520, 545, 62, { d: 40 }),
        p('bookshelf', 900, 320, 170, { d: 50 }),
        p('clutter', 760, 460, 92, { d: 50 }),
        p('clutter', 1250, 800, 104, { d: 55 }),
        p('plant', 1470, 560, 70, { d: 46 }),
        p('cabinet', 200, 760, 150, { d: 55 }),
        p('lamp', 700, 330, 50, { d: 40 }),
        p('table', 1120, 600, 180, { d: 60, color: '#c98b52' })
      ],
      wallProps: [
        wp('window', 640, 95, 250, 120, { night: false }),
        wp('poster', 360, 95, 110, 130, { kind: 0 }),
        wp('poster', 980, 95, 110, 130, { kind: 1 }),
        wp('door', 1400, 110, 130, 150)
      ],
      pickups: [
        pk('book1', 'book', 'Calculus Textbook', 560, 575, { color: '#ff5d8f' }),
        pk('book2', 'book', 'History Handbook', 935, 440, { color: '#4cc9f0' }),
        pk('book3', 'book', 'Physics Workbook', 1395, 480, { color: '#35d07f' }),
        pk('note1', 'note', 'Lecture Notes', 500, 700, { color: '#ffd23f' }),
        pk('note2', 'note', 'To-Do List', 1120, 730, { color: '#c8a2ff' })
      ],
      stations: [
        station('exit', 'exit', 1400, 250, 85, 'EXIT ROOM', {
          requires: { items: ['book1', 'book2', 'book3', 'note1', 'note2'] },
          requireMsg: 'Find all 3 books and 2 notes first!'
        })
      ],
      distractions: [
        dist('phone', 760, 590, 85, 'PHONE BUZZ'),
        dist('social', 1200, 840, 85, 'GROUP CHAT')
      ],
      objectives: [
        { id: 'books', text: 'Find the 3 textbooks', items: ['book1', 'book2', 'book3'] },
        { id: 'notes', text: 'Find the 2 study notes', items: ['note1', 'note2'] },
        { id: 'exit', text: 'Exit through the door', flags: ['exit'] }
      ]
    },

    /* ============================================================
       LEVEL 2 — PUZZLE ROOM
       ============================================================ */
    {
      id: 'puzzle-room',
      name: 'Puzzle Room',
      icon: '\uD83D\uDD10',
      desc: 'Find the hidden clue, crack the number lock, answer the logic question and unlock the door.',
      world: { w: 1500, h: 980 },
      floor: { x: 0, y: 180, w: 1500, h: 800 },
      theme: { floorA: '#5d6a8f', floorB: '#4b5679', wallA: '#2f7f86', wallB: '#246269', trim: '#173f46' },
      mood: 'play',
      start: { x: 170, y: 820, facing: 'up' },
      banner: 'Secrets hide in the oddest corners. Read everything twice.',
      completeTitle: 'Locked and Loaded!',
      completeSub: 'Key in hand and logic intact. On to the Assignment Zone!',
      lights: [
        { x: 300, y: 360, r: 360, color: '#bfe9ff' },
        { x: 760, y: 500, r: 420, color: '#ffe9a8' },
        { x: 1280, y: 520, r: 400, color: '#d9ffd0' }
      ],
      walls: [],
      props: [
        p('rug', 760, 760, 300, { d: 170, pass: true }),
        p('locker', 300, 330, 150, { d: 55 }),
        p('bookshelf', 560, 320, 160, { d: 50 }),
        p('plant', 180, 380, 70, { d: 46 }),
        p('table', 700, 480, 220, { d: 70 }),
        p('chair', 700, 565, 62, { d: 40 }),
        p('cabinet', 1020, 460, 130, { d: 55, color: '#7d5ba6', lockbox: true }),
        p('computer', 1280, 420, 140, { d: 50, screen: 'logic' }),
        p('table', 600, 800, 200, { d: 60, color: '#c98b52' }),
        p('cabinet', 1380, 760, 120, { d: 55 })
      ],
      wallProps: [
        wp('window', 300, 95, 220, 116, { night: true }),
        wp('poster', 820, 95, 110, 130, { kind: 2 }),
        wp('poster', 1050, 95, 110, 130, { kind: 0 }),
        wp('door', 1400, 110, 130, 150, { locked: true })
      ],
      pickups: [
        pk('clue', 'note', 'Hidden Sticky Note', 330, 440, {
          color: '#ff8c42',
          hidden: false,
          clue: 'The hidden sticky note reads: "Lockbox code: 4 - 7 - 2".',
          clueFlag: 'clue'
        })
      ],
      stations: [
        station('lockbox', 'puzzle', 1020, 560, 78, 'OPEN LOCKBOX', {
          puzzle: 'lockbox',
          flag: 'lockbox',
          giveKey: true,
          dynamicHint: true,
          solvedText: 'CLICK! The lockbox opens — you grabbed the study KEY!',
          wrongNoPenalty: true
        }),
        station('logic', 'puzzle', 1280, 525, 78, 'LOGIC TERMINAL', {
          puzzle: 'logicGate',
          flag: 'logic',
          solvedText: 'Correct! The door security is disarmed.'
        }),
        station('exit', 'exit', 1400, 250, 85, 'UNLOCK DOOR', {
          requires: { hasKey: true, flags: ['lockbox', 'logic'] },
          requireMsg: 'You need the key AND the door security disarmed.'
        })
      ],
      distractions: [
        dist('social', 425, 600, 82, 'GROUP CHAT'),
        dist('phone', 1170, 700, 82, 'PHONE BUZZ'),
        dist('game', 890, 690, 82, 'GAME CONSOLE')
      ],
      objectives: [
        { id: 'clue', text: 'Find the hidden clue', flags: ['clue'] },
        { id: 'lockbox', text: 'Crack the number lock and get the key', flags: ['lockbox'] },
        { id: 'logic', text: 'Answer the logic question', flags: ['logic'] },
        { id: 'exit', text: 'Unlock the door and escape', flags: ['exit'] }
      ]
    },

    /* ============================================================
       LEVEL 3 — ASSIGNMENT ZONE
       ============================================================ */
    {
      id: 'assignment-zone',
      name: 'Assignment Zone',
      icon: '\uD83D\uDCDD',
      desc: 'Collect the documents, match answers, pass the mini challenge and arrange the report.',
      world: { w: 1700, h: 1000 },
      floor: { x: 0, y: 180, w: 1700, h: 820 },
      theme: { floorA: '#8a6a9d', floorB: '#77588a', wallA: '#d97a4a', wallB: '#b85f34', trim: '#7c3a1b' },
      mood: 'play',
      start: { x: 180, y: 860, facing: 'up' },
      banner: 'Editors at work: documents, terms, spelling and structure.',
      completeTitle: 'Assignment Assembled!',
      completeSub: 'The report is polished. Now survive the Deadline Maze!',
      lights: [
        { x: 620, y: 480, r: 400, color: '#ffe9a8' },
        { x: 1020, y: 500, r: 380, color: '#bfe9ff' },
        { x: 1380, y: 520, r: 400, color: '#ffd9f0' }
      ],
      walls: [],
      props: [
        p('rug', 1120, 800, 380, { d: 190, pass: true }),
        p('bookshelf', 280, 320, 170, { d: 50 }),
        p('plant', 760, 380, 70, { d: 46 }),
        p('table', 620, 470, 220, { d: 70 }),
        p('chair', 620, 405, 62, { d: 40 }),
        p('computer', 1020, 440, 140, { d: 50, screen: 'spell' }),
        p('table', 1380, 480, 230, { d: 70 }),
        p('chair', 1380, 565, 62, { d: 40 }),
        p('printer', 900, 610, 90, { d: 50 }),
        p('books', 1310, 790, 86, { d: 40, pass: true }),
        p('cabinet', 1550, 780, 120, { d: 55 })
      ],
      wallProps: [
        wp('window', 500, 95, 250, 120, { night: false }),
        wp('poster', 820, 95, 110, 130, { kind: 1 }),
        wp('poster', 1180, 95, 110, 130, { kind: 3 }),
        wp('door', 1600, 110, 130, 150)
      ],
      pickups: [
        pk('doc1', 'doc', 'Essay Draft', 520, 650, { color: '#ffd23f' }),
        pk('doc2', 'doc', 'Reference List', 850, 860, { color: '#4cc9f0' }),
        pk('doc3', 'doc', 'Cover Page', 1480, 640, { color: '#ff5d8f' })
      ],
      stations: [
        station('match', 'puzzle', 620, 575, 78, 'MATCH ANSWERS', {
          puzzle: 'matchTerms',
          flag: 'match',
          solvedText: 'All terms matched! The report outline is taking shape.'
        }),
        station('mini', 'puzzle', 1020, 545, 78, 'MINI CHALLENGE', {
          puzzle: 'miniChallenge',
          flag: 'mini',
          solvedText: 'Spelling mastered! Three rounds, three correct.'
        }),
        station('order', 'puzzle', 1380, 590, 78, 'ARRANGE REPORT', {
          puzzle: 'orderReport',
          flag: 'order',
          solvedText: 'Report sections arranged in perfect order!'
        }),
        station('exit', 'exit', 1600, 250, 85, 'EXIT TO MAZE', {
          requires: { items: ['doc1', 'doc2', 'doc3'], flags: ['match', 'mini', 'order'] },
          requireMsg: 'Collect all documents and finish the three tasks first!'
        })
      ],
      distractions: [
        dist('phone', 390, 620, 82, 'PHONE BUZZ'),
        dist('social', 1210, 330, 82, 'SOCIAL FEED'),
        dist('game', 820, 880, 86, 'GAME')
      ],
      objectives: [
        { id: 'docs', text: 'Collect the 3 assignment documents', items: ['doc1', 'doc2', 'doc3'] },
        { id: 'match', text: 'Match the report terms to their meanings', flags: ['match'] },
        { id: 'mini', text: 'Pass the spell-check mini challenge', flags: ['mini'] },
        { id: 'order', text: 'Arrange the report sections in order', flags: ['order'] },
        { id: 'exit', text: 'Exit to the Deadline Maze', flags: ['exit'] }
      ]
    },

    /* ============================================================
       LEVEL 4 — DEADLINE MAZE
       ============================================================ */
    {
      id: 'deadline-maze',
      name: 'Deadline Maze',
      icon: '\uD83C\uDF10',
      desc: 'Snake through the maze, grab your study materials and dodge every distraction to the exit.',
      world: { w: 1800, h: 1180 },
      floor: { x: 0, y: 180, w: 1800, h: 1000 },
      theme: { floorA: '#4f7a5c', floorB: '#426a4e', wallA: '#3b4e8a', wallB: '#2d3c6d', trim: '#1c2749' },
      mood: 'play',
      start: { x: 150, y: 1090, facing: 'up' },
      banner: 'The maze is full of traps. Keep moving, stay focused!',
      completeTitle: 'Maze Mastered!',
      completeSub: 'Focused and fast. One last step: the Final Submission!',
      lights: [
        { x: 200, y: 300, r: 400, color: '#ffe9a8' },
        { x: 860, y: 330, r: 360, color: '#bfe9ff' },
        { x: 1230, y: 1020, r: 360, color: '#ffd9f0' },
        { x: 1600, y: 420, r: 380, color: '#d9ffd0' }
      ],
      walls: [
        { x: 340, y: 180, w: 44, h: 720 },
        { x: 680, y: 460, w: 44, h: 720 },
        { x: 1020, y: 180, w: 44, h: 720 },
        { x: 1360, y: 460, w: 44, h: 720 }
      ],
      props: [
        p('clutter', 180, 300, 90, { d: 50 }),
        p('clutter', 560, 300, 80, { d: 46 }),
        p('lamp', 780, 1060, 50, { d: 40 }),
        p('plant', 1560, 1060, 70, { d: 46 }),
        p('plant', 1120, 300, 70, { d: 46 }),
        p('clutter', 1480, 760, 84, { d: 46 })
      ],
      wallProps: [
        wp('window', 340, 95, 230, 116, { night: true }),
        wp('poster', 900, 95, 110, 130, { kind: 2 }),
        wp('poster', 1250, 95, 110, 130, { kind: 3 }),
        wp('door', 1680, 110, 130, 150)
      ],
      pickups: [
        pk('hl', 'highlighter', 'Highlighter', 520, 1010, { color: '#ffe066' }),
        pk('fc', 'flashcards', 'Flashcards', 860, 330, { color: '#4cc9f0' }),
        pk('coffee', 'coffee', 'Coffee Cup', 1230, 1020, { color: '#ff8c42' }),
        pk('book', 'book', 'Study Textbook', 1600, 330, { color: '#35d07f' })
      ],
      stations: [
        station('exit', 'exit', 1680, 250, 88, 'EXIT THE MAZE', {
          requires: { items: ['hl', 'fc', 'coffee', 'book'] },
          requireMsg: 'The exit needs all 4 study materials!'
        })
      ],
      distractions: [
        dist('noise', 520, 640, 80, 'NOISY ROOMMATE'),
        dist('phone', 860, 780, 80, 'PHONE BUZZ'),
        dist('social', 1210, 560, 80, 'SOCIAL FEED'),
        dist('game', 1600, 660, 80, 'GAME LOOP')
      ],
      objectives: [
        { id: 'hl', text: 'Find the highlighter', items: ['hl'] },
        { id: 'fc', text: 'Find the flashcards', items: ['fc'] },
        { id: 'coffee', text: 'Grab a coffee', items: ['coffee'] },
        { id: 'book', text: 'Find the study textbook', items: ['book'] },
        { id: 'exit', text: 'Dodge every distraction and reach the exit', flags: ['exit'] }
      ]
    },

    /* ============================================================
       LEVEL 5 — FINAL SUBMISSION
       ============================================================ */
    {
      id: 'final-submission',
      name: 'Final Submission',
      icon: '\uD83D\uDCBB',
      desc: 'Collect the final report, read the notice, pick the right laptop and submit!',
      world: { w: 1600, h: 980 },
      floor: { x: 0, y: 180, w: 1600, h: 800 },
      theme: { floorA: '#b08a5a', floorB: '#9c774a', wallA: '#7b5ea7', wallB: '#61478a', trim: '#43305f' },
      mood: 'rush',
      start: { x: 170, y: 820, facing: 'up' },
      banner: 'Final stretch! Find the report, read the notice, choose wisely.',
      completeTitle: 'Submitted!',
      completeSub: 'Your assignment is in. You beat the deadline!',
      lights: [
        { x: 480, y: 420, r: 400, color: '#ffe9a8' },
        { x: 1220, y: 520, r: 440, color: '#bfe9ff' },
        { x: 700, y: 250, r: 300, color: '#ffd9f0' },
        { x: 1460, y: 720, r: 340, color: '#d9ffd0' }
      ],
      walls: [],
      props: [
        p('rug', 1020, 760, 400, { d: 200, pass: true }),
        p('bookshelf', 260, 320, 170, { d: 50 }),
        p('desk', 480, 470, 200, { d: 60 }),
        p('chair', 640, 520, 62, { d: 40 }),
        p('cabinet', 200, 600, 120, { d: 55 }),
        p('table', 860, 760, 200, { d: 60, color: '#c98b52' }),
        p('plant', 1520, 800, 70, { d: 46 }),
        p('deskLaptop', 980, 560, 120, { d: 55, number: 19 }),
        p('deskLaptop', 1220, 560, 120, { d: 55, number: 27 }),
        p('deskLaptop', 1460, 560, 120, { d: 55, number: 42 })
      ],
      wallProps: [
        wp('window', 300, 95, 230, 116, { night: false }),
        wp('poster', 700, 95, 130, 130, { kind: 4, notice: true }),
        wp('poster', 1150, 95, 110, 130, { kind: 1 })
      ],
      pickups: [
        pk('report', 'report', 'Final Report', 480, 585, { color: '#ffd23f' })
      ],
      finalDoc: 'report',
      correctLaptop: 27,
      submitPuzzle: 'submitConfirm',
      stations: [
        station('notice', 'clue', 700, 250, 78, 'READ NOTICE', {
          puzzle: 'noticeBoard',
          flag: 'clue',
          solvedText: 'Notice saved: your student ID is 2024-39-27.'
        }),
        station('laptop19', 'laptop', 980, 645, 72, 'LAPTOP #19', { number: 19 }),
        station('laptop27', 'laptop', 1220, 645, 72, 'LAPTOP #27', { number: 27 }),
        station('laptop42', 'laptop', 1460, 645, 72, 'LAPTOP #42', { number: 42 })
      ],
      distractions: [
        dist('phone', 900, 380, 80, 'PHONE BUZZ'),
        dist('social', 1320, 400, 80, 'SOCIAL FEED'),
        dist('game', 330, 500, 80, 'GAME')
      ],
      objectives: [
        { id: 'report', text: 'Collect the Final Report', items: ['report'] },
        { id: 'clue', text: 'Read the submission notice', flags: ['clue'] },
        { id: 'submit', text: 'Find the right laptop and submit', flags: ['submitted'] }
      ]
    }
  ];

  /* ---------------- geometry helpers ---------------- */

  // Axis-aligned collision footprint of a floor prop.
  function footprint(prop) {
    const w = prop.w || 80;
    const d = (prop.d || 46);
    const extra = w * 0.12;
    return {
      x: prop.x - w / 2,
      y: prop.y - d / 2,
      w: w + extra,
      h: d
    };
  }

  // All solid rectangles for a level.
  function colliders(lv) {
    const rects = [];
    (lv.props || []).forEach((prop) => {
      if (prop.pass) return;
      rects.push(footprint(prop));
    });
    (lv.walls || []).forEach((w) => {
      rects.push({ x: w.x, y: w.y, w: w.w, h: w.h });
    });
    return rects;
  }

  ETD.Levels = {
    list: LEVELS,
    footprint: footprint,
    colliders: colliders
  };
})(window.ETD);
