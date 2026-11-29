import { initI18n } from './i18n.js?v=4';
import { initHero } from './hero.js?v=7';
import { initVideo } from './video.js?v=7';
import { initTrails } from './trails.js?v=5';
import { initDownload } from './download.js?v=9';

// language first: the other modules read the page text when they start
try { initI18n(); } catch (err) { console.error(err); }
for (const init of [initHero, initVideo, initTrails, initDownload]) {
  try { init(); } catch (err) { console.error(err); }
}
