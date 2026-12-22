/* ============================================================
   Escape the Deadline — procedural 2.5D cartoon artwork
   Every prop, pickup and distraction is drawn with canvas paths
   (no image files are used anywhere in the game).
   ============================================================ */
window.ETD = window.ETD || {};

(function (ETD) {
  'use strict';

  const U = ETD.U;
  const OUT = '#241536';

  const S = {};

  /* ---------------- primitive helpers ---------------- */

  S.rr = function (ctx, x, y, w, h, r) {
    const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  };

  S.shadow = function (ctx, x, y, rx, ry, alpha) {
    ctx.save();
    ctx.fillStyle = 'rgba(18, 10, 38,' + (alpha === undefined ? 0.28 : alpha) + ')';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // 2.5D box: (x, yb) is the bottom-left of the FRONT face.
  S.box = function (ctx, x, yb, w, h, d, pal) {
    const dy = d * 0.55;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = OUT;

    // top face
    ctx.beginPath();
    ctx.moveTo(x, yb - h);
    ctx.lineTo(x + w, yb - h);
    ctx.lineTo(x + w + d, yb - h - dy);
    ctx.lineTo(x + d, yb - h - dy);
    ctx.closePath();
    ctx.fillStyle = pal.top;
    ctx.fill();
    ctx.stroke();

    // right side face
    ctx.beginPath();
    ctx.moveTo(x + w, yb);
    ctx.lineTo(x + w + d, yb - dy);
    ctx.lineTo(x + w + d, yb - h - dy);
    ctx.lineTo(x + w, yb - h);
    ctx.closePath();
    ctx.fillStyle = pal.side;
    ctx.fill();
    ctx.stroke();

    // front face
    ctx.beginPath();
    ctx.rect(x, yb - h, w, h);
    ctx.fillStyle = pal.front;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  S.pal = function (front, top, side) {
    return { front: front, top: top || front, side: side || front };
  };

  S.star = function (ctx, x, y, r, points, inner) {
    ctx.beginPath();
    const n = points || 4;
    for (let i = 0; i < n * 2; i++) {
      const rad = (i % 2 === 0) ? r : r * (inner || 0.42);
      const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };

  S.panel = function (ctx, x, y, w, h, r, fill, stroke) {
    S.rr(ctx, x, y, w, h, r || 12);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  };

  S.text = function (ctx, str, x, y, size, color, align, weight) {
    ctx.save();
    ctx.font = (weight || '900') + ' ' + size + 'px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
    ctx.restore();
  };

  /* ============================================================
     FLOOR PROPS (depth sorted by footprint)
     ============================================================ */

  function ground(p) {
    const fd = p.d || 44;
    return { x0: p.x - p.w / 2, yb: p.y + fd / 2, fd: fd };
  }

  const PROP_DRAWERS = {

    /* ---- bed ---- */
    bed: function (ctx, p) {
      const g = ground(p);
      S.shadow(ctx, p.x + 14, p.y + 6, p.w * 0.55, g.fd * 0.5, 0.3);
      // frame
      S.box(ctx, g.x0, g.yb, p.w, 44, g.fd, S.pal('#a9713f', '#c98c52', '#8a5a30'));
      // mattress + blanket
      const my = g.yb - 44;
      S.box(ctx, g.x0 + 6, my, p.w - 12, 26, g.fd - 10, S.pal(p.blanket || '#5b8def', p.blanketTop || '#7aa5ff', '#3f6bcc'));
      // pillow
      const px = g.x0 + 18, py = my - 26 - (g.fd - 10) * 0.5;
      ctx.save();
      ctx.translate(px + 62, py + 4);
      ctx.rotate(-0.05);
      S.panel(ctx, -62, -22, 124, 44, 16, '#fff7e6', OUT);
      S.panel(ctx, -52, -16, 104, 12, 6, '#ffe9c7');
      ctx.restore();
      // blanket stripes
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 5;
      for (let i = 0; i < 4; i++) {
        const sx = g.x0 + 150 + i * 30;
        ctx.beginPath();
        ctx.moveTo(sx, my - 2);
        ctx.lineTo(sx + 10, my - 24);
        ctx.stroke();
      }
      ctx.restore();
    },

    /* ---- desk ---- */
    desk: function (ctx, p) {
      const g = ground(p);
      S.shadow(ctx, p.x + 10, p.y + 6, p.w * 0.55, g.fd * 0.5, 0.28);
      S.box(ctx, g.x0, g.yb, p.w, p.h || 78, g.fd, S.pal('#d59a5c', '#f0c088', '#a97442'));
      // drawers
      ctx.save();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 2.5;
      const dw = p.w / 2 - 16;
      for (let i = 0; i < 2; i++) {
        S.panel(ctx, g.x0 + 10 + i * (dw + 12), g.yb - (p.h || 78) + 16, dw, 34, 8, '#c98a4d', OUT);
        S.panel(ctx, g.x0 + 10 + i * (dw + 12) + dw / 2 - 14, g.yb - (p.h || 78) + 29, 28, 7, 4, '#ffd23f');
      }
      ctx.restore();
      // desk clutter on top
      const ty = g.yb - (p.h || 78) - g.fd * 0.3;
      if (p.papers !== false) {
        ctx.save();
        ctx.translate(g.x0 + p.w * 0.34, ty);
        ctx.rotate(-0.12);
        S.panel(ctx, -34, -12, 68, 30, 5, '#fffdf2', OUT);
        ctx.strokeStyle = '#c8bda6';
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(-26 + i * 6, -5 + i * 7);
          ctx.lineTo(24, -5 + i * 7);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (p.mug) {
        ctx.save();
        ctx.translate(g.x0 + p.w * 0.78, ty + 4);
        S.panel(ctx, -14, -26, 28, 30, 8, '#ff5d8f', OUT);
        ctx.beginPath();
        ctx.arc(16, -12, 9, -Math.PI / 2, Math.PI / 2);
        ctx.strokeStyle = OUT;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      }
      if (p.lamp) {
        ctx.save();
        ctx.translate(g.x0 + p.w * 0.14, ty + 2);
        S.panel(ctx, -4, -18, 8, 20, 4, '#4a3a78', OUT);
        ctx.beginPath();
        ctx.moveTo(-22, -18);
        ctx.lineTo(22, -18);
        ctx.lineTo(32, -52);
        ctx.lineTo(-32, -52);
        ctx.closePath();
        ctx.fillStyle = '#ffd23f';
        ctx.fill();
        ctx.strokeStyle = OUT;
        ctx.lineWidth = 3;
        ctx.stroke();
        S.panel(ctx, -34, -58, 68, 10, 5, '#ffb703', OUT);
        ctx.restore();
      }
    },

    /* ---- bookshelf ---- */
    bookshelf: function (ctx, p) {
      const g = ground(p);
      const h = p.h || 190;
      S.shadow(ctx, p.x + 12, p.y + 6, p.w * 0.55, g.fd * 0.5, 0.32);
      S.box(ctx, g.x0, g.yb, p.w, h, g.fd, S.pal('#9c6b3d', '#c48a55', '#7b5028'));
      // shelves
      const shelves = p.shelves || 3;
      const innerX = g.x0 + 12;
      const innerW = p.w - 24;
      const topY = g.yb - h + 12;
      const availH = h - 24;
      const rowH = availH / shelves;
      const rnd = U.seeded((p.x * 31 + p.y * 17) | 0);
      const colors = ['#ff5d8f', '#4cc9f0', '#ffd23f', '#35d07f', '#b07cff', '#ff8c42', '#ef476f', '#06d6a0', '#f9c74f'];
      for (let s = 0; s < shelves; s++) {
        const sy = topY + s * rowH;
        S.panel(ctx, innerX, sy, innerW, rowH - 8, 6, '#3b2416', OUT);
        // books
        let bx = innerX + 6;
        while (bx < innerX + innerW - 12) {
          const bw = 10 + Math.floor(rnd() * 12);
          const bh = (rowH - 8) * (0.55 + rnd() * 0.35);
          if (bx + bw > innerX + innerW - 6) break;
          const col = colors[Math.floor(rnd() * colors.length)];
          const by = sy + (rowH - 8) - bh;
          S.panel(ctx, bx, by, bw, bh, 3, col, 'rgba(36,21,54,0.75)');
          bx += bw + 2;
        }
      }
    },

    /* ---- cabinet with keypad ---- */
    cabinet: function (ctx, p) {
      const g = ground(p);
      const h = p.h || 140;
      S.shadow(ctx, p.x + 12, p.y + 6, p.w * 0.55, g.fd * 0.5, 0.3);
      S.box(ctx, g.x0, g.yb, p.w, h, g.fd, S.pal('#7b8fb5', '#9db1d6', '#5d6f92'));
      const dx = g.x0 + 16, dy = g.yb - h + 16;
      const dw = p.w / 2 - 22, dh = h - 34;
      for (let i = 0; i < 2; i++) {
        S.panel(ctx, dx + i * (dw + 12), dy, dw, dh, 8, '#6a7fa6', OUT);
        S.panel(ctx, dx + i * (dw + 12) + dw / 2 - 16, dy + dh / 2 - 5, 32, 10, 5, '#e8eefc', OUT);
      }
      // keypad
      const kx = g.x0 + p.w - 46;
      S.panel(ctx, kx, g.yb - h + 18, 34, 46, 7, '#22315a', OUT);
      const lock = p.unlocked;
      ctx.fillStyle = lock ? '#35d07f' : '#ff5d8f';
      ctx.beginPath();
      ctx.arc(kx + 17, g.yb - h + 32, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      S.panel(ctx, kx + 6, g.yb - h + 46, 22, 12, 4, lock ? '#8ff0b5' : '#ff9bb4', OUT);
    },

    /* ---- study computer ---- */
    computer: function (ctx, p) {
      const g = ground(p);
      S.shadow(ctx, p.x + 12, p.y + 6, p.w * 0.55, g.fd * 0.5, 0.3);
      S.box(ctx, g.x0, g.yb, p.w, 76, g.fd, S.pal('#6f8fd0', '#8fb0ec', '#4d6aa6'));
      const cx = p.x;
      const baseY = g.yb - 76 - g.fd * 0.28;
      // monitor stand
      S.panel(ctx, cx - 12, baseY - 22, 24, 22, 5, '#2b2340', OUT);
      S.panel(ctx, cx - 30, baseY - 8, 60, 10, 5, '#2b2340', OUT);
      // screen
      S.panel(ctx, cx - 56, baseY - 96, 112, 76, 10, '#22304d', OUT);
      S.panel(ctx, cx - 48, baseY - 88, 96, 60, 6, '#0f1a2e');
      ctx.save();
      ctx.strokeStyle = '#4cc9f0';
      ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - 40, baseY - 80 + i * 12);
        ctx.lineTo(cx - 40 + 22 + ((i * 37) % 46), baseY - 80 + i * 12);
        ctx.stroke();
      }
      ctx.restore();
      // keyboard
      S.panel(ctx, cx - 44, baseY - 16, 88, 16, 5, '#323a5c', OUT);
      // little cursor blink
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(cx + 4, baseY - 80 + 2, 7, 9);
    },

    /* ---- kiosk terminal (puzzle stations in level 3) ---- */
    kiosk: function (ctx, p) {
      const g = ground(p);
      S.shadow(ctx, p.x + 8, p.y + 5, p.w * 0.6, g.fd * 0.55, 0.3);
      S.box(ctx, g.x0 + 6, g.yb, p.w - 12, p.h || 120, g.fd, S.pal('#5f4bb5', '#7d68d6', '#443488'));
      // screen
      const sw = p.w - 28, sh = 48;
      const sx = p.x - sw / 2, sy = g.yb - (p.h || 120) - g.fd * 0.25 + 6;
      S.panel(ctx, sx, sy - sh, sw, sh, 10, '#0f1a2e', OUT);
      ctx.save();
      ctx.fillStyle = 'rgba(76,201,240,0.9)';
      ctx.font = '900 12px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.screenText || 'PUZZLE', p.x, sy - sh / 2);
      ctx.restore();
      // glowing edge
      S.panel(ctx, sx - 3, sy - sh - 3, sw + 6, 6, 3, '#4cc9f0');
    },

    /* ---- laptop desk (final level) ---- */
    deskLaptop: function (ctx, p) {
      const g = ground(p);
      S.shadow(ctx, p.x + 10, p.y + 6, p.w * 0.55, g.fd * 0.5, 0.28);
      S.box(ctx, g.x0, g.yb, p.w, p.h || 74, g.fd, S.pal('#c9c4e6', '#e6e2ff', '#a29cc7'));
      const topY = g.yb - (p.h || 74) - g.fd * 0.28;
      const cx = p.x - 14;
      // laptop base + screen (facing away, we see the lid back)
      S.panel(ctx, cx - 40, topY - 10, 80, 14, 4, '#d7d2f0', OUT);
      ctx.save();
      ctx.translate(cx, topY - 10);
      ctx.rotate(-0.06);
      S.panel(ctx, -40, -58, 80, 52, 8, '#5c6382', OUT);
      // sticker on the lid
      if (p.sticker && p.sticker !== 'none') {
        ctx.beginPath();
        ctx.arc(0, -30, 13, 0, Math.PI * 2);
        ctx.fillStyle = p.sticker;
        ctx.fill();
        ctx.strokeStyle = OUT;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        S.star(ctx, 0, -30, 7, 4, 0.45);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fill();
      }
      ctx.restore();
      // mug beside right side
      if (p.mug) {
        ctx.save();
        ctx.translate(cx + 58, topY + 4);
        S.panel(ctx, -13, -28, 26, 28, 8, '#35d07f', OUT);
        ctx.beginPath();
        ctx.arc(15, -14, 8, -Math.PI / 2, Math.PI / 2);
        ctx.strokeStyle = OUT;
        ctx.lineWidth = 3.5;
        ctx.stroke();
        // steam
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-5, -34);
        ctx.quadraticCurveTo(2, -42, -5, -50);
        ctx.stroke();
        ctx.restore();
      }
    },

    /* ---- plant ---- */
    plant: function (ctx, p, t) {
      const g = ground(p);
      const sway = Math.sin((t || 0) * 1.4 + p.x * 0.01) * 0.05;
      S.shadow(ctx, p.x + 6, p.y + 5, p.w * 0.45, g.fd * 0.5, 0.28);
      // pot
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(g.x0 + 8, g.yb - 34);
      ctx.lineTo(g.x0 + p.w - 8, g.yb - 34);
      ctx.lineTo(g.x0 + p.w - 16, g.yb);
      ctx.lineTo(g.x0 + 16, g.yb);
      ctx.closePath();
      ctx.fillStyle = '#d9714e';
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 3;
      ctx.stroke();
      S.panel(ctx, g.x0 + 4, g.yb - 42, p.w - 8, 14, 6, '#ef8a63', OUT);
      // leaves
      ctx.translate(p.x, g.yb - 42);
      ctx.rotate(sway);
      const leaves = 7;
      for (let i = 0; i < leaves; i++) {
        const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.42;
        const len = (p.h || 96) * (0.66 + (i % 3) * 0.11);
        ctx.save();
        ctx.rotate(a + Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(16, -len * 0.5, 0, -len);
        ctx.quadraticCurveTo(-16, -len * 0.5, 0, 0);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? '#35d07f' : '#2aa866';
        ctx.fill();
        ctx.strokeStyle = OUT;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    },

    /* ---- floor lamp ---- */
    lamp: function (ctx, p) {
      S.shadow(ctx, p.x + 4, p.y + 6, 30, 14, 0.28);
      S.panel(ctx, p.x - 26, p.y - 4, 52, 16, 8, '#4a3a78', OUT);
      S.panel(ctx, p.x - 5, p.y - (p.h || 190), 10, (p.h || 190) - 10, 5, '#33274f', OUT);
      const ty = p.y - (p.h || 190);
      ctx.beginPath();
      ctx.moveTo(p.x - 40, ty);
      ctx.lineTo(p.x + 40, ty);
      ctx.lineTo(p.x + 58, ty - 62);
      ctx.lineTo(p.x - 58, ty - 62);
      ctx.closePath();
      ctx.fillStyle = '#ffd23f';
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 3.5;
      ctx.stroke();
      S.panel(ctx, p.x - 62, ty - 74, 124, 14, 7, '#ffb703', OUT);
    },

    /* ---- clutter pile ---- */
    clutter: function (ctx, p) {
      const g = ground(p);
      S.shadow(ctx, p.x, p.y + 4, p.w * 0.5, g.fd * 0.45, 0.22);
      // pizza box
      ctx.save();
      ctx.translate(g.x0 + 20, g.yb - 6);
      ctx.rotate(-0.08);
      S.panel(ctx, 0, -18, 58, 18, 4, '#e6b877', OUT);
      S.panel(ctx, 4, -34, 58, 18, 4, '#f2c98f', OUT);
      ctx.restore();
      // papers
      ctx.save();
      ctx.translate(g.x0 + p.w * 0.5, g.yb - 4);
      ctx.rotate(0.12);
      S.panel(ctx, -30, -10, 60, 22, 4, '#fffdf2', OUT);
      ctx.restore();
      ctx.save();
      ctx.translate(g.x0 + p.w * 0.72, g.yb - 2);
      ctx.rotate(-0.2);
      S.panel(ctx, -24, -8, 48, 18, 4, '#ffe9c7', OUT);
      ctx.restore();
      // cup
      S.panel(ctx, g.x0 + p.w * 0.88, g.yb - 34, 22, 26, 6, '#4cc9f0', OUT);
    },

    /* ---- stool / chair ---- */
    chair: function (ctx, p) {
      const g = ground(p);
      S.shadow(ctx, p.x + 4, p.y + 4, p.w * 0.5, g.fd * 0.5, 0.25);
      S.box(ctx, g.x0 + 8, g.yb - 22, p.w - 16, 20, g.fd - 12, S.pal('#8e6bbd', '#a98bd6', '#6f4f9b'));
      ctx.fillStyle = '#5b3fa8';
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.rect(g.x0 + 14, g.yb - 22, 8, 22);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(g.x0 + p.w - 22, g.yb - 22, 8, 22);
      ctx.fill();
      ctx.stroke();
      // backrest
      S.panel(ctx, g.x0 + 6, g.yb - 66, p.w - 12, 22, 8, '#8e6bbd', OUT);
    },

    /* ---- book stack decor ---- */
    books: function (ctx, p) {
      const g = ground(p);
      S.shadow(ctx, p.x + 4, p.y + 4, p.w * 0.5, 10, 0.2);
      const cols = ['#ff5d8f', '#4cc9f0', '#ffd23f', '#35d07f'];
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.translate(g.x0 + 6 + i * 3, g.yb - i * 14);
        ctx.rotate((i - 1) * 0.06);
        S.panel(ctx, 0, -13, p.w - 14, 13, 3, cols[i % cols.length], OUT);
        ctx.restore();
      }
    },

    /* ---- locker (decor) ---- */
    locker: function (ctx, p) {
      const g = ground(p);
      S.shadow(ctx, p.x + 8, p.y + 5, p.w * 0.5, g.fd * 0.5, 0.3);
      S.box(ctx, g.x0, g.yb, p.w, p.h || 170, g.fd, S.pal('#6f8fb5', '#93b2d6', '#4f6d92'));
      S.panel(ctx, g.x0 + 10, g.yb - (p.h || 170) + 14, p.w - 20, (p.h || 170) - 28, 8, '#5d7b9e', OUT);
      ctx.strokeStyle = '#2d3f58';
      ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(g.x0 + 18, g.yb - (p.h || 170) + 30 + i * 12);
        ctx.lineTo(g.x0 + p.w - 18, g.yb - (p.h || 170) + 30 + i * 12);
        ctx.stroke();
      }
      S.panel(ctx, g.x0 + p.w - 26, g.yb - (p.h || 170) + (p.h || 170) / 2, 10, 22, 4, '#ffd23f', OUT);
    },

    /* ---- printer / copier (decor) ---- */
    printer: function (ctx, p) {
      const g = ground(p);
      S.shadow(ctx, p.x + 8, p.y + 5, p.w * 0.55, g.fd * 0.5, 0.28);
      S.box(ctx, g.x0, g.yb, p.w, 70, g.fd, S.pal('#d8d6ec', '#f0effc', '#b1afc9'));
      const topY = g.yb - 70 - g.fd * 0.3;
      S.panel(ctx, g.x0 + 14, topY - 18, p.w - 28, 14, 5, '#9ea6c9', OUT);
      S.panel(ctx, g.x0 + 16, g.yb - 56, p.w - 32, 16, 5, '#fffdf2', OUT);
      ctx.fillStyle = '#35d07f';
      ctx.beginPath();
      ctx.arc(g.x0 + 20, g.yb - 24, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    },

    /* ---- table (assignment zone) ---- */
    table: function (ctx, p) {
      const g = ground(p);
      S.shadow(ctx, p.x + 10, p.y + 6, p.w * 0.55, g.fd * 0.5, 0.28);
      // legs
      const lh = 54;
      S.panel(ctx, g.x0 + 14, g.yb - lh, 14, lh, 5, '#7a5230', OUT);
      S.panel(ctx, g.x0 + p.w - 28, g.yb - lh, 14, lh, 5, '#7a5230', OUT);
      S.panel(ctx, g.x0 + p.w + g.fd - 30, g.yb - lh - g.fd * 0.4, 14, lh, 5, '#6a4628', OUT);
      S.box(ctx, g.x0, g.yb - lh, p.w, 18, g.fd, S.pal('#d59a5c', '#f0c088', '#a97442'));
      // papers spread on top
      const ty = g.yb - lh - 18 - g.fd * 0.3;
      ctx.save();
      ctx.translate(p.x - p.w * 0.2, ty);
      ctx.rotate(0.08);
      S.panel(ctx, -26, -12, 52, 24, 4, '#fffdf2', OUT);
      ctx.restore();
      ctx.save();
      ctx.translate(p.x + p.w * 0.16, ty + 6);
      ctx.rotate(-0.14);
      S.panel(ctx, -24, -12, 48, 24, 4, '#ffe9c7', OUT);
      ctx.restore();
    },

    /* ---- maze wall block ---- */
    wallblock: function (ctx, p) {
      const g = ground(p);
      const h = p.h || 120;
      S.box(ctx, g.x0, g.yb, p.w, h, g.fd || 40, S.pal(p.color || '#5a3f8f', p.top || '#7a5cb8', p.side || '#3f2b68'));
      // bricks
      ctx.save();
      ctx.strokeStyle = 'rgba(20, 12, 40, 0.35)';
      ctx.lineWidth = 3;
      const rows = 3;
      for (let r = 1; r < rows; r++) {
        const y = g.yb - h + (h / rows) * r;
        ctx.beginPath();
        ctx.moveTo(g.x0 + 4, y);
        ctx.lineTo(g.x0 + p.w - 4, y);
        ctx.stroke();
      }
      for (let r = 0; r < rows; r++) {
        const y0 = g.yb - h + (h / rows) * r;
        const y1 = y0 + h / rows;
        const off = r % 2 === 0 ? 0.33 : 0.66;
        ctx.beginPath();
        ctx.moveTo(g.x0 + p.w * off, y0 + 2);
        ctx.lineTo(g.x0 + p.w * off, y1 - 2);
        ctx.stroke();
      }
      ctx.restore();
      // little top highlight
      S.panel(ctx, g.x0 + 10, g.yb - h - 14, p.w * 0.3, 6, 3, 'rgba(255,255,255,0.16)');
    },

    /* ---- rug (decor, drawn on floor pass) ---- */
    rug: function (ctx, p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.w / 2, p.d / 2, 0, 0, Math.PI * 2);
      ctx.fillStyle = p.color || '#7a4b9e';
      ctx.fill();
      ctx.strokeStyle = 'rgba(36,21,54,0.8)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, p.w / 2 - 26, p.d / 2 - 20, 0, 0, Math.PI * 2);
      ctx.strokeStyle = p.color2 || '#ffb703';
      ctx.lineWidth = 6;
      ctx.setLineDash([14, 12]);
      ctx.stroke();
      ctx.restore();
    },

    /* ---- exit mat / stairs prompt decal ---- */
    mat: function (ctx, p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      S.rr(ctx, -p.w / 2, -p.d / 2, p.w, p.d, 10);
      ctx.fillStyle = p.color || '#3f2b68';
      ctx.fill();
      ctx.strokeStyle = 'rgba(36,21,54,0.7)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
  };

  /* ============================================================
     WALL PROPS (drawn on the back wall)
     ============================================================ */

  const WALL_DRAWERS = {

    window: function (ctx, p, t) {
      const x = p.x - p.w / 2, y = p.y - p.h / 2, w = p.w, h = p.h;
      // frame
      S.panel(ctx, x - 12, y - 12, w + 24, h + 24, 14, '#6b4b8a', OUT);
      S.panel(ctx, x - 4, y - 4, w + 8, h + 8, 10, '#3a2a5c', OUT);
      // sky
      ctx.save();
      S.rr(ctx, x, y, w, h, 8);
      ctx.clip();
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      if (p.night === false) {
        grad.addColorStop(0, '#7fd7ff');
        grad.addColorStop(1, '#d8f6ff');
      } else {
        grad.addColorStop(0, '#14104a');
        grad.addColorStop(0.6, '#3b2a7a');
        grad.addColorStop(1, '#7a4fa8');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      if (p.night !== false) {
        // stars
        const rnd = U.seeded(97);
        for (let i = 0; i < 16; i++) {
          const sx = x + 8 + rnd() * (w - 16);
          const sy = y + 8 + rnd() * (h * 0.7);
          const tw = 0.55 + 0.45 * Math.sin((t || 0) * 2.2 + i);
          ctx.fillStyle = 'rgba(255,255,255,' + (0.4 + tw * 0.6) + ')';
          S.star(ctx, sx, sy, 2 + tw * 2.6, 4, 0.4);
          ctx.fill();
        }
        // moon
        ctx.beginPath();
        ctx.arc(x + w * 0.74, y + h * 0.3, 22, 0, Math.PI * 2);
        ctx.fillStyle = '#fff4b8';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + w * 0.74 + 10, y + h * 0.3 - 6, 19, 0, Math.PI * 2);
        ctx.fillStyle = '#2a1f62';
        ctx.fill();
      } else {
        // sun + clouds
        ctx.beginPath();
        ctx.arc(x + w * 0.78, y + h * 0.26, 22, 0, Math.PI * 2);
        ctx.fillStyle = '#ffd23f';
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        const cl = (t || 0) * 8;
        for (let i = 0; i < 3; i++) {
          const cx = x + ((i * 90 + cl) % (w + 80)) - 40;
          const cy = y + 24 + i * 16;
          ctx.beginPath();
          ctx.ellipse(cx, cy, 24, 11, 0, 0, Math.PI * 2);
          ctx.ellipse(cx + 18, cy + 4, 18, 9, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // skyline
      ctx.fillStyle = p.night === false ? '#8fb6d8' : '#1a1440';
      const baseY = y + h;
      const sk = [0.22, 0.4, 0.16, 0.34, 0.28, 0.46, 0.2, 0.36, 0.26];
      for (let i = 0; i < sk.length; i++) {
        const bw = w / sk.length;
        const bh = h * sk[i];
        ctx.fillRect(x + i * bw, baseY - bh, bw + 1, bh);
        if (p.night !== false) {
          ctx.fillStyle = 'rgba(255,210,63,0.75)';
          for (let wy = 0; wy < 3; wy++) {
            for (let wx2 = 0; wx2 < 2; wx2++) {
              ctx.fillRect(x + i * bw + 3 + wx2 * (bw / 2), baseY - bh + 6 + wy * 11, 4, 5);
            }
          }
          ctx.fillStyle = '#1a1440';
        }
      }
      ctx.restore();
      // mullions
      ctx.save();
      ctx.strokeStyle = '#6b4b8a';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(p.x, y);
      ctx.lineTo(p.x, y + h);
      ctx.moveTo(x, y + h / 2);
      ctx.lineTo(x + w, y + h / 2);
      ctx.stroke();
      ctx.restore();
      // curtains
      ctx.save();
      const cw = w * 0.2;
      ctx.beginPath();
      ctx.moveTo(x - 4, y - 6);
      ctx.lineTo(x + cw, y - 6);
      ctx.quadraticCurveTo(x + cw * 0.7, y + h * 0.5, x + cw * 0.2, y + h + 8);
      ctx.lineTo(x - 4, y + h + 8);
      ctx.closePath();
      ctx.fillStyle = p.curtain || '#c94f7c';
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + w + 4, y - 6);
      ctx.lineTo(x + w - cw, y - 6);
      ctx.quadraticCurveTo(x + w - cw * 0.7, y + h * 0.5, x + w - cw * 0.2, y + h + 8);
      ctx.lineTo(x + w + 4, y + h + 8);
      ctx.closePath();
      ctx.fillStyle = p.curtain || '#c94f7c';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      // sill
      S.panel(ctx, x - 20, y + h + 10, w + 40, 16, 8, '#8f6bb5', OUT);
    },

    poster: function (ctx, p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot || 0);
      const w = p.w, h = p.h;
     –0; // no-op keep numeric
    },

    door: function (ctx, p) {
      const x = p.x - p.w / 2;
      const yb = p.y;
      const w = p.w, h = p.h || 210;
      // frame
      S.panel(ctx, x - 14, yb - h - 16, w + 28, h + 22, 12, p.frame || '#6b4b8a', OUT);
      // door slab
      S.panel(ctx, x, yb - h, w, h, 10, p.color || '#c96f3f', OUT);
      // panels
      S.panel(ctx, x + 14, yb - h + 16, w - 28, h * 0.42, 8, p.colorSide || '#b25c31', OUT);
      S.panel(ctx, x + 14, yb - h + 16 + h * 0.42 + 12, w - 28, h * 0.4, 8, p.colorSide || '#b25c31', OUT);
      // handle
      ctx.beginPath();
      ctx.arc(x + w - 22, yb - h * 0.52, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd23f';
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 3;
      ctx.stroke();
      // sign
      if (p.sign) {
        S.panel(ctx, p.x - w * 0.34, yb - h - 4, w * 0.68, 24, 8, p.signColor || '#ffe9c7', OUT);
        S.text(ctx, p.sign, p.x, yb - h + 8, 13, OUT);
      }
      // lock / state icon
      if (p.locked === true || p.locked === false) {
        const lx = p.x, ly = yb - h * 0.52 - 4;
        ctx.beginPath();
        ctx.arc(lx, ly, 20, 0, Math.PI * 2);
        ctx.fillStyle = p.locked ? 'rgba(239,45,86,0.92)' : 'rgba(53,208,127,0.95)';
        ctx.fill();
        ctx.strokeStyle = OUT;
        ctx.lineWidth = 3.5;
        ctx.stroke();
        if (p.locked) {
          // padlock
          S.panel(ctx, lx - 9, ly - 1, 18, 14, 4, '#fff', OUT);
          ctx.beginPath();
          ctx.arc(lx, ly - 2, 6, Math.PI, 0);
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 3.5;
          ctx.stroke();
        } else {
          // arrow / open
          ctx.beginPath();
          ctx.moveTo(lx - 7, ly);
          ctx.lineTo(lx + 7, ly);
          ctx.moveTo(lx + 1, ly - 6);
          ctx.lineTo(lx + 7, ly);
          ctx.lineTo(lx + 1, ly + 6);
          ctx.strokeStyle = '#08301c';
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }
      // exit glow mat at the base
      if (p.glow) {
        S.shadow(ctx, p.x, yb + 6, w * 0.7, 16, 0.25);
      }
    },

    board: function (ctx, p) {
      const x = p.x - p.w / 2, y = p.y - p.h / 2, w = p.w, h = p.h;
      S.panel(ctx, x - 10, y - 10, w + 20, h + 20, 10, p.frame || '#8a5a34', OUT);
      S.panel(ctx, x, y, w, h, 6, p.bg || '#2f6b4f', OUT);
      if (p.title) {
        S.text(ctx, p.title, p.x, y + 22, 17, p.titleColor || '#fff7e6');
      }
      const lines = p.lines || [];
      ctx.save();
      ctx.font = '700 13.5px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = p.ink || '#e6f7ee';
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], x + 18, y + 48 + i * 22);
      }
      ctx.restore();
      // chalk tray
      S.panel(ctx, x + w * 0.2, y + h + 8, w * 0.6, 8, 4, '#8a5a34', OUT);
    },

    clock: function (ctx, p, t) {
      const r = p.r || 42;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.beginPath();
      ctx.arc(0, 0, r + 8, 0, Math.PI * 2);
      ctx.fillStyle = '#6b4b8a';
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = '#fff7e6';
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = OUT;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (r - 8), Math.sin(a) * (r - 8));
        ctx.lineTo(Math.cos(a) * (r - 3), Math.sin(a) * (r - 3));
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
      const now = t || 0;
      const ha = (now * 0.5) % (Math.PI * 2) - Math.PI / 2;
      const ma = (now * 3) % (Math.PI * 2) - Math.PI / 2;
      ctx.lineCap = 'round';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ha) * r * 0.5, Math.sin(ha) * r * 0.5);
      ctx.stroke();
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ma) * r * 0.76, Math.sin(ma) * r * 0.76);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ef2d56';
      ctx.fill();
      ctx.restore();
    }
  };

  /* ============================================================
     DRAW DISPATCH
     ============================================================ */

  S.drawProp = function (ctx, p, t) {
    const fn = PROP_DRAWERS[p.prop];
    if (!fn) return;
    ctx.save();
    if (p.scale) {
      ctx.translate(p.x, p.y);
      ctx.scale(p.scale, p.scale);
      ctx.translate(-p.x, -p.y);
    }
    fn(ctx, p, t);
    ctx.restore();
  };

  S.drawWallProp = function (ctx, p, t) {
    const fn = WALL_DRAWERS[p.prop];
    if (!fn) return;
    ctx.save();
    fn(ctx, p, t);
    ctx.restore();
  };

  // Depth sort key for a floor prop (front-bottom of its footprint).
  S.propBaseY = function (p) {
    const fd = p.d || 44;
    return p.y + fd / 2;
  };

  /* ============================================================
     COLLECTIBLES (glowing pickups)
     ============================================================ */

  const ITEM_COLORS = {
    book: '#ffd23f',
    note: '#4cc9f0',
    doc: '#ff8c42',
    highlighter: '#ff5d8f',
    flashcards: '#b07cff',
    coffee: '#35d07f',
    report: '#ffd23f'
  };

  S.itemColor = function (item) {
    return ITEM_COLORS[item] || '#ffd23f';
  };

  S.drawPickupGlow = function (ctx, p, t) {
    const bob = Math.sin((t || 0) * 2.6 + (p.x + p.y) * 0.01) * 5;
    const cy = p.y - 26 + bob;
    const col = S.itemColor(p.item);
    const pulse = 0.72 + 0.28 * Math.sin((t || 0) * 3.4);
    ctx.save();
    // ground glow
    const g = ctx.createRadialGradient(p.x, p.y + 6, 4, p.x, p.y + 6, 64 * pulse);
    g.addColorStop(0, 'rgba(255,240,150,0.55)');
    g.addColorStop(1, 'rgba(255,240,150,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 6, 64 * pulse, 30 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    // halo
    const h = ctx.createRadialGradient(p.x, cy, 4, p.x, cy, 58);
    h.addColorStop(0, col + 'cc');
    h.addColorStop(0.45, col + '55');
    h.addColorStop(1, col + '00');
    ctx.fillStyle = h;
    ctx.beginPath();
    ctx.arc(p.x, cy, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  S.drawPickup = function (ctx, p, t) {
    const bob = Math.sin((t || 0) * 2.6 + (p.x + p.y) * 0.01) * 5;
    const cy = p.y - 26 + bob;
    const col = S.itemColor(p.item);
    ctx.save();
    ctx.translate(p.x, cy);
    ctx.rotate(Math.sin((t || 0) * 1.8 + p.x) * 0.09);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 3;

    if (p.item === 'book') {
      // cover
      S.panel(ctx, -20, -24, 40, 44, 5, p.color || '#ff5d8f', OUT);
      // pages
      S.panel(ctx, 8, -21, 8, 38, 3, '#fffdf2', OUT);
      // spine detail
      ctx.fillStyle = '#ffe9c7';
      ctx.fillRect(-14, -16, 18, 5);
      ctx.fillRect(-14, -6, 18, 4);
      S.star(ctx, -2, 4, 7, 4, 0.45);
      ctx.fillStyle = col;
      ctx.fill();
    } else if (p.item === 'note') {
      ctx.rotate(-0.12);
      S.panel(ctx, -19, -24, 38, 46, 4, '#fffdf2', OUT);
      // folded corner
      ctx.beginPath();
      ctx.moveTo(19, -24);
      ctx.lineTo(19, -14);
      ctx.lineTo(9, -24);
      ctx.closePath();
      ctx.fillStyle = '#e6ddc4';
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#8a9ec4';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(-12, -12 + i * 9);
        ctx.lineTo(6 + (i % 2) * 4, -12 + i * 9);
        ctx.stroke();
      }
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, -30, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.item === 'doc' || p.item === 'report') {
      S.panel(ctx, -21, -26, 42, 52, 4, '#fffdf2', OUT);
      ctx.fillStyle = p.item === 'report' ? '#ffd23f' : '#ff8c42';
      ctx.fillRect(-21, -26, 42, 12);
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.rect(-21, -26, 42, 52);
      ctx.stroke();
      ctx.strokeStyle = '#8a9ec4';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(-13, -8 + i * 8);
        ctx.lineTo(10 - (i % 3) * 5, -8 + i * 8);
        ctx.stroke();
      }
      if (p.item === 'report') {
        ctx.beginPath();
        ctx.arc(12, 14, 9, 0, Math.PI * 2);
        ctx.fillStyle = '#ef2d56';
        ctx.fill();
        ctx.strokeStyle = OUT;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    } else if (p.item === 'highlighter') {
      ctx.rotate(-0.3);
      S.panel(ctx, -8, -26, 16, 44, 4, '#ffe14d', OUT);
      S.panel(ctx, -8, -34, 16, 10, 3, '#ff5d8f', OUT);
      S.panel(ctx, -5, 16, 10, 8, 3, '#3a2a5c', OUT);
    } else if (p.item === 'flashcards') {
      for (let i = 2; i >= 0; i--) {
        ctx.save();
        ctx.rotate((i - 1) * 0.14);
        S.panel(ctx, -18 + i * 2, -22 + i * 3, 36, 40, 5, ['#b07cff', '#4cc9f0', '#fffdf2'][i], OUT);
        ctx.restore();
      }
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(-10, -6, 20, 4);
    } else if (p.item === 'coffee') {
      ctx.beginPath();
      ctx.moveTo(-16, -16);
      ctx.lineTo(16, -16);
      ctx.lineTo(12, 20);
      ctx.lineTo(-12, 20);
      ctx.closePath();
      ctx.fillStyle = '#fff7e6';
      ctx.fill();
      ctx.stroke();
      S.panel(ctx, -18, -24, 36, 10, 5, '#c96f3f', OUT);
      ctx.strokeStyle = '#4cc9f0';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-14, -2);
      ctx.lineTo(-10, -2);
      ctx.moveTo(4, 2);
      ctx.lineTo(12, 2);
      ctx.stroke();
      // steam
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-4, -32);
      ctx.quadraticCurveTo(4, -40, -4, -48);
      ctx.stroke();
    } else {
      // default: glowing study item box
      S.panel(ctx, -18, -18, 36, 36, 8, col, OUT);
      S.star(ctx, 0, 0, 11, 4, 0.42);
      ctx.fillStyle = '#fff7e6';
      ctx.fill();
    }
    ctx.restore();

    // orbiting sparkles
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const a = (t || 0) * 2 + i * 2.1 + p.x * 0.01;
      const sx = p.x + Math.cos(a) * 30;
      const sy = cy + Math.sin(a * 1.4) * 16 - 6;
      const sr = 4 + Math.sin(a * 3) * 1.6;
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(a * 2);
      ctx.fillStyle = '#fff7e6';
      S.star(ctx, sx, sy, sr, 4, 0.36);
      ctx.fill();
    }
    ctx.restore();
  };

  /* ============================================================
     DISTRACTIONS (hazard pickups: phones, social, games, noise)
     ============================================================ */

  S.drawDistraction = function (ctx, d, t) {
    const now = t || 0;
    const r = d.radius || 70;
    const pulse = 0.5 + 0.5 * Math.sin(now * 5 + d.x * 0.02);
    ctx.save();
    // danger zone ring on the floor
    ctx.beginPath();
    ctx.ellipse(d.x, d.y + 6, r, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(239, 45, 86,' + (0.1 + pulse * 0.1) + ')';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 93, 143,' + (0.55 + pulse * 0.35) + ')';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 10]);
    ctx.lineDashOffset = -now * 22;
    ctx.stroke();
    ctx.setLineDash([]);

    // icon floating above the zone
    const bob = Math.sin(now * 3.2 + d.x * 0.01) * 6;
    const cy = d.y - 44 + bob;
    ctx.translate(d.x, cy);
    ctx.rotate(Math.sin(now * 2.4 + d.y * 0.01) * 0.12);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 3;

    if (d.type === 'phone') {
      S.panel(ctx, -18, -28, 36, 56, 8, '#2b2340', OUT);
      S.panel(ctx, -13, -22, 26, 42, 4, '#4cc9f0');
      // notification badge
      ctx.beginPath();
      ctx.arc(16, -26, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#ef2d56';
      ctx.fill();
      ctx.stroke();
      S.text(ctx, '!', 16, -25, 15, '#fff');
    } else if (d.type === 'social') {
      // speech bubble with heart
      S.panel(ctx, -26, -30, 52, 40, 14, '#ff5d8f', OUT);
      ctx.beginPath();
      ctx.moveTo(-6, 8);
      ctx.lineTo(4, 22);
      ctx.lineTo(10, 8);
      ctx.closePath();
      ctx.fillStyle = '#ff5d8f';
      ctx.fill();
      ctx.stroke();
      // heart
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.bezierCurveTo(-16, -10, -8, -22, 0, -13);
      ctx.bezierCurveTo(8, -22, 16, -10, 0, 2);
      ctx.closePath();
      ctx.fillStyle = '#fff7e6';
      ctx.fill();
      ctx.stroke();
    } else if (d.type === 'game') {
      S.panel(ctx, -28, -16, 56, 30, 14, '#4361ee', OUT);
      // d-pad
      ctx.fillStyle = '#fff7e6';
      ctx.fillRect(-18, -4, 14, 5);
      ctx.fillRect(-13.5, -8.5, 5, 14);
      // buttons
      ctx.beginPath();
      ctx.arc(12, -5, 4, 0, Math.PI * 2);
      ctx.arc(20, 1, 4, 0, Math.PI * 2);
      ctx.fill();
      // joystick
      S.panel(ctx, -4, -46, 8, 26, 4, '#2b2340', OUT);
      ctx.beginPath();
      ctx.arc(0, -48, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd23f';
      ctx.fill();
      ctx.stroke();
    } else {
      // noise: speaker with waves
      S.panel(ctx, -22, -20, 26, 40, 8, '#8338ec', OUT);
      ctx.beginPath();
      ctx.moveTo(4, -22);
      ctx.lineTo(22, -38);
      ctx.lineTo(22, 38);
      ctx.lineTo(4, 22);
      ctx.closePath();
      ctx.fillStyle = '#b07cff';
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.arc(26, 0, 14 + i * 12 + pulse * 6, -0.7, 0.7);
        ctx.stroke();
      }
    }
    ctx.restore();

    // label under the icon
    ctx.save();
    ctx.globalAlpha = 0.95 - pulse * 0.15;
    S.text(ctx, (d.label || 'DISTRACTION').toUpperCase(), d.x, d.y + r * 0.55 + 6, 12, '#ffb3c4');
    ctx.restore();
  };

  /* ============================================================
     INTERACTION PROMPT BUBBLE
     ============================================================ */

  S.drawPrompt = function (ctx, x, y, label, key) {
    ctx.save();
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    const textW = ctx.measureText(label).width;
    const keyText = key || 'SPACE';
    ctx.font = '900 12px "Trebuchet MS", sans-serif';
    const keyW = ctx.measureText(keyText).width + 16;
    const w = textW + keyW + 34;
    const h = 40;
    const px = x - w / 2;
    const py = y - h - 10;
    // bubble
    S.rr(ctx, px, py, w, h, 14);
    ctx.fillStyle = 'rgba(255,247,230,0.97)';
    ctx.fill();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    // pointer
    ctx.beginPath();
    ctx.moveTo(x - 9, py + h - 1);
    ctx.lineTo(x, py + h + 11);
    ctx.lineTo(x + 9, py + h - 1);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,247,230,0.97)';
    ctx.fill();
    ctx.strokeStyle = OUT;
    ctx.stroke();
    // key badge
    S.rr(ctx, px + 8, py + 8, keyW, 24, 8);
    ctx.fillStyle = '#ffd23f';
    ctx.fill();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    S.text(ctx, keyText, px + 8 + keyW / 2, py + 21, 12, OUT);
    // label
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = OUT;
    ctx.fillText(label, px + keyW + 18, py + 21);
    ctx.restore();
  };

  /* ============================================================
     KEY ITEM (drawn floating near the player once collected)
     ============================================================ */

  S.drawKeyIcon = function (ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin((t || 0) * 2) * 0.15);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 3;
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(-12, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-12, 0, 4, 0, Math.PI * 2);
    ctx.fillStyle = OUT;
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.rect(-2, -4, 28, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(16, 4, 6, 8);
    ctx.strokeRect(16, 4, 6, 8);
    ctx.restore();
  };

  ETD.Sprites = S;
})(window.ETD);
