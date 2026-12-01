/**
 * Lightweight sunbeam dust-mote particle canvas for the Hero section.
 * Automatically pauses its rAF loop via IntersectionObserver when offscreen.
 */
export function initHeroMotes() {
  const canvas = document.getElementById('hero-motes');
  const hero = document.getElementById('hero');
  if (!canvas || !hero) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let rafId = null;
  let isVisible = true;

  const MOTE_COUNT = 34;
  const motes = Array.from({ length: MOTE_COUNT }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.8 + Math.random() * 1.8,
    vx: (Math.random() - 0.35) * 0.00018,
    vy: -0.00012 - Math.random() * 0.00022,
    alpha: 0.14 + Math.random() * 0.35,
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

  const tick = () => {
    if (!isVisible) {
      rafId = null;
      return;
    }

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

    rafId = requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0].isIntersecting;
      if (isVisible && !rafId) {
        rafId = requestAnimationFrame(tick);
      }
    },
    { threshold: 0.02 }
  );

  resize();
  window.addEventListener('resize', resize, { passive: true });
  observer.observe(hero);
  rafId = requestAnimationFrame(tick);
}
