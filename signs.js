// Simple SVG drawings of common South African road signs (for study purposes).
const SIGNS = (() => {
  const R = "#d7191c", B = "#0057a8", K = "#111";
  const wrap = (inner, vb = "0 0 120 120") =>
    `<svg viewBox="${vb}" class="sign-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
  const prohib = (i) => wrap(`<circle cx="60" cy="60" r="52" fill="#fff" stroke="${R}" stroke-width="12"/>${i}`);
  const slash = `<line x1="26" y1="26" x2="94" y2="94" stroke="${R}" stroke-width="10"/>`;
  const command = (i) => wrap(`<circle cx="60" cy="60" r="56" fill="${B}"/>${i}`);
  const warn = (i) => wrap(`<polygon points="60,10 112,102 8,102" fill="#fff" stroke="${R}" stroke-width="9" stroke-linejoin="round"/>${i}`);
  const person = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" stroke="${K}" stroke-width="5" stroke-linecap="round" fill="none">
      <circle cx="0" cy="-24" r="5.5" fill="${K}" stroke="none"/>
      <line x1="0" y1="-16" x2="0" y2="0"/><line x1="0" y1="0" x2="-7" y2="13"/><line x1="0" y1="0" x2="7" y2="13"/>
      <line x1="-9" y1="-8" x2="9" y2="-11"/></g>`;
  const octagon = `<polygon points="36.8,4 83.2,4 116,36.8 116,83.2 83.2,116 36.8,116 4,83.2 4,36.8" fill="${R}"/>
      <polygon points="38.5,9 81.5,9 111,38.5 111,81.5 81.5,111 38.5,111 9,81.5 9,38.5" fill="none" stroke="#fff" stroke-width="3"/>
      <text x="60" y="71" font-size="31" font-weight="800" fill="#fff" text-anchor="middle" font-family="Arial, sans-serif">STOP</text>`;
  const arrowheadCW = `<polygon points="68,56 56,49 56,63" fill="${K}"/>`;

  return {
    stop: wrap(octagon),
    fourway: wrap(`${octagon}<rect x="14" y="124" width="92" height="32" rx="3" fill="#fff" stroke="${K}" stroke-width="3"/>
      <text x="60" y="148" font-size="22" font-weight="800" text-anchor="middle" font-family="Arial, sans-serif" fill="${K}">4-WAY</text>`, "0 0 120 160"),
    yield: wrap(`<polygon points="8,14 112,14 60,106" fill="#fff" stroke="${R}" stroke-width="10" stroke-linejoin="round"/>`),
    speed60: prohib(`<text x="60" y="76" font-size="46" font-weight="800" text-anchor="middle" font-family="Arial, sans-serif" fill="${K}">60</text>`),
    noOvertaking: prohib(`<rect x="34" y="40" width="22" height="40" rx="6" fill="${K}"/><rect x="64" y="40" width="22" height="40" rx="6" fill="${R}"/>`),
    noUturn: prohib(`<path d="M44 92 V60 Q44 40 60 40 Q76 40 76 60 V70" stroke="${K}" stroke-width="9" fill="none"/>
      <polygon points="65,68 87,68 76,88" fill="${K}"/>${slash}`),
    noLeftTurn: prohib(`<path d="M72 94 V64 Q72 50 58 50 H52" stroke="${K}" stroke-width="9" fill="none"/>
      <polygon points="32,50 54,35 54,65" fill="${K}"/>${slash}`),
    noParking: prohib(`<text x="60" y="82" font-size="62" font-weight="800" text-anchor="middle" font-family="Arial, sans-serif" fill="${K}">P</text>${slash}`),
    keepLeft: command(`<line x1="82" y1="36" x2="50" y2="68" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
      <polygon points="34,84 38,56 62,80" fill="#fff"/>`),
    straightOnly: command(`<line x1="60" y1="96" x2="60" y2="46" stroke="#fff" stroke-width="12"/><polygon points="60,22 42,50 78,50" fill="#fff"/>`),
    turnLeft: command(`<path d="M72 98 V64 Q72 48 56 48 H50" stroke="#fff" stroke-width="12" fill="none"/><polygon points="26,48 52,30 52,66" fill="#fff"/>`),
    pedCrossing: warn(`${person(60, 80)}<line x1="34" y1="96" x2="86" y2="96" stroke="${K}" stroke-width="5" stroke-dasharray="6 4"/>`),
    children: warn(`${person(50, 84, 0.9)}${person(72, 88, 0.75)}`),
    signals: warn(`<rect x="50" y="42" width="20" height="54" rx="4" fill="${K}"/>
      <circle cx="60" cy="52" r="6" fill="#e53935"/><circle cx="60" cy="69" r="6" fill="#ffb300"/><circle cx="60" cy="86" r="6" fill="#43a047"/>`),
    circle: warn(`<circle cx="60" cy="72" r="16" stroke="${K}" stroke-width="6" fill="none"/>
      ${arrowheadCW}<g transform="rotate(120 60 72)">${arrowheadCW}</g><g transform="rotate(240 60 72)">${arrowheadCW}</g>`),
    curveRight: warn(`<path d="M50 96 V66 Q50 54 62 54 H68" stroke="${K}" stroke-width="8" fill="none"/><polygon points="66,44 82,54 66,64" fill="${K}"/>`),
    crossroads: warn(`<line x1="60" y1="42" x2="60" y2="96" stroke="${K}" stroke-width="8"/><line x1="36" y1="72" x2="84" y2="72" stroke="${K}" stroke-width="8"/>`),
    tjunction: warn(`<line x1="34" y1="56" x2="86" y2="56" stroke="${K}" stroke-width="8"/><line x1="60" y1="56" x2="60" y2="96" stroke="${K}" stroke-width="8"/>`),
    hump: warn(`<path d="M28 92 Q60 56 92 92 Z" fill="${K}"/>`),
    narrows: warn(`<path d="M44 96 V80 L52 66 V44" stroke="${K}" stroke-width="6" fill="none"/><path d="M76 96 V80 L68 66 V44" stroke="${K}" stroke-width="6" fill="none"/>`),
    parking: wrap(`<rect x="8" y="8" width="104" height="104" rx="12" fill="${B}"/><text x="60" y="88" font-size="76" font-weight="800" text-anchor="middle" font-family="Arial, sans-serif" fill="#fff">P</text>`),
  };
})();
