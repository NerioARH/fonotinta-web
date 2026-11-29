/* Fonotinta Web — Motor de Ondas de Sonido e Interacción (CSP Strict 'self') */
document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  function createSoundwaveEngine(canvasId, customOptions = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let time = Math.random() * 100;
    const mouse = { x: -2000, y: -2000, targetX: -2000, targetY: -2000, radius: 220 };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.offsetWidth;
      height = parent.offsetHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.resetTransform();
      ctx.scale(dpr, dpr);
    }

    const particleCount = customOptions.particleCount || 80;
    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random(),
        y: Math.random(),
        size: Math.random() * 1.6 + 0.6,
        speedX: (Math.random() - 0.5) * 0.0005,
        speedY: (Math.random() - 0.5) * 0.0003,
        baseAlpha: Math.random() * 0.20 + 0.07,
        pulseSpeed: Math.random() * 0.02 + 0.008,
        phaseOffset: Math.random() * Math.PI * 2
      });
    }

    const waves = customOptions.waves || [
      { freq: 0.0024, speed: 0.016, amp: 42, yOffset: 0.52, phase: 0.0 },
      { freq: 0.0038, speed: 0.011, amp: 28, yOffset: 0.47, phase: 1.8 },
      { freq: 0.0016, speed: 0.013, amp: 50, yOffset: 0.56, phase: 3.6 },
      { freq: 0.0045, speed: 0.009, amp: 20, yOffset: 0.50, phase: 5.2 }
    ];

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      if (e.clientY >= rect.top && e.clientY <= rect.bottom && e.clientX >= rect.left && e.clientX <= rect.right) {
        mouse.targetX = e.clientX - rect.left;
        mouse.targetY = e.clientY - rect.top;
      } else {
        mouse.targetX = -2000;
        mouse.targetY = -2000;
      }
    });

    function getWaveColor(offset, alpha = 0.18) {
      const cycle = (time * 0.0006 + offset) % 1;
      let r, g, b;

      if (cycle < 0.35) {
        const t = cycle / 0.35;
        r = Math.round(52 + (153 - 52) * t);
        g = Math.round(64 + (182 - 64) * t);
        b = 255;
      } else if (cycle < 0.65) {
        const t = (cycle - 0.35) / 0.30;
        r = Math.round(153 + (16 - 153) * t);
        g = Math.round(182 + (185 - 182) * t);
        b = Math.round(255 + (129 - 255) * t);
      } else if (cycle < 0.85) {
        const t = (cycle - 0.65) / 0.20;
        r = Math.round(16 + (255 - 16) * t);
        g = Math.round(185 + (142 - 185) * t);
        b = Math.round(129 * (1 - t));
      } else {
        const t = (cycle - 0.85) / 0.15;
        r = Math.round(255 + (52 - 255) * t);
        g = Math.round(142 + (64 - 142) * t);
        b = Math.round(255 * t);
      }
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    function draw() {
      time += 1;
      ctx.clearRect(0, 0, width, height);

      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      waves.forEach((w, waveIdx) => {
        ctx.beginPath();
        ctx.strokeStyle = getWaveColor(waveIdx * 0.25, 0.17);
        ctx.lineWidth = 1.15;

        const step = 9;
        const points = [];
        const baseMidY = height * w.yOffset;

        for (let x = 0; x <= width + step; x += step) {
          const wave1 = Math.sin(x * w.freq + time * w.speed + w.phase) * w.amp;
          const wave2 = Math.sin(x * (w.freq * 2.2) - time * (w.speed * 0.7) + waveIdx) * (w.amp * 0.35);
          let y = baseMidY + wave1 + wave2;

          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < mouse.radius) {
            const force = (1 - dist / mouse.radius);
            y += Math.sin(dist * 0.07 - time * 0.08) * 14 * force;
          }

          points.push({ x, y });
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        const pointStep = 7;
        for (let i = 0; i < points.length; i += pointStep) {
          const pt = points[i];
          const pulse = (Math.sin(time * 0.04 + i * 0.5) + 1) * 0.5;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 0.9 + pulse * 0.7, 0, Math.PI * 2);
          ctx.fillStyle = getWaveColor(waveIdx * 0.25 + 0.1, 0.28 + pulse * 0.22);
          ctx.fill();
        }
      });

      particles.forEach((p, idx) => {
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.x < 0) p.x = 1;
        if (p.x > 1) p.x = 0;
        if (p.y < 0) p.y = 1;
        if (p.y > 1) p.y = 0;

        const px = p.x * width;
        const py = p.y * height;
        const alphaPulse = Math.sin(time * p.pulseSpeed + p.phaseOffset) * 0.06 + p.baseAlpha;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fillStyle = getWaveColor(idx * 0.03, alphaPulse);
        ctx.fill();
      });

      requestAnimationFrame(draw);
    }

    resize();
    draw();
  }

  createSoundwaveEngine('soundwave-particles');
  createSoundwaveEngine('cta-soundwave-particles', {
    particleCount: 65,
    waves: [
      { freq: 0.0032, speed: 0.015, amp: 30, yOffset: 0.52, phase: 0.0 },
      { freq: 0.0050, speed: 0.011, amp: 20, yOffset: 0.46, phase: 2.1 },
      { freq: 0.0022, speed: 0.013, amp: 36, yOffset: 0.56, phase: 4.2 }
    ]
  });

  // Botones de demostración de copiado (sin inline onclick)
  const demoText = "[01:05:12 – 01:05:40]\nComo pudimos observar en los resultados del trimestre, la productividad creció un 14% sin comprometer los estándares de calidad de la investigación...\n\n[01:05:41 – 01:06:05]\nEs fundamental que los equipos conserven este ritmo durante la siguiente fase de desarrollo.";
  document.querySelectorAll('[data-demo-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(demoText).then(() => {
        const span = btn.querySelector('span');
        if (!span) return;
        const orig = span.textContent;
        span.textContent = '¡Texto copiado!';
        setTimeout(() => { span.textContent = orig; }, 1800);
      }).catch(() => {});
    });
  });

  // Botón de demostración en fila de tabla
  document.querySelectorAll('[data-row-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const span = btn.querySelector('.copy-label') || btn;
      const orig = btn.textContent;
      if (navigator.clipboard) {
        navigator.clipboard.writeText("Entrevista de tesis transcrita con Fonotinta.").catch(() => {});
      }
      btn.textContent = '¡Copiado!';
      setTimeout(() => { btn.textContent = orig; }, 1500);
    });
  });
});
