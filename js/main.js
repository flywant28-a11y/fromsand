import { initHero } from './hero.js';
import { initVideo } from './video.js';
import { initTrails } from './trails.js';
import { initDownload } from './download.js';

for (const init of [initHero, initVideo, initTrails, initDownload]) {
  try { init(); } catch (err) { console.error(err); }
}
