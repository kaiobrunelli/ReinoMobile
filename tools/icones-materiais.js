// Ícones dos materiais (covis e masmorra) → assets/ui/res/ · entrada da Masmorra → assets/buildings/masmorra.png
// Uso: node tools/icones-materiais.js   (precisa do pacote sharp)
const sharp = require('sharp');
sharp.cache(false);
const O = '#2b1d13';
const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><ellipse cx="32" cy="57" rx="20" ry="4" fill="#000" opacity=".22"/>${body}</svg>`;
const icons = {
  // Osso Antigo
  bone: svg(`<g transform="rotate(-35 32 32)" stroke="${O}" stroke-width="3" fill="#efe4c8" stroke-linejoin="round">
    <rect x="14" y="27" width="36" height="10" rx="5"/><circle cx="14" cy="26" r="7"/><circle cx="14" cy="38" r="7"/><circle cx="50" cy="26" r="7"/><circle cx="50" cy="38" r="7"/>
    <rect x="16" y="28" width="32" height="8" fill="#efe4c8" stroke="none"/></g><path d="M22 22 L30 14" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`),
  // Couro Goblin
  hide: svg(`<path d="M14 18 C22 10 42 10 50 18 C56 26 52 40 50 50 C40 56 24 56 14 50 C12 40 8 26 14 18 Z" fill="#7aa34a" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M20 22 C30 18 38 18 46 22 M18 34 C30 30 38 30 48 34 M20 45 C30 42 38 42 46 45" fill="none" stroke="#4f7a2a" stroke-width="2.5"/>
    <circle cx="24" cy="28" r="2.5" fill="#c9d98a"/><circle cx="40" cy="40" r="2" fill="#c9d98a"/>`),
  // Essência Sombria
  shadow: svg(`<defs><radialGradient id="g"><stop offset="0" stop-color="#d9b3ff"/><stop offset=".5" stop-color="#6a3fb0"/><stop offset="1" stop-color="#2a1640"/></radialGradient></defs>
    <path d="M32 8 C40 20 50 26 48 40 C46 52 38 56 32 56 C26 56 18 52 16 40 C14 26 24 20 32 8 Z" fill="url(#g)" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M26 30 C24 38 28 46 34 48" fill="none" stroke="#f2e6ff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`),
  // Casco de Fera
  shell: svg(`<path d="M8 44 C8 24 20 12 32 12 C44 12 56 24 56 44 Z" fill="#8a6a3a" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M32 14 V44 M14 32 H50 M20 20 L26 32 L20 44 M44 20 L38 32 L44 44" fill="none" stroke="#5a4222" stroke-width="2.5"/>
    <path d="M8 44 H56" stroke="${O}" stroke-width="3.5"/><path d="M18 26 C22 20 28 17 32 17" fill="none" stroke="#c9a86a" stroke-width="3" stroke-linecap="round"/>`),
  // Chifre de Chefe
  horn: svg(`<path d="M16 52 C14 36 22 20 44 10 C40 22 36 30 38 44 C38 50 34 54 28 54 Z" fill="#e8dcc0" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M20 44 C24 44 30 42 34 40 M22 36 C26 36 30 34 34 32 M26 28 C30 26 34 24 36 22" fill="none" stroke="#b8a888" stroke-width="2.5"/>
    <path d="M16 52 C20 54 26 55 28 54" fill="none" stroke="#c84a3a" stroke-width="4" stroke-linecap="round"/>`),
  // Fragmento Estelar (drop da masmorra)
  star: svg(`<defs><radialGradient id="s" cx="45%" cy="40%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".5" stop-color="#ffd84a"/><stop offset="1" stop-color="#e08a10"/></radialGradient>
    <radialGradient id="h"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".8"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient></defs>
    <circle cx="32" cy="32" r="30" fill="url(#h)"/>
    <path d="M32 6 L38 25 L58 26 L42 38 L48 57 L32 46 L16 57 L22 38 L6 26 L26 25 Z" fill="url(#s)" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M27 22 L31 12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
  // Núcleo Abissal (drop raro da masmorra)
  abyss: svg(`<defs><radialGradient id="a" cx="40%" cy="38%"><stop offset="0" stop-color="#ffb3c8"/><stop offset=".35" stop-color="#c0285a"/><stop offset="1" stop-color="#2a0614"/></radialGradient>
    <radialGradient id="ah"><stop offset="0" stop-color="#ff4a7a" stop-opacity=".6"/><stop offset="1" stop-color="#ff4a7a" stop-opacity="0"/></radialGradient></defs>
    <circle cx="32" cy="32" r="30" fill="url(#ah)"/>
    <circle cx="32" cy="32" r="19" fill="url(#a)" stroke="${O}" stroke-width="3.5"/>
    <path d="M32 6 V13 M32 51 V58 M6 32 H13 M51 32 H58" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
    <path d="M24 26 C26 21 30 19 34 19" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>`),
};
// entrada da masmorra: arco de pedra com escadas descendo e brilho roxo
const portal = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="190" viewBox="0 0 200 190">
<defs><radialGradient id="p" cx="50%" cy="80%" r="70%"><stop offset="0" stop-color="#b061ff"/><stop offset=".4" stop-color="#4a1a7a"/><stop offset="1" stop-color="#0e0616"/></radialGradient></defs>
<ellipse cx="100" cy="172" rx="90" ry="15" fill="#000" opacity=".25"/>
<path d="M22 172 L22 92 C22 44 60 18 100 18 C140 18 178 44 178 92 L178 172 Z" fill="#7a7480" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
<path d="M36 88 C38 54 66 34 100 34 C134 34 162 54 164 88" fill="none" stroke="#a49cab" stroke-width="7" stroke-linecap="round"/>
<path d="M52 172 L52 100 C52 70 74 52 100 52 C126 52 148 70 148 100 L148 172 Z" fill="url(#p)" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>
<g fill="#5e5866" stroke="${O}" stroke-width="3" stroke-linejoin="round">
  <path d="M60 172 H140 L134 160 H66 Z"/><path d="M68 158 H132 L127 148 H73 Z" fill="#4a4452"/><path d="M75 146 H125 L121 138 H79 Z" fill="#3a3442"/></g>
<g stroke="${O}" stroke-width="3" fill="#8a8292"><rect x="88" y="10" width="24" height="22" rx="4"/></g>
<path d="M94 16 L100 26 L106 16" fill="none" stroke="#e8d8ff" stroke-width="3" stroke-linejoin="round"/>
<g stroke="${O}" stroke-width="3"><path d="M30 120 H44 M30 140 H44 M156 120 H170 M156 140 H170" /></g>
<circle cx="100" cy="112" r="16" fill="#d9a8ff" opacity=".35"/>
<path d="M14 172 C14 160 24 154 34 160 C40 150 54 154 54 166 L54 172 Z M146 172 C146 158 160 154 168 162 C176 156 188 162 186 172 Z" fill="#8f8174" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
</svg>`;
(async () => {
  for (const [k, s] of Object.entries(icons)) await sharp(Buffer.from(s)).png().toFile(`assets/ui/res/${k}.png`);
  await sharp(Buffer.from(portal)).png().toFile('assets/buildings/masmorra.png');
  console.log('ok', Object.keys(icons).join(','));
})();
