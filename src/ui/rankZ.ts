/** 2.1 (author, with a reference picture): the Rank Z emblem — a slanted red Z with a white and black rim,
 * and a slash across its diagonal (author: no orb or star in the middle). Inline SVG so it stays sharp at any size. */
let uid = 0;

const Z_PATH = 'M9 9 L93 4 L89 25 L45 71 L91 68 L85 96 L6 96 L10 75 L55 29 L13 31 Z';

export function zEmblem(cls = ''): string {
  const id = `rz${++uid}`;
  return `<svg class="z-emblem${cls ? ` ${cls}` : ''}" viewBox="-4 -4 108 108" aria-label="Z" role="img">
    <defs>
      <linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5470"/><stop offset=".55" stop-color="#f0213f"/><stop offset="1" stop-color="#b8102b"/></linearGradient>
    </defs>
    <path d="${Z_PATH}" fill="#000" stroke="#000" stroke-width="15" stroke-linejoin="miter"/>
    <path d="${Z_PATH}" fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="miter"/>
    <path d="${Z_PATH}" fill="url(#${id}r)"/>
    <path d="M15 13 L84 9 L80 15 L17 18 Z" fill="#fff" opacity=".22"/>
    <path d="M2 33 L52 44 L101 69 L48 58 Z" fill="#000"/><path d="M7 35 L52 46 L95 67 L48 56 Z" fill="#fff"/>
  </svg>`;
}

/** 3.3 (author: «Omega (añadir logo)»): the Rank Ω emblem — a heavy gold Omega with the same black and white rim as
 * the Z, a violet halo behind it and a shine on its arch. Inline SVG like the Z. */
const O_PATH = 'M10 92 L10 80 L30 80 C17 73 9 59 9 44 C9 21 27 4 50 4 C73 4 91 21 91 44 C91 59 83 73 70 80 L90 80 L90 92 L56 92 L56 74 '
  + 'C68 70 75 58 75 45 C75 29 64 17 50 17 C36 17 25 29 25 45 C25 58 32 70 44 74 L44 92 Z';
export function omegaEmblem(cls = ''): string {
  const id = `ro${++uid}`;
  return `<svg class="z-emblem o-emblem${cls ? ` ${cls}` : ''}" viewBox="-6 -6 112 112" aria-label="Ω" role="img">
    <defs>
      <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#ffc83a"/><stop offset="1" stop-color="#c67a00"/></linearGradient>
      <radialGradient id="${id}h" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#b04aff" stop-opacity=".55"/><stop offset="1" stop-color="#b04aff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="50" cy="48" r="54" fill="url(#${id}h)"/>
    <path d="${O_PATH}" fill="#000" stroke="#000" stroke-width="14" stroke-linejoin="miter"/>
    <path d="${O_PATH}" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="miter"/>
    <path d="${O_PATH}" fill="url(#${id}g)"/>
    <path d="M22 30 C28 16 40 10 52 10 C40 14 31 21 27 33 Z" fill="#fff" opacity=".55"/>
    <path d="M44 92 L44 86 L56 86 L56 92 Z M10 92 L10 88 L30 88 L30 92 Z M70 92 L70 88 L90 88 L90 92 Z" fill="#7a3a00" opacity=".35"/>
  </svg>`;
}

/** the letter inside a .rank-btn badge: the emblem for Z and Ω, the plain letter for the rest */
export function rankMark(rank: string): string {
  return rank === 'Z' ? `<b class="rz-b">${zEmblem()}</b>` : rank === 'O' ? `<b class="rz-b ro-b">${omegaEmblem()}</b>` : `<b>${rank}</b>`;
}
