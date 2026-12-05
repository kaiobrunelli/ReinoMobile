// Mapa do jogo Reino como elementos do Excalidraw (formato "esqueleto" → convertToExcalidrawElements).
// É o quadro inicial da página /crono. Depois de editado, o quadro fica salvo no navegador;
// o botão "Mapa original" volta para este desenho.
// MAP_VERSION: suba o número sempre que este arquivo mudar — a página avisa que há mapa novo.
(function () {
  const MAP_VERSION = 2;   // 2 = 01/12/2026: guarnição, contra-ataques, nuvens, oficina com fila, árvore com 4 ramos
  const FONT = 18;
  const S = [];    // esqueletos
  const R = {};    // retângulos por id (para ligar setas)

  const C = {      // cores (paleta do Excalidraw)
    loop: '#a5d8ff', prod: '#b2f2bb', army: '#ffc9c9', castle: '#d0bfff', eco: '#ffd8a8',
    house: '#99e9f2', world: '#c3fae8', tree: '#eebefa', todo: '#ffec99', later: '#e9ecef', res: '#fff3bf',
    done: '#ebfbee', fog: '#dee2e6',
  };

  function title(text, x, y, size = 30, color = '#1e1e1e') {
    S.push({ type: 'text', x, y, text, fontSize: size, fontFamily: 1, strokeColor: color });
  }
  function section(x, y, w, h, name) {
    S.push({ type: 'rectangle', x, y, width: w, height: h, strokeColor: '#868e96', strokeStyle: 'dashed', strokeWidth: 2,
      backgroundColor: 'transparent', roundness: { type: 3 } });
    title(name, x + 10, y - 48, 30, '#495057');
  }
  function box(id, x, y, w, text, bg, o = {}) {
    const lines = text.split('\n').length, fs = o.fs ?? FONT;
    const h = o.h ?? Math.max(64, Math.round(lines * fs * 1.3 + 30));
    S.push({ type: 'rectangle', id, x, y, width: w, height: h, backgroundColor: bg, fillStyle: 'solid', strokeWidth: 2,
      strokeColor: o.stroke ?? '#1e1e1e', strokeStyle: o.dashed ? 'dashed' : 'solid', roundness: { type: 3 }, label: { text, fontSize: fs, fontFamily: 1 } });
    R[id] = { x, y, w, h };
  }
  const center = r => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
  /** ponto na borda do retângulo r na direção do ponto (tx, ty) */
  function edge(r, tx, ty, gap = 8) {
    const c = center(r), dx = tx - c.x, dy = ty - c.y;
    const k = Math.min(Math.abs(r.w / 2 / (dx || 1e-9)), Math.abs(r.h / 2 / (dy || 1e-9)));
    const len = Math.hypot(dx, dy) || 1;
    return { x: c.x + dx * k + dx / len * gap, y: c.y + dy * k + dy / len * gap };
  }
  function arrow(a, b, label, o = {}) {
    const A = R[a], B = R[b];
    let x, y, pts;
    if (o.points) { ({ x, y } = o.from); pts = o.points; }
    else {
      const p = edge(A, center(B).x, center(B).y), q = edge(B, center(A).x, center(A).y);
      x = p.x; y = p.y; pts = [[0, 0], [q.x - p.x, q.y - p.y]];
    }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    S.push({ type: 'arrow', x, y, width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys), points: pts,
      start: { id: a }, end: { id: b }, strokeWidth: 2, strokeColor: o.color ?? '#1e1e1e', strokeStyle: o.dashed ? 'dashed' : 'solid',
      ...(label ? { label: { text: label, fontSize: 16, fontFamily: 1 } } : {}) });
  }

  /* ================= título ================= */
  title('Reino — mapa do jogo', 0, -230, 52);
  title('Mapa do que já existe + ideias. Edite à vontade: o quadro se salva sozinho neste navegador.', 0, -160, 20, '#495057');

  /* ================= 1 · loop principal ================= */
  section(-40, -20, 1520, 500, '1 · Loop principal');
  const W1 = 280;
  box('recursos', 0, 60, W1, 'Recursos\nouro · madeira · carne\n(geradores da vila)', C.prod);
  box('construir', 380, 60, W1, 'Construir / Melhorar\n8s depois que o\nconstrutor chega', C.loop);
  box('treinar', 760, 60, W1, 'Treinar tropas\nfila em cada prédio\nespaço = Casas', C.loop);
  box('marchar', 1140, 60, W1, 'Marchar no Mundo\ncombate automático', C.world);
  box('arvore', 0, 300, W1, 'Árvore de habilidades\n4 ramos · 24 habilidades\n1 gema por nível', C.tree);
  box('gemas', 380, 300, W1, 'Gemas\nna hora da vitória\n+ ataques repelidos', C.tree);
  box('saque', 760, 300, W1, 'Saque\nentregue quando as\ntropas voltam', C.prod);
  box('vencer', 1140, 300, W1, 'Destruir acampamento\n🚩 objetivo ou ⛏ jazida\n= conquista', C.army);
  arrow('recursos', 'construir', 'gasta');
  arrow('construir', 'treinar');
  arrow('treinar', 'marchar');
  arrow('marchar', 'vencer');
  arrow('vencer', 'saque');
  arrow('saque', 'recursos');
  arrow('gemas', 'arvore', 'aprende');
  { // vencer → gemas por baixo (contorna o Saque)
    const v = R.vencer, g = R.gemas, x0 = v.x + v.w / 2, y0 = v.y + v.h + 8, x1 = g.x + g.w / 2, y1 = g.y + g.h + 8, low = Math.max(y0, y1) + 50;
    arrow('vencer', 'gemas', null, { from: { x: x0, y: y0 }, points: [[0, 0], [0, low - y0], [x1 - x0, low - y0], [x1 - x0, y1 - y0]] });
  }

  /* ================= 2 · vila ================= */
  section(-40, 600, 1520, 640, '2 · Vila (prédios) · ilha 48×32');
  const W2 = 340, gx = 375, gy = 200;
  const vila = [
    ['castelo', 'Castelo (Nv 1–3)\nlibera prédios e nível das tropas\ntreina o Herói (10s → 8s → 6s)', C.castle],
    ['serraria', 'Serraria → madeira\n58 / 101 / 158 por min\nlimite 1 / 2 / 3', C.prod],
    ['mina', 'Mina de Ouro → ouro\n43 / 79 / 130 por min\nlimite 1 / 2 / 3', C.prod],
    ['fazenda', 'Fazenda → carne\n50 / 86 / 144 por min\nlimite 1 / 2 / 3', C.prod],
    ['casa', 'Casa → moradia\n10 / 20 / 32 tropas\nlimite 2 / 3 / 4', C.house],
    ['quartel', 'Quartel\nGuerreiro e Lanceiro\ntreino 3s → 2,4s → 1,8s', C.army],
    ['arquearia', 'Arquearia\nArqueiro\nfila 6 / 8 / 10', C.army],
    ['mosteiro', 'Mosteiro (Castelo Nv 2)\nMonge (cura)', C.army],
    ['magohouse', 'Casa do Mago\nMago · custa só madeira\n30 / 80 / 160', C.army],
    ['ferraria', 'Ferraria · oficina em fila\nrefinada 5s · aço 10s cada\nfila 10 / 15 / 20 · fumaça ativa', C.eco],
    ['mercado', 'Mercado\ncompra ferro com ouro\n12 / 10 / 8 por ferro', C.eco],
    ['ilha', 'Ilha da vila 48×32\n(era 36×24)\nsaves antigos ajustados', C.house],
  ];
  vila.forEach(([id, txt, bg], i) => box(id, (i % 4) * gx, 660 + Math.floor(i / 4) * gy, W2, txt, bg, { h: 120 }));

  /* ================= 3 · tropas ================= */
  section(-40, 1340, 1520, 700, '3 · Tropas (Nv 1 · bônus Nv 2 ×1,35 · Nv 3 ×1,8)');
  const tropas = [
    ['guerreiro', 'Guerreiro · Quartel\nvida 160 · ataque 20 · def 4\n20 carne + 10 ouro · ocupa 1'],
    ['lanceiro', 'Lanceiro · Quartel\nvida 190 · ataque 27 · def 5\n30 carne + 25 ouro · ocupa 2'],
    ['arqueiro', 'Arqueiro · Arquearia\nvida 85 · ataque 13 · def 1\nalcance 320 · ocupa 1'],
    ['monge', 'Monge · Mosteiro\nvida 75 · cura 26 · def 1\ncura aliados · ocupa 2'],
    ['mago', 'Mago · Casa do Mago\nvida 70 · ataque 24 · def 1\nraio com área · ocupa 2'],
    ['cavaleiro', 'Cavaleiro de Aço · Ferraria\nvida 340 · ataque 36 · def 9\n2 aço + 2 refinada · ocupa 3'],
    ['heroi', 'Herói · Castelo (só 1)\nvida 650 · ataque 48 · def 10\n400 ouro + 3 aço · ocupa 4'],
  ];
  tropas.forEach(([id, txt], i) => box(id, (i % 4) * gx, 1400 + Math.floor(i / 4) * 200, W2, txt, id === 'heroi' ? C.castle : C.army, { h: 130 }));
  box('melhorias', 3 * gx, 1600, W2, 'Melhorias (tecla U)\nsobe o nível de um tipo\nde tropa: limite = Castelo\ne prédio que treina', C.loop, { h: 130 });
  box('naminas', 0, 1820, 715, 'Tropas na guarnição das minas não ocupam vaga no exército\n(o painel Exército mostra "N nas minas")', C.world, { h: 90 });

  /* ================= 4 · recursos ================= */
  section(1600, -20, 1180, 500, '4 · Cadeia de recursos');
  const W4 = 250;
  box('r_madeira', 1640, 50, W4, 'Madeira', C.res, { h: 64 });
  box('r_ouro', 1640, 190, W4, 'Ouro', C.res, { h: 64 });
  box('r_carne', 1640, 330, W4, 'Carne\n(custo de todas as tropas)', C.res);
  box('r_refinada', 2060, 50, W4, 'Madeira refinada', C.res, { h: 64 });
  box('r_ferro', 2060, 190, W4, 'Ferro', C.res, { h: 64 });
  box('r_aco', 2480, 110, W4, 'Aço', C.res, { h: 64 });
  box('r_usos', 2480, 300, W4, 'Cavaleiro de Aço (2 aço)\nHerói (3 aço)', C.army);
  arrow('r_madeira', 'r_refinada', 'Ferraria 5s');
  arrow('r_ouro', 'r_ferro', 'Mercado');
  arrow('r_refinada', 'r_aco', 'Ferraria 10s');
  arrow('r_ferro', 'r_aco');
  arrow('r_aco', 'r_usos');

  /* ================= 5 · mundo ================= */
  section(1600, 600, 1180, 900, '5 · Mundo');
  box('m_vila', 1640, 660, W4, 'Sua Vila\n(castelo no oeste)', C.loop);
  box('m_camp', 2060, 660, 300, 'Acampamentos Nv 1–5\n14 no mapa\nmais longe = mais forte', C.army);
  box('m_ruina', 2480, 660, W4, 'Ruínas (comuns)\nvolta em 45s\nbom para saquear', C.later);
  box('m_regras', 1640, 880, 300, 'Regras da batalha\nNv 2+: torre atira flechas\nguardas se curam sem luta\nmarcha longa: até +50%', C.later);
  box('m_jazida', 2060, 880, 300, 'Jazida de ouro ⛏\n(4 acampamentos,\nnão voltam mais)', C.res);
  box('m_mina', 2480, 880, 260, 'Mina do reino\n200 madeira + 100 ouro\n+27 a +54 ouro/min\n(também offline)', C.prod);
  box('m_gemas', 1640, 1100, 300, 'Gemas por nível\n1 / 2 / 3 / 4 / 6', C.tree);
  box('m_objetivo', 2060, 1100, 300, 'Objetivo 🚩\nnão volta: vira território\nseu (torre azul)', C.castle);
  box('m_ataque', 2480, 1100, 260, 'Contra-ataque\na cada ~3 a 4,5 min\nsem guarda: mina cai\nrepelido: +gemas', C.army, { dashed: true });
  box('m_nuvens', 1640, 1300, 300, 'Nuvens: 4 regiões\nVale Central: 2 conquistas\nTerras Altas: 5\nFortaleza Negra: 7', C.fog);
  box('m_guarn', 2060, 1300, 300, 'Guarnição da mina\naté 10 tropas vigiando\nnão ocupa vaga no exército', C.world);
  arrow('m_vila', 'm_camp', 'marcha');
  arrow('m_camp', 'm_ruina', 'vitória');
  { // ruínas → acampamento volta (por cima)
    const dx = R.m_camp.x + R.m_camp.w / 2 - (R.m_ruina.x + R.m_ruina.w / 2);
    arrow('m_ruina', 'm_camp', 'volta', { dashed: true, from: { x: R.m_ruina.x + R.m_ruina.w / 2, y: R.m_ruina.y - 8 },
      points: [[0, 0], [0, -32], [dx, -32], [dx, 0]] });
  }
  arrow('m_camp', 'm_jazida', 'vitória (⛏)');
  arrow('m_jazida', 'm_mina', 'construir');
  { // acampamento → objetivo pela esquerda da jazida
    const c = R.m_camp, o = R.m_objetivo, x0 = c.x + 20, y0 = c.y + c.h + 8, y1 = o.y - 8, lx = c.x - 50;
    arrow('m_camp', 'm_objetivo', 'vitória (🚩)', { from: { x: x0, y: y0 }, points: [[0, 0], [0, 40], [lx - x0, 40], [lx - x0, y1 - y0 - 30], [0, y1 - y0 - 30], [0, y1 - y0]] });
  }
  arrow('m_objetivo', 'm_nuvens', 'conquista');
  arrow('m_ataque', 'm_mina', 'ataca', { color: '#e03131', dashed: true });
  arrow('m_guarn', 'm_ataque', 'defende');

  /* ================= 6 · árvore de habilidades ================= */
  section(-40, 2180, 2820, 960, '6 · Árvore de habilidades · 4 ramos (a próxima abre com a anterior no máximo · 1 gema por nível)');
  const ramos = [
    ['Ataque', {
      r: ['a1', 'Lâminas Afiadas\n5 níveis · +4% ataque'],
      e1: ['a2', 'Fúria de Batalha\n3 · +6% vel. de ataque'], d1: ['aR', 'Olho de Águia\n3 · +8% dano à distância'],
      e2: ['a3', 'Golpe Devastador\n1 · +15% ataque'], d2: ['aM', 'Fogo Arcano\n3 · área dos Magos'],
      t: ['aC', 'Golpe Crítico\n3 · 5% de dano dobrado'] }],
    ['Vida', {
      r: ['v1', 'Vigor\n5 níveis · +5% vida'],
      e1: ['v2', 'Bênção Sagrada\n3 · +15% cura'], d1: ['vH', 'Coração Valente\n3 · +10% vida pesadas'],
      e2: ['v3', 'Regeneração\n1 · 3 vida/s'], d2: ['vV', 'Sede de Sangue\n3 · 5% roubo de vida'],
      t: ['vC', 'Elixir da Vida\n1 · +10% vida, +2 vida/s'] }],
    ['Defesa', {
      r: ['d1', 'Escudos\n5 níveis · +1 defesa'],
      e1: ['d2', 'Armadura Pesada\n3 · +2 def corpo a corpo'], d1: ['dE', 'Passo Fantasma\n3 · 4% esquiva'],
      e2: ['d3', 'Muralha de Escudos\n1 · −25% flechas'], d2: ['dT', 'Espinhos\n3 · devolve 8% do dano'],
      t: ['dC', 'Bastião\n1 · minas +50% vida'] }],
    ['Reino', {
      r: ['k1', 'Saqueador\n5 níveis · +8% saque'],
      e1: ['k2', 'Veio de Ouro\n3 · +10% ouro das minas'], d1: ['kG', 'Lua das Gemas\n3 · 15% de +1 gema'],
      e2: ['k3', 'Botas de Vento\n3 · +8% marcha'], d2: ['kA', 'Alquimia\n3 · Ferraria +15%'],
      t: ['kC', 'Coroa da Abundância\n1 · +10% produção'] }],
  ];
  const BW = 320, BH = 100;
  ramos.forEach(([nome, n], c) => {
    const x = 0 + c * 700, mid = x + BW / 2 + 175;
    title(nome, x + 10, 2225, 26, '#5f3dc4');
    box(n.r[0], mid - BW / 2, 2280, BW, n.r[1], C.tree, { h: BH });
    box(n.e1[0], x, 2470, BW, n.e1[1], C.tree, { h: BH });
    box(n.d1[0], x + 350, 2470, BW, n.d1[1], C.tree, { h: BH });
    box(n.e2[0], x, 2660, BW, n.e2[1], C.tree, { h: BH });
    box(n.d2[0], x + 350, 2660, BW, n.d2[1], C.tree, { h: BH });
    box(n.t[0], mid - BW / 2, 2850, BW, n.t[1], C.tree, { h: BH, stroke: '#5f3dc4' });
    arrow(n.r[0], n.e1[0]); arrow(n.r[0], n.d1[0]);
    arrow(n.e1[0], n.e2[0]); arrow(n.d1[0], n.d2[0]);
    arrow(n.e2[0], n.t[0]); arrow(n.d2[0], n.t[0]);
  });

  /* ================= 7 · ideias ================= */
  section(2900, -20, 760, 2060, '7 · Ideias (escreva aqui!)');
  title('Pedidos em andamento', 2930, 20, 24, '#e67700');
  box('p_novo', 2930, 80, 330, '+ novo pedido aqui…', C.todo, { h: 90 });
  title('Feito em 01/12', 2930, 220, 24, '#2b8a3e');
  const feitos = [
    'Guarnição nas minas\n(não conta no exército)',
    'Contra-ataques às minas',
    'Ilha da vila maior',
    'Ferraria com fila e tempo',
    'Ferraria "ativa" (fumaça)',
    'Nuvens no mundo + objetivos',
    'Popup do acampamento fixo\ne saque maior',
    'Árvore com 4 ramos\ne 24 habilidades',
  ];
  feitos.forEach((t, i) => box('f' + i, 2930 + (i % 2) * 350, 280 + Math.floor(i / 2) * 120, 330, t, C.done, { h: 96, stroke: '#2b8a3e' }));
  title('Ideias para depois', 2930, 800, 24, '#495057');
  const depois = [
    'Vantagem entre tropas\n(pedra-papel-tesoura)',
    'Herói com nível e\nhabilidades ativas',
    'Fortalezas e chefes\n→ relíquias com bônus',
    'Missões e Eras do reino\n(Aldeia → Vila → Reino)',
    'Multiplayer\n(Vercel + Supabase)',
    '+ sua ideia aqui…',
  ];
  depois.forEach((t, i) => box('i' + i, 2930 + (i % 2) * 350, 860 + Math.floor(i / 2) * 150, 330, t, i === 5 ? '#ffffff' : C.later, { h: 120 }));
  title('Legenda das cores', 2930, 1350, 24, '#495057');
  [['Loop / ações', C.loop], ['Produção / recursos', C.prod], ['Tropas e batalha', C.army], ['Castelo / Herói / objetivo', C.castle],
   ['Economia (Ferraria, Mercado)', C.eco], ['Gemas e árvore', C.tree], ['Pedido em andamento', C.todo], ['Pedido concluído', C.done],
   ['Ideia para depois', C.later], ['Nuvens (região fechada)', C.fog]]
    .forEach(([t, bg], i) => box('leg' + i, 2930 + (i % 2) * 350, 1410 + Math.floor(i / 2) * 90, 330, t, bg, { h: 64, fs: 16 }));

  window.buildReinoMap = () => S.map(e => JSON.parse(JSON.stringify(e)));
  window.buildReinoMap.version = MAP_VERSION;
})();
