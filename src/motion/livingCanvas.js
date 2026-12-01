/**
 * Living-site procedural motion layers:
 * 1. Live horological header readout
 * 2. Hero sunbeam dust motes (IntersectionObserver paused)
 * 3. Hero floating ambient sundial reel with play/pause toggle
 * 4. Chapter I diagonal sunbeam caustics
 * 5. Chapter II water droplet & concentric ripple study
 */
export function initLivingSite() {
  initLiveClock();

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  initHeroMotes();
  initHeroSideReel();
  initShadowCaustics();
  initWaterReel();
  initEpilogueLiquid();
}

function initLiveClock() {
  const el = document.querySelector('[data-live-clock]');
  if (!el) return;

  const update = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    el.textContent = `SOLAR · ${hh}:${mm}:${ss}`;
  };

  update();
  window.setInterval(update, 1000);
}

function observeCanvasLoop(targetEl, drawFrame) {
  let rafId = null;
  let visible = true;
  let paused = false;

  const loop = (t) => {
    if (!visible || paused) {
      rafId = null;
      return;
    }
    drawFrame(t);
    rafId = requestAnimationFrame(loop);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      if (visible && !paused && !rafId) {
        rafId = requestAnimationFrame(loop);
      }
    },
    { threshold: 0.02 }
  );

  observer.observe(targetEl);
  rafId = requestAnimationFrame(loop);

  return {
    setPaused(next) {
      paused = next;
      if (!paused && visible && !rafId) {
        rafId = requestAnimationFrame(loop);
      }
    },
    isPaused: () => paused,
  };
}

