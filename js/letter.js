/* ============================================================
   LETTER — Carta final con máquina de escribir
   ============================================================ */

const LUCIDE = window.lucide;

function renderIcon(name, size = 18, strokeWidth = 1.8, className = '') {
  if (!LUCIDE || !LUCIDE.icons || !LUCIDE.icons[name]) return '';
  const node = LUCIDE.icons[name];
  const renderNode = (n) => {
    if (!Array.isArray(n)) return n;
    if (typeof n[0] === 'string') {
      const tag = n[0];
      const attrs = n[1] || {};
      const children = n[2] || [];
      const parts = [];
      Object.keys(attrs).forEach((k) => { if (k !== 'key') parts.push(`${k}="${attrs[k]}"`); });
      const inner = children.map(renderNode).join('');
      return `<${tag} ${parts.join(' ')}>${inner}</${tag}>`;
    }
    return n.map(renderNode).join('');
  };
  const children = Array.isArray(node[2]) ? node[2] : [];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" class="${className}" aria-hidden="true">${children.map(renderNode).join('')}</svg>`;
}

let bloomUid = 0;
function renderBloom(size = 72, className = '') {
  const id = 'bloom' + (bloomUid++);
  const v = BLOOM_VARIANTS[0];
  const petalsHtml = Array.from({ length: v.petals }).map((_, i) =>
    `<ellipse cx="50" cy="33" rx="${v.rx}" ry="${v.ry}" fill="url(#${id})" opacity="0.95" transform="rotate(${(i * 360 / v.petals)} 50 50)"/>`
  ).join('');
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 100 100" class="${className}" aria-hidden="true">
      <defs>
        <radialGradient id="${id}" cx="50%" cy="36%" r="72%">
          <stop offset="0%" stop-color="${v.a}" />
          <stop offset="58%" stop-color="${v.b}" />
          <stop offset="100%" stop-color="#0B1B44" />
        </radialGradient>
      </defs>
      <ellipse cx="26" cy="76" rx="17" ry="7" fill="#1E3A8A" opacity="0.5" transform="rotate(-32 26 76)"/>
      <ellipse cx="74" cy="76" rx="17" ry="7" fill="#1E3A8A" opacity="0.5" transform="rotate(32 74 76)"/>
      <g>${petalsHtml}</g>
      <circle cx="50" cy="50" r="6.5" fill="${v.center}" opacity="0.95"/>
      <circle cx="48" cy="48" r="2.2" fill="#ffffff" opacity="0.8"/>
    </svg>
  `;
}

const BLOOM_VARIANTS = [
  { petals: 6, a: '#DDD6FE', b: '#6D28D9', center: '#F5D89A', rx: 13, ry: 19 },
];

export function initLetter({ CARTA, DESTINATARIO, REMITENTE }) {
  const section = document.querySelector('#carta');
  if (!section) return;

  const letterEl = section.querySelector('#letter-content');
  const textEl = section.querySelector('#letter-text');
  const caretEl = section.querySelector('#caret');
  const wishBox = section.querySelector('#wish-box');
  const wishText = section.querySelector('#wish-text');
  const wishLabel = section.querySelector('#wish-label');

  let inView = false;
  let done = false;
  let rafId = 0;

  /* Detectar cuando la carta entra al viewport */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !inView) {
        inView = true;
        startTypewriter();
        observer.disconnect();
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
  observer.observe(letterEl);

  function startTypewriter() {
    const start = performance.now();
    const step = () => {
      const elapsed = performance.now() - start;
      const count = Math.min(CARTA.length, Math.floor(elapsed / 18));
      textEl.textContent = CARTA.slice(0, count);
      if (count >= CARTA.length) {
        done = true;
        caretEl.style.opacity = '0';
        return;
      }
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
  }

  /* Escuchar el evento del deseo de la vela */
  let currentWish = '';
  let wishKey = 0;

  window.addEventListener('wish-sent', (e) => {
    currentWish = e.detail;
    wishKey++;
    if (done && currentWish) {
      showWish(currentWish, wishKey);
    }
  });

  function showWish(texto, key) {
    wishBox.style.display = 'block';
    wishBox.style.opacity = '0';
    wishBox.style.transform = 'translateY(20px) scale(0.96)';
    wishBox.style.transition = 'all 0.9s cubic-bezier(0.22, 1, 0.36, 1)';
    wishText.textContent = `“${texto}”`;
    wishLabel.textContent = `El deseo que ${DESTINATARIO} sopló esta noche`;

    requestAnimationFrame(() => {
      wishBox.style.opacity = '1';
      wishBox.style.transform = 'translateY(0) scale(1)';
    });

    /* Animación flotante de la flor */
    const bloomContainer = wishBox.querySelector('.wish-bloom');
    if (bloomContainer) {
      bloomContainer.style.animation = 'floatWish 7s ease-in-out infinite';
    }
  }

  /* Estilo para la animación flotante */
  const style = document.createElement('style');
  style.textContent = `
    @keyframes floatWish {
      0%, 100% { transform: translateY(0) rotate(0deg); }
      50% { transform: translateY(-6px) rotate(3deg); }
    }
  `;
  document.head.appendChild(style);
}