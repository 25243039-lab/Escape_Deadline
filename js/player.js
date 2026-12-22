/* ============================================================
   Escape the Deadline — the animated student (with backpack)
   Drawn fully with canvas paths: walk cycle, facing, shadow.
   ============================================================ */
window.ETD = window.ETD || {};

(function (ETD) {
  'use strict';

  const U = ETD.U;
  const OUT = '#241536';

  function create(x, y) {
    return {
      x: x, y: y,
      r: 15,          // collision radius (feet)
      speed: 215,
      face: 'down',   // down | up | left | right
      walkT: 0,
      moving: false,
      bob: 0,
      hasKey: false,
      squash: 0,
      dustT: 0
    };
  }

  function limb(ctx, x, y, w, h, r, fill) {
    ETD.Sprites.rr(ctx, x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function drawBackpack(ctx, bx, by, tilt) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(tilt);
    // main bag
    ETD.Sprites.panel(ctx, -20, -30, 40, 46, 12, '#ff8c42', OUT);
    // top flap
    ETD.Sprites.panel(ctx, -20, -30, 40, 14, 9, '#ffb066', OUT);
    // front pocket
    ETD.Sprites.panel(ctx, -12, -8, 24, 18, 7, '#ff9e58', OUT);
    // zipper
    ctx.strokeStyle = '#8a3d0f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7, -1);
    ctx.lineTo(7, -1);
    ctx.stroke();
    // buckle
    ETD.Sprites.panel(ctx, -5, -23, 10, 8, 3, '#ffd23f', OUT);
    ctx.restore();
  }

  function drawHead(ctx, face, phase) {
    // neck / shoulders top reference at y = -50
    const hy = -62;
    // skin
    ctx.beginPath();
    ctx.arc(0, hy, 20, 0, U.TAU);
    ctx.fillStyle = '#ffd0a3';
    ctx.fill();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    if (face === 'up') {
      // back of head: full hair
      ctx.beginPath();
      ctx.arc(0, hy - 2, 20, 0.08 * Math.PI, 0.92 * Math.PI, true);
      ctx.closePath();
      ctx.fillStyle = '#5a3520';
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.stroke();
      // hair tuft
      ctx.beginPath();
      ctx.moveTo(-4, hy - 21);
      ctx.quadraticCurveTo(2, hy - 31, 8, hy - 21);
      ctx.fillStyle = '#5a3520';
      ctx.fill();
      ctx.stroke();
      return;
    }

    // hair cap (front / side)
    ctx.beginPath();
    ctx.arc(0, hy - 2, 20, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(10, hy - 14, 0, hy - 13);
    ctx.quadraticCurveTo(-12, hy - 14, -20, hy - 6);
    ctx.closePath();
    ctx.fillStyle = '#5a3520';
    ctx.fill();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 3;
    ctx.stroke();
    // little fringe swoop
    ctx.beginPath();
    ctx.moveTo(-6, hy - 15);
    ctx.quadraticCurveTo(2, hy - 24, 10, hy - 16);
    ctx.quadraticCurveTo(4, hy - 18, -6, hy - 15);
    ctx.fillStyle = '#5a3520';
    ctx.fill();

    // eyes
    const blink = (Math.sin(phase * 1.7) > 0.985) ? 0.15 : 1;
    const ex = face === 'left' ? -1 : (face === 'right' ? 1 : 0);
    ctx.fillStyle = OUT;
    ctx.beginPath();
    ctx.ellipse(-7 + ex * 3, hy + 2, 3.1, 3.9 * blink, 0, 0, U.TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(7 + ex * 3, hy + 2, 3.1, 3.9 * blink, 0, 0, U.TAU);
    ctx.fill();
    // eye shine
    if (blink > 0.5) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-6 + ex * 3, hy + 0.6, 1.1, 0, U.TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(8 + ex * 3, hy + 0.6, 1.1, 0, U.TAU);
      ctx.fill();
    }
    // cheeks
    ctx.fillStyle = 'rgba(255, 120, 140, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-13 + ex * 2, hy + 9, 3.6, 2.3, 0, 0, U.TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(13 + ex * 2, hy + 9, 3.6, 2.3, 0, 0, U.TAU);
    ctx.fill();
    // smile
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(ex * 3, hy + 9, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  const Player = {
    create: create,

    // pl: player state, t: global time (seconds)
    draw(ctx, pl, t) {
      const face = pl.face;
      const cyc = pl.walkT * 11.5;
      const swing = pl.moving ? Math.sin(cyc) : 0;
      const swing2 = pl.moving ? Math.sin(cyc + Math.PI) : 0;
      const hop = pl.moving ? Math.abs(Math.sin(cyc)) * 4.2 : Math.sin((t || 0) * 2.2) * 1.6;
      const squash = 1 + (pl.squash || 0);

      // ground shadow
      ETD.Sprites.shadow(ctx, pl.x + 2, pl.y + 3, 26 - hop * 0.9, 11 - hop * 0.3, 0.32);

      ctx.save();
      ctx.translate(pl.x, pl.y + 4);
      ctx.scale(face === 'left' ? -1 : 1, squash);
      ctx.lineJoin = 'round';

      const side = face === 'left' || face === 'right';
      const back = face === 'up';

      // ----- legs -----
      const legLift = hop * 0.9;
      const legAX = side ? swing * 7 : -10;
      const legBX = side ? -swing * 7 : 10;
      const legAY = -legLift + (side ? Math.max(0, swing) * -5 : 0);
      const legBY = -legLift + (side ? Math.max(0, -swing) * -5 : 0);

      // back leg
      limb(ctx, legBX - 7, -26 + legBY + 4, 14, 26, 7, '#3b2f8f');
      // shoe
      limb(ctx, legBX - 10, -8 + legBY + 4, 20, 10, 5, '#ffd23f');
      // front leg
      limb(ctx, legAX - 7, -26 + legAY + 4, 14, 26, 7, '#4361ee');
      limb(ctx, legAX - 10, -8 + legAY + 4, 20, 10, 5, '#ffd23f');

      // ----- backpack (behind body when facing down/side, on top when facing up) -----
      const packTilt = pl.moving ? Math.sin(cyc) * 0.07 : Math.sin((t || 0) * 2.1) * 0.02;
      if (!back) {
        if (side) drawBackpack(ctx, -22, -46 + hop * 0.25, packTilt - 0.05);
        else drawBackpack(ctx, -30, -44 + hop * 0.25, -0.05);
      }

      // ----- rear arm -----
      const armSwing = pl.moving ? swing * 0.9 : 0;
      ctx.save();
      ctx.translate(side ? 2 : -22, -56 + hop * 0.35);
      ctx.rotate(side ? -armSwing * 0.7 : -armSwing * 0.5);
      limb(ctx, -6, 0, 12, 26, 6, '#3d5be0');
      ctx.beginPath();
      ctx.arc(0, 26, 7.5, 0, U.TAU);
      ctx.fillStyle = '#ffd0a3';
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();

      // ----- torso (hoodie) -----
      const ty = -60 + hop * 0.35;
      ETD.Sprites.rr(ctx, -21, ty, 42, 38, 15);
      ctx.fillStyle = '#4cc9f0';
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 3.2;
      ctx.stroke();
      // hoodie shading + pocket
      ctx.save();
      ETD.Sprites.rr(ctx, -21, ty, 42, 38, 15);
      ctx.clip();
      ctx.fillStyle = 'rgba(36, 21, 54, 0.16)';
      ctx.fillRect(8, ty, 20, 40);
      ctx.fillStyle = '#2ea9d6';
      ETD.Sprites.rr(ctx, -13, ty + 22, 26, 14, 7);
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 2.3;
      ctx.stroke();
      ctx.restore();

      // backpack straps visible from the front
      if (!back) {
        ctx.strokeStyle = '#d9651f';
        ctx.lineWidth = 5.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (side) {
          ctx.moveTo(-4, ty + 4);
          ctx.quadraticCurveTo(6, ty + 14, 0, ty + 30);
        } else {
          ctx.moveTo(-13, ty + 5);
          ctx.quadraticCurveTo(-17, ty + 18, -14, ty + 32);
          ctx.moveTo(13, ty + 5);
          ctx.quadraticCurveTo(17, ty + 18, 14, ty + 32);
        }
        ctx.stroke();
        ctx.lineCap = 'butt';
      }

      // ----- front arm -----
      ctx.save();
      ctx.translate(side ? -2 : 22, -56 + hop * 0.35);
      ctx.rotate(side ? armSwing * 0.7 : armSwing * 0.5);
      limb(ctx, -6, 0, 12, 26, 6, '#4cc9f0');
      ctx.beginPath();
      ctx.arc(0, 26, 7.5, 0, U.TAU);
      ctx.fillStyle = '#ffd0a3';
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();

      // ----- head -----
      ctx.save();
      ctx.translate(0, hop * 0.3);
      if (side) {
        // slight forward lean when moving sideways
        ctx.translate(4, 0);
      }
      drawHead(ctx, face, (t || 0) * 3 + pl.walkT * 2);
      ctx.restore();

      // ----- backpack on top when walking up -----
      if (back) {
        drawBackpack(ctx, 0, -46 + hop * 0.3, packTilt);
        // shoulder straps over the back
        ctx.strokeStyle = '#d9651f';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-18, -58 + hop * 0.3);
        ctx.quadraticCurveTo(-24, -46, -20, -36 + hop * 0.3);
        ctx.moveTo(18, -58 + hop * 0.3);
        ctx.quadraticCurveTo(24, -46, 20, -36 + hop * 0.3);
        ctx.stroke();
        ctx.lineCap = 'butt';
      }

      // key glint in the hand once collected
      if (pl.hasKey) {
        const kx = side ? 22 : 30;
        const ky = -40 + hop * 0.3 + Math.sin((t || 0) * 4) * 2;
        ctx.save();
        ctx.scale(0.75, 0.75);
        ETD.Sprites.drawKeyIcon(ctx, kx * 1.33, ky * 1.33, t || 0);
        ctx.restore();
      }

      ctx.restore();
    }
  };

  ETD.Player = Player;
})(window.ETD);
