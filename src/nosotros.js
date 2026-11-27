// =============================================================================
// NOSOTROS (nosotros.html): menú y pie (comun.js) y dos videos con sonido, con el
// reproductor de src/videoConSonido.js: el institucional (public/video/spot.mp4) al
// principio y trudiego.mp4 después de misión y visión.
// =============================================================================
import { $$ } from './comun.js';
import { videoConSonido } from './videoConSonido.js';

$$('.spot').forEach(videoConSonido);
