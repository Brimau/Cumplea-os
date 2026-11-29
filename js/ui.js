/* ============================================================
   UI — Bienvenida, hero, reproductor y coordinación
   ============================================================ */

import { startFlowers3D } from './flowers3d.js';
import { initAudio } from './audio.js';
import { initCards } from './cards.js';
import { initCandle } from './candle.js';
import { initLetter } from './letter.js';

const CARTA = `JAJAJA, bueno, por dónde empiezo.

Primero que nada, ¡feliz cumpleaños! Espero que hoy la pases demasiado bien y que disfrutes mucho tu día, porque te lo mereces.

Quería hacerte algo un poquito diferente para esta ocasión, y aunque no soy el mejor expresando estas cosas, tampoco quería dejar pasar la oportunidad de decirte lo mucho que te aprecio.

De verdad me alegra haberte conocido y tenerte como amigo. Gracias por todos los momentos que hemos compartido, por las risas, las conversaciones y todas esas pequeñas cosas que, aunque a veces parezcan cualquier tontería, terminan siendo recuerdos muy bonitos.

Espero que este nuevo año te traiga muchísimas cosas buenas, que puedas cumplir tus metas, que se te den esos planes que tienes en mente y que tengas muchísimas razones para estar feliz.

Y nada, espero que nuestra amistad siga por mucho tiempo más y que todavía nos queden un montón de momentos por compartir.

Te quiero mucho, Benja. Nunca dudes de lo mucho que te aprecio.

¡Feliz cumpleaños!

Con mucho cariño,

Brian`;

const CANCION_INICIAL_SRC = './Westlife - When You\'re Looking Like That (Lyrics).mp3';
const CANCION_INICIAL_TITULO = 'Westlife — When You\'re Looking Like That';

/* Función para cambiar la canción desde cualquier lugar (ej. tarjetas) */
export function cambiarCancion(nuevaSrc, nuevoTitulo) {
  const audioEl = document.getElementById('bg-music');
  if (!audioEl) return;
  audioEl.pause();
  audioEl.src = nuevaSrc;
  audioEl.load();
  const p = audioEl.play();
  if (p && p.catch) p.catch(() => {});

  /* Actualizar título del reproductor si existe */
  if (nuevoTitulo) {
    const tituloEl = document.getElementById('player-title');
    if (tituloEl) tituloEl.textContent = nuevoTitulo;
  }
}

export function initUI() {
  const welcome = document.getElementById('welcome-overlay');
  const contenido = document.getElementById('contenido-principal');
  const btnAbrir = document.getElementById('btn-abrir');
  const audioEl = document.getElementById('bg-music');
  const heroTitle = document.getElementById('hero-title');

  /* Inicializar módulos */
  const audioApi = initAudio();
  initCards();
  initCandle({ DESTINATARIO: 'Benja' });
  initLetter({ CARTA, DESTINATARIO: 'Benja', REMITENTE: 'Brian' });

  /* ------------------------------------------------------------
     Título letra por letra
     ------------------------------------------------------------ */
  function typeWriterTitle(el, texto, velocidad = 60) {
    let i = 0;
    el.textContent = '';
    const interval = setInterval(() => {
      el.textContent += texto.charAt(i);
      i++;
      if (i >= texto.length) clearInterval(interval);
    }, velocidad);
  }

  /* ------------------------------------------------------------
     Reproductor flotante
     ------------------------------------------------------------ */
  let playerInitialized = false;
  function initPlayer() {
    if (playerInitialized) return;   /* evitar listeners duplicados */
    playerInitialized = true;

    const btnPlay = document.getElementById('btn-play');
    const vinyl = document.getElementById('vinyl');
    const timeEl = document.getElementById('player-time');
    const progressBar = document.getElementById('progress-bar');
    const track = document.querySelector('.progress-track');
    const filePicker = document.getElementById('file-picker');
    const waveBars = document.getElementById('wave-bars');

    const fmt = (t) => {
      if (!t || !isFinite(t)) return '0:00';
      const m = Math.floor(t / 60);
      const s = Math.floor(t % 60);
      return m + ':' + String(s).padStart(2, '0');
    };

    const svgPausa = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="7" width="4" height="10"/><rect x="14" y="7" width="4" height="10"/></svg>';
    const svgPlay = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>';

    const updateUI = () => {
      const isPlaying = !audioEl.paused;
      if (audioEl.duration) {
        timeEl.textContent = fmt(audioEl.currentTime) + ' / ' + fmt(audioEl.duration);
        progressBar.style.width = ((audioEl.currentTime / audioEl.duration) * 100) + '%';
      }
      btnPlay.innerHTML = isPlaying ? svgPausa : svgPlay;
      vinyl.classList.toggle('playing', isPlaying);
      waveBars.classList.toggle('hidden', !isPlaying);
    };

    /* Eventos de audio para mantener UI sincronizada */
    audioEl.addEventListener('timeupdate', updateUI);
    audioEl.addEventListener('loadedmetadata', updateUI);
    audioEl.addEventListener('play', updateUI);
    audioEl.addEventListener('pause', updateUI);
    audioEl.addEventListener('error', () => {
      console.warn('Error de audio en reproductor');
    });

    /* Botón de reproducir / pausar */
    btnPlay.addEventListener('click', () => {
      if (audioEl.paused) { audioApi.play(); } else { audioEl.pause(); }
    });

    /* Volver a la canción inicial */
    const btnReset = document.getElementById('btn-reset-song');
    if (btnReset) btnReset.addEventListener('click', () => {
      cambiarCancion(CANCION_INICIAL_SRC, CANCION_INICIAL_TITULO);
    });

    /* Barra de progreso */
    track.addEventListener('click', (e) => {
      if (!audioEl.duration) return;
      const rect = track.getBoundingClientRect();
      const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
      audioEl.currentTime = ratio * audioEl.duration;
    });

    /* Seleccionar archivo manualmente */
    filePicker.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      audioEl.src = URL.createObjectURL(f);
      audioEl.play().catch(() => {});
    });

    /* Sincronizar estado inicial (si la música ya empezó al abrir) */
    updateUI();
  }

  /* ------------------------------------------------------------
     Clic en "Haz clic para abrir"
     ------------------------------------------------------------ */
  btnAbrir.addEventListener('click', () => {
    /* Reproducir música (navegadores requieren interacción del usuario) */
    audioApi.play();

    /* Ocultar bienvenida, mostrar contenido */
    welcome.style.transition = 'opacity 0.9s ease-in-out';
    welcome.style.opacity = '0';

    setTimeout(() => {
      welcome.style.display = 'none';
      contenido.classList.remove('hidden');

      /* Título letra por letra */
      typeWriterTitle(heroTitle, '¡Feliz Cumpleaños,', 60);

      /* Iniciar flores 3D */
      startFlowers3D();

      /* Inicializar reproductor */
      initPlayer();
    }, 900);
  });
}