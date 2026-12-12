const MONSTER_SVGS = {
  alegria: `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="54" r="36" fill="#FFD43B" stroke="#D99B00" stroke-width="4" />
      <path d="M30 24 L22 10 L39 18 Z" fill="#FFD43B" stroke="#D99B00" stroke-width="3" stroke-linejoin="round" />
      <path d="M70 24 L78 10 L61 18 Z" fill="#FFD43B" stroke="#D99B00" stroke-width="3" stroke-linejoin="round" />
      <circle cx="35" cy="48" r="5" fill="#2B2A4C" />
      <circle cx="65" cy="48" r="5" fill="#2B2A4C" />
      <circle cx="33" cy="46" r="1.8" fill="#FFFFFF" />
      <circle cx="63" cy="46" r="1.8" fill="#FFFFFF" />
      <circle cx="27" cy="57" r="5" fill="#FF922B" opacity="0.45" />
      <circle cx="73" cy="57" r="5" fill="#FF922B" opacity="0.45" />
      <path d="M33 60 Q50 78 67 60" fill="none" stroke="#2B2A4C" stroke-width="5" stroke-linecap="round" />
    </svg>
  `,
  tristeza: `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 14 C72 28 84 46 84 62 C84 80 69 90 50 90 C31 90 16 80 16 62 C16 46 28 28 50 14 Z" fill="#4DABF7" stroke="#1971C2" stroke-width="4" />
      <path d="M29 44 Q37 39 43 44" fill="none" stroke="#1971C2" stroke-width="3.5" stroke-linecap="round" />
      <path d="M57 44 Q63 39 71 44" fill="none" stroke="#1971C2" stroke-width="3.5" stroke-linecap="round" />
      <circle cx="37" cy="53" r="4.8" fill="#2B2A4C" />
      <circle cx="63" cy="53" r="4.8" fill="#2B2A4C" />
      <path d="M29 64 C29 60 33 58 33 64 C33 68 29 68 29 64 Z" fill="#E7F5FF" />
      <path d="M37 73 Q50 63 63 73" fill="none" stroke="#2B2A4C" stroke-width="4.5" stroke-linecap="round" />
    </svg>
  `,
  sorpresa: `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 14 L60 24 L76 22 L78 38 L90 48 L80 61 L82 77 L66 80 L50 90 L34 80 L18 77 L20 61 L10 48 L22 38 L24 22 L40 24 Z" fill="#FF922B" stroke="#D9480F" stroke-width="4" stroke-linejoin="round" />
      <circle cx="36" cy="46" r="8.5" fill="#FFFFFF" stroke="#2B2A4C" stroke-width="3" />
      <circle cx="64" cy="46" r="8.5" fill="#FFFFFF" stroke="#2B2A4C" stroke-width="3" />
      <circle cx="36" cy="46" r="4" fill="#2B2A4C" />
      <circle cx="64" cy="46" r="4" fill="#2B2A4C" />
      <ellipse cx="50" cy="68" rx="9" ry="11" fill="#2B2A4C" />
    </svg>
  `,
  miedo: `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M22 86 L22 50 C22 26 35 16 50 16 C65 16 78 26 78 50 L78 86 L68 78 L58 86 L50 78 L42 86 L32 78 Z" fill="#9775FA" stroke="#5F3DC4" stroke-width="4" stroke-linejoin="round" />
      <circle cx="38" cy="45" r="7.5" fill="#FFFFFF" stroke="#2B2A4C" stroke-width="2.5" />
      <circle cx="62" cy="45" r="7.5" fill="#FFFFFF" stroke="#2B2A4C" stroke-width="2.5" />
      <circle cx="39" cy="46" r="3.4" fill="#2B2A4C" />
      <circle cx="61" cy="46" r="3.4" fill="#2B2A4C" />
      <path d="M34 65 Q39 60 44 65 T54 65 T66 65" fill="none" stroke="#2B2A4C" stroke-width="4" stroke-linecap="round" />
    </svg>
  `,
  asco: `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="16" y="20" width="68" height="68" rx="28" fill="#51CF66" stroke="#2B8A3E" stroke-width="4" />
      <circle cx="28" cy="18" r="8" fill="#51CF66" stroke="#2B8A3E" stroke-width="3.5" />
      <circle cx="72" cy="18" r="8" fill="#51CF66" stroke="#2B8A3E" stroke-width="3.5" />
      <path d="M29 45 L42 50 L29 55" fill="none" stroke="#2B2A4C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M71 45 L58 50 L71 55" fill="none" stroke="#2B2A4C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M36 68 Q50 60 64 68" fill="none" stroke="#2B2A4C" stroke-width="4.5" stroke-linecap="round" />
      <path d="M44 67 C44 77 56 77 56 67" fill="#FF8787" stroke="#2B2A4C" stroke-width="3" />
    </svg>
  `,
  ira: `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M18 82 L26 28 L38 36 L50 18 L62 36 L74 28 L82 82 Q50 92 18 82 Z" fill="#FF6B6B" stroke="#C92A2A" stroke-width="4" stroke-linejoin="round" />
      <path d="M28 43 L44 50" stroke="#2B2A4C" stroke-width="5" stroke-linecap="round" />
      <path d="M72 43 L56 50" stroke="#2B2A4C" stroke-width="5" stroke-linecap="round" />
      <circle cx="38" cy="54" r="4.5" fill="#2B2A4C" />
      <circle cx="62" cy="54" r="4.5" fill="#2B2A4C" />
      <path d="M35 73 Q50 64 65 73" fill="none" stroke="#2B2A4C" stroke-width="5" stroke-linecap="round" />
    </svg>
  `,
};

