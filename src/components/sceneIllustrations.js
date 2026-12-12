function svgSparkle(x, y, size = 10, color = '#FFD43B') {
  return `<path d="M${x} ${y - size} L${x + size * 0.28} ${y - size * 0.28} L${x + size} ${y} L${x + size * 0.28} ${y + size * 0.28} L${x} ${y + size} L${x - size * 0.28} ${y + size * 0.28} L${x - size} ${y} L${x - size * 0.28} ${y - size * 0.28} Z" fill="${color}"/>`;
}

function svgStar(x, y, r = 10, color = '#FFD43B') {
  return `<polygon points="${x},${y - r} ${x + r * 0.28},${y - r * 0.3} ${x + r},${y - r * 0.2} ${x + r * 0.45},${y + r * 0.28} ${x + r * 0.62},${y + r} ${x},${y + r * 0.6} ${x - r * 0.62},${y + r} ${x - r * 0.45},${y + r * 0.28} ${x - r},${y - r * 0.2} ${x - r * 0.28},${y - r * 0.3}" fill="${color}" stroke="#D99B00" stroke-width="1.4" stroke-linejoin="round"/>`;
}

function svgHeart(x, y, scale = 1, color = '#4DABF7') {
  return `<path transform="translate(${x} ${y}) scale(${scale})" d="M0 10 C-10 3 -14 -4 -8 -9 C-4 -12 0 -8 0 -5 C0 -8 4 -12 8 -9 C14 -4 10 3 0 10 Z" fill="${color}"/>`;
}

function svgMusicNote(x, y, color = '#F76707') {
  return `<g transform="translate(${x} ${y})" fill="${color}" stroke="${color}" stroke-width="2.4" stroke-linecap="round"><line x1="0" y1="0" x2="0" y2="-18"/><path d="M0 -18 L10 -21 L10 -14 L0 -11 Z"/><ellipse cx="-4" cy="0" rx="5" ry="3.5"/></g>`;
}

function svgWind(x, y, color = '#4DABF7') {
  return `<g transform="translate(${x} ${y})" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round"><path d="M-12 -5 H8 A4 4 0 1 0 4 -9"/><path d="M-16 2 H12 A4 4 0 1 1 8 6"/><path d="M-8 9 H4"/></g>`;
}

function svgShield(x, y) {
  return `<path transform="translate(${x} ${y})" d="M0 -14 L12 -9 V2 C12 9 6 14 0 17 C-6 14 -12 9 -12 2 V-9 Z" fill="#51CF66" stroke="#2B8A3E" stroke-width="2.2" stroke-linejoin="round"/>`;
}

function svgLampGlow(x, y) {
  return `<g transform="translate(${x} ${y})"><circle cx="0" cy="-2" r="10" fill="#FFE066" stroke="#F59F00" stroke-width="2"/><rect x="-4" y="8" width="8" height="4" rx="2" fill="#ADB5BD"/><line x1="0" y1="-17" x2="0" y2="-14" stroke="#FFE066" stroke-width="2.2" stroke-linecap="round"/><line x1="-15" y1="-2" x2="-12" y2="-2" stroke="#FFE066" stroke-width="2.2" stroke-linecap="round"/><line x1="12" y1="-2" x2="15" y2="-2" stroke="#FFE066" stroke-width="2.2" stroke-linecap="round"/></g>`;
}

function svgWaterDrop(x, y) {
  return `<path transform="translate(${x} ${y})" d="M0 -12 C6 -3 9 2 9 6 A9 9 0 0 1 -9 6 C-9 2 -6 -3 0 -12 Z" fill="#4DABF7" stroke="#1971C2" stroke-width="2"/>`;
}

