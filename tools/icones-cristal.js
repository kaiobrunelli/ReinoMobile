// Ícones do cristal bruto (achado no mundo) e da gema arcana (lapidada na Ferraria) → assets/ui/res/
// Uso: node tools/icones-cristal.js   (precisa do pacote sharp)
const sharp = require('sharp');
sharp.cache(false);
const O = '#2b1d13';
const crystal = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
<ellipse cx="32" cy="56" rx="22" ry="5" fill="#000" opacity=".25"/>
<path d="M14 56 L18 50 L46 50 L52 56 Z" fill="#8a7a6a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
<path d="M20 52 L16 30 L23 22 L28 52 Z" fill="#9b6bff" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
<path d="M27 53 L26 16 L33 6 L40 16 L38 53 Z" fill="#b48cff" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
<path d="M37 53 L42 26 L50 30 L46 53 Z" fill="#8456e8" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
<path d="M30 46 L29 18 L33 11" fill="none" stroke="#efe2ff" stroke-width="3" stroke-linecap="round"/>
<path d="M19 46 L18 32" stroke="#d9c4ff" stroke-width="2" stroke-linecap="round"/>
<circle cx="45" cy="14" r="2" fill="#fff"/><path d="M45 9 V19 M40 14 H50" stroke="#fff" stroke-width="1.5"/>
</svg>`;
const arcane = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
<defs><radialGradient id="g" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#f3e6ff"/><stop offset=".35" stop-color="#c79bff"/><stop offset="1" stop-color="#5a2bc9"/></radialGradient>
<radialGradient id="h"><stop offset="0" stop-color="#c79bff" stop-opacity=".7"/><stop offset="1" stop-color="#c79bff" stop-opacity="0"/></radialGradient></defs>
<circle cx="32" cy="32" r="30" fill="url(#h)"/>
<path d="M32 6 L52 24 L32 58 L12 24 Z" fill="url(#g)" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>
<path d="M12 24 H52 M22 24 L32 6 L42 24 M22 24 L32 58 L42 24" fill="none" stroke="#3a1a80" stroke-width="2" stroke-linejoin="round" opacity=".7"/>
<path d="M20 22 L30 12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
<circle cx="50" cy="10" r="2.2" fill="#fff"/><path d="M50 4 V16 M44 10 H56" stroke="#fff" stroke-width="1.6"/>
</svg>`;
(async () => {
  await sharp(Buffer.from(crystal)).png().toFile('assets/ui/res/crystal.png');
  await sharp(Buffer.from(arcane)).png().toFile('assets/ui/res/arcane.png');
  console.log('ok');
})();