const AVATAR_SVGS = {
  nino: `
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="#D0EBFF" />
      <path d="M26 112 C28 86 92 86 94 112 Z" fill="#339AF0" />
      <circle cx="60" cy="58" r="28" fill="#FFD8B8" stroke="#E0A97B" stroke-width="2.5" />
      <path d="M32 54 C32 28 88 28 88 54 C80 42 42 42 32 54 Z" fill="#4A342E" />
      <circle cx="49" cy="58" r="3.6" fill="#2B2A4C" />
      <circle cx="71" cy="58" r="3.6" fill="#2B2A4C" />
      <circle cx="42" cy="66" r="4.2" fill="#FFA8A8" opacity="0.55" />
      <circle cx="78" cy="66" r="4.2" fill="#FFA8A8" opacity="0.55" />
      <path d="M49 69 Q60 79 71 69" fill="none" stroke="#2B2A4C" stroke-width="3.6" stroke-linecap="round" />
    </svg>
  `,
  nina: `
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="#FFE3EC" />
      <circle cx="29" cy="52" r="13" fill="#5C3A21" />
      <circle cx="91" cy="52" r="13" fill="#5C3A21" />
      <circle cx="34" cy="45" r="4.5" fill="#FF6B6B" />
      <circle cx="86" cy="45" r="4.5" fill="#FF6B6B" />
      <path d="M26 112 C28 86 92 86 94 112 Z" fill="#F06595" />
      <circle cx="60" cy="58" r="28" fill="#FFD8B8" stroke="#E0A97B" stroke-width="2.5" />
      <path d="M32 55 C32 28 88 28 88 55 C76 42 44 42 32 55 Z" fill="#5C3A21" />
      <circle cx="49" cy="58" r="3.6" fill="#2B2A4C" />
      <circle cx="71" cy="58" r="3.6" fill="#2B2A4C" />
      <circle cx="42" cy="66" r="4.2" fill="#FFA8A8" opacity="0.55" />
      <circle cx="78" cy="66" r="4.2" fill="#FFA8A8" opacity="0.55" />
      <path d="M49 69 Q60 79 71 69" fill="none" stroke="#2B2A4C" stroke-width="3.6" stroke-linecap="round" />
    </svg>
  `,
};

export function getMonsterSvg(emotionId) {
  return MONSTER_SVGS[emotionId] || MONSTER_SVGS.alegria;
}

export function getAvatarSvg(avatarId) {
  return AVATAR_SVGS[avatarId] || AVATAR_SVGS.nino;
}
