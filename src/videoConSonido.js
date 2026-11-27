// =============================================================================
// VIDEO CON SONIDO (figure.spot): los videos de Nosotros. Cada
// video se reproduce cuando al menos la mitad está en pantalla y se
// pausa en cuanto sale. Si la persona lo pausó a mano, no vuelve a arrancar solo.
// Primero intenta sonar; si el navegador no lo permite (nadie tocó la página
// todavía), arranca en silencio y el botón «Activar sonido» lo enciende. Con
// «movimiento reducido» no arranca solo.
// Marcado: figure.spot > video.spot-video + .spot-controles (botones .spot-sonido y
// .spot-pausa) + .spot-avance > span.
// =============================================================================
import { $ } from './comun.js';

export function videoConSonido(figura) {
  const video = $('.spot-video', figura);
  const botonSonido = $('.spot-sonido', figura);
  const botonPausa = $('.spot-pausa', figura);
  const barra = $('.spot-avance span', figura);
  let pausadoAMano = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const usar = (boton, id) => $('use', boton).setAttribute('href', `#${id}`);
  const pintar = () => {
    botonSonido.setAttribute('aria-pressed', String(!video.muted));
    $('span', botonSonido).textContent = video.muted ? 'Activar sonido' : 'Silenciar';
    usar(botonSonido, video.muted ? 'i-sin-sonido' : 'i-sonido');
    botonPausa.setAttribute('aria-label', video.paused ? 'Reproducir el video' : 'Pausar el video');
    usar(botonPausa, video.paused ? 'i-play' : 'i-pausa');
    figura.classList.toggle('sonando', !video.paused);
  };

  const reproducir = async () => {
    try {
      await video.play();
    } catch (error) {
      if (error.name !== 'NotAllowedError' || video.muted) return;
      video.muted = true;   // el navegador no deja sonar sin un toque: sigue en silencio
      await video.play().catch(() => {});
    }
  };

  botonSonido.addEventListener('click', () => {
    video.muted = !video.muted;
    if (video.paused) { pausadoAMano = false; reproducir(); }
    pintar();
  });
  botonPausa.addEventListener('click', () => {
    pausadoAMano = !video.paused;
    if (video.paused) reproducir(); else video.pause();
  });
  video.addEventListener('click', () => botonPausa.click());
  ['play', 'pause', 'volumechange'].forEach((e) => video.addEventListener(e, pintar));
  video.addEventListener('timeupdate', () => { if (video.duration) barra.style.scale = `${video.currentTime / video.duration} 1`; });
  // Al terminar vuelve al inicio y queda en pausa, con el cuadro de portada.
  video.addEventListener('ended', () => { pausadoAMano = true; video.currentTime = 0; video.load(); });

  new IntersectionObserver(([e]) => {
    if (e.intersectionRatio < 0.5) video.pause();
    else if (!pausadoAMano) reproducir();
  }, { threshold: [0, 0.5] }).observe(figura);

  pintar();
}
