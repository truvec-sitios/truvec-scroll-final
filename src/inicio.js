// =============================================================================
// INICIO (index.html): menú y pie (comun.js), mapa de sucursales y los tres
// videos de scroll (fotogramas en public/frames/, dibujados por secuencia.js).
// En celulares y tablets, polipropileno y planta son videos normales (public/video/), ver
// «ESCENAS EN CELULAR Y TABLET» más abajo.
// El mapa se carga recién cuando su sección se acerca a la pantalla, para que
// la portada (video) cargue primero.
// =============================================================================
import { $, $$ } from './comun.js';
import { WHATSAPP } from './datos.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cargarFotogramas, crearSecuencia } from './secuencia.js';
import { reproducir } from './reproducir.js';

gsap.registerPlugin(ScrollTrigger);

const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const celular = innerWidth < 768;
// Pantallas táctiles y anchos de tablet: el scroll con fotogramas no se movía fluido en
// el celular (pendiente desde tejas-tru0): ahí sólo la portada sigue con scroll (pedido de
// Henry, 2026-11-27); polipropileno y planta son videos normales.
const tactil = matchMedia('(max-width: 1024px), (pointer: coarse)').matches;
const PASO = celular ? 2 : 1;   // en celular, 1 de cada 2 fotogramas (menos descarga y memoria)
const FPS = 24;                 // con movimiento reducido, los videos se reproducen solos a 24 por segundo
const fondo = (el, carpeta, focoY = 0.5) => {
  el.style.background = `#000 url(${import.meta.env.BASE_URL}frames/${carpeta}/f001.webp) center ${focoY * 100}% / cover`;
};

const seccion = $('#mapa');
const cargar = () => import('./mapaSucursales.js')
  .then(({ crearMapa }) => crearMapa(seccion, { whatsapp: WHATSAPP }))
  .catch((error) => {
    seccion.querySelector('.mapa-estado').textContent = 'No se pudo cargar el mapa de sucursales.';
    console.error(error);
  });

new IntersectionObserver((entradas, obs) => {
  if (!entradas.some((e) => e.isIntersecting)) return;
  obs.disconnect();
  cargar();
}, { rootMargin: '600px 0px' }).observe(seccion);

