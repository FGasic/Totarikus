/* campaign.js — Campaign shield SVG generation (makeShieldSVG)
   Produces the SVG overlay: border, scrims, gyroscope watermark, seal.
   The background image (numeral, candle, flame) comes from the per-campaign
   raster: img/campaign-N-reference.png — set as inline style on .camp-bg. */

function makeShieldSVG(num, open, done) {
  const imgSrc = open
    ? `img/campaign-${num}-reference.png`
    : `img/apagado_${num}.png`;
  const G  = open ? '#c8a040' : '#2e2010';
  const G2 = open ? '#9a7828' : '#201808';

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
  <!-- ── GYROSCOPE WATERMARK ── -->
  <g fill="none" stroke="#d4a84b" stroke-width=".65" opacity=".048"
     style="user-select:none;pointer-events:none">
    <circle cx="70" cy="128" r="44"/>
    <ellipse cx="70" cy="128" rx="44" ry="13"/>
    <ellipse cx="70" cy="128" rx="13" ry="44"/>
    <line x1="70" y1="84" x2="70" y2="172"/>
    <line x1="26" y1="128" x2="114" y2="128"/>
    <circle cx="70" cy="128" r="3.2"/>
    <circle cx="70" cy="128" r="1.2" fill="#d4a84b"/>
    <line x1="70" y1="84" x2="70" y2="90"/>
    <line x1="70" y1="166" x2="70" y2="172"/>
    <line x1="26" y1="128" x2="32" y2="128"/>
    <line x1="108" y1="128" x2="114" y2="128"/>
  </g>
  <line x1="46" y1="13.5" x2="94" y2="13.5" stroke="#c8a040" stroke-width=".32" opacity=".52"/>
  <text x="70" y="16.5" text-anchor="middle" font-family="Cinzel,Georgia,serif"
        font-size="4.6" letter-spacing="2.8" fill="#d4a84b" opacity=".72">Campaign</text>
  <line x1="46" y1="21" x2="94" y2="21" stroke="#c8a040" stroke-width=".28" opacity=".40"/>
  ` : ''}
  ${seal}
</svg>`;

  return `<div class="camp-bg" style="background-image:url('${imgSrc}');"></div>` + svgOverlay;
}
