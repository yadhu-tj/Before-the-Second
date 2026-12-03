import { initLenis } from './motion/lenis.js';
import { runPreloader } from './motion/preloader.js';
import { initScrollChoreography } from './motion/scrollTriggers.js';
import { initInteractions } from './motion/interactions.js';
import { initLivingSite } from './motion/livingCanvas.js';
import { initCustomCursor } from './motion/cursor.js';

function bootstrap() {
  const lenis = initLenis();
  runPreloader(lenis);
  initScrollChoreography();
  initInteractions(lenis);
  initLivingSite();
  initCustomCursor();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}


