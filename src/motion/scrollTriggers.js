import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

const THEME_CLASSES = ['theme_light', 'theme_dark', 'theme_brand'];

function applyThemeTo(el, theme) {
  if (!el) return;
  const nextClass = `theme_${theme || 'light'}`;
  el.classList.remove(...THEME_CLASSES);
  el.classList.add(nextClass);
}

/**
 * Initialize all ScrollTrigger animations in strict top-to-bottom DOM order
 * after Google Fonts finish loading so SplitText line/word metrics are exact.
 */
export function initScrollChoreography() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    document.querySelectorAll('[data-prevent-flicker]').forEach((el) => {
      el.style.visibility = 'visible';
    });
    return;
  }

  document.fonts.ready.then(() => {
    const mm = gsap.matchMedia();

    // 1. Global: Rotating Header Emblem + Hero-to-Header Morph Scale
    const emblemRing = document.querySelector('[data-circle-text]');
    const headerEmblem = document.querySelector('[data-header-emblem]');
    if (emblemRing) {
      gsap.to(emblemRing, {
        rotation: 360,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
        },
      });
    }
    if (headerEmblem) {
      gsap.fromTo(
        headerEmblem,
        { scale: 1.38 },
        {
          scale: 0.88,
          ease: 'none',
          scrollTrigger: {
            trigger: '#hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }

    // 2. Global: Horological Vernier Progress Gauge (data-s-bar)
    const sBarFill = document.querySelector('[data-s-bar-fill]');
    const sBarThumb = document.querySelector('[data-s-bar-thumb]');
    const sBarLabel = document.querySelector('[data-s-bar-label]');
    const eraSections = Array.from(document.querySelectorAll('[data-era]'));

    if (sBarFill && sBarThumb) {
      ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const pct = `${(self.progress * 100).toFixed(2)}%`;
          sBarFill.style.height = pct;
          sBarThumb.style.top = pct;
        },
      });
    }

    eraSections.forEach((sec) => {
      ScrollTrigger.create({
        trigger: sec,
        start: 'top 55%',
        end: 'bottom 55%',
        onEnter: () => {
          if (sBarLabel) sBarLabel.textContent = sec.dataset.era;
        },
        onEnterBack: () => {
          if (sBarLabel) sBarLabel.textContent = sec.dataset.era;
        },
      });
    });

    // 3. Section 1: Hero Parallax
    const heroImg = document.querySelector('#hero [data-parallax="img"]');
    if (heroImg) {
      gsap.to(heroImg, {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    // 4. Section 2: Pinned Manifesto with Scrubbed Word Opacity + Shadow Arc (Desktop >= 768px)
    mm.add('(min-width: 768px)', () => {
      const manifesto = document.querySelector('[data-pin="manifesto"]');
      if (!manifesto) return;

      const arcPath = manifesto.querySelector('[data-scrub-reveal="arc"]');
      const sunDot = manifesto.querySelector('[data-scrub-reveal="sun"]');
      const shadowLine = manifesto.querySelector('[data-scrub-reveal="shadow"]');
      const beats = Array.from(manifesto.querySelectorAll('[data-manifesto-beat]'));
      const indexEl = manifesto.querySelector('[data-manifesto-index]');

      const beatSplits = beats.map((beat) => {
        const heading = beat.querySelector('[data-scrub-words]');
        if (!heading) return [];
        const split = new SplitText(heading, { type: 'words', wordsClass: 'scrub-word' });
        gsap.set(split.words, { opacity: 0.18 });
        return split.words;
      });

      if (arcPath) {
        const len = arcPath.getTotalLength();
        gsap.set(arcPath, { strokeDasharray: len, strokeDashoffset: len });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: manifesto,
          start: 'top top',
          end: '+=240%',
          pin: true,
          scrub: 0.85,
          onUpdate: (self) => {
            const p = self.progress;
            const activeIdx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
            const segStart = activeIdx === 0 ? 0 : activeIdx === 1 ? 0.34 : 0.68;
            const segEnd = activeIdx === 0 ? 0.34 : activeIdx === 1 ? 0.68 : 1;
            const localP = Math.min(1, Math.max(0, (p - segStart) / (segEnd - segStart)));

            beats.forEach((b, i) => {
              const isCurrent = i === activeIdx;
              b.classList.toggle('is-active', isCurrent);
              gsap.to(b, {
                opacity: isCurrent ? 1 : 0,
                y: isCurrent ? 0 : i < activeIdx ? -18 : 18,
                duration: 0.3,
                overwrite: 'auto',
              });
            });

            // Scrub word-by-word highlight inside the active beat
            const words = beatSplits[activeIdx] || [];
            const litCount = localP * words.length;
            words.forEach((w, idx) => {
              const wordOpacity = idx <= litCount ? 1 : 0.18;
              w.style.opacity = String(wordOpacity);
            });

            if (indexEl) indexEl.textContent = `0${activeIdx + 1}`;
          },
        },
      });

      if (arcPath) {
        tl.to(arcPath, { strokeDashoffset: 0, ease: 'none', duration: 1 }, 0);
      }
      if (sunDot) {
        tl.to(
          { angle: Math.PI },
          {
            angle: 0,
            duration: 1,
            ease: 'none',
            onUpdate() {
              const a = this.targets()[0].angle;
              const cx = 500 + Math.cos(a) * -420;
              const cy = 450 - Math.sin(a) * 420;
              sunDot.setAttribute('cx', cx.toFixed(1));
              sunDot.setAttribute('cy', cy.toFixed(1));
              if (shadowLine) {
                const sx = 500 - Math.cos(a) * -280;
                shadowLine.setAttribute('x2', sx.toFixed(1));
              }
            },
          },
          0
        );
      }
    });

    // 5. Section 3: Shadow Chapter — Sundial Needle Scrub
    const shadowNeedle = document.querySelector('[data-arc-needle]');
    const solarReadout = document.querySelector('[data-solar-readout]');
    if (shadowNeedle) {
      gsap.to(
        { angle: -52 },
        {
          angle: 52,
          ease: 'none',
          scrollTrigger: {
            trigger: '#shadow',
            start: 'top 70%',
            end: 'bottom 30%',
            scrub: 0.6,
          },
          onUpdate() {
            const deg = this.targets()[0].angle;
            const rad = ((deg - 90) * Math.PI) / 180;
            const x2 = 300 + Math.cos(rad) * 205;
            const y2 = 340 + Math.sin(rad) * 205;
            shadowNeedle.setAttribute('x2', x2.toFixed(1));
            shadowNeedle.setAttribute('y2', y2.toFixed(1));
            if (solarReadout) {
              const hourFloat = 12 + (deg / 52) * 4;
              const h = Math.floor(hourFloat);
              const m = Math.round((hourFloat - h) * 60);
              solarReadout.textContent = `SOLAR TIME · ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
            }
          },
        }
      );
    }

    // 6. Section 4: Water Clocks — Horizontal Track (Desktop >= 768px, NO data-snap)
    mm.add('(min-width: 768px)', () => {
      const wrapper = document.querySelector('[data-scroll-horizontal]');
      const track = document.querySelector('[data-horizontal-track]');
      if (!wrapper || !track) return;

      const getScrollAmount = () => -(track.scrollWidth - window.innerWidth);

      const hTween = gsap.to(track, {
        x: getScrollAmount,
        ease: 'none',
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: () => `+=${Math.max(400, track.scrollWidth - window.innerWidth)}`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
        },
      });

      // Museum plate photo wipe-reveals synced to the horizontal track
      track.querySelectorAll('.water_panel--card .water_card-photo').forEach((photoBox) => {
        const img = photoBox.querySelector('img');
        gsap.fromTo(
          photoBox,
          { clipPath: 'inset(100% 0 0 0)' },
          {
            clipPath: 'inset(0% 0 0 0)',
            duration: 1.05,
            ease: 'editorial',
            clearProps: 'clipPath',
            scrollTrigger: {
              trigger: photoBox,
              containerAnimation: hTween,
              start: 'left 88%',
              once: true,
            },
          }
        );
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.18 },
            {
              scale: 1,
              duration: 1.35,
              ease: 'editorial',
              scrollTrigger: {
                trigger: photoBox,
                containerAnimation: hTween,
                start: 'left 88%',
                once: true,
              },
            }
          );
        }
      });
    });

    // 7. Section 5: Sky Chapter — Astrolabe Concentric Slow-Scroll Rings
    const ringOuter = document.querySelector('[data-slow-scroll="ring-outer"]');
    const ringMid = document.querySelector('[data-slow-scroll="ring-mid"]');
    const ringInner = document.querySelector('[data-slow-scroll="ring-inner"]');

    if (ringOuter) {
      gsap.to(ringOuter, {
        rotation: 45,
        ease: 'none',
        scrollTrigger: { trigger: '#sky', start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }
    if (ringMid) {
      gsap.to(ringMid, {
        rotation: -90,
        ease: 'none',
        scrollTrigger: { trigger: '#sky', start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }
    if (ringInner) {
      gsap.to(ringInner, {
        rotation: 135,
        ease: 'none',
        scrollTrigger: { trigger: '#sky', start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }

    // 8. Generic Image Parallax + Photo Frame Reveals + Interlude Frame Expansion
    document.querySelectorAll('.section:not(#hero):not(#interlude) [data-parallax="w"]').forEach((wrap) => {
      const img = wrap.querySelector('[data-parallax="img"]');
      if (!img) return;
      gsap.fromTo(
        img,
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    });

    // Curtain photo reveals on framed chapter photographs & astrolabe stage
    document.querySelectorAll('.section:not(#hero) .framed-card .img-w, .astrolabe-stage').forEach((box) => {
      const img = box.querySelector('img');
      gsap.fromTo(
        box,
        { clipPath: 'inset(100% 0 0 0)' },
        {
          clipPath: 'inset(0% 0 0 0)',
          duration: 1.15,
          ease: 'editorial',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: box,
            start: 'top 84%',
            once: true,
          },
        }
      );
      if (img) {
        gsap.fromTo(
          img,
          { scale: 1.16 },
          {
            scale: 1,
            duration: 1.45,
            ease: 'editorial',
            scrollTrigger: {
              trigger: box,
              start: 'top 84%',
              once: true,
            },
          }
        );
      }
    });

    // Full-bleed Cathedral Interlude: expands from inset frame to edge-to-edge on scroll
    const interludeWrap = document.querySelector('#interlude .img-w');
    const interludeImg = document.querySelector('#interlude [data-parallax="img"]');
    if (interludeWrap) {
      gsap.fromTo(
        interludeWrap,
        { clipPath: 'inset(8% 6% 8% 6%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: {
            trigger: '#interlude',
            start: 'top 90%',
            end: 'center center',
            scrub: 0.6,
          },
        }
      );
    }
    if (interludeImg) {
      gsap.fromTo(
        interludeImg,
        { scale: 1.14, yPercent: -6 },
        {
          scale: 1,
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: '#interlude',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }

    // Chapter header 1px divider line draws
    document.querySelectorAll('.chapter-header').forEach((hdr) => {
      gsap.fromTo(
        hdr,
        { '--header-line': 0 },
        {
          '--header-line': 1,
          duration: 1.1,
          ease: 'editorial',
          scrollTrigger: {
            trigger: hdr,
            start: 'top 86%',
            once: true,
          },
        }
      );
    });

    // 9. Animated 1px Architectural Card Line-Draws
    document.querySelectorAll('[data-line-draw]').forEach((card) => {
      const top = card.querySelector('.decor_t');
      const right = card.querySelector('.decor_r');
      const bottom = card.querySelector('.decor_b');
      const left = card.querySelector('.decor_l');
      if (!top || !right || !bottom || !left) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: card,
          start: 'top 82%',
          once: true,
        },
      });

      tl.from([top, bottom], { scaleX: 0, duration: 0.75, ease: 'editorial', stagger: 0.08 }, 0)
        .from([left, right], { scaleY: 0, duration: 0.75, ease: 'editorial', stagger: 0.08 }, 0.12);
    });

    // 10. Epilogue Scrubbed Word Reveal
    const epilogueQuote = document.querySelector('#epilogue [data-scrub-words]');
    if (epilogueQuote) {
      const splitEpi = new SplitText(epilogueQuote, { type: 'words', wordsClass: 'scrub-word' });
      gsap.fromTo(
        splitEpi.words,
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: {
            trigger: epilogueQuote,
            start: 'top 80%',
            end: 'bottom 45%',
            scrub: 0.5,
          },
        }
      );
    }

    // 11. Generic SplitText Scroll Reveals (Strict DOM Order)
    document.querySelectorAll('[data-scroll-reveal="headline"]').forEach((el) => {
      el.style.visibility = 'visible';
      const split = new SplitText(el, { type: 'lines', linesClass: 'split-line-mask' });
      const inner = new SplitText(split.lines, { type: 'lines' });
      gsap.from(inner.lines, {
        yPercent: 110,
        duration: 0.95,
        stagger: 0.08,
        ease: 'editorial',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 84%',
          once: true,
        },
      });
    });

    document.querySelectorAll('[data-scroll-reveal="copy"]').forEach((el) => {
      el.style.visibility = 'visible';
      gsap.from(el, {
        y: 20,
        opacity: 0,
        duration: 0.85,
        ease: 'editorial',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
      });
    });

    // 12. Section 8: True Stage-Curtain Footer Reveal
    mm.add('(min-width: 768px)', () => {
      const footer = document.querySelector('[data-footer-clip]');
      if (!footer) return;
      gsap.fromTo(
        footer,
        { clipPath: 'inset(18% 0 0 0)' },
        {
          clipPath: 'inset(0% 0 0 0)',
          ease: 'none',
          scrollTrigger: {
            trigger: footer,
            start: 'top bottom',
            end: 'top 35%',
            scrub: true,
          },
        }
      );
      gsap.from(footer.querySelector('.footer_inner'), {
        yPercent: -14,
        ease: 'none',
        scrollTrigger: {
          trigger: footer,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: true,
        },
      });
    });

    // 13. Sort ScrollTriggers before registering independent Header & Rail theme observers
    ScrollTrigger.sort();

    const header = document.querySelector('[data-site-header]');
    const sBar = document.querySelector('[data-s-bar]');

    document.querySelectorAll('[data-bg]').forEach((section) => {
      const theme = section.dataset.bg;
      ScrollTrigger.create({
        trigger: section,
        start: 'top 72px',
        end: 'bottom 72px',
        onEnter: () => applyThemeTo(header, theme),
        onEnterBack: () => applyThemeTo(header, theme),
      });
      ScrollTrigger.create({
        trigger: section,
        start: 'top 50%',
        end: 'bottom 50%',
        onEnter: () => applyThemeTo(sBar, theme),
        onEnterBack: () => applyThemeTo(sBar, theme),
      });
    });

    ScrollTrigger.refresh();
  });
}