// Cifras de la portada: suben desde 0 la primera vez que se ven (1,2 s).
// Con movimiento reducido quedan quietas en su valor.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const cifras = document.querySelectorAll('[data-cuenta]');
  const contar = (b) => {
    const fin = +b.dataset.cuenta;
    const antes = b.dataset.antes || '';
    const inicio = performance.now();
    const paso = (ahora) => {
      const t = Math.min(1, (ahora - inicio) / 1200);
      b.textContent = antes + Math.round(fin * (1 - (1 - t) ** 3));
      if (t < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };
  cifras.forEach((b) => { b.textContent = (b.dataset.antes || '') + '0'; });
  const observador = new IntersectionObserver((entradas) => entradas.forEach((e) => {
    if (!e.isIntersecting) return;
    observador.unobserve(e.target);
    contar(e.target);
  }), { threshold: 0.6 });
  cifras.forEach((b) => observador.observe(b));
}

// ---------------------------------------------------------------------------
// ESCENAS FIJAS (portada y planta): la escena queda fija mientras se baja y el
// scroll elige el fotograma. Los textos .cap aparecen y se van según
// data-tramo="inicio,fin". Mientras bajan los fotogramas se ve el primero de
// fondo. Con «movimiento reducido» la escena no se fija: se reproduce sola,
// en bucle, mientras está en pantalla (pedido de Henry, 2026-11-30: siempre en
// movimiento). Las leyendas se turnan igual, salvo en la portada, donde el título
// queda fijo (antes se veía menos de un segundo por vuelta).
// Mismo funcionamiento que la portada del sitio a (tejas2-pages-scroll).
// ---------------------------------------------------------------------------
// Envuelve cada palabra de los títulos de las escenas en <span class="palabra"><span>…
// para que suba desde una ranura (overflow: hidden) cuando aparece su leyenda.
// Respeta los <em> (la parte en cursiva naranja).
const partirPalabras = (titulo) => {
  const envolver = (nodo) => {
    [...nodo.childNodes].forEach((hijo) => {
      if (hijo.nodeType === Node.ELEMENT_NODE) return envolver(hijo);
      const trozos = hijo.textContent.split(/(\s+)/);
      const fragmento = document.createDocumentFragment();
      trozos.forEach((t) => {
        if (!t) return;
        if (/^\s+$/.test(t)) return fragmento.append(' ');
        const caja = document.createElement('span');
        caja.className = 'palabra';
        caja.innerHTML = '<span></span>';
        caja.firstChild.textContent = t;
        fragmento.append(caja);
      });
      hijo.replaceWith(fragmento);
    });
  };
  envolver(titulo);
  return titulo.querySelectorAll('.palabra > span');
};

// Leyendas de una escena: aparecen y se van en su tramo de la línea de tiempo tl.
const armarLeyendas = (escena, tl) => {
  // Con «movimiento reducido», la portada deja fijo su título (la primera leyenda).
  const tituloFijo = quieto && escena.classList.contains('escena-portada');
  escena.querySelectorAll('[data-tramo]').forEach((el) => {
    const [a, b] = el.dataset.tramo.split(',').map(Number);
    if (tituloFijo) return gsap.set(el, { autoAlpha: a > 0 ? 0 : 1 });
    const desde = quieto ? 0 : el.classList.contains('cap-der') ? 60 : -60;
    const palabras = quieto ? [] : partirPalabras(el.querySelector('h1, h2'));
    if (a > 0) {
      tl.fromTo(el, { autoAlpha: 0, x: desde }, { autoAlpha: 1, x: 0 }, a);
      if (palabras.length) tl.fromTo(palabras, { yPercent: 110 }, { yPercent: 0, duration: 0.05, stagger: 0.008 }, a);
    } else if (palabras.length) {
      // La primera leyenda ya está a la vista: sus palabras suben solas al cargar.
      gsap.from(palabras, { yPercent: 110, duration: 0.9, stagger: 0.08, ease: 'power3.out', delay: 0.2 });
    }
    if (b < 1) tl.to(el, { autoAlpha: 0, x: -desde / 2 }, b - 0.04);
  });
  tl.set({}, {}, 1);
};

// ---------------------------------------------------------------------------
// POLIPROPILENO Y PLANTA EN CELULAR Y TABLET: en lugar del canvas va un <video> en bucle y sin
// sonido (public/video/<carpeta>.mp4; <carpeta>-movil.mp4 en menos de 768 px), que se
// reproduce mientras se ve al menos la mitad y se pausa al pasar a otra sección (también
// con «movimiento reducido»). Las
// leyendas siguen el tiempo del video. El de polipropileno es el del sitio alternativo
// (polimedio, medioes y poli1, 34 s). Si un video fuera corto, las leyendas se
// reparten en varias vueltas para durar unos 8 s y que dé tiempo a leerlas.
// ---------------------------------------------------------------------------
const escenaConVideo = (escena) => {
  const carpeta = escena.dataset.frames;
  const video = document.createElement('video');
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.setAttribute('aria-hidden', 'true');
  video.poster = `${import.meta.env.BASE_URL}frames/${carpeta}/f001.webp`;
  video.src = `${import.meta.env.BASE_URL}video/${carpeta}${celular ? '-movil' : ''}.mp4`;
  escena.querySelector('canvas').replaceWith(video);
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none', duration: 0.04 } });
  armarLeyendas(escena, tl);
  let vueltas = 1;
  let vuelta = 0;
  let antes = 0;
  let cuadro = 0;
  video.addEventListener('loadedmetadata', () => { vueltas = Math.max(1, Math.round(8 / video.duration)); });
  const seguir = () => {
    const t = video.currentTime;
    if (t < antes) vuelta = (vuelta + 1) % vueltas;   // el video volvió a empezar
    antes = t;
    if (video.duration) tl.progress((vuelta + t / video.duration) / vueltas);
    cuadro = requestAnimationFrame(seguir);
  };
  video.addEventListener('play', () => { cancelAnimationFrame(cuadro); seguir(); });
  video.addEventListener('pause', () => cancelAnimationFrame(cuadro));
  new IntersectionObserver(([e]) => {
    if (e.intersectionRatio >= 0.5) reproducir(video);
    else video.pause();
  }, { threshold: [0, 0.5] }).observe(escena);
};

$$('.escena').forEach((escena) => {
  if (tactil && !escena.classList.contains('escena-portada')) return escenaConVideo(escena);
  let secuencia = null;
  let avance = 0;
  // data-fin: punto del recorrido en que termina el video; desde ahí el último
  // fotograma queda quieto (por omisión, el video dura todo el recorrido).
  const fin = +(escena.dataset.fin || 1);
  const fotograma = (p) => Math.min(p / fin, 1);
  const foco = +(escena.dataset.foco || 0.5);   // data-foco: 1 alinea el video abajo
  fondo(escena, escena.dataset.frames, foco);
  cargarFotogramas(escena.dataset.frames, +escena.dataset.total, PASO, () => {})
    .then((blobs) => crearSecuencia(escena.querySelector('canvas'), blobs, foco))
    .then((s) => { secuencia = s; s.mostrar(fotograma(avance)); })
    .catch((error) => console.error(error));
  const portada = escena.classList.contains('escena-portada');
  const tl = gsap.timeline({
    defaults: { ease: 'none', duration: 0.04 },
    onUpdate: () => {
      avance = tl.progress();
      if (secuencia) secuencia.mostrar(fotograma(avance));
      // WhatsApp no tapa la presentación de la portada: aparece desde la primera leyenda.
      if (portada && !quieto) document.body.classList.toggle('wa-oculto', avance < 0.16);
    },
    ...(quieto ? { paused: true, repeat: -1 } : {}),
    scrollTrigger: quieto ? undefined : {
      trigger: escena,
      start: 'top top',
      end: `+=${(celular ? escena.dataset.pantallasMovil : escena.dataset.pantallas) * 100}%`,
      pin: true,
      scrub: celular ? true : 0.35,
      onToggle: ({ isActive }) => { if (!isActive && secuencia) secuencia.liberar(); },
    },
  });
  armarLeyendas(escena, tl);
  if (quieto) {
    tl.timeScale(1 / (+escena.dataset.total / FPS));
    new IntersectionObserver(([e]) => (e.isIntersecting ? tl.play() : tl.pause())).observe(escena);
  }
});
if (!quieto) document.body.classList.add('wa-oculto');

// ---------------------------------------------------------------------------
// MATERIALES: pestañas (teclado: flechas, Inicio y Fin). Mientras la sección está
// en pantalla, pasan solas al siguiente material cada 7 s; en cuanto se toca o se
// enfoca una pestaña, dejan de girar. Con «movimiento reducido» no giran.
// ---------------------------------------------------------------------------
const vitrina = $('.vitrina');
const pestanas = [...vitrina.querySelectorAll('[role="tab"]')];
const seccionMateriales = $('#materiales');
const panelDe = (p) => $('#' + p.getAttribute('aria-controls'));
let espera = null;
const elegir = (i, enfocar = false) => {
  const actual = pestanas.find((p) => p.getAttribute('aria-selected') === 'true');
  pestanas.forEach((p, k) => {
    const activa = k === i;
    p.setAttribute('aria-selected', String(activa));
    p.tabIndex = activa ? 0 : -1;
  });
  seccionMateriales.style.setProperty('--c', pestanas[i].style.getPropertyValue('--c'));
  if (enfocar) pestanas[i].focus();
  // El panel que sale se desvanece (0,35 s) y después aparece el nuevo.
  // Con «movimiento reducido», o si es el mismo, el cambio es inmediato.
  clearTimeout(espera);
  const mostrar = () => pestanas.forEach((p, k) => { const panel = panelDe(p); panel.classList.remove('saliendo'); panel.hidden = k !== i; });
  if (quieto || !actual || actual === pestanas[i]) return mostrar();
  pestanas.forEach((p) => panelDe(p).classList.remove('saliendo'));
  panelDe(actual).classList.add('saliendo');
  espera = setTimeout(mostrar, 350);
};
let giro = null;
const parar = () => { clearInterval(giro); giro = null; vitrina.classList.remove('girando'); };
pestanas.forEach((p, i) => {
  p.addEventListener('click', () => { parar(); elegir(i); });
  p.addEventListener('keydown', (e) => {
    const destino = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: pestanas.length - 1 }[e.key];
    if (destino === undefined) return;
    e.preventDefault(); parar();
    elegir((destino + pestanas.length) % pestanas.length, true);
  });
});
elegir(0);
if (!quieto) {
  let tocada = false;
  vitrina.addEventListener('pointerdown', () => { tocada = true; }, { once: true });
  vitrina.addEventListener('focusin', () => { tocada = true; parar(); });
  new IntersectionObserver(([e]) => {
    if (tocada) return;
    if (e.isIntersecting && !giro) {
      vitrina.classList.add('girando');
      giro = setInterval(() => {
        const i = pestanas.findIndex((p) => p.getAttribute('aria-selected') === 'true');
        elegir((i + 1) % pestanas.length);
        // Reinicia la barra de avance de la pestaña nueva.
        vitrina.classList.remove('girando'); void vitrina.offsetWidth; vitrina.classList.add('girando');
      }, 7000);
    } else if (!e.isIntersecting) parar();
  }, { threshold: 0.4 }).observe(vitrina);
}
