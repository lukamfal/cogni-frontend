import type { PirateFigure, PirateHat, PirateTheme } from '@/lib/api'

// Drawings for "Ache o Pirata": people with different hats, and the five scenes.
// Everything is simple SVG, so it stays sharp at any size and needs no image files.

const SHIRTS = ['#c0392b', '#2e86c1', '#27ae60', '#8e44ad', '#e67e22', '#6d7b8d']
const SKINS = ['#f5d0b0', '#e0ac80', '#b97d52', '#7d4f32']
const HAIR = ['#3b2a20', '#6b4a2b', '#1f1a17', '#a8743a', '#d8c9a8', '#4a3426']
const CAP_COLORS = ['#2e86c1', '#c0392b', '#27ae60', '#e67e22']

const HAT_NAMES: Record<PirateHat, string> = {
  pirata: 'chapéu preto de pirata',
  nenhum: 'sem chapéu',
  bone: 'boné',
  palha: 'chapéu de palha',
  lenco: 'lenço na cabeça',
  gorro: 'gorro',
  cozinheiro: 'chapéu de cozinheiro',
}

/** Spoken description of a person, for screen readers. */
export function describeFigure(f: Pick<PirateFigure, 'hat' | 'patch' | 'beard'>) {
  const parts = [`Pessoa ${f.hat === 'nenhum' ? 'sem chapéu' : `de ${HAT_NAMES[f.hat]}`}`]
  if (f.patch) parts.push('com tapa-olho')
  if (f.beard) parts.push('com barba')
  return parts.join(', ')
}

export const isPirate = (f: Pick<PirateFigure, 'hat' | 'patch'>) => f.hat === 'pirata' && f.patch

function Hat({ hat, tone }: { hat: PirateHat; tone: number }) {
  switch (hat) {
    case 'pirata':
      return (
        <g>
          <path d="M14 20 Q15 7 25 6.5 Q35 7 36 20 Z" fill="#1c1c1c" />
          <path d="M6 22 Q25 4 44 22 Q35 16.5 25 17.5 Q15 16.5 6 22 Z" fill="#111" />
          <circle cx="25" cy="12" r="2.6" fill="#fff" />
          <rect x="23.4" y="13.6" width="3.2" height="1.8" rx=".5" fill="#fff" />
          <circle cx="24" cy="11.8" r=".6" fill="#111" /><circle cx="26" cy="11.8" r=".6" fill="#111" />
          <path d="M21.2 15.6 L28.8 18.4 M28.8 15.6 L21.2 18.4" stroke="#fff" strokeWidth="1" strokeLinecap="round" />
        </g>
      )
    case 'bone':
      return (
        <g fill={CAP_COLORS[tone % CAP_COLORS.length]}>
          <path d="M15 22 Q15 11.5 25 11.5 Q35 11.5 35 22 Z" />
          <path d="M33 20.5 Q41 20 44 23 L33 23.2 Z" />
          <circle cx="25" cy="11.6" r="1.2" fill="#fff" opacity=".8" />
        </g>
      )
    case 'palha':
      return (
        <g>
          <ellipse cx="25" cy="20.5" rx="17" ry="3.6" fill="#d9b45e" />
          <path d="M17 20.5 Q17 10.5 25 10.5 Q33 10.5 33 20.5 Z" fill="#e8ca7d" />
          <rect x="17" y="17" width="16" height="2.6" fill="#a0522d" />
        </g>
      )
    case 'lenco':
      return (
        <g>
          <path d="M15 24 Q14.5 12.5 25 12.5 Q35.5 12.5 35 24 Q25 18.5 15 24 Z" fill="#b83227" />
          <path d="M15.5 21.5 L8.5 25.5 L11.5 20.5 L8 18 Z" fill="#b83227" />
          <circle cx="21" cy="16" r="1" fill="#fff" /><circle cx="27" cy="15" r="1" fill="#fff" /><circle cx="31" cy="18.5" r="1" fill="#fff" />
        </g>
      )
    case 'gorro':
      return (
        <g fill={CAP_COLORS[(tone + 1) % CAP_COLORS.length]}>
          <path d="M15 23 Q15 10 25 10 Q35 10 35 23 Z" />
          <rect x="14.5" y="19.5" width="21" height="4.5" rx="1.5" opacity=".85" />
          <circle cx="25" cy="9" r="3" fill="#f4f1ea" />
        </g>
      )
    case 'cozinheiro':
      return (
        <path d="M16.5 21 L16.5 14 Q11.5 8.5 17.5 5.5 Q20.5 0.5 25 3.5 Q29.5 0.5 32.5 5.5 Q38.5 8.5 33.5 14 L33.5 21 Z"
          fill="#fbfbf8" stroke="#c9c4b8" strokeWidth=".8" />
      )
    default:
      return null
  }
}

