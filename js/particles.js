/* ============================================================
   Escape the Deadline — particle, sparkle & floating text FX
   ============================================================ */
window.ETD = window.ETD || {};

(function (ETD) {
  'use strict';

  const U = ETD.U;
  const list = [];

  function push(p) {
    if (list.length > 420) list.shift();
    list.push(p);
  }

  const Particles = {
    clear() {
      list.length = 0;
    },

    count() {
      return list.length;
    },

    // Radial burst of round / star particles.
    burst(x, y, opts) {
      opts = opts || {};
      const n = opts.count || 14;
      const colors = opts.colors || [opts.color || '#ffd23f'];
      const speed = opts.speed || 130;
      for (let i = 0; i < n; i++) {
        const a = (opts.dir !== undefined ? opts.dir : Math.random() * U.TAU) + U.rand(-0.5, 0.5);
        const s = speed * U.rand(0.35, 1);
        push({
          kind: opts.star ? 'star' : 'dot',
          x: x, y: y,
          vx: Math.cos(a) * s + (opts.vx || 0),
          vy: Math.sin(a) * s - (opts.up || 40) * Math.random() + (opts.vy || 0),
          g: opts.gravity === undefined ? 260 : opts.gravity,
          drag: opts.drag || 0.985,
          size: U.rand(opts.min || 2.5, opts.max || 6),
          color: U.pick(colors),
          rot: Math.random() * U.TAU,
          vr: U.rand(-6, 6),
          life: 0,
          max: U.rand(opts.lifeMin || 0.35, opts.lifeMax || 0.85)
        });
      }
    },

    // Twinkling sparkles (collectibles, unlocks).
    sparkle(x, y, opts) {
      opts = opts || {};
      const n = opts.count || 8;
      const colors = opts.colors || ['#ffffff', '#fff2a8', opts.color || '#ffd23f'];
      for (let i = 0; i < n; i++) {
        const a = Math.random() * U.TAU;
        const r = U.rand(4, opts.radius || 40);
        push({
          kind: 'star',
          x: x + Math.cos(a) * r * 0.4,
          y: y + Math.sin(a) * r * 0.4,
          vx: Math.cos(a) * U.rand(10, 55),
          vy: Math.sin(a) * U.rand(10, 55) - 30,
          g: 30,
          drag: 0.97,
          size: U.rand(3, opts.size || 8),
          color: U.pick(colors),
          rot: Math.random() * U.TAU,
          vr: U.rand(-5, 5),
          life: 0,
          max: U.rand(0.5, opts.life || 1.1)
        });
      }
    },

    // Expanding ring (shockwave for distractions / unlocks).
    ring(x, y, color, opts) {
      opts = opts || {};
      push({
        kind: 'ring',
        x: x, y: y,
        vx: 0, vy: 0,
        g: 0, drag: 1,
        r0: opts.r0 || 12,
        r1: opts.r1 || 120,
        size: opts.width || 5,
        color: color || '#ef2d56',
        rot: 0, vr: 0,
        life: 0,
        max: opts.life || 0.5
      });
    },

    // Puff of dust behind the player's feet while walking.
    dust(x, y, dirX, dirY) {
      push({
        kind: 'dust',
        x: x + U.rand(-6, 6), y: y + U.rand(-3, 3),
        vx: -dirX * U.rand(12, 34) + U.rand(-10, 10),
        vy: -dirY * U.rand(12, 34) + U.rand(-26, -8),
        g: -12, drag: 0.94,
        size: U.rand(4, 8),
        color: 'rgba(255,247,230,0.8)',
        rot: 0, vr: 0,
        life: 0,
        max: U.rand(0.3, 0.55)
      });
    },

    // Soft ambient glow mote drifting upward (room lighting atmosphere).
    mote(x, y, color) {
      push({
        kind: 'dot',
        x: x, y: y,
        vx: U.rand(-8, 8),
        vy: U.rand(-22, -8),
        g: -6, drag: 0.99,
        size: U.rand(1.5, 3.2),
        color: color || 'rgba(255,240,180,0.85)',
        rot: 0, vr: 0,
        life: 0,
        max: U.rand(1.4, 2.8)
      });
    },

    // Floating score / info text.
    text(x, y, str, color, opts) {
      opts = opts || {};
      push({
        kind: 'text',
        x: x, y: y,
        vx: opts.vx || 0,
        vy: opts.vy === undefined ? -46 : opts.vy,
        g: 0, drag: 0.97,
        size: opts.size || 22,
        color: color || '#ffd23f',
        str: str,
        rot: 0, vr: 0,
        life: 0,
        max: opts.life || 1.1
      });
    },

    // Confetti (level complete / victory).
    confetti(x, y, count) {
      const colors = ['#ffd23f', '#ff5d8f', '#4cc9f0', '#35d07f', '#b07cff', '#ff8c42'];
      for (let i = 0; i < (count || 30); i++) {
        const a = -Math.PI / 2 + U.rand(-1.1, 1.1);
        const s = U.rand(120, 420);
        push({
          kind: 'confetti',
          x: x + U.rand(-20, 20), y: y + U.rand(-10, 10),
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          g: 520, drag: 0.985,
          size: U.rand(4, 8),
          color: U.pick(colors),
          rot: Math.random() * U.TAU,
          vr: U.rand(-10, 10),
          life: 0,
          max: U.rand(0.9, 1.7)
        });
      }
    },

    update(dt) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life += dt;
        if (p.life >= p.max) {
          list.splice(i, 1);
          continue;
        }
        p.vy += p.g * dt;
        p.vx *= Math.pow(p.drag, dt * 60);
        p.vy *= Math.pow(p.drag, dt * 60);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
      }
    },

    draw(ctx) {
      ctx.save();
      ctx.lineJoin = 'round';
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const k = p.life / p.max;
        const fade = k > 0.65 ? 1 - (k - 0.65) / 0.35 : 1;
        ctx.globalAlpha = Math.max(0, fade);

        if (p.kind === 'dot' || p.kind === 'dust') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (p.kind === 'dust' ? 1 + k * 0.9 : 1 - k * 0.4), 0, U.TAU);
          ctx.fill();
        } else if (p.kind === 'star') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          const r = p.size * (0.6 + 0.4 * Math.sin(k * Math.PI));
          if (ctx.beginPath && ETD.Sprites && ETD.Sprites.star) {
            ETD.Sprites.star(ctx, 0, 0, r, 4, 0.38);
            ctx.fill();
          } else {
            ctx.fillRect(-r / 2, -r / 2, r, r);
          }
          ctx.restore();
        } else if (p.kind === 'ring') {
          const r = U.lerp(p.r0, p.r1, U.easeOut(k));
          ctx.strokeStyle = p.color;
          ctx.lineWidth = Math.max(1, p.size * (1 - k));
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, r, r * 0.7, 0, 0, U.TAU);
          ctx.stroke();
        } else if (p.kind === 'confetti') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
          ctx.restore();
        } else if (p.kind === 'text') {
          const pop = k < 0.15 ? U.easeOutBack(k / 0.15) : 1;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.scale(pop, pop);
          ctx.font = '900 ' + p.size + 'px "Trebuchet MS", "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineWidth = 5;
          ctx.strokeStyle = '#241536';
          ctx.strokeText(p.str, 0, 0);
          ctx.fillStyle = p.color;
          ctx.fillText(p.str, 0, 0);
          ctx.restore();
        }
      }
      ctx.restore();
    }
  };

  ETD.Particles = Particles;
})(window.ETD);