function renderCharacterHead({
  x,
  y,
  avatarId = 'nino',
  mood = 'happy',
  partyHat = false,
  braids = false,
  scale = 1,
  gestureState = {},
}) {
  const isGirl = avatarId === 'nina' || braids;
  const hairColor = isGirl ? '#5C3A21' : '#4A342E';
  const shirtColor = isGirl ? '#F06595' : '#339AF0';

  const wideEyes = mood === 'surprised' || mood === 'scared' || Boolean(gestureState.eyes);
  const raisedBrows = mood === 'surprised' || Boolean(gestureState.brows);
  const openMouth = mood === 'surprised' || Boolean(gestureState.mouth);
  const handsUp = Boolean(gestureState.hands);

  let eyes = `
    <circle cx="${x - 10}" cy="${y - 2}" r="3.5" fill="#2B2A4C"/>
    <circle cx="${x + 10}" cy="${y - 2}" r="3.5" fill="#2B2A4C"/>
  `;

  if (mood === 'joyful') {
    eyes = `
      <path d="M${x - 15} ${y - 2} Q${x - 10} ${y - 8} ${x - 5} ${y - 2}" fill="none" stroke="#2B2A4C" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M${x + 5} ${y - 2} Q${x + 10} ${y - 8} ${x + 15} ${y - 2}" fill="none" stroke="#2B2A4C" stroke-width="3.2" stroke-linecap="round"/>
    `;
  } else if (mood === 'sad') {
    eyes = `
      <circle cx="${x - 10}" cy="${y - 2}" r="3.4" fill="#2B2A4C"/>
      <circle cx="${x + 10}" cy="${y - 2}" r="3.4" fill="#2B2A4C"/>
      <path d="M${x - 16} ${y - 9} L${x - 6} ${y - 12}" stroke="#2B2A4C" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M${x + 16} ${y - 9} L${x + 6} ${y - 12}" stroke="#2B2A4C" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M${x - 14} ${y + 5} C${x - 14} ${y + 2} ${x - 10} ${y + 2} ${x - 10} ${y + 5} C${x - 10} ${y + 9} ${x - 14} ${y + 9} ${x - 14} ${y + 5} Z" fill="#4DABF7"/>
      <path d="M${x + 10} ${y + 6} C${x + 10} ${y + 3} ${x + 14} ${y + 3} ${x + 14} ${y + 6} C${x + 14} ${y + 10} ${x + 10} ${y + 10} ${x + 10} ${y + 6} Z" fill="#4DABF7"/>
    `;
  } else if (mood === 'disgusted') {
    eyes = `
      <path d="M${x - 16} ${y - 6} L${x - 6} ${y - 2} L${x - 16} ${y + 2}" fill="none" stroke="#2B2A4C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M${x + 16} ${y - 6} L${x + 6} ${y - 2} L${x + 16} ${y + 2}" fill="none" stroke="#2B2A4C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    `;
  } else if (mood === 'angry') {
    eyes = `
      <circle cx="${x - 10}" cy="${y - 1}" r="3.6" fill="#2B2A4C"/>
      <circle cx="${x + 10}" cy="${y - 1}" r="3.6" fill="#2B2A4C"/>
      <path d="M${x - 17} ${y - 11} L${x - 4} ${y - 6}" stroke="#2B2A4C" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M${x + 17} ${y - 11} L${x + 4} ${y - 6}" stroke="#2B2A4C" stroke-width="3.6" stroke-linecap="round"/>
    `;
  } else if (wideEyes) {
    eyes = `
      <circle cx="${x - 10}" cy="${y - 2}" r="6.2" fill="#FFFFFF" stroke="#2B2A4C" stroke-width="2.2"/>
      <circle cx="${x + 10}" cy="${y - 2}" r="6.2" fill="#FFFFFF" stroke="#2B2A4C" stroke-width="2.2"/>
      <circle cx="${x - 10}" cy="${y - 2}" r="2.8" fill="#2B2A4C"/>
      <circle cx="${x + 10}" cy="${y - 2}" r="2.8" fill="#2B2A4C"/>
    `;
  }

  const brows = raisedBrows
    ? `
      <path d="M${x - 16} ${y - 12} Q${x - 10} ${y - 18} ${x - 4} ${y - 12}" fill="none" stroke="#2B2A4C" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M${x + 4} ${y - 12} Q${x + 10} ${y - 18} ${x + 16} ${y - 12}" fill="none" stroke="#2B2A4C" stroke-width="2.6" stroke-linecap="round"/>
    `
    : '';

  let mouth = `<path d="M${x - 10} ${y + 9} Q${x} ${y + 19} ${x + 10} ${y + 9}" fill="none" stroke="#2B2A4C" stroke-width="3.2" stroke-linecap="round"/>`;
  if (mood === 'joyful') {
    mouth = `<path d="M${x - 12} ${y + 8} Q${x} ${y + 24} ${x + 12} ${y + 8} Z" fill="#FF6B6B" stroke="#2B2A4C" stroke-width="2.6" stroke-linejoin="round"/>`;
  } else if (mood === 'sad') {
    mouth = `<path d="M${x - 10} ${y + 16} Q${x} ${y + 7} ${x + 10} ${y + 16}" fill="none" stroke="#2B2A4C" stroke-width="3.2" stroke-linecap="round"/>`;
  } else if (mood === 'scared') {
    mouth = `<path d="M${x - 10} ${y + 14} Q${x - 5} ${y + 10} ${x} ${y + 14} T${x + 10} ${y + 14}" fill="none" stroke="#2B2A4C" stroke-width="3" stroke-linecap="round"/>`;
  } else if (mood === 'disgusted') {
    mouth = `
      <path d="M${x - 11} ${y + 12} Q${x} ${y + 6} ${x + 11} ${y + 12}" fill="none" stroke="#2B2A4C" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M${x - 5} ${y + 11} C${x - 5} ${y + 21} ${x + 5} ${y + 21} ${x + 5} ${y + 11}" fill="#FF8787" stroke="#2B2A4C" stroke-width="2.2"/>
    `;
  } else if (mood === 'angry') {
    mouth = `<path d="M${x - 10} ${y + 16} Q${x} ${y + 8} ${x + 10} ${y + 16}" fill="none" stroke="#2B2A4C" stroke-width="3.6" stroke-linecap="round"/>`;
  } else if (openMouth) {
    mouth = `<ellipse cx="${x}" cy="${y + 13}" rx="6.5" ry="8" fill="#2B2A4C"/>`;
  }

  const cheekColor = mood === 'angry' ? '#FA5252' : '#FFA8A8';
  const cheekOpacity = mood === 'angry' ? '0.78' : '0.55';
  const cheekRadius = mood === 'angry' ? '6.2' : '4';

  const raisedHandsSvg = handsUp
    ? `
      <circle cx="${x - 34}" cy="${y + 8}" r="8" fill="#FFD8B8" stroke="#E0A97B" stroke-width="2"/>
      <circle cx="${x + 34}" cy="${y + 8}" r="8" fill="#FFD8B8" stroke="#E0A97B" stroke-width="2"/>
    `
    : '';

  return `
    <g transform="translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})">
      <path d="M${x - 28} ${y + 56} C${x - 26} ${y + 28} ${x + 26} ${y + 28} ${x + 28} ${y + 56} Z" fill="${shirtColor}"/>
      ${
        isGirl
          ? `
            <circle cx="${x - 28}" cy="${y - 4}" r="11" fill="${hairColor}"/>
            <circle cx="${x + 28}" cy="${y - 4}" r="11" fill="${hairColor}"/>
            <circle cx="${x - 23}" cy="${y - 10}" r="3.8" fill="#FF6B6B"/>
            <circle cx="${x + 23}" cy="${y - 10}" r="3.8" fill="#FF6B6B"/>
          `
          : ''
      }
      <circle cx="${x}" cy="${y}" r="26" fill="#FFD8B8" stroke="#E0A97B" stroke-width="2.5"/>
      <path d="M${x - 26} ${y - 4} C${x - 26} ${y - 29} ${x + 26} ${y - 29} ${x + 26} ${y - 4} C${x + 16} ${y - 16} ${x - 16} ${y - 16} ${x - 26} ${y - 4} Z" fill="${hairColor}"/>
      ${
        partyHat
          ? `
            <polygon points="${x},${y - 54} ${x - 16},${y - 22} ${x + 16},${y - 22}" fill="#FF922B" stroke="#D9480F" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="${x}" cy="${y - 55}" r="5" fill="#FFD43B"/>
            <circle cx="${x - 4}" cy="${y - 34}" r="2.5" fill="#FFFFFF"/>
            <circle cx="${x + 5}" cy="${y - 29}" r="2.5" fill="#FFD43B"/>
          `
          : ''
      }
      <circle cx="${x - 16}" cy="${y + 7}" r="${cheekRadius}" fill="${cheekColor}" opacity="${cheekOpacity}"/>
      <circle cx="${x + 16}" cy="${y + 7}" r="${cheekRadius}" fill="${cheekColor}" opacity="${cheekOpacity}"/>
      ${brows}
      ${eyes}
      ${mouth}
      ${raisedHandsSvg}
    </g>
  `;
}

function renderHotspotRing({ id, cx, cy, r = 18, active = false, label = '' }) {
  const stroke = active ? '#2F9E44' : '#FF922B';
  const fill = active ? 'rgba(81, 207, 102, 0.25)' : 'rgba(255, 212, 59, 0.28)';
  const checkBadge = active
    ? `<circle cx="${cx + r - 3}" cy="${cy - r + 3}" r="7.5" fill="#2F9E44"/><path d="M${cx + r - 6.5} ${cy - r + 3} L${cx + r - 4} ${cy - r + 5.5} L${cx + r + 0.5} ${cy - r + 0.5}" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
    : '';
  return `
    <g
      class="svg-hotspot ${active ? 'is-found' : ''}"
      data-scene-hotspot="${id}"
      role="button"
      tabindex="0"
      aria-label="${label}"
    >
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-dasharray="${active ? 'none' : '5 3'}"/>
      ${checkBadge}
    </g>
  `;
}

function renderWhiteRabbit({ x, y }) {
  return `
    <g transform="translate(${x} ${y})">
      <ellipse cx="-8" cy="-34" rx="6" ry="18" fill="#FFFFFF" stroke="#ADB5BD" stroke-width="2"/>
      <ellipse cx="-8" cy="-33" rx="3" ry="12" fill="#FFC9C9"/>
      <ellipse cx="8" cy="-34" rx="6" ry="18" fill="#FFFFFF" stroke="#ADB5BD" stroke-width="2"/>
      <ellipse cx="8" cy="-33" rx="3" ry="12" fill="#FFC9C9"/>
      <circle cx="0" cy="-10" r="18" fill="#FFFFFF" stroke="#ADB5BD" stroke-width="2.2"/>
      <circle cx="-6" cy="-12" r="2.6" fill="#2B2A4C"/>
      <circle cx="6" cy="-12" r="2.6" fill="#2B2A4C"/>
      <ellipse cx="0" cy="-6" rx="3.2" ry="2.2" fill="#FF8787"/>
      <path d="M-5 -2 Q0 2 5 -2" fill="none" stroke="#2B2A4C" stroke-width="2" stroke-linecap="round"/>
    </g>
  `;
}

function renderBirthdayScene({ avatarId = 'nino', isFirstPerson = false, validated = false }) {
  const mood = validated ? 'joyful' : 'happy';
  const sparkles = validated
    ? `${svgSparkle(66, 56, 11, '#FF922B')}${svgSparkle(294, 56, 11, '#4DABF7')}${svgStar(180, 26, 11, '#FFD43B')}`
    : '';
  const musicNotes = isFirstPerson
    ? `${svgMusicNote(64, 102, '#F76707')}${svgMusicNote(294, 96, '#1971C2')}`
    : '';

  return `
    <svg viewBox="0 0 360 210" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Escena de fiesta de cumpleaños">
      <rect width="360" height="210" rx="18" fill="#FFF9DB"/>
      <path d="M12 18 Q180 54 348 18" fill="none" stroke="#E0A97B" stroke-width="3"/>
      <polygon points="48,26 68,29 56,48" fill="#FF6B6B"/>
      <polygon points="104,34 126,35 114,55" fill="#4DABF7"/>
      <polygon points="234,35 256,34 246,55" fill="#51CF66"/>
      <polygon points="292,29 312,26 304,48" fill="#9775FA"/>

      <ellipse cx="44" cy="90" rx="18" ry="22" fill="#FF6B6B"/>
      <path d="M44 112 Q40 132 48 148" fill="none" stroke="#868E96" stroke-width="2"/>
      <ellipse cx="316" cy="86" rx="18" ry="22" fill="#4DABF7"/>
      <path d="M316 108 Q322 128 312 146" fill="none" stroke="#868E96" stroke-width="2"/>
      <ellipse cx="82" cy="116" rx="14" ry="17" fill="#51CF66"/>
      <ellipse cx="282" cy="118" rx="14" ry="17" fill="#FFD43B"/>

      ${renderCharacterHead({ x: 180, y: 100, avatarId: isFirstPerson ? avatarId : 'nino', mood, partyHat: true })}

      <rect x="64" y="160" width="232" height="44" rx="12" fill="#FFE8CC" stroke="#FFA94D" stroke-width="3"/>
      <rect x="142" y="136" width="76" height="32" rx="8" fill="#FFC9C9" stroke="#F06595" stroke-width="3"/>
      <path d="M142 148 Q155 156 168 148 Q180 156 192 148 Q205 156 218 148" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
      <rect x="163" y="121" width="6" height="15" rx="2" fill="#4DABF7"/>
      <rect x="177" y="118" width="6" height="18" rx="2" fill="#FFD43B"/>
      <rect x="191" y="121" width="6" height="15" rx="2" fill="#51CF66"/>
      <circle cx="166" cy="117" r="4" fill="#FF922B"/>
      <circle cx="180" cy="114" r="4.5" fill="#FF922B"/>
      <circle cx="194" cy="117" r="4" fill="#FF922B"/>

      <rect x="86" y="142" width="32" height="26" rx="5" fill="#9775FA" stroke="#5F3DC4" stroke-width="2.5"/>
      <rect x="99" y="142" width="6" height="26" fill="#FFD43B"/>
      <rect x="86" y="152" width="32" height="5" fill="#FFD43B"/>

      ${musicNotes}
      ${sparkles}
    </svg>
  `;
}

function renderMilkmaidScene({ validated = false }) {
  const comfortAura = validated
    ? `<circle cx="132" cy="86" r="48" fill="#4DABF7" opacity="0.14"/>${svgHeart(74, 52, 1.15, '#4DABF7')}${svgHeart(186, 52, 0.9, '#74C0FC')}`
    : '';

  return `
    <svg viewBox="0 0 360 210" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Escena de la niña de la lechera con su cántaro caído">
      <rect width="360" height="210" rx="18" fill="#E7F5FF"/>
      <ellipse cx="180" cy="186" rx="200" ry="54" fill="#B2F2BB"/>
      <path d="M120 210 Q190 162 290 174 L360 210 Z" fill="#F3D9B1"/>
      <ellipse cx="64" cy="36" rx="26" ry="12" fill="#FFFFFF" opacity="0.9"/>
      <ellipse cx="82" cy="34" rx="18" ry="10" fill="#FFFFFF" opacity="0.9"/>
      ${comfortAura}
      ${renderCharacterHead({ x: 132, y: 88, avatarId: 'nina', mood: 'sad', braids: true })}
      <path d="M114 144 L150 144 L156 172 L108 172 Z" fill="#FFFFFF" stroke="#D0EBFF" stroke-width="2.5"/>
      <ellipse cx="246" cy="176" rx="56" ry="17" fill="#FFFFFF" stroke="#A5D8FF" stroke-width="3"/>
      <circle cx="296" cy="158" r="7" fill="#FFFFFF"/>
      <circle cx="210" cy="154" r="6" fill="#FFFFFF"/>
      <circle cx="282" cy="144" r="5" fill="#FFFFFF"/>
      <g transform="translate(238 148) rotate(58)">
        <ellipse cx="0" cy="0" rx="22" ry="16" fill="#E8A87C" stroke="#A85D2F" stroke-width="3"/>
        <rect x="-12" y="-22" width="24" height="10" rx="4" fill="#D98B5A" stroke="#A85D2F" stroke-width="2.5"/>
        <path d="M-8 -4 L4 6 M2 -6 L10 3" stroke="#7A3E1A" stroke-width="2.5" stroke-linecap="round"/>
      </g>
    </svg>
  `;
}

function renderParkFallScene({ avatarId = 'nino', validated = false }) {
  const supportVisual = validated
    ? `${svgHeart(80, 56, 1.1, '#4DABF7')}${svgSparkle(268, 56, 10, '#FFD43B')}`
    : '';

  return `
    <svg viewBox="0 0 360 210" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Escena en primera persona cayéndose en el parque">
      <rect width="360" height="210" rx="18" fill="#E7F5FF"/>
      <circle cx="52" cy="40" r="20" fill="#FFE066" opacity="0.85"/>
      <rect x="44" y="96" width="14" height="44" rx="4" fill="#A86B3E"/>
      <circle cx="51" cy="86" r="26" fill="#69DB7C"/>
      <rect x="298" y="94" width="14" height="46" rx="4" fill="#A86B3E"/>
      <circle cx="305" cy="84" r="28" fill="#51CF66"/>
      <rect x="0" y="136" width="360" height="74" fill="#8CE99A"/>
      <path d="M0 162 Q180 144 360 168 L360 210 L0 210 Z" fill="#F4DFC1"/>
      ${supportVisual}
      ${renderCharacterHead({ x: 168, y: 90, avatarId, mood: 'sad' })}
      <path d="M168 148 L216 164 L244 156" fill="none" stroke="#3B5BDB" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="216" cy="162" r="9" fill="#FF8787" opacity="0.85"/>
      <circle cx="216" cy="162" r="4" fill="#FA5252"/>
      ${
        validated
          ? `<rect x="206" y="157" width="20" height="10" rx="4" fill="#FFF3BF" stroke="#E0A97B" stroke-width="2" transform="rotate(-14 216 162)"/>`
          : `<text x="226" y="150" font-size="16" font-weight="800" fill="#C92A2A">¡Ay!</text>`
      }
      <ellipse cx="116" cy="176" rx="14" ry="8" fill="#ADB5BD" stroke="#868E96" stroke-width="2"/>
    </svg>
  `;
}

function renderCircusMagicScene({ validated = false, sceneMeta = {} }) {
  const activeGestures = sceneMeta.activeGestures || {};
  const isFullSurprise =
    validated || (activeGestures.eyes && activeGestures.brows && activeGestures.mouth);

  return `
    <svg viewBox="0 0 360 210" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mago de circo sacando un conejo blanco del sombrero frente a un niño sorprendido">
      <rect width="360" height="210" rx="18" fill="#FFF4E6"/>
      <path d="M0 0 L60 0 L48 160 L0 160 Z" fill="#FFE3E3"/>
      <path d="M120 0 L180 0 L176 160 L114 160 Z" fill="#FFE3E3"/>
      <path d="M240 0 L300 0 L306 160 L246 160 Z" fill="#FFE3E3"/>
      <path d="M0 0 Q45 28 90 0 Q135 28 180 0 Q225 28 270 0 Q315 28 360 0 L360 22 L0 22 Z" fill="#FF6B6B"/>
      <rect x="0" y="158" width="360" height="52" fill="#FFD8A8"/>

      <circle cx="106" cy="70" r="17" fill="#FFD8B8" stroke="#E0A97B" stroke-width="2"/>
      <path d="M84 148 C86 102 126 102 128 148 Z" fill="#343A40"/>
      <polygon points="106,96 98,112 114,112" fill="#FF6B6B"/>
      <circle cx="100" cy="68" r="2.3" fill="#2B2A4C"/>
      <circle cx="112" cy="68" r="2.3" fill="#2B2A4C"/>
      <path d="M98 76 Q106 82 114 76" fill="none" stroke="#2B2A4C" stroke-width="2.4" stroke-linecap="round"/>

      <line x1="60" y1="98" x2="86" y2="112" stroke="#2B2A4C" stroke-width="4" stroke-linecap="round"/>
      <line x1="60" y1="98" x2="66" y2="101" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
      ${svgSparkle(50, 86, 10, '#FF922B')}

      ${renderWhiteRabbit({ x: 158, y: 120 })}
      <rect x="134" y="120" width="48" height="38" rx="6" fill="#212529"/>
      <rect x="134" y="144" width="48" height="7" fill="#FF922B"/>
      <ellipse cx="158" cy="120" rx="34" ry="7" fill="#343A40"/>
      ${svgSparkle(184, 72, 10, '#FFD43B')}

      ${renderCharacterHead({
        x: 268,
        y: 112,
        avatarId: 'nino',
        mood: isFullSurprise ? 'surprised' : 'neutral',
        gestureState: activeGestures,
      })}

      ${validated ? `${svgStar(228, 60, 10, '#FFD43B')}${svgSparkle(312, 60, 10, '#FF922B')}` : ''}
    </svg>
  `;
}

function renderMagicHatFirstScene({ avatarId = 'nino', validated = false, sceneMeta = {} }) {
  const gesture = sceneMeta.selectedGesture || '';
  const gestureState = {
    eyes: validated || gesture === 'eyes' || gesture === 'hands',
    brows: validated || Boolean(gesture),
    mouth: validated || gesture === 'mouth' || gesture === 'eyes',
    hands: validated || gesture === 'hands',
  };

  return `
    <svg viewBox="0 0 360 210" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Protagonista sosteniendo el sombrero negro del que sale un conejo blanco">
      <rect width="360" height="210" rx="18" fill="#FFF0DB"/>
      <circle cx="180" cy="108" r="88" fill="#FFE8CC" opacity="0.8"/>
      ${svgSparkle(52, 54, 11, '#FF922B')}
      ${svgSparkle(308, 54, 11, '#FF922B')}
      ${svgStar(56, 162, 9, '#FFD43B')}
      ${svgStar(304, 162, 9, '#FFD43B')}

      ${renderCharacterHead({
        x: 122,
        y: 102,
        avatarId,
        mood: validated ? 'surprised' : 'neutral',
        gestureState,
      })}

      ${renderWhiteRabbit({ x: 242, y: 120 })}
      <rect x="214" y="122" width="56" height="44" rx="7" fill="#212529"/>
      <rect x="214" y="150" width="56" height="8" fill="#FF922B"/>
      <ellipse cx="242" cy="122" rx="40" ry="8" fill="#343A40"/>
      ${svgStar(198, 60, 10, '#FFD43B')}
    </svg>
  `;
}

function renderKoteDarkScene({ validated = false, sceneMeta = {} }) {
  const lightOn = validated;
  const songPlaying = Boolean(sceneMeta.mediaPlayed);

  return `
    <svg viewBox="0 0 360 210" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Gatito Koté en un lugar oscuro">
      <rect width="360" height="210" rx="18" fill="${lightOn ? '#3B2F63' : '#1B1933'}"/>
      ${
        lightOn
          ? `<circle cx="180" cy="118" r="92" fill="#FFE066" opacity="0.22"/><circle cx="180" cy="118" r="56" fill="#FFF3BF" opacity="0.24"/>`
          : `<circle cx="180" cy="122" r="70" fill="#5F3DC4" opacity="0.22"/>`
      }
      <path d="M52 34 A16 16 0 1 0 68 54 A12 12 0 1 1 52 34 Z" fill="#FFE066" opacity="0.8"/>
      <circle cx="96" cy="40" r="2.2" fill="#FFFFFF" opacity="0.7"/>
      <circle cx="290" cy="36" r="2.5" fill="#FFFFFF" opacity="0.7"/>
      <circle cx="316" cy="64" r="2" fill="#FFFFFF" opacity="0.6"/>
      <path d="M0 170 Q90 152 180 166 Q270 150 360 170 L360 210 L0 210 Z" fill="${lightOn ? '#2D244D' : '#121024'}"/>

      <g transform="translate(180 124)">
        <path d="M30 22 Q54 6 46 -12" fill="none" stroke="#CED4DA" stroke-width="8" stroke-linecap="round"/>
        <ellipse cx="0" cy="24" rx="34" ry="26" fill="#DEE2E6" stroke="#868E96" stroke-width="2.5"/>
        <polygon points="-26,-16 -32,-44 -6,-28" fill="#DEE2E6" stroke="#868E96" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="26,-16 32,-44 6,-28" fill="#DEE2E6" stroke="#868E96" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="-22,-20 -26,-36 -11,-27" fill="#FFC9C9"/>
        <polygon points="22,-20 26,-36 11,-27" fill="#FFC9C9"/>
        <circle cx="0" cy="-10" r="28" fill="#F1F3F5" stroke="#868E96" stroke-width="2.5"/>
        <circle cx="-10" cy="-12" r="7.5" fill="#FFFFFF" stroke="#2B2A4C" stroke-width="2.2"/>
        <circle cx="10" cy="-12" r="7.5" fill="#FFFFFF" stroke="#2B2A4C" stroke-width="2.2"/>
        <circle cx="-10" cy="-12" r="3.8" fill="#2B2A4C"/>
        <circle cx="10" cy="-12" r="3.8" fill="#2B2A4C"/>
        <circle cx="-12" cy="-14" r="1.4" fill="#FFFFFF"/>
        <circle cx="8" cy="-14" r="1.4" fill="#FFFFFF"/>
        <polygon points="0,-4 -4,0 4,0" fill="#FF8787"/>
        ${
          lightOn
            ? `<path d="M-7 6 Q0 12 7 6" fill="none" stroke="#2B2A4C" stroke-width="2.5" stroke-linecap="round"/>`
            : `<path d="M-8 9 Q-4 5 0 9 T8 9" fill="none" stroke="#2B2A4C" stroke-width="2.5" stroke-linecap="round"/>`
        }
        <path d="M-22 -4 L-36 -7 M-22 2 L-36 4 M22 -4 L36 -7 M22 2 L36 4" stroke="#868E96" stroke-width="2" stroke-linecap="round"/>
      </g>

      ${songPlaying ? svgMusicNote(280, 92, '#D0BFFF') : ''}
      ${lightOn ? svgLampGlow(292, 82) : ''}
    </svg>
  `;
}

function renderStormRoomFirstScene({ avatarId = 'nino', validated = false }) {
  const lampOn = validated;

  return `
    <svg viewBox="0 0 360 210" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Habitación oscura con ventana y tormenta afuera">
      <rect width="360" height="210" rx="18" fill="${lampOn ? '#3D3566' : '#201C3D'}"/>
      <rect x="210" y="22" width="112" height="92" rx="10" fill="#182747" stroke="#9775FA" stroke-width="4"/>
      <line x1="266" y1="22" x2="266" y2="114" stroke="#9775FA" stroke-width="3"/>
      <line x1="210" y1="68" x2="322" y2="68" stroke="#9775FA" stroke-width="3"/>
      <ellipse cx="250" cy="42" rx="20" ry="10" fill="#495057"/>
      <ellipse cx="272" cy="44" rx="18" ry="9" fill="#495057"/>
      <polygon points="264,46 254,68 266,68 258,90 278,62 266,62" fill="#FFE066" opacity="0.88"/>
      <line x1="226" y1="54" x2="220" y2="70" stroke="#74C0FC" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="242" y1="76" x2="236" y2="92" stroke="#74C0FC" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="296" y1="50" x2="290" y2="66" stroke="#74C0FC" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="306" y1="82" x2="300" y2="98" stroke="#74C0FC" stroke-width="2.5" stroke-linecap="round"/>

      <rect x="28" y="136" width="54" height="58" rx="8" fill="#5C4D7D"/>
      <rect x="49" y="118" width="12" height="18" fill="#DEE2E6"/>
      <polygon points="36,118 74,118 66,94 44,94" fill="${lampOn ? '#FFE066' : '#868E96'}"/>
      ${lampOn ? `<circle cx="55" cy="108" r="56" fill="#FFE066" opacity="0.25"/>` : ''}

      <rect x="92" y="142" width="194" height="56" rx="14" fill="#6741D9"/>
      <rect x="96" y="128" width="60" height="24" rx="10" fill="#F3F0FF"/>

      ${renderCharacterHead({
        x: 138,
        y: 112,
        avatarId,
        mood: lampOn ? 'happy' : 'scared',
        scale: 0.94,
      })}

      <path d="M92 152 Q188 134 286 152 L286 198 L92 198 Z" fill="#845EF7" stroke="#D0BFFF" stroke-width="3"/>
      ${lampOn ? svgStar(176, 56, 11, '#FFE066') : ''}
    </svg>
  `;
}

function renderTrashDisgustScene({ validated = false }) {
  return `
    <svg viewBox="0 0 360 210" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Niño en el parque tapándose la nariz ante basura acumulada">
      <rect width="360" height="210" rx="18" fill="#EBFBEE"/>
      <rect x="0" y="148" width="360" height="62" fill="#D8F5A2"/>
      <path d="M0 164 L360 164 L360 210 L0 210 Z" fill="#E9ECEF"/>

      <rect x="30" y="88" width="12" height="62" rx="4" fill="#A86B3E"/>
      <circle cx="36" cy="76" r="26" fill="#69DB7C"/>

      ${renderCharacterHead({
        x: 114,
        y: 102,
        avatarId: 'nino',
        mood: validated ? 'happy' : 'disgusted',
      })}
      ${
        validated
          ? `${svgShield(72, 54)}${svgSparkle(158, 56, 10, '#51CF66')}`
          : `<circle cx="114" cy="107" r="7.5" fill="#FFD8B8" stroke="#E0A97B" stroke-width="2"/>`
      }

      <rect x="228" y="108" width="52" height="58" rx="8" fill="#868E96" stroke="#495057" stroke-width="3"/>
      <ellipse cx="254" cy="108" rx="30" ry="7" fill="#ADB5BD" stroke="#495057" stroke-width="2.5"/>
      <circle cx="294" cy="154" r="22" fill="#495057"/>
      <circle cx="212" cy="158" r="18" fill="#343A40"/>
      <path d="M276 172 Q290 160 308 172 Q292 178 276 172 Z" fill="#FFD43B" stroke="#D99B00" stroke-width="2"/>

      <path d="M236 92 Q226 76 238 60 Q248 48 238 36" fill="none" stroke="#51CF66" stroke-width="4" stroke-linecap="round" opacity="${validated ? '0.35' : '0.9'}"/>
      <path d="M264 88 Q254 70 268 54 Q278 42 268 30" fill="none" stroke="#40C057" stroke-width="4" stroke-linecap="round" opacity="${validated ? '0.35' : '0.9'}"/>
      <path d="M292 114 Q284 96 296 80" fill="none" stroke="#8CE99A" stroke-width="3.5" stroke-linecap="round" opacity="${validated ? '0.35' : '0.9'}"/>
    </svg>
  `;
}

function renderSyrupDisgustScene({ avatarId = 'nino', validated = false }) {
  return `
    <svg viewBox="0 0 360 210" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Protagonista en casa probando un jarabe de sabor desagradable">
      <rect width="360" height="210" rx="18" fill="${validated ? '#EBFBEE' : '#FFF9EC'}"/>
      <rect x="26" y="24" width="90" height="60" rx="10" fill="#E7F5FF" stroke="#A5D8FF" stroke-width="3"/>
      <circle cx="56" cy="48" r="12" fill="#FFE066"/>

      ${renderCharacterHead({
        x: 156,
        y: 94,
        avatarId,
        mood: validated ? 'happy' : 'disgusted',
      })}

      <rect x="34" y="152" width="292" height="52" rx="14" fill="#FFE8CC" stroke="#E0A97B" stroke-width="3"/>

      <rect x="236" y="106" width="34" height="50" rx="8" fill="#51CF66" stroke="#2B8A3E" stroke-width="2.5"/>
      <rect x="242" y="96" width="22" height="10" rx="3" fill="#FFFFFF" stroke="#2B8A3E" stroke-width="2"/>
      <rect x="242" y="122" width="22" height="16" rx="3" fill="#FFFFFF"/>
      <text x="247" y="135" font-size="11" font-weight="800" fill="#2B8A3E">Rx</text>

      <line x1="184" y1="138" x2="226" y2="128" stroke="#ADB5BD" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="182" cy="139" rx="11" ry="6" fill="#51CF66" stroke="#2B8A3E" stroke-width="2"/>

      <g opacity="${validated ? '1' : '0.45'}">
        <polygon points="82,118 112,118 106,158 88,158" fill="#D0EBFF" stroke="#339AF0" stroke-width="2.5"/>
        <polygon points="85,130 109,130 106,156 88,156" fill="#74C0FC"/>
      </g>

      ${validated ? `${svgWaterDrop(96, 94)}${svgSparkle(212, 66, 10, '#51CF66')}` : ''}
    </svg>
  `;
}

function renderBlocksAngerScene({ validated = false, sceneMeta = {}, showHotspots = false }) {
  const found = sceneMeta.foundClues || {};

  return `
    <svg viewBox="0 0 360 210" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Niño con su torre de bloques caída y una chispa de ira">
      <rect width="360" height="210" rx="18" fill="${validated ? '#FFF9EC' : '#FFF0F0'}"/>
      <rect x="0" y="156" width="360" height="54" fill="#FFE8CC"/>

      ${renderCharacterHead({
        x: 118,
        y: 96,
        avatarId: 'nino',
        mood: validated ? 'happy' : 'angry',
      })}

      <circle cx="118" cy="138" r="9" fill="${validated ? '#51CF66' : '#FF6B6B'}" opacity="0.85"/>

      <g transform="translate(174 72)">
        <polygon
          points="0,-20 6,-6 20,-4 9,5 13,18 0,10 -13,18 -9,5 -20,-4 -6,-6"
          fill="${validated ? '#FFE066' : '#FF6B6B'}"
          stroke="${validated ? '#F59F00' : '#C92A2A'}"
          stroke-width="2.5"
        />
      </g>

      <g transform="translate(226 144)">
        <rect x="0" y="0" width="34" height="26" rx="5" fill="#4DABF7" stroke="#1971C2" stroke-width="2.5"/>
        <rect x="42" y="4" width="34" height="26" rx="5" fill="#FFD43B" stroke="#D99B00" stroke-width="2.5" transform="rotate(14 58 16)"/>
        <rect x="18" y="-28" width="34" height="26" rx="5" fill="#51CF66" stroke="#2B8A3E" stroke-width="2.5" transform="rotate(-24 34 -15)"/>
        <rect x="74" y="-12" width="30" height="24" rx="5" fill="#FF922B" stroke="#D9480F" stroke-width="2.5" transform="rotate(32 88 0)"/>
      </g>

      ${
        showHotspots && !validated
          ? `
            ${renderHotspotRing({ id: 'spark', cx: 174, cy: 72, r: 22, active: Boolean(found.spark), label: 'Tocar la chispa' })}
            ${renderHotspotRing({ id: 'chest', cx: 118, cy: 138, r: 18, active: Boolean(found.chest), label: 'Tocar el pecho' })}
            ${renderHotspotRing({ id: 'blocks', cx: 266, cy: 146, r: 26, active: Boolean(found.blocks), label: 'Tocar los bloques' })}
          `
          : ''
      }

      ${validated ? svgWind(174, 38, '#4DABF7') : ''}
    </svg>
  `;
}

function renderPuzzleStormAngerScene({ avatarId = 'nino', validated = false, sceneMeta = {}, showHotspots = false }) {
  const found = sceneMeta.foundClues || {};

  return `
    <svg viewBox="0 0 360 210" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Personaje en mesa de juegos con rompecabezas y nube de tormenta">
      <rect width="360" height="210" rx="18" fill="${validated ? '#E7F5FF' : '#FFE3E3'}"/>

      ${
        validated
          ? `
            <circle cx="122" cy="36" r="20" fill="#FFD43B"/>
            ${svgWind(164, 36, '#4DABF7')}
          `
          : `
            <g transform="translate(122 32)">
              <ellipse cx="0" cy="0" rx="34" ry="14" fill="#495057"/>
              <ellipse cx="-20" cy="4" rx="18" ry="11" fill="#495057"/>
              <ellipse cx="22" cy="4" rx="18" ry="11" fill="#495057"/>
              <polygon points="0,12 -8,28 2,28 -4,40 12,22 2,22" fill="#FFD43B"/>
            </g>
          `
      }

      ${renderCharacterHead({
        x: 122,
        y: 102,
        avatarId,
        mood: validated ? 'happy' : 'angry',
      })}

      <circle cx="88" cy="148" r="10" fill="#FFD8B8" stroke="#C92A2A" stroke-width="${validated ? '1.5' : '2.8'}"/>
      <circle cx="156" cy="148" r="10" fill="#FFD8B8" stroke="#C92A2A" stroke-width="${validated ? '1.5' : '2.8'}"/>

      <rect x="28" y="156" width="304" height="48" rx="14" fill="#FFF3BF" stroke="#E0A97B" stroke-width="3"/>
      <rect x="206" y="122" width="102" height="58" rx="8" fill="#FFFFFF" stroke="#868E96" stroke-width="2.5"/>
      <rect x="214" y="130" width="40" height="20" rx="4" fill="#4DABF7"/>
      <rect x="258" y="130" width="40" height="20" rx="4" fill="#51CF66"/>
      <rect x="214" y="154" width="40" height="20" rx="4" fill="#FFD43B"/>
      <rect
        x="${validated ? '258' : '266'}"
        y="${validated ? '154' : '148'}"
        width="40"
        height="20"
        rx="4"
        fill="#FF6B6B"
        stroke="#C92A2A"
        stroke-width="2"
        transform="${validated ? '' : 'rotate(16 286 158)'}"
      />

      ${
        showHotspots && !validated
          ? `
            ${renderHotspotRing({ id: 'brow', cx: 122, cy: 90, r: 16, active: Boolean(found.brow), label: 'Tocar el ceño fruncido' })}
            ${renderHotspotRing({ id: 'cheeks', cx: 140, cy: 110, r: 15, active: Boolean(found.cheeks), label: 'Tocar las mejillas rojas' })}
            ${renderHotspotRing({ id: 'fists', cx: 156, cy: 148, r: 16, active: Boolean(found.fists), label: 'Tocar los puños apretados' })}
          `
          : ''
      }
    </svg>
  `;
}

function renderGenericScene({ activity, avatarId = 'nino', zoneColor = '#FFD43B' }) {
  const isFirst = activity.perspective === 'first';
  return `
    <svg viewBox="0 0 360 210" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${activity.title}">
      <rect width="360" height="210" rx="18" fill="#FFFFFF"/>
      <circle cx="180" cy="105" r="76" fill="${zoneColor}" opacity="0.22"/>
      ${isFirst ? renderCharacterHead({ x: 180, y: 104, avatarId, mood: 'happy' }) : svgStar(180, 105, 34, zoneColor)}
    </svg>
  `;
}

export function renderActivitySceneSvg({ activity, avatarId, phase, zoneColor, sceneMeta = {} }) {
  const validated = phase === 'validated' || phase === 'closing';
  const showHotspots = phase === 'development';
  const sceneKey = activity.scene.visualKey;

  switch (sceneKey) {
    case 'birthday_third':
      return renderBirthdayScene({ avatarId: 'nino', isFirstPerson: false, validated });
    case 'birthday_first':
      return renderBirthdayScene({ avatarId, isFirstPerson: true, validated });
    case 'milkmaid_third':
      return renderMilkmaidScene({ validated });
    case 'park_fall_first':
      return renderParkFallScene({ avatarId, validated });
    case 'circus_magic_third':
      return renderCircusMagicScene({ validated, sceneMeta });
    case 'magic_hat_first':
      return renderMagicHatFirstScene({ avatarId, validated, sceneMeta });
    case 'kote_dark_third':
      return renderKoteDarkScene({ validated, sceneMeta });
    case 'storm_room_first':
      return renderStormRoomFirstScene({ avatarId, validated });
    case 'trash_disgust_third':
      return renderTrashDisgustScene({ validated });
    case 'syrup_disgust_first':
      return renderSyrupDisgustScene({ avatarId, validated });
    case 'blocks_anger_third':
      return renderBlocksAngerScene({ validated, sceneMeta, showHotspots });
    case 'puzzle_storm_anger':
      return renderPuzzleStormAngerScene({ avatarId, validated, sceneMeta, showHotspots });
    default:
      return renderGenericScene({ activity, avatarId, zoneColor });
  }
}