/** One person in the scene. Faces the other way when `flip` is on. */
export function Person({ f, title }: { f: Pick<PirateFigure, 'hat' | 'patch' | 'beard' | 'shirt' | 'skin' | 'flip'>; title?: string }) {
  const skin = SKINS[f.skin % SKINS.length]
  const hair = HAIR[f.shirt % HAIR.length]
  return (
    <svg viewBox="0 0 50 70" className="pirate-person" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <g transform={f.flip ? 'translate(50 0) scale(-1 1)' : undefined}>
        <path d="M9 69 Q9 45 25 43 Q41 45 41 69 Z" fill={SHIRTS[f.shirt % SHIRTS.length]} />
        <path d="M21 43.5 L25 49 L29 43.5" fill="none" stroke="rgba(0,0,0,.25)" strokeWidth="1.2" />
        <rect x="22" y="36" width="6" height="8" rx="2" fill={skin} />
        <path d="M14.5 27 Q14.5 15.5 25 15.5 Q35.5 15.5 35.5 27 Q31 21 25 21 Q19 21 14.5 27 Z" fill={hair} />
        <circle cx="25" cy="28" r="10" fill={skin} />
        <path d="M14.8 26 Q15.5 17 25 17 Q34.5 17 35.2 26 Q30.5 21.5 25 21.5 Q19.5 21.5 14.8 26 Z" fill={hair} />
        {f.beard && <path d="M15.5 29 Q16.5 41.5 25 41.5 Q33.5 41.5 34.5 29 Q31 35 25 35 Q19 35 15.5 29 Z" fill={hair} />}
        <circle cx="21.3" cy="27.5" r="1.4" fill="#222" />
        {f.patch
          ? (<g>
              <path d="M15 24 L35.5 30" stroke="#111" strokeWidth="1.1" />
              <ellipse cx="28.7" cy="27.6" rx="3.4" ry="2.9" fill="#111" />
            </g>)
          : <circle cx="28.7" cy="27.5" r="1.4" fill="#222" />}
        <path d="M21.5 32.3 Q25 35 28.5 32.3" fill="none" stroke="#7a3b2e" strokeWidth="1.2" strokeLinecap="round" />
        <Hat hat={f.hat} tone={f.shirt} />
      </g>
    </svg>
  )
}

function Palm({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 Q6 -40 -2 -80" stroke="#8a5a2b" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M-2 -80 Q-30 -95 -48 -72 Q-26 -84 -2 -78 Q-14 -104 -38 -110 Q-8 -104 0 -82 Q10 -108 34 -106 Q12 -98 2 -80 Q28 -92 46 -70 Q22 -84 0 -78 Z" fill="#3f8f3a" />
    </g>
  )
}

