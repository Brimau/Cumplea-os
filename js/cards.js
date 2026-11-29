/* ============================================================
   CARDS — Cuatro tarjetas de Westlife con deseo individual
   ============================================================ */

import { cambiarCancion } from './ui.js';

const LUCIDE = window.lucide;

function renderIcon(name, size = 17, strokeWidth = 1.8, className = '') {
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

const BLOOM_VARIANTS = [
  { petals: 6, a: '#DDD6FE', b: '#6D28D9', center: '#F5D89A', rx: 13, ry: 19 },
  { petals: 8, a: '#C7D2FE', b: '#4338CA', center: '#E2E8F0', rx: 11, ry: 17 },
  { petals: 5, a: '#BAE6FD', b: '#0369A1', center: '#F5D89A', rx: 10, ry: 16 },
  { petals: 12, a: '#E0E7FF', b: '#4F46E5', center: '#7DD3FC', rx: 7, ry: 14 },
];

let bloomUid = 0;
function renderBloom(variant = 0, size = 92, className = '') {
  const id = 'bloom' + (bloomUid++);
  const v = BLOOM_VARIANTS[variant % BLOOM_VARIANTS.length];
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

const CANCIONES = [
  {
    song: 'Flying Without Wings',
    flower: 'Nomeolvides',
    variant: 2,
    icon: 'Flower2',
    year: '1999',
    credit: 'Westlife · 1999 · del álbum Westlife',
    line: '«Porque todavía te quedan muchísimas cosas bonitas por vivir».',
    wish: '«Benja, espero que este año puedas hacer muchas de esas cosas que tienes pendientes, que se te cumplan varios de esos planes que tanto quieres y que disfrutes mucho todo lo que venga. Te mereces vivir cosas muy bonitas».',
    audioSrc: './Westlife - Flying Without Wings (Lyrics).mp3',
    a: 'rgba(125,211,252,0.8)',
    b: 'rgba(56,189,248,0.5)',
    c: 'rgba(29,78,216,0.45)',
    glow: 'rgba(56,189,248,0.30)',
    sa: '#7DD3FC', sb: '#1D4ED8', sc: '#0B2A63', sg: 'rgba(29,78,216,0.85)',
  },
  {
    song: 'You Raise Me Up',
    flower: 'Hortensia',
    variant: 0,
    icon: 'Flower',
    year: '2005',
    credit: 'Westlife · 2005 · una canción de Secret Garden',
    line: '«Porque incluso en los días malos siempre viene bien tener a alguien».',
    wish: '«Espero que nunca tengas que guardarte todo lo que te pasa y que siempre encuentres a alguien con quien hablar cuando lo necesites. Y bueno, que tampoco te falten motivos para reírte, incluso cuando las cosas no salgan como esperabas».',
    audioSrc: './Westlife - You Raise Me Up (Lyrics).mp3',
    a: 'rgba(196,181,253,0.8)',
    b: 'rgba(167,139,250,0.5)',
    c: 'rgba(124,58,237,0.45)',
    glow: 'rgba(167,139,250,0.30)',
    sa: '#DDD6FE', sb: '#8B5CF6', sc: '#2E1065', sg: 'rgba(124,58,237,0.85)',
  },
  {
    song: 'My Love',
    flower: 'Rosa Azul',
    variant: 1,
    icon: 'Sparkles',
    year: '2000',
    credit: 'Westlife · 2000 · del álbum Coast to Coast',
    line: '«Por el cariño que te tengo y por lo bonito que es tenerte en mi vida».',
    wish: '«Quiero que sepas que te tengo muchísimo cariño y que me alegra poder llamarte mi amigo. Espero que nunca te falten personas que te quieran tanto como mereces y que siempre tengas cerca a quienes realmente te hacen bien».',
    audioSrc: './Westlife - My Love (Lyrics).mp3',
    a: 'rgba(199,210,254,0.8)',
    b: 'rgba(129,140,248,0.5)',
    c: 'rgba(67,56,202,0.5)',
    glow: 'rgba(129,140,248,0.30)',
    sa: '#E0E7FF', sb: '#4F46E5', sc: '#1E1B4B', sg: 'rgba(79,70,229,0.85)',
  },
  {
    song: 'Swear It Again',
    flower: 'Lavanda',
    variant: 3,
    icon: 'Leaf',
    year: '1999',
    credit: 'Westlife · 1999 · su primer single',
    line: '«Porque todavía nos quedan muchas cosas por vivir y recordar».',
    wish: '«Espero que sigamos compartiendo muchísimos momentos, hablando de cualquier tontería y riéndonos de cosas que probablemente nadie más entendería. Todavía nos quedan muchas historias por contar, así que espero que sean bastantes años más».',
    audioSrc: './Westlife - Swear It Again (Lyrics).mp3',
    a: 'rgba(94,234,212,0.75)',
    b: 'rgba(45,212,191,0.5)',
    c: 'rgba(14,165,233,0.45)',
    glow: 'rgba(45,212,191,0.28)',
    sa: '#CCFBF1', sb: '#0D9488', sc: '#04302F', sg: 'rgba(13,148,136,0.85)',
  },
];

export function initCards() {
  const container = document.querySelector('#canciones .grid');
  if (!container) return;

  container.innerHTML = CANCIONES.map((c, i) => `
    <article class="song-card opacity-0 translate-y-4" style="transition: opacity 0.7s ease, transform 0.7s ease; transition-delay: ${i * 0.1}s;">
      <div class="card-inner glass edge sheen group relative flex h-full flex-col overflow-hidden rounded-3xl p-7" style="--edge-a: ${c.a}; --edge-b: ${c.b}; --edge-c: ${c.c};">
        <div class="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full blur-3xl" style="background: ${c.glow}"></div>
        <div class="pointer-events-none absolute -bottom-12 -left-8 h-32 w-32 rounded-full blur-3xl" style="background: ${c.glow}; opacity: 0.55"></div>

        <div class="relative flex items-start justify-between gap-4">
          <div class="relative shrink-0" style="animation: floatCard 6s ease-in-out infinite;">
            ${renderBloom(c.variant, 92)}
            <span class="seal absolute -top-2 -right-3 h-10 w-10 text-[10px] font-bold tracking-tight text-white/95" style="--seal-a: ${c.sa}; --seal-b: ${c.sb}; --seal-c: ${c.sc}; --seal-glow: ${c.sg};" aria-hidden="true">
              ${c.year}
            </span>
          </div>
          <span class="mt-1 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.07] text-[#38BDF8] ring-1 ring-white/10">
            ${renderIcon(c.icon, 17, 1.8)}
          </span>
        </div>

        <p class="relative mt-6 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#38BDF8]/85">
          ${c.flower}
        </p>
        <h3 class="relative mt-1.5 font-display text-xl font-bold tracking-wide text-[#E2E8F0]">
          ${c.song}
        </h3>
        <button class="escuchar-cancion mt-2 inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-1 text-[10px] font-semibold text-[#38BDF8] transition hover:bg-[#38BDF8]/20 hover:border-[#38BDF8]/50" data-src="${c.audioSrc}" data-titulo="${c.song}">
          ${renderIcon('Play', 12, 1.8)} Escuchar
        </button>
        <p class="relative mt-1.5 text-[11px] tracking-wide text-slate-400/70">${c.credit}</p>
        <p class="relative mt-3 text-sm leading-relaxed text-slate-300/80">${c.line}</p>

        <button class="wish-btn mt-5" data-index="${i}">
          ${renderIcon('ChevronDown', 15, 1.8)} Ver el deseo
        </button>

        <div class="wish-content" data-index="${i}" style="display: none;">
          <div class="rounded-2xl border p-4" style="border-color: ${c.b}; background: ${c.glow.replace(/[\d.]+\)$/, '0.09)')}">
            <p class="font-display text-[15px] leading-relaxed text-slate-100/95">${c.wish}</p>
          </div>
        </div>

        <div class="relative mt-auto w-full pt-6">
          <div class="hairline w-full"></div>
        </div>
      </div>
    </article>
  `).join('');

  /* Animar entrada */
  const cards = document.querySelectorAll('.song-card');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.2 });
  cards.forEach((c) => observer.observe(c));

  /* Efecto de inclinación al pasar el mouse */
  cards.forEach((cardEl) => {
    const inner = cardEl.querySelector('.card-inner');
    if (!inner) return;

    cardEl.addEventListener('mousemove', (e) => {
      const r = inner.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      inner.style.transform = `perspective(1000px) rotateX(${-py * 12}deg) rotateY(${px * 14}deg) translateY(-8px)`;
      inner.style.transition = 'transform 0.35s ease';
    });
    cardEl.addEventListener('mouseleave', () => {
      inner.style.transform = '';
    });

    /* Soporte táctil en celular */
    cardEl.addEventListener('touchstart', (e) => {
      const r = inner.getBoundingClientRect();
      const touch = e.touches[0];
      const px = (touch.clientX - r.left) / r.width - 0.5;
      const py = (touch.clientY - r.top) / r.height - 0.5;
      inner.style.transform = `perspective(1000px) rotateX(${-py * 10}deg) rotateY(${px * 12}deg) translateY(-6px)`;
      inner.style.transition = 'none';
    });
    cardEl.addEventListener('touchend', () => {
      inner.style.transition = 'transform 0.4s ease';
      inner.style.transform = '';
    });
  });

  /* Toggle deseo */
  const btns = document.querySelectorAll('.wish-btn');
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const index = btn.getAttribute('data-index');
      const content = document.querySelector(`.wish-content[data-index="${index}"]`);
      const icon = btn.querySelector('svg');
      const isHidden = content.style.display === 'none';
      content.style.display = isHidden ? 'block' : 'none';
      btn.innerHTML = isHidden
        ? `${renderIcon('ChevronUp', 15, 1.8)} Ocultar deseo`
        : `${renderIcon('ChevronDown', 15, 1.8)} Ver el deseo`;
    });
  });

  /* Botón Escuchar canción */
  const btnEscuchar = document.querySelectorAll('.escuchar-cancion');
  btnEscuchar.forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-src');
      const titulo = btn.getAttribute('data-titulo');
      if (src) {
        cambiarCancion(src, titulo);
      }
    });
  });
}