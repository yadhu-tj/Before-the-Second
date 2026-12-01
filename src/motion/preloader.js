import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(CustomEase, SplitText);
CustomEase.create('editorial', '0.22, 1, 0.36, 1');

/**
 * Dual-curtain dial preloader chaining directly into the choreographed Hero entrance.
 */
export function runPreloader(lenis) {
  const preloader = document.querySelector('[data-master-preloader]');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const revealHero = () => {
    const headline = document.querySelector('[data-reveal-first="headline"]');
    const copy = document.querySelector('[data-reveal-first="copy"]');
    const metas = document.querySelectorAll('[data-reveal-first="meta"]');
    const metaLine = document.querySelector('[data-reveal-first="line"]');
    const sideReel = document.querySelector('[data-reveal-first="reel"]');
    const heroImg = document.querySelector('#hero [data-parallax="img"]');
    const header = document.querySelector('[data-site-header]');

    if (prefersReduced) {
      document.querySelectorAll('#hero [data-prevent-flicker]').forEach((el) => {
        el.style.visibility = 'visible';
      });
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: 'editorial' } });

    if (heroImg) {
      tl.fromTo(heroImg, { scale: 1.16 }, { scale: 1, duration: 1.75, ease: 'power3.out' }, 0);
    }

    if (header) {
      tl.from(header, { y: -18, opacity: 0, duration: 0.9, clearProps: 'transform,opacity' }, 0.08);
    }

    if (metaLine) {
      tl.from(metaLine, { scaleX: 0, duration: 1.0 }, 0.12);
    }

    if (metas.length) {
      tl.from(metas, { y: 12, opacity: 0, duration: 0.75, stagger: 0.08 }, 0.22);
    }

    if (headline) {
      headline.style.visibility = 'visible';
      const split = new SplitText(headline, { type: 'lines', linesClass: 'split-line-mask' });
      const innerSplit = new SplitText(split.lines, { type: 'lines' });
      tl.from(
        innerSplit.lines,
        { yPercent: 115, duration: 1.15, stagger: 0.11, clearProps: 'transform' },
        0.18
      );
    }

    if (sideReel) {
      tl.fromTo(
        sideReel,
        { clipPath: 'inset(100% 0 0 0)', y: 20, opacity: 0 },
        { clipPath: 'inset(0% 0 0 0)', y: 0, opacity: 1, duration: 1.1, clearProps: 'clipPath,transform' },
        0.34
      );
    }

    if (copy) {
      copy.style.visibility = 'visible';
      const splitCopy = new SplitText(copy, { type: 'lines', linesClass: 'split-line-mask' });
      const innerCopy = new SplitText(splitCopy.lines, { type: 'lines' });
      tl.from(
        innerCopy.lines,
        { yPercent: 110, opacity: 0, duration: 0.95, stagger: 0.06, clearProps: 'transform' },
        0.44
      );
    }
  };

  if (!preloader || prefersReduced) {
    if (preloader) preloader.remove();
    document.fonts.ready.then(revealHero);
    return;
  }

  if (lenis) lenis.stop();

  const ring = preloader.querySelector('.preloader_ring');
  const hand = preloader.querySelector('.preloader_hand');
  const eraEl = preloader.querySelector('[data-preloader-era]');
  const topCurtain = preloader.querySelector('.preloader_curtain--top');
  const bottomCurtain = preloader.querySelector('.preloader_curtain--bottom');
  const eras = ['3000 BCE', '1400 BCE', '200 BCE', '1656 CE'];
  const progress = { value: 0 };

  const circumference = 2 * Math.PI * 62;
  gsap.set(ring, { strokeDasharray: circumference, strokeDashoffset: circumference });
  gsap.set(hand, { rotation: 0, svgOrigin: '70 70' });

  const tl = gsap.timeline({
    onComplete: () => {
      preloader.remove();
      if (lenis) lenis.start();
    },
  });

  tl.to(
    progress,
    {
      value: 1,
      duration: 1.85,
      ease: 'power2.inOut',
      onUpdate: () => {
        const p = progress.value;
        ring.style.strokeDashoffset = String(circumference * (1 - p));
        gsap.set(hand, { rotation: p * 360, svgOrigin: '70 70' });
        if (eraEl) {
          const idx = Math.min(eras.length - 1, Math.floor(p * eras.length));
          eraEl.textContent = eras[idx];
        }
      },
    },
    0
  )
    .to(preloader.querySelector('.preloader_inner'), {
      opacity: 0,
      scale: 0.94,
      duration: 0.35,
      ease: 'power2.in',
    })
    .to(
      topCurtain,
      {
        yPercent: -100,
        duration: 0.9,
        ease: 'editorial',
        onStart: () => {
          document.fonts.ready.then(revealHero);
        },
      },
      '-=0.05'
    )
    .to(
      bottomCurtain,
      {
        yPercent: 100,
        duration: 0.9,
        ease: 'editorial',
      },
      '<'
    );
}