function initHeroMotes() {
  const canvas = document.getElementById('hero-motes');
  const hero = document.getElementById('hero');
  if (!canvas || !hero) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;

  const motes = Array.from({ length: 38 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.8 + Math.random() * 1.9,
    vx: (Math.random() - 0.35) * 0.00018,
    vy: -0.00012 - Math.random() * 0.00022,
    alpha: 0.14 + Math.random() * 0.36,
  }));

  const resize = () => {
    const rect = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  observeCanvasLoop(hero, () => {
    ctx.clearRect(0, 0, width, height);
    for (const m of motes) {
      m.x += m.vx;
      m.y += m.vy;
      if (m.y < -0.05) m.y = 1.05;
      if (m.x > 1.05) m.x = -0.05;
      if (m.x < -0.05) m.x = 1.05;

      ctx.beginPath();
      ctx.arc(m.x * width, m.y * height, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(244, 232, 208, ${m.alpha})`;
      ctx.fill();
    }
  });
}

function initHeroSideReel() {
  const canvas = document.getElementById('reel-sundial');
  const hero = document.getElementById('hero');
  const angleLabel = document.querySelector('[data-reel-angle]');
  const toggleBtn = document.querySelector('[data-video-playpause="hero-reel"]');
  if (!canvas || !hero) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let phase = 0;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(200, rect.width);
    height = Math.max(120, rect.height);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  const controller = observeCanvasLoop(hero, () => {
    phase += 0.008;
    ctx.clearRect(0, 0, width, height);

    // Subtle warm travertine stone gradient floor
    const grad = ctx.createRadialGradient(width * 0.5, height * 0.78, 10, width * 0.5, height * 0.78, width * 0.75);
    grad.addColorStop(0, 'rgba(200, 138, 85, 0.22)');
    grad.addColorStop(1, 'rgba(18, 17, 16, 0.95)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.8;
    const r = Math.min(width, height) * 0.56;

    // Horizon & dial rings
    ctx.strokeStyle = 'rgba(244, 241, 234, 0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, 0);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(244, 241, 234, 0.12)';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.68, Math.PI, 0);
    ctx.stroke();

    // Sweeping shadow wedge + ray
    const sweep = Math.sin(phase) * 0.95;
    const angle = -Math.PI / 2 + sweep;
    const nx = cx + Math.cos(angle) * r;
    const ny = cy + Math.sin(angle) * r;

    ctx.fillStyle = 'rgba(200, 138, 85, 0.14)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(nx, ny);
    ctx.lineTo(cx + 16, cy);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#c88a55';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(nx, ny);
    ctx.stroke();

    // Gnomon fin
    ctx.fillStyle = 'rgba(244, 241, 234, 0.85)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy - r * 0.52);
    ctx.lineTo(cx + 18, cy);
    ctx.closePath();
    ctx.fill();

    if (angleLabel) {
      const deg = (42.4 + Math.sin(phase) * 18.5).toFixed(1);
      angleLabel.textContent = `${deg}° SOLAR`;
    }
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const nextPaused = !controller.isPaused();
      controller.setPaused(nextPaused);
      toggleBtn.textContent = nextPaused ? 'PLAY' : 'PAUSE';
    });
  }
}

function initShadowCaustics() {
  const canvas = document.getElementById('shadow-caustics');
  const section = document.getElementById('shadow');
  if (!canvas || !section) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let t = 0;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(200, rect.width);
    height = Math.max(200, rect.height);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  observeCanvasLoop(section, () => {
    t += 0.005;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < 4; i++) {
      const shift = Math.sin(t + i * 1.1) * 40;
      const x = width * (0.25 + i * 0.22) + shift;
      const g = ctx.createLinearGradient(x, 0, x - 180, height);
      g.addColorStop(0, 'rgba(200, 138, 85, 0.14)');
      g.addColorStop(0.5, 'rgba(200, 138, 85, 0.05)');
      g.addColorStop(1, 'rgba(200, 138, 85, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - 30, 0);
      ctx.lineTo(x + 40, 0);
      ctx.lineTo(x - 150, height);
      ctx.lineTo(x - 240, height);
      ctx.closePath();
      ctx.fill();
    }
  });
}

function initWaterReel() {
  const canvas = document.getElementById('reel-water');
  const section = document.getElementById('water');
  if (!canvas || !section) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = 84;
  const height = 56;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  let tick = 0;
  observeCanvasLoop(section, () => {
    tick = (tick + 1) % 90;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#121110';
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.5;
    const impactY = height * 0.72;

    if (tick < 36) {
      const y = 8 + (tick / 36) * (impactY - 8);
      ctx.fillStyle = '#c88a55';
      ctx.beginPath();
      ctx.arc(cx, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const p = (tick - 36) / 54;
      for (let r = 0; r < 2; r++) {
        const rp = Math.max(0, p - r * 0.22);
        if (rp <= 0) continue;
        ctx.strokeStyle = `rgba(200, 138, 85, ${(1 - rp) * 0.85})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(cx, impactY, 4 + rp * 32, 1.5 + rp * 8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  });
}

/**
 * Interactive travertine-and-bronze liquid surface behind the Epilogue.
 * Pointer movement creates damped fluid ripples that bend horizontal time-lines
 * and emit subtle bronze caustic rings; clicking triggers a resonant pulse.
 */
function initEpilogueLiquid() {
  const canvas = document.getElementById('epilogue-liquid');
  const section = document.getElementById('epilogue');
  if (!canvas || !section) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let time = 0;

  const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false };
  const ripples = [];
  let lastMoveTime = 0;

  const resize = () => {
    const rect = section.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(200, rect.width);
    height = Math.max(200, rect.height);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  const spawnRipple = (nx, ny, strength = 1) => {
    ripples.push({
      x: nx * width,
      y: ny * height,
      radius: 4,
      maxRadius: Math.min(width, height) * (0.32 + strength * 0.22),
      strength,
      alpha: 0.42 * strength,
    });
    if (ripples.length > 18) ripples.shift();
  };

  section.addEventListener('mousemove', (e) => {
    const rect = section.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    pointer.tx = nx;
    pointer.ty = ny;
    pointer.active = true;

    const now = performance.now();
    if (now - lastMoveTime > 55) {
      lastMoveTime = now;
      spawnRipple(nx, ny, 0.75);
    }
  });

  section.addEventListener('mouseleave', () => {
    pointer.active = false;
  });

  section.addEventListener('click', (e) => {
    const rect = section.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    spawnRipple(nx, ny, 1.45);
  });

  const LINES = 16;
  const SEGMENTS = 44;

  observeCanvasLoop(section, () => {
    time += 0.016;
    pointer.x += (pointer.tx - pointer.x) * 0.08;
    pointer.y += (pointer.ty - pointer.y) * 0.08;

    ctx.clearRect(0, 0, width, height);

    // Subtle warm bronze caustic glow following pointer
    if (pointer.active) {
      const gx = pointer.x * width;
      const gy = pointer.y * height;
      const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, 240);
      glow.addColorStop(0, 'rgba(200, 138, 85, 0.14)');
      glow.addColorStop(0.55, 'rgba(200, 138, 85, 0.05)');
      glow.addColorStop(1, 'rgba(200, 138, 85, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
    }

    // Update active ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.radius += 3.2 + r.strength * 1.4;
      const life = 1 - r.radius / r.maxRadius;
      if (life <= 0) {
        ripples.splice(i, 1);
        continue;
      }

      ctx.strokeStyle = `rgba(200, 138, 85, ${(r.alpha * life).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Fluid horizontal time-lines displaced by ripples & calm harmonic swell
    for (let l = 0; l < LINES; l++) {
      const baseY = ((l + 0.8) / (LINES + 0.6)) * height;
      ctx.beginPath();

      for (let s = 0; s <= SEGMENTS; s++) {
        const x = (s / SEGMENTS) * width;
        let dy = Math.sin(x * 0.004 + time + l * 0.45) * 4.5;

        for (let i = 0; i < ripples.length; i++) {
          const r = ripples[i];
          const dx = x - r.x;
          const distY = (baseY - r.y) * 1.8;
          const dist = Math.hypot(dx, distY);
          const band = Math.abs(dist - r.radius);
          if (band < 48) {
            const wave = Math.cos((band / 48) * Math.PI * 0.5);
            const life = 1 - r.radius / r.maxRadius;
            dy += wave * life * 16 * r.strength * (baseY >= r.y ? 1 : -1);
          }
        }

        const y = baseY + dy;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.strokeStyle = l % 4 === 0 ? 'rgba(200, 138, 85, 0.22)' : 'rgba(28, 26, 23, 0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  });
}
