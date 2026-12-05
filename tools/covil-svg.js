// Covis de monstros Nv 1–5 (arte vetorial no estilo contorno escuro do pacote) → assets/units/monsters/denN.png
// Uso: node tools/covil-svg.js assets/units/monsters   (precisa do pacote sharp)
const sharp = require('sharp');
sharp.cache(false);
const O = '#2b1d13';
const LV = [null,
  { rock: '#7d6f63', hi: '#a5968a', lo: '#5f5248', front: '#8f8174', moss: '#6f8f3a', flag: '#8a4fc9', glow: '#5b2a7a', eye: '#ff4d3a', k: 1 },
  { rock: '#6f7a5a', hi: '#97a37f', lo: '#525c41', front: '#7f8a68', moss: '#5f9a2a', flag: '#4f9a3a', glow: '#3a5a1a', eye: '#ffd23f', k: 1.05 },
  { rock: '#6a6670', hi: '#928e99', lo: '#4c4852', front: '#7a7680', moss: '#5a6a7a', flag: '#3a4a6a', glow: '#2a3a6a', eye: '#7fd0ff', k: 1.12 },
  { rock: '#7a5e48', hi: '#a5846a', lo: '#5a4232', front: '#8a6c55', moss: '#7a8a3a', flag: '#c86a2a', glow: '#6a2a1a', eye: '#ff8a2a', k: 1.2 },
  { rock: '#4e4a56', hi: '#77717f', lo: '#35313c', front: '#5e5966', moss: '#7a2a3a', flag: '#c8283a', glow: '#7a1020', eye: '#ff2a2a', k: 1.3 },
];
const make = c => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(240 * c.k)}" height="${Math.round(200 * c.k)}" viewBox="0 0 240 200">
<defs>
  <radialGradient id="mouth" cx="50%" cy="75%" r="65%"><stop offset="0" stop-color="${c.glow}"/><stop offset=".45" stop-color="#2a1436"/><stop offset="1" stop-color="#120a18"/></radialGradient>
  <radialGradient id="eye"><stop offset="0" stop-color="#fff2a8"/><stop offset=".4" stop-color="${c.eye}"/><stop offset="1" stop-color="${c.eye}" stop-opacity="0"/></radialGradient>
</defs>
<ellipse cx="120" cy="172" rx="104" ry="18" fill="#000" opacity=".22"/>
<!-- rochas de trás -->
<path d="M40 170 C28 130 44 92 78 80 C92 50 128 40 152 58 C186 56 210 90 204 128 C214 146 206 166 196 170 Z" fill="${c.rock}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
<path d="M64 96 C80 74 104 70 116 76" fill="none" stroke="${c.hi}" stroke-width="7" stroke-linecap="round"/>
<path d="M140 66 C160 62 182 74 190 94" fill="none" stroke="${c.hi}" stroke-width="6" stroke-linecap="round"/>
<path d="M78 80 C86 96 84 112 76 124" fill="none" stroke="${c.lo}" stroke-width="4" stroke-linecap="round"/>
<path d="M170 92 C178 108 176 122 186 136" fill="none" stroke="${c.lo}" stroke-width="4" stroke-linecap="round"/>
<!-- musgo -->
<path d="M58 92 C70 84 82 86 92 80 C100 86 110 82 118 86" fill="none" stroke="${c.moss}" stroke-width="6" stroke-linecap="round"/>
<path d="M150 62 C160 58 172 62 178 70" fill="none" stroke="${c.moss}" stroke-width="5" stroke-linecap="round"/>
<!-- boca da caverna -->
<path d="M78 170 C76 130 94 104 120 102 C148 102 166 130 162 170 Z" fill="url(#mouth)" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
<path d="M90 120 L96 132 L102 118 L110 130 L118 114 L126 130 L134 118 L140 132 L148 120" fill="none" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
<path d="M90 120 L96 132 L102 118 L110 130 L118 114 L126 130 L134 118 L140 132 L148 120 L148 112 C136 104 104 104 90 112 Z" fill="#e8dcc0" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
<!-- olhos no escuro -->
<circle cx="108" cy="146" r="9" fill="url(#eye)"/><circle cx="130" cy="146" r="9" fill="url(#eye)"/>
<circle cx="108" cy="146" r="2.6" fill="#fff6c0"/><circle cx="130" cy="146" r="2.6" fill="#fff6c0"/>
<!-- pedras da frente -->
<path d="M30 172 C24 150 40 136 58 140 C76 138 86 156 82 172 Z" fill="${c.front}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
<path d="M42 148 C50 142 60 142 66 146" fill="none" stroke="#b3a598" stroke-width="5" stroke-linecap="round"/>
<path d="M158 172 C156 150 172 140 190 144 C210 146 216 162 210 172 Z" fill="${c.front}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
<path d="M172 152 C180 146 192 146 198 150" fill="none" stroke="#b3a598" stroke-width="5" stroke-linecap="round"/>
<!-- estaca com caveira -->
<path d="M206 170 L210 96" stroke="${O}" stroke-width="9" stroke-linecap="round"/>
<path d="M206 170 L210 96" stroke="#8a5a32" stroke-width="4" stroke-linecap="round"/>
<path d="M196 92 C196 76 224 76 224 92 C224 100 218 102 218 106 L202 106 C202 102 196 100 196 92 Z" fill="#efe4c8" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
<circle cx="204" cy="92" r="3.6" fill="${O}"/><circle cx="216" cy="92" r="3.6" fill="${O}"/>
<path d="M206 106 L206 101 M210 106 L210 101 M214 106 L214 101" stroke="${O}" stroke-width="2"/>
<!-- bandeira roxa -->
<path d="M26 170 L30 74" stroke="${O}" stroke-width="9" stroke-linecap="round"/>
<path d="M26 170 L30 74" stroke="#8a5a32" stroke-width="4" stroke-linecap="round"/>
<path d="M30 78 L66 84 L56 96 L66 108 L29 104 Z" fill="${c.flag}" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
<circle cx="42" cy="92" r="5" fill="#efe4c8" stroke="${O}" stroke-width="2"/>
<!-- ossos no chão -->
<g stroke="${O}" stroke-width="3" fill="#efe4c8" stroke-linejoin="round">
  <path d="M92 176 L120 170 M92 176" /><rect x="94" y="170" width="26" height="6" rx="3" transform="rotate(-10 107 173)"/>
  <circle cx="92" cy="176" r="4"/><circle cx="92" cy="170" r="4"/><circle cx="121" cy="168" r="4"/><circle cx="122" cy="174" r="4"/>
  <path d="M138 178 C138 168 156 168 156 178 Z"/>
</g>
</svg>`;
(async () => { for (let lv = 1; lv < LV.length; lv++) { await sharp(Buffer.from(make(LV[lv]))).png().toFile(`${process.argv[2]}/den${lv}.png`); console.log('den' + lv, Math.round(172 * LV[lv].k)); } })();
