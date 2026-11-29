import { initHero } from './hero.js?v=3';
import { initVideo } from './video.js?v=3';
import { initTrails } from './trails.js?v=3';
import { initDownload } from './download.js?v=4';

for (const init of [initHero, initVideo, initTrails, initDownload]) {
  try { init(); } catch (err) { console.error(err); }
}
