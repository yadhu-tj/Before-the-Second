import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Initialize interactive UI components:
 * - Sundial hover-pin / floating-tip hotspots
 * - Astrolabe animated tabs with sliding pill highlight
 * - Escapement accordion cards (triggering ScrollTrigger.refresh on toggle)
 * - Magnetic buttons via gsap.quickTo
 * - Modals with Lenis pause/resume
 */
export function initInteractions(lenis) {
  initHotspots();
  initTabs();
  initAccordions();
  initMagneticButtons();
  initModals(lenis);
}

function initHotspots() {
  const pins = Array.from(document.querySelectorAll('[hover-pin]'));
  const tips = Array.from(document.querySelectorAll('[floating-tip]'));
  if (!pins.length) return;

  const activate = (key) => {
    pins.forEach((p) => p.classList.toggle('is-active', p.getAttribute('hover-pin') === key));
    tips.forEach((t) => t.classList.toggle('is-visible', t.getAttribute('floating-tip') === key));
  };

  // Show the first tip by default on desktop so the diagram feels alive
  activate(pins[0].getAttribute('hover-pin'));

  pins.forEach((pin) => {
    const key = pin.getAttribute('hover-pin');
    pin.addEventListener('mouseenter', () => activate(key));
    pin.addEventListener('click', () => activate(key));
  });
}

function initTabs() {
  document.querySelectorAll('[data-tabs]').forEach((container) => {
    const triggers = Array.from(container.querySelectorAll('[data-tab-trigger]'));
    const panels = Array.from(container.querySelectorAll('[data-tab-content]'));
    const highlight = container.querySelector('[data-tab-hilight]');

    const syncHighlight = (btn, animate = true) => {
      if (!highlight || !btn) return;
      const x = btn.offsetLeft - 4;
      const width = btn.offsetWidth;
      if (animate) {
        gsap.to(highlight, { x, width, duration: 0.42, ease: 'power3.out' });
      } else {
        gsap.set(highlight, { x, width });
      }
    };

    const activeBtn = triggers.find((t) => t.classList.contains('is-active')) || triggers[0];
    syncHighlight(activeBtn, false);
    window.addEventListener('resize', () => {
      const current = triggers.find((t) => t.classList.contains('is-active')) || triggers[0];
      syncHighlight(current, false);
    });

    triggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-tab-trigger');

        triggers.forEach((t) => {
          const active = t === btn;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });

        syncHighlight(btn, true);

        panels.forEach((panel) => {
          const isMatch = panel.getAttribute('data-tab-content') === key;
          panel.classList.toggle('is-active', isMatch);
          if (isMatch) {
            gsap.fromTo(panel, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' });
          }
        });
      });
    });
  });
}

function initAccordions() {
  document.querySelectorAll('[data-accordion-group]').forEach((group) => {
    const cards = Array.from(group.querySelectorAll('[data-accordion-card]'));
    const plates = Array.from(document.querySelectorAll('[data-tick-plate]'));
    const captionEl = document.querySelector('[data-tick-caption]');
    let activePlateIndex = 0;
    let refreshTimer = null;

    const switchPlate = (nextIdx, labelText) => {
      if (captionEl && labelText) captionEl.textContent = labelText;
      if (!plates.length || nextIdx === activePlateIndex) return;

      const prevPlate = plates[activePlateIndex];
      const nextPlate = plates[nextIdx];
      activePlateIndex = nextIdx;
      if (!nextPlate) return;

      plates.forEach((p) => {
        if (p !== prevPlate && p !== nextPlate) {
          gsap.set(p, { opacity: 0, zIndex: 0, clearProps: 'clipPath' });
          p.classList.remove('is-active');
        }
      });

      if (prevPlate) {
        prevPlate.classList.remove('is-active');
        gsap.set(prevPlate, { zIndex: 1, opacity: 1 });
      }

      nextPlate.classList.add('is-active');
      gsap.fromTo(
        nextPlate,
        { zIndex: 2, opacity: 1, clipPath: 'inset(100% 0 0 0)', scale: 1.09 },
        {
          clipPath: 'inset(0% 0 0 0)',
          scale: 1,
          duration: 0.72,
          ease: 'power3.out',
          overwrite: 'auto',
          clearProps: 'clipPath',
          onComplete: () => {
            if (prevPlate && prevPlate !== nextPlate) {
              gsap.set(prevPlate, { opacity: 0, zIndex: 0 });
            }
          },
        }
      );
    };

    const activateCard = (card) => {
      const idx = Number(card.getAttribute('data-tick-index'));
      const labelText = card.getAttribute('data-tick-label');

      cards.forEach((c) => {
        const isTarget = c === card;
        c.classList.toggle('is-open', isTarget);
        const t = c.querySelector('.accordion_trigger');
        if (t) t.setAttribute('aria-expanded', String(isTarget));
      });

      if (!Number.isNaN(idx)) {
        switchPlate(idx, labelText);
      }

      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 480);
    };

    cards.forEach((card) => {
      const trigger = card.querySelector('.accordion_trigger');
      if (!trigger) return;

      trigger.addEventListener('mouseenter', () => {
        if (!card.classList.contains('is-open')) {
          activateCard(card);
        }
      });

      trigger.addEventListener('click', () => {
        activateCard(card);
      });
    });
  });
}

function initMagneticButtons() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  document.querySelectorAll('[data-magnetic-btn]').forEach((btn) => {
    const inner = btn.querySelector('[data-magnetic-inner]') || btn;
    const xTo = gsap.quickTo(inner, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(inner, 'y', { duration: 0.45, ease: 'power3.out' });

    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const relX = (e.clientX - rect.left - rect.width / 2) * 0.28;
      const relY = (e.clientY - rect.top - rect.height / 2) * 0.28;
      xTo(relX);
      yTo(relY);
    });

    btn.addEventListener('mouseleave', () => {
      xTo(0);
      yTo(0);
    });
  });
}

function initModals(lenis) {
  const openModal = (modal) => {
    if (!modal) return;
    modal.hidden = false;
    if (lenis) lenis.stop();

    const backdrop = modal.querySelector('.modal_backdrop');
    const panel = modal.querySelector('[data-modal-container]');
    const parts = modal.querySelectorAll('[data-part]');

    gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' });
    gsap.fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: 0.55, ease: 'power3.out' });
    if (parts.length) {
      gsap.fromTo(parts, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, delay: 0.15 });
    }
  };

  const closeModal = (modal) => {
    if (!modal || modal.hidden) return;
    const backdrop = modal.querySelector('.modal_backdrop');
    const panel = modal.querySelector('[data-modal-container]');

    gsap.to(backdrop, { opacity: 0, duration: 0.3 });
    gsap.to(panel, {
      xPercent: 100,
      duration: 0.4,
      ease: 'power2.in',
      onComplete: () => {
        modal.hidden = true;
        if (lenis) lenis.start();
      },
    });
  };

  document.querySelectorAll('[data-modal-cta-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-modal-cta-btn');
      openModal(document.querySelector(`[data-modal-cta="${target}"]`));
    });
  });

  document.querySelectorAll('[data-modal-menu-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-modal-menu-btn');
      openModal(document.querySelector(`[data-modal-menu="${target}"]`));
    });
  });

  document.querySelectorAll('.modal').forEach((modal) => {
    modal.querySelectorAll('[data-modal-close]').forEach((el) => {
      el.addEventListener('click', () => closeModal(modal));
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.modal:not([hidden])').forEach(closeModal);
  });
}