/** Background picture for each scene (square). */
export function SceneBackground({ theme }: { theme: PirateTheme }) {
  return (
    <svg viewBox="0 0 400 400" className="pirate-bg" preserveAspectRatio="none" aria-hidden="true">
      {theme === 'praia' && (
        <g>
          <rect width="400" height="110" fill="#bfe3f2" />
          <circle cx="352" cy="40" r="22" fill="#ffd66b" />
          <rect y="95" width="400" height="55" fill="#5fb3d1" />
          <path d="M0 112 Q20 106 40 112 T80 112 T120 112 T160 112 T200 112 T240 112 T280 112 T320 112 T360 112 T400 112" stroke="#d8f0f8" strokeWidth="2" fill="none" />
          <path d="M0 140 Q100 128 200 140 T400 138 L400 400 L0 400 Z" fill="#f0d9a4" />
          <Palm x={30} y={150} s={0.9} /><Palm x={378} y={160} s={0.8} />
          <circle cx="120" cy="330" r="5" fill="#f2b6a0" /><circle cx="300" cy="260" r="4" fill="#fff4dc" />
        </g>
      )}
      {theme === 'porto' && (
        <g>
          <rect width="400" height="90" fill="#cfe3ee" />
          <rect y="80" width="400" height="80" fill="#4f8fb0" />
          <path d="M250 95 L330 95 L318 112 L262 112 Z" fill="#7a4f2c" /><path d="M290 94 L290 60 L314 90 Z" fill="#f4efe3" />
          <rect y="150" width="400" height="250" fill="#a87a4f" />
          {[176, 206, 236, 266, 296, 326, 356, 386].map(y => <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="#8a6140" strokeWidth="2" />)}
          <rect x="14" y="130" width="10" height="40" fill="#6e4a2c" /><rect x="376" y="130" width="10" height="40" fill="#6e4a2c" />
          <rect x="330" y="330" width="40" height="34" fill="#c49a5a" stroke="#8a6140" strokeWidth="3" />
        </g>
      )}
      {theme === 'feira' && (
        <g>
          <rect width="400" height="400" fill="#ecdcb8" />
          <rect width="400" height="60" fill="#f6efe2" />
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d={`M${i * 40} 40 L${i * 40 + 40} 40 L${i * 40 + 20} 64 Z`} fill={i % 2 ? '#e4b23c' : '#c0392b'} />
          ))}
          <rect y="0" width="400" height="40" fill="#2e7d4f" />
          {Array.from({ length: 20 }, (_, i) => <rect key={i} x={i * 20} y="0" width="10" height="40" fill="#f6efe2" opacity=".55" />)}
          <circle cx="40" cy="370" r="9" fill="#e67e22" /><circle cx="56" cy="374" r="9" fill="#c0392b" /><circle cx="360" cy="368" r="9" fill="#27ae60" />
        </g>
      )}
      {theme === 'navio' && (
        <g>
          <rect width="400" height="90" fill="#cde6f2" />
          <path d="M120 10 L200 10 L200 70 Q160 80 120 70 Z" fill="#f4efe3" /><path d="M210 20 L290 20 L290 72 Q250 82 210 72 Z" fill="#f4efe3" />
          <rect x="198" y="0" width="12" height="96" fill="#6e4a2c" />
          <rect y="80" width="400" height="14" fill="#7a4f2c" />
          <rect y="94" width="400" height="306" fill="#b5834f" />
          {[40, 90, 140, 190, 240, 290, 340].map(x => <line key={x} x1={x} x2={x + (x - 200) * 0.35} y1="94" y2="400" stroke="#94683c" strokeWidth="2" />)}
          <circle cx="40" cy="350" r="18" fill="#7a4f2c" /><circle cx="40" cy="350" r="12" fill="#94683c" />
        </g>
      )}
      {theme === 'ilha' && (
        <g>
          <rect width="400" height="400" fill="#63b6d3" />
          <ellipse cx="200" cy="215" rx="220" ry="200" fill="#f0d9a4" />
          <ellipse cx="200" cy="225" rx="175" ry="160" fill="#8cc76b" />
          <Palm x={70} y={110} s={0.6} /><Palm x={330} y={120} s={0.55} />
          <path d="M190 200 L206 216 M206 200 L190 216" stroke="#b83227" strokeWidth="4" strokeLinecap="round" opacity=".55" />
        </g>
      )}
    </svg>
  )
}
