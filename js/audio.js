/* ============================================================
   AUDIO — Reproductor de música (Westlife)
   ============================================================ */

const RUTAS_POSIBLES = [
  './Westlife - When You\'re Looking Like That (Lyrics).mp3',
  './Westlife - Flying Without Wings (Lyrics).mp3',
];

let audioActual = null;

export function initAudio() {
  const audio = document.getElementById('bg-music');
  if (!audio) return null;

  /* Pista por defecto: "When You're Looking Like That" */
  audio.src = RUTAS_POSIBLES[0];
  audio.loop = true;
  audio.preload = 'metadata';
  audioActual = audio;

  /* No rotar pistas automáticamente: respetar la selección del usuario
     y no interferir con pausa/reproducción. */
  audio.addEventListener('error', () => {
    console.warn('Error cargando audio:', audio.src);
  });

  const play = () => {
    let p;
    try { p = audio.play(); } catch (e) { p = Promise.reject(e); }
    if (p && p.catch) {
      return p.catch((err) => {
        console.warn('No se pudo reproducir audio:', err);
        /* un único reintento, sin cambiar de pista, si aún quiere sonar */
        if (audio.paused) {
          const p2 = audio.play();
          if (p2 && p2.catch) p2.catch(() => {});
          return p2;
        }
      });
    }
    return p;
  };

  const pause = () => { audio.pause(); };

  const toggle = () => {
    if (audio.paused) play(); else pause();
  };

  const setSrc = (url) => {
    audio.src = url;
    audio.load();
  };

  const isPlaying = () => !audio.paused;

  const getCurrentSrc = () => audio.src;

  return { audio, play, pause, toggle, setSrc, isPlaying, getCurrentSrc };
}
