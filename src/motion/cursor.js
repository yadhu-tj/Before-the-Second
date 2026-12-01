import gsap from 'gsap';

/**
 * Precision dual-layer custom cursor using gsap.quickTo() + subtle 3D card tilt.
 * Active only on fine-pointer desktop devices when reduced motion is not requested.
 */
export function initCustomCursor() {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const dot = document.querySelector('[data-cursor-dot]');
  const ring = document.querySelector('[data-cursor-ring]');
  const label = document.querySelector('[data-cursor-label]');
  if (!dot || !ring || !label) return;

  const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3.out' });
  const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3.out' });
  const ringX = gsap.quickTo(ring, 'x', { duration: 0.42, ease: 'power3.out' });
  const ringY = gsap.quickTo(ring, 'y', { duration: 0.42, ease: 'power3.out' });

  let hasMoved = false;

  window.addEventListener('mousemove', (e) => {
    if (!hasMoved) {
      hasMoved = true;
      gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
      gsap.to([dot, ring], { opacity: 1, duration: 0.3 });
    }
    dotX(e.clientX);
    dotY(e.clientY);
    ringX(e.clientX);
    ringY(e.clientY);
  });

  document.addEventListener('mouseleave', () => {
    gsap.to([dot, ring], { opacity: 0, duration: 0.25 });
  });

  document.addEventListener('mouseenter', () => {
    if (hasMoved) gsap.to([dot, ring], { opacity: 1, duration: 0.25 });
  });

  window.addEventListener('mousedown', () => {
    gsap.to(ring, { scale: 0.84, duration: 0.15, ease: 'power2.out' });
  });

  window.addEventListener('mouseup', () => {
    gsap.to(ring, { scale: 1, duration: 0.25, ease: 'power2.out' });
  });

  // Labeled editorial hover targets (INSPECT / STUDY / MACRO)
  document.querySelectorAll('[data-cursor-text]').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      label.textContent = el.getAttribute('data-cursor-text') || '';
      ring.classList.add('is-labeled');
      gsap.to(dot, { scale: 0, duration: 0.2 });
    });

    el.addEventListener('mouseleave', () => {
      ring.classList.remove('is-labeled');
      label.textContent = '';
      gsap.to(dot, { scale: 1, duration: 0.2 });
    });
  });

  // Standard interactive controls (links, buttons, hotspots, accordions, tabs)
  document.querySelectorAll('a, button, .hotspot').forEach((el) => {
    if (el.hasAttribute('data-cursor-text')) return;
    el.addEventListener('mouseenter', () => ring.classList.add('is-interactive'));
    el.addEventListener('mouseleave', () => ring.classList.remove('is-interactive'));
  });

  // Subtle 3D perspective tilt on museum artifact plates
  document.querySelectorAll('[data-tilt-card]').forEach((card) => {
    const rxTo = gsap.quickTo(card, 'rotationX', { duration: 0.45, ease: 'power3.out' });
    const ryTo = gsap.quickTo(card, 'rotationY', { duration: 0.45, ease: 'power3.out' });
    gsap.set(card, { transformPerspective: 900 });

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rxTo(-ny * 5);
      ryTo(nx * 5);
    });

    card.addEventListener('mouseleave', () => {
      rxTo(0);
      ryTo(0);
    });
  });
}
