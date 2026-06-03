/* campaign.js — Campaign shield SVG generation (makeShieldSVG)
   Produces the SVG overlay with border, flame, gyroscope watermark, numerals. */

/* ============================================================
   MEDIEVAL CAMPAIGN ICONS — 8 distinct siege/battle motifs
   Each is an SVG group centered at (0,0) for the medallion.
   Family: Espada, Escudo, Ballesta, Corona, Torre, Hacha, Cruz, Trebuchet
   ============================================================ */
function makeShieldSVG(num, open, done) {
  const ro = ['I','II','III','IV','V','VI','VII','VIII'][num - 1];
  const fz = ro.length > 3 ? 18 : ro.length > 2 ? 22 : 26;
  const rfz  = ro.length >= 4 ? 10 : ro.length >= 3 ? 13 : ro.length >= 2 ? 15 : 20;
  const yNum = 57 + Math.round(rfz * 0.35);
  const G  = open ? '#c8a040' : '#2e2010';
  const G2 = open ? '#9a7828' : '#201808';
  const TG = open ? '#f0d888' : '#403018';
  const FG = open ? '#a08028' : '#1e1408';

  const seal = done
    ? `<circle cx="70" cy="194" r="9" fill="#7a1a10" stroke="#4a0c08" stroke-width=".6"/>
       <circle cx="70" cy="194" r="7" fill="none" stroke="#3a0a05" stroke-width=".3"/>
       <text x="70" y="198.5" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-size="11" fill="#d8b878" opacity=".82">T</text>`
    : `<circle cx="70" cy="194" r="8" fill="none" stroke="${open?'#7a2a18':'#2a1a10'}" stroke-width=".5" opacity=".55"/>`;

  const svgOverlay = `<svg class="camp-ui" viewBox="0 0 140 217" xmlns="http://www.w3.org/2000/svg">
  <defs>
    ${open ? `
    <linearGradient id="tS${num}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0"   stop-color="#050302" stop-opacity=".68"/>
      <stop offset=".13" stop-color="#050302" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="bS${num}" x1="0" y1="0" x2="0" y2="1">
      <stop offset=".73" stop-color="#050302" stop-opacity="0"/>
      <stop offset=".90" stop-color="#050302" stop-opacity=".75"/>
      <stop offset="1"   stop-color="#050302" stop-opacity=".88"/>
    </linearGradient>
    <!-- fH: flame glow gradient.
         cy="68%" = bright center is 68% down (closer to bottom/wick).
         Light radiates outward AND upward from the wick. -->
    <radialGradient id="fH${num}" cx="50%" cy="55%" r="75%">
      <stop offset="0"   stop-color="#f0a820" stop-opacity=".70"/>
      <stop offset=".30" stop-color="#dd8814" stop-opacity=".34"/>
      <stop offset=".58" stop-color="#c06808" stop-opacity=".12"/>
      <stop offset=".80" stop-color="#903808" stop-opacity=".04"/>
      <stop offset="1"   stop-color="#602005" stop-opacity="0"/>
    </radialGradient>
    <!-- Organic flame distortion — Camillo Visini feTurbulence technique
         xChannelSelector R = lateral sway; yChannelSelector A = minimal vertical
         so the flame dances sideways without drifting upward -->
    <filter id="fD${num}" x="-80%" y="-80%" width="260%" height="260%">
      <feTurbulence type="turbulence" baseFrequency=".032 .06"
                    numOctaves="3" seed="12" result="noise">
        <animate attributeName="baseFrequency"
                 values=".032 .06;.040 .072;.026 .052;.036 .065;.028 .058;.032 .06"
                 dur="2.05s" repeatCount="indefinite"/>
        <animate attributeName="seed"
                 values="12;14;11;15;13;12"
                 dur="8s" repeatCount="indefinite"/>
      </feTurbulence>
      <!-- Scale: x=3.2 (sway), y=1.4 (minimal vertical drift) -->
      <feDisplacementMap in="SourceGraphic" in2="noise"
                         xChannelSelector="R" yChannelSelector="B"
                         scale="2.4"/>
      <feGaussianBlur stdDeviation=".55"/>
    </filter>
    ${open ? `
    <linearGradient id="bG${num}" x1="70" y1="8" x2="70" y2="210"
                    gradientUnits="userSpaceOnUse">
      <stop offset="0"   stop-color="#f0d870"/>
      <stop offset=".18" stop-color="#d4a848"/>
      <stop offset=".40" stop-color="#8a5020"/>
      <stop offset=".58" stop-color="#c08030"/>
      <stop offset=".76" stop-color="#9a6028"/>
      <stop offset=".90" stop-color="#d4a848"/>
      <stop offset="1"   stop-color="#6a3818"/>
    </linearGradient>
    ` : ''}
    ` : ''}
  </defs>
  ${open ? `
  <path d="M10 8L130 8L130 148Q130 170 118 180L70 210L22 180Q10 170 10 148Z" fill="url(#tS${num})"/>
  <path d="M10 8L130 8L130 148Q130 170 118 180L70 210L22 180Q10 170 10 148Z" fill="url(#bS${num})"/>
  ` : `<path d="M10 8L130 8L130 148Q130 170 118 180L70 210L22 180Q10 170 10 148Z" fill="rgba(0,0,0,.54)"/>`}
  <path d="M10 8L130 8L130 148Q130 170 118 180L70 210L22 180Q10 170 10 148Z"
        fill="none" stroke="${open?'#160804':'#0e0604'}"
        stroke-width="${open?3.2:1.2}" opacity="${open?.52:.28}"/>
  <path d="M10 8L130 8L130 148Q130 170 118 180L70 210L22 180Q10 170 10 148Z"
        fill="none"
        stroke="${open?`url(#bG${num})`:G}"
        stroke-width="${open?1.5:.6}"/>
  <path d="M10 8L130 8L130 148Q130 170 118 180L70 210L22 180Q10 170 10 148Z"
        fill="none" stroke="rgba(255,228,120,${open?.22:.04})" stroke-width=".5"/>
  <path d="M14 12L126 12L126 146Q126 166 116 175L70 203L24 175Q14 166 14 146Z"
        fill="none" stroke="${open?'rgba(255,200,80,.16)':G2}"
        stroke-width=".55" opacity="${open?.80:.30}"/>
  ${open ? `
  <path d="M14 20Q14 14 20 14" fill="none" stroke="#b8945a" stroke-width=".55"/>
  <circle cx="20" cy="14" r=".9" fill="#b8945a"/>
  <path d="M22 14L28 14" fill="none" stroke="#b8945a" stroke-width=".45"/>
  <path d="M126 20Q126 14 120 14" fill="none" stroke="#b8945a" stroke-width=".55"/>
  <circle cx="120" cy="14" r=".9" fill="#b8945a"/>
  <path d="M118 14L112 14" fill="none" stroke="#b8945a" stroke-width=".45"/>
  <!-- ── GYROSCOPE WATERMARK (behind everything, very subtle) ──
       Three orthogonal rings suggesting balance, orientation, internal guidance.
       Centered at (70,128) — the shield body visual center. -->
  <g fill="none" stroke="#d4a84b" stroke-width=".65" opacity=".048"
     style="user-select:none;pointer-events:none">
    <!-- Outer gimbal ring — reference frame (full circle) -->
    <circle cx="70" cy="128" r="44"/>
    <!-- Middle gimbal — horizontal tilt (suggests depth, 3D rotation axis) -->
    <ellipse cx="70" cy="128" rx="44" ry="13"/>
    <!-- Inner gimbal — vertical tilt (the spinning axis ring) -->
    <ellipse cx="70" cy="128" rx="13" ry="44"/>
    <!-- Cardinal axle lines -->
    <line x1="70" y1="84" x2="70" y2="172"/>
    <line x1="26" y1="128" x2="114" y2="128"/>
    <!-- Center pivot -->
    <circle cx="70" cy="128" r="3.2"/>
    <circle cx="70" cy="128" r="1.2" fill="#d4a84b"/>
    <!-- Tick marks on outer ring (cardinal points) -->
    <line x1="70" y1="84" x2="70" y2="90"/>
    <line x1="70" y1="166" x2="70" y2="172"/>
    <line x1="26" y1="128" x2="32" y2="128"/>
    <line x1="108" y1="128" x2="114" y2="128"/>
  </g>

  <!-- Image already shows the Roman I prominently — no ghost numeral needed -->

  <!-- ── TOP STRIP: small "Campaign" label + compact numeral ── -->
  <line x1="46" y1="13.5" x2="94" y2="13.5" stroke="#c8a040" stroke-width=".32" opacity=".52"/>
  <text x="70" y="16.5" text-anchor="middle" font-family="Cinzel,Georgia,serif"
        font-size="4.6" letter-spacing="2.8" fill="#d4a84b" opacity=".72">Campaign</text>
  <line x1="46" y1="21" x2="94" y2="21" stroke="#c8a040" stroke-width=".28" opacity=".40"/>

  <!-- ── FLAME OVERLAY: anchored at the actual wick position in the photo ──
       Photo flame in SVG coords: tip≈y29, center≈y38, wick/base≈y47.
       Elements stack upward from the wick. Glow radiates from wick downward+outward.
       Camillo Visini feTurbulence provides organic lateral sway. -->
  <!-- Ambient wick glow — centered at measured wick (cx=54, cy=47) -->
  <ellipse class="c-glow" cx="54" cy="47" rx="20" ry="16"
           fill="url(#fH${num})" style="mix-blend-mode:screen;"
           filter="url(#fD${num})"/>
  <!-- Outer flame body — bottom anchored at wick (cy+ry=47) -->
  <ellipse class="c-f1" cx="54" cy="38" rx="6.5" ry="9"
           fill="rgba(255,168,38,.38)" style="mix-blend-mode:screen;"
           filter="url(#fD${num})"/>
  <!-- Bright inner core — upper flame -->
  <ellipse class="c-f2" cx="54" cy="34" rx="4" ry="6.5"
           fill="rgba(255,222,95,.28)" style="mix-blend-mode:screen;"
           filter="url(#fD${num})"/>
  <!-- Hot tip / haze — rising above visible flame -->
  <ellipse class="c-f3" cx="54" cy="29.5" rx="2" ry="3.5"
           fill="rgba(255,252,195,.22)" style="mix-blend-mode:screen;"
           filter="url(#fD${num})"/>
  ` : ''}
  <!-- ── NUMERAL CIRCLE: covers raster "I", injects per-campaign numeral ── -->
  <ellipse cx="70" cy="57" rx="14" ry="14" fill="${open?'#0e0c08':'rgba(10,8,5,.82)'}"/>
  <circle cx="70" cy="57" r="15.5" fill="none"
          stroke="${open?'#9a7228':'#3a2010'}" stroke-width="1.1"
          opacity="${open?.68:.44}"/>
  <circle cx="70" cy="57" r="12.5" fill="none"
          stroke="${open?'rgba(200,160,60,.35)':'rgba(90,55,15,.26)'}" stroke-width=".38"/>
  <!-- Shadow layer: offset dark copy for engraved depth -->
  <text x="70.6" y="${yNum + 0.8}" text-anchor="middle"
        font-family="Cinzel Decorative,Cinzel,Georgia,serif"
        font-weight="700" font-size="${rfz}"
        fill="${open?'rgba(20,8,2,.68)':'rgba(10,5,1,.45)'}"
        letter-spacing="${rfz >= 15 ? '2' : rfz >= 13 ? '.6' : '.3'}">${ro}</text>
  <!-- Main numeral: warm gold with engraved stroke, bold Cinzel Decorative -->
  <text x="70" y="${yNum}" text-anchor="middle"
        font-family="Cinzel Decorative,Cinzel,Georgia,serif"
        font-weight="700" font-size="${rfz}"
        fill="${open?'#eac870':'#8a6018'}"
        stroke="${open?'rgba(48,18,3,.46)':'rgba(16,7,1,.34)'}"
        stroke-width=".5" paint-order="stroke"
        opacity="${open?.96:.65}"
        letter-spacing="${rfz >= 15 ? '2' : rfz >= 13 ? '.6' : '.3'}">${ro}</text>
  ${seal}
</svg>`;

  return '<div class="camp-bg"></div>' + svgOverlay;
}