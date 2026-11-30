// =============================================================================
// REPRODUCIR VIDEOS (pedido de Henry, 2026-11-30): los videos del sitio siempre
// deben verse en movimiento, también con «movimiento reducido».
// Todo video.play() del sitio pasa por reproducir(video):
// - Si el navegador no deja arrancar solo (iPhone en ahorro de batería, algún
//   bloqueador), el video queda pendiente y arranca con el primer toque, clic o
//   tecla en cualquier parte de la página (el scroll no cuenta como permiso).
//   Mientras tanto, sobre el póster se ve el botón «Reproducir video».
// - Si el archivo no carga, el botón dice «Reintentar» (vuelve a cargarlo) y debajo
//   aparece una nota corta con las causas posibles.
// - El motivo queda anotado en la consola.
// conBoton = false: video decorativo (el del pie), sin botón encima.
// =============================================================================
const pendientes = new Map();   // video → conBoton
const avisos = new WeakMap();
const vigilados = new WeakSet();

const enPantalla = (video) => {
  const r = video.getBoundingClientRect();
  return r.bottom > 0 && r.top < innerHeight;
};
// Un toque sobre un video con controles (.spot) lo maneja su propio botón: si también
// lo arrancara este desbloqueo, el clic del video lo pausaría enseguida.
// El video decorativo (sin botón, el del pie) arranca aunque no esté en pantalla: no
// tiene quien lo vuelva a arrancar al llegar a él.
const desbloquear = (e) => pendientes.forEach((conBoton, video) => {
  const spot = video.closest('.spot');
  if ((!conBoton || enPantalla(video)) && !(spot && spot.contains(e.target))) reproducir(video, conBoton);
});
['click', 'touchend', 'keydown'].forEach((tipo) => addEventListener(tipo, desbloquear, { capture: true, passive: true }));

// Si el archivo no llegó (conexión o bloqueador), debajo del botón va una nota corta
// (texto aprobado por Henry, 2026-11-30).
const NOTA_FALLA = 'El video no cargó. Puede deberse a la conexión o a un bloqueador de anuncios.';

const avisar = (video, texto) => {
  let aviso = avisos.get(video);
  if (!aviso && texto) {
    aviso = document.createElement('div');
    aviso.className = 'video-aviso';
    aviso.innerHTML = '<button type="button" class="boton boton-vidrio"></button><p class="video-aviso-nota"></p>';
    aviso.querySelector('button').addEventListener('click', () => reproducir(video));
    video.addEventListener('playing', () => { aviso.hidden = true; });
    if (getComputedStyle(video.parentElement).position === 'static') video.parentElement.style.position = 'relative';
    video.after(aviso);
    avisos.set(video, aviso);
  }
  if (!aviso) return;
  aviso.hidden = !texto;
  if (!texto) return;
  aviso.querySelector('button').textContent = texto;
  const nota = aviso.querySelector('p');
  nota.textContent = NOTA_FALLA;
  nota.hidden = texto !== 'Reintentar';
};

const fallo = (video, conBoton, motivo) => {
  console.warn(`No se pudo reproducir ${video.currentSrc || 'el video'}:`, motivo);
  pendientes.set(video, conBoton);
  // play() deja el video como «en reproducción» aunque no haya arrancado: se pausa para
  // que sus controles (los de los videos con sonido) no muestren «Silenciar» y pausa.
  if (!video.paused) video.pause();
  if (conBoton) avisar(video, motivo === 'NotAllowedError' ? 'Reproducir video' : 'Reintentar');
};

// Un video con varias <source> que fallan todas no rechaza play(): se queda esperando.
// Por eso se escucha el error del archivo (el del video o el de su última fuente).
// videoConSonido.js lo llama antes de su primer intento con sonido.
export function vigilar(video, conBoton = true) {
  if (vigilados.has(video)) return;
  vigilados.add(video);
  video.addEventListener('error', (e) => {
    if (e.target === video || e.target === video.querySelector('source:last-of-type')) fallo(video, conBoton, 'el archivo no cargó');
  }, true);
}

export function reproducir(video, conBoton = true) {
  vigilar(video, conBoton);
  // Un video que falló al cargar no vuelve a intentarlo con play(): hay que cargarlo otra vez.
  if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) video.load();
  return video.play()
    .then(() => { pendientes.delete(video); avisar(video, null); })
    .catch((error) => {
      if (error.name === 'AbortError') return;   // una pausa llegó antes de que arrancara: es normal
      fallo(video, conBoton, error.name);
    });
}
