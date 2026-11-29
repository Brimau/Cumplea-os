/* ============================================================
   CANDLE — Vela de los deseos con confeti
   ============================================================ */

const LUCIDE = window.lucide;

function renderIcon(name, size = 16, strokeWidth = 2.2, className = '') {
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

const COLORES_CONFETI = ['#1D4ED8', '#2563EB', '#38Bdf8', '#7DD3FC', '#93C5FD', '#C7D2FE', '#E2E8F0', '#F8FAFC'];

export function initCandle({ DESTINATARIO }) {
  const section = document.querySelector('#vela');
  if (!section) return;

  let lit = true;
  let blown = false;
  let wish = '';
  let saved = '';

  const wishInput = section.querySelector('#wish-input');
  const saveBtn = section.querySelector('#btn-save-wish');
  const savedMsg = section.querySelector('#saved-msg');
  const candleEl = section.querySelector('#candle');
  const flameEl = section.querySelector('#flame');
  const smokeEl = section.querySelector('#smoke');
  const candleGlow = section.querySelector('#candle-glow');
  const candleHint = section.querySelector('#candle-hint');

  function fireConfetti() {
    const rect = candleEl.getBoundingClientRect();
    const origin = {
      x: (rect.left + rect.width / 2) / window.innerWidth,
      y: (rect.top + rect.height / 2) / window.innerHeight,
    };
    window.confetti({
      particleCount: 140, spread: 88, startVelocity: 40, origin,
      colors: COLORES_CONFETI, zIndex: 60,
    });
    setTimeout(() => window.confetti({
      particleCount: 70, angle: 60, spread: 62, origin: { x: 0, y: 0.8 },
      colors: COLORES_CONFETI, zIndex: 60,
    }), 170);
    setTimeout(() => window.confetti({
      particleCount: 70, angle: 120, spread: 62, origin: { x: 1, y: 0.8 },
      colors: COLORES_CONFETI, zIndex: 60,
    }), 340);
  }

  function blow() {
    if (!lit) return;
    lit = false;
    blown = true;
    flameEl.classList.add('off');
    candleGlow.classList.add('off');
    candleHint.textContent = 'Deseo enviado. Toca la vela para volver a encenderla.';
    smokeEl.style.display = 'block';

    const texto = (saved || wish).trim() || 'Un deseo sin palabras, que también llega.';
    window.dispatchEvent(new CustomEvent('wish-sent', { detail: texto }));

    fireConfetti();
  }

  function relight() {
    lit = true;
    blown = false;
    flameEl.classList.remove('off');
    candleGlow.classList.remove('off');
    candleHint.textContent = 'Toca la llama y pide tu deseo en voz baja.';
    smokeEl.style.display = 'none';
  }

  wishInput.addEventListener('input', (e) => { wish = e.target.value; });
  wishInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') saved = wish.trim(); });

  saveBtn.addEventListener('click', () => {
    saved = wish.trim();
    savedMsg.textContent = `“${saved}” — ya está. Ahora toca la llama.`;
    savedMsg.style.opacity = '1';
    savedMsg.style.transform = 'translateY(0)';
  });

  candleEl.addEventListener('click', () => {
    if (lit) blow(); else relight();
  });
  candleEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (lit) blow(); else relight();
    }
  });

  /* Inicializar estados */
  savedMsg.style.opacity = '0';
  savedMsg.style.transform = 'translateY(8px)';
  savedMsg.style.transition = 'all 0.4s ease';
  smokeEl.style.display = 'none';
}