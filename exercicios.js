// Biblioteca de exercícios (Iniciados, 1 só GR, 24 a 30 atletas, 2 treinadores, até 10 bolas).
// Para acrescentar/remover: editar a lista EXERCICIOS. O "id" nunca muda (as estrelas e o feedback
// ficam guardados no Supabase, na tabela exercicios_avaliacao, por esse id).
// Desenho: ver desenho.js (vistas M/Mf = meio campo, Q/Qf = 1/4 de campo).

export const CATEGORIAS = [
  { id:'aquecimento', nome:'Aquecimento' },
  { id:'tec-of', nome:'Técnica ofensiva', subs:['Passe','Receção orientada','Condução','Drible e 1x1','Finalização','Cruzamento','Cabeceamento'] },
  { id:'tec-def', nome:'Técnica defensiva', subs:['Posição defensiva','Desarme','Interceção','Cabeceamento defensivo','Marcação','Cobertura'] },
  { id:'rondos', nome:'Rondos e posse' },
  { id:'org-of', nome:'Organização ofensiva' },
  { id:'org-def', nome:'Organização defensiva' },
  { id:'transicoes', nome:'Transições' },
  { id:'bolas-paradas', nome:'Bolas paradas' },
  { id:'jogos', nome:'Jogos reduzidos' },
  { id:'gr', nome:'Guarda-redes' },
  { id:'fisico', nome:'Físico e coordenação' },
];

// ---- atalhos para os desenhos ----
const P = (c, x, y, l, r) => ({ t:'p', c, x, y, l, r });
const pa = (x1, y1, x2, y2, o) => ({ t:'pass', d:[x1, y1, x2, y2], ...o });
const ru = (x1, y1, x2, y2, o) => ({ t:'run', d:[x1, y1, x2, y2], ...o });
const dr = (x1, y1, x2, y2, o) => ({ t:'drib', d:[x1, y1, x2, y2], ...o });
const K = (x, y, c) => ({ t:'cone', x, y, c });
const T = (x, y, s, a, fs) => ({ t:'txt', x, y, s, a, fs });
const A = (x, y, w, h, nc) => ({ t:'area', x, y, w, h, nc });
const B = (x, y, n) => ({ t:'ball', x, y, n });
const L = (x1, y1, x2, y2, dash) => ({ t:'line', d:[x1, y1, x2, y2], dash });
const G = (x, y, o, w, d) => ({ t:'goal', x, y, o, w, d });
const MB = (x, y, o) => ({ t:'mini', x, y, o });
const Z = (x, y, w, h) => ({ t:'zone', x, y, w, h });
const C = (x, y, r) => ({ t:'circ', x, y, r });
const GT = (x, y, w, v, c) => ({ t:'gate', x, y, w, v, c });
const sm = 1.35; // raio de jogador pequeno (estações com muita gente)

// Quadrado de passe (1.1): 2 atletas por cone, passa e segue
function quadrado(x, y, s, det){
  const e = [A(x, y, s, s)], c = [[x, y, -1, -1], [x + s, y, 1, -1], [x + s, y + s, 1, 1], [x, y + s, -1, 1]];
  c.forEach(([a, b, dx, dy]) => e.push(P('o', a + dx*1.2, b + dy*1.2, '', sm), P('o', a + dx*2.6, b + dy*1.2, '', sm)));
  if(det) e.push(pa(x - 1.2, y - 1.2, x + s + 1.2, y - 1.2, { s:1.7, e:1.7 }), ru(x - 1.2, y - 1.2, x + s - 1, y + 1.2, { k:-1.2, s:1.7, e:1.2 }), B(x - 1.2, y - 3));
  return e;
}
// Rondo (4.1): 5 por fora, 2 dentro
function rondo(x, y, s, det){
  const e = [A(x, y, s, s)], m = s/2;
  [[x + m, y - 0.2], [x + s + 0.2, y + s*0.3], [x + s + 0.2, y + s*0.8], [x - 0.2, y + s*0.8], [x - 0.2, y + s*0.3]].forEach(([a, b]) => e.push(P('o', a, b, '', 1.5)));
  e.push(P('b', x + m - 1.8, y + m + 0.5, '', 1.5), P('b', x + m + 2, y + m - 1, '', 1.5));
  if(det) e.push(B(x + m, y - 2.3), pa(x + m, y - 0.2, x + s + 0.2, y + s*0.3, { s:1.9, e:1.9 }), pa(x + s + 0.2, y + s*0.3, x - 0.2, y + s*0.8, { s:1.9, e:1.9, faint:true }), ru(x + m + 2, y + m - 1, x + s - 2, y + s*0.35, { s:1.8, e:0.6 }));
  return e;
}
// Roda de cabeceamento (2.7)
function roda(x, y, det){
  const e = [C(x, y, 6)];
  for(let k = 0; k < 5; k++){ const t = -Math.PI/2 + k*2*Math.PI/5; e.push(P('o', x + 6*Math.cos(t), y + 6*Math.sin(t), '', 1.5)); }
  e.push(P('y', x, y, 'L', 1.5), K(x - 7.2, y - 6.2), K(x + 7.2, y + 6.2));
  if(det){ const t = -Math.PI/2 + 2*Math.PI/5, px = x + 6*Math.cos(t), py = y + 6*Math.sin(t); e.push(pa(x, y, px, py, { k:-1, s:1.8, e:1.9 }), pa(px, py, x, y, { k:-1, s:1.9, e:1.8 })); }
  return e;
}

export const EXERCICIOS = [
// ================= 1. AQUECIMENTO =================
{ id:'aq-quadrado', cat:'aquecimento', titulo:'Passe e segue em quadrado', dif:'Fácil', momento:'Início', q:true, dur:10,
  objetivo:'Ativar com bola, passe curto e receção.',
  atletas:'4 grupos de 6 a 8, um por quadrado.', espaco:'4 quadrados de 12×12 m.', material:'4 bolas, 16 cones.',
  descricao:'2 atletas em cada cone (fila). O primeiro passa para o cone seguinte e corre atrás do passe. Ao apito muda o sentido. A meio, acrescenta exercícios de mobilidade na corrida (skipping, rotação de anca).',
  pontos:['Passe com a parte interna, bola rasteira.','Receber já virado para o próximo cone.','Chamar o nome antes de passar.'],
  progressao:'Passe a 1 toque; dois sentidos ao mesmo tempo com 2 bolas.',
  view:{ v:'Qf', nogoal:true },
  els:[...quadrado(6, 4.5, 11, true), ...quadrado(33, 4.5, 11), ...quadrado(6, 21, 11), ...quadrado(33, 21, 11), T(25, 19, 'passa e segue o passe')] },

{ id:'aq-andebol-cabeca', cat:'aquecimento', titulo:'Andebol de cabeça', prio:true, dif:'Fácil', momento:'Início', q:true, dur:12,
  objetivo:'Perder o medo da bola na cabeça, ativar e comunicar.',
  atletas:'2 jogos de 6×6 ou 7×7 (um por treinador).', espaco:'2 campos de 25×30 m (metade do 1/4 cada).',
  material:'2 bolas, coletes de 2 cores, campo A com as 2 balizas móveis, campo B com as 2 minibalizas.',
  descricao:'Joga-se com as mãos. Máximo 3 passos com a bola. Só se marca golo de cabeça, depois de um passe lançado à mão por um colega. Sem guarda-redes.',
  pontos:['Bater com a testa, olhos abertos.','Ir à bola, não esperar que ela chegue.','Lançar alto e com arco, não em força.'],
  progressao:'Golo de cabeça após lançamento vale 1, após cruzamento com o pé vale 3.',
  view:{ v:'Qf', nogoal:true },
  els:[A(0.5, 2, 25, 30, true), A(27, 2, 25, 30, true), G(1, 17, 'e', 5), G(25, 17, 'w', 5), MB(27.5, 17, 'e'), MB(51.5, 17, 'w'),
    P('o', 14, 9), P('o', 9, 21), P('o', 17, 25), P('o', 20, 14), P('o', 6, 12),
    P('b', 11, 13), P('b', 6, 18), P('b', 15, 19), P('b', 21, 21), P('b', 19, 8),
    pa(9, 21, 4.5, 16, { k:-2.5 }), pa(4.5, 16, 1.2, 17, { s:0.6, e:0.5 }), ru(6, 12, 4.5, 15.6, { e:0.8 }),
    P('o', 33, 10), P('o', 40, 22), P('o', 45, 13), P('b', 37, 15), P('b', 43, 25), P('b', 33, 24),
    T(13, 31, 'A · balizas'), T(39.5, 31, 'B · minibalizas'), T(12.5, 4.5, 'golo só de cabeça')] },

{ id:'aq-coordenacao', cat:'aquecimento', titulo:'Coordenação com passe final', dif:'Fácil', momento:'Início', q:true, dur:10,
  objetivo:'Coordenação, apoios rápidos e passe após esforço.',
  atletas:'2 circuitos, 12 a 15 por circuito, em 3 filas.', espaco:'2 zonas de 15×20 m.', material:'Cones (6 por fila), 6 bolas.',
  descricao:'Cada fila tem 6 cones em linha a 1 m. O atleta faz o padrão de apoios indicado (1 pé por intervalo, 2 pés, lateral), recebe passe de um colega a 8 m e devolve. Segue para o fim da fila do colega.',
  pontos:['Apoios na ponta dos pés, braços ativos.','Velocidade só quando o padrão está bem feito.','Pedir a bola com o braço.'],
  rotacao:'Quem faz os apoios, depois de devolver a bola, vai ocupar o lugar do colega que passou (fica ele a passar ao próximo). O colega que estava a passar volta a correr por fora, até ao fim da fila de partida. Assim todos fazem os apoios e todos passam.',
  progressao:'O treinador grita “esquerdo/direito” e o atleta devolve com esse pé.',
  view:{ v:'Qf', nogoal:true },
  els:[...[3, 28].flatMap(x0 => [6, 17, 28].flatMap((y, i) => {
      const e = [{ t:'cones', pts:[0, 1, 2, 3, 4, 5].map(k => [x0 + 4 + k*1.2, y]) }, P('o', x0, y, '', sm), P('o', x0 - 2.6, y, '', sm), P('y', x0 + 19, y, '', sm), B(x0 + 20.5, y - 1.6)];
      if(x0 === 3 && i === 0) e.push(ru(x0, y, x0 + 11, y - 1.6, { k:-0.6, s:1.6, e:0.4 }), pa(x0 + 19, y, x0 + 11.6, y - 1.6, { s:1.6, e:0.4 }), pa(x0 + 11.6, y + 0.4, x0 + 19, y + 0.4, { faint:true, s:0.4, e:1.6, k:1 }),
        { t:'rot', d:[x0 + 12, y + 1, x0 + 18.5, y + 2.4], k:1.2, s:0.4, e:1.6 }, { t:'rot', d:[x0 + 19, y + 1.8, x0 - 4.4, y + 2.2], k:2.2, s:1.8, e:0.6 });
      return e; })),
    T(7.5, 2.6, 'apoios'), T(14.5, 2.6, 'recebe e devolve', 'start'), T(12, 12.1, 'troca: passa a passar', 'middle', 1.15)] },

{ id:'aq-ativacao', cat:'aquecimento', titulo:'Ativação sem bola (11+ adaptado)', dif:'Fácil', momento:'Início', q:true, dur:10,
  objetivo:'Prevenção de lesões e ativação geral.',
  atletas:'Todos, em 6 filas.', espaco:'Corredor de 20 m de largura por 20 m.', material:'12 cones.',
  descricao:'Corridas de ida e volta entre duas linhas de cones: corrida leve, abrir e fechar a anca, contacto ombro com ombro com o colega, deslocamento lateral, travagem e arranque, e no fim 3 acelerações a 70, 80 e 90%.',
  pontos:['Joelho alinhado com o pé ao travar.','Tronco direito nos saltos e apoios.','Aumentar a intensidade aos poucos.'],
  progressao:'Acrescentar saltos e prancha (fase 2 do 11+).',
  view:{ v:'Qf', nogoal:true },
  els:[...[4, 9.2, 14.4, 19.6, 24.8, 30].flatMap((y, i) => [K(9, y), K(29, y), P('o', 6.5, y, '', sm), P('o', 3.5, y, '', sm), P('o', 0.5, y, '', sm),
      i < 3 ? ru(9, y, 29, y, { s:0.9, e:0.9 }) : ru(29, y - 1, 9.5, y - 1, { k:0, s:0.9, e:0.9, faint:true })]),
    T(19, 2.2, 'ida: exercício (20 m)'), T(19, 34, 'volta a trote')] },

// ================= 2. TÉCNICA OFENSIVA =================
{ id:'to-triangulos', cat:'tec-of', sub:'Passe', titulo:'Triângulos de passe', dif:'Fácil', momento:'Início', q:true, dur:12,
  objetivo:'Passe curto e médio com os dois pés, com apoio de corpo.',
  atletas:'6 grupos de 4 a 5 (2 estações de 3 triângulos).', espaco:'Triângulos de 10 a 15 m de lado.', material:'6 bolas, 18 cones.',
  descricao:'Passe para o cone seguinte e segue o passe. 3 min com cada regra: pé direito, pé esquerdo, 2 toques, 1 toque.',
  pontos:['Pé de apoio ao lado da bola, a apontar ao alvo.','Bater a meio da bola para ir rasteira.','Passe para o pé do lado de onde o colega vai sair.'],
  progressao:'Aumentar a distância para 15 m; incluir um passe longo pelo ar.',
  view:{ v:'Qf', nogoal:true },
  els:[...[[9, 9], [26, 9], [43, 9], [9, 26], [26, 26], [43, 26]].flatMap(([x, y], i) => {
      const v = [[x, y - 5.5], [x + 5.5, y + 4], [x - 5.5, y + 4]], e = [L(...v[0], ...v[1]), L(...v[1], ...v[2]), L(...v[2], ...v[0])];
      v.forEach(([a, b]) => e.push(K(a, b), P('o', a + (a > x ? 1.6 : a < x ? -1.6 : 0), b + (b < y ? -1.6 : 1.2), '', sm)));
      e.push(P('o', v[0][0] + 2.6, v[0][1] - 1.6, '', sm));
      if(i === 0) e.push(pa(v[0][0], v[0][1] - 1.6, v[1][0] + 1.6, v[1][1] + 1.2, { s:1.7, e:1.7 }), ru(v[0][0] - 0.4, v[0][1], v[1][0] - 0.8, v[1][1] - 0.6, { k:2, s:1.7, e:1.4 }), B(v[0][0] - 2.2, v[0][1] - 1.6));
      return e; }),
    T(18, 17.6, 'passa e segue o passe')] },

{ id:'to-rececao', cat:'tec-of', sub:'Receção orientada', titulo:'Receber para o lado livre', dif:'Médio', momento:'Início', q:true, dur:12,
  objetivo:'Receber já virado para o espaço livre, sem parar a bola.',
  atletas:'6 grupos de 4 a 5.', espaco:'Corredores de 15×10 m.', material:'6 bolas, cones de 2 cores.',
  descricao:'A passa a B, que está entre duas portas de cones (vermelha à esquerda, amarela à direita). Antes de a bola chegar, A grita uma cor. B recebe com o primeiro toque para essa porta, sai por ela e passa a C, no outro lado.',
  pontos:['Olhar por cima do ombro antes de receber.','Corpo aberto (de lado), não de frente para quem passa.','Receber com o pé mais longe de quem passa.'],
  progressao:'Um defensor passivo atrás de B; depois defensor ativo.',
  view:{ v:'Qf', nogoal:true },
  els:[...[3, 29].flatMap(x0 => [1, 12.5, 24].flatMap((y0, i) => {
      const y = y0 + 4.5, e = [A(x0, y0, 20, 9, true), P('o', x0 + 2, y, 'A', 1.5), P('o', x0 + 9, y, 'B', 1.5), P('o', x0 + 18, y, 'C', 1.5),
        GT(x0 + 12, y0 + 1.6, 2.2, false, 'r'), GT(x0 + 12, y0 + 7.4, 2.2, false, 'y')];
      if(x0 === 3 && i === 0) e.push(pa(x0 + 2, y, x0 + 9, y, { s:1.9, e:1.9 }), dr(x0 + 9, y, x0 + 12, y0 + 7.4, { s:1.6, e:0.3 }), pa(x0 + 12.4, y0 + 7.2, x0 + 18, y, { s:0.4, e:1.9 }), B(x0 + 0.2, y + 1.6));
      return e; })),
    T(5, 0, 'grita a cor', 'start')] },

{ id:'to-conducao', cat:'tec-of', sub:'Condução', titulo:'Condução com mudança de direção', dif:'Fácil', momento:'Início', q:true, dur:10,
  objetivo:'Conduzir de cabeça levantada e mudar de direção.',
  atletas:'6 filas de 4 a 5.', espaco:'6 corredores de 20 m.', material:'6 bolas, 36 cones.',
  descricao:'Cada fila tem 5 cones em ziguezague. O atleta conduz pelos cones e, no fim, passa à fila em frente, que volta no sentido contrário. Muda a superfície por série: interior, exterior, sola.',
  pontos:['Bola perto do pé, toque a cada passo.','Levantar a cabeça entre toques.','Acelerar depois do último cone.'],
  progressao:'O treinador levanta dedos e o atleta diz quantos (obriga a olhar para cima).',
  view:{ v:'Qf', nogoal:true, box:[-3, -1.5, 40, 38.5] },
  els:[...[3, 8.5, 14, 19.5, 25, 30.5].flatMap((y, i) => {
      const e = [{ t:'cones', pts:[0, 1, 2, 3, 4].map(k => [9 + k*3.5, y + (k%2 ? 1.1 : -1.1)]) }, P('o', 4, y, '', sm), P('o', 1, y, '', sm), P('o', 30, y, '', sm), P('o', 33, y, '', sm)];
      if(i === 0) e.push(dr(4, y, 24, y, { s:1.5, e:0.3 }), pa(24.5, y, 30, y, { s:0.3, e:1.6 }));
      return e; }),
    T(18, 35.8, '5 cones em ziguezague · passa à fila em frente')] },

{ id:'to-1x1-portas', cat:'tec-of', sub:'Drible e 1x1', titulo:'1x1 para duas portas', dif:'Médio', momento:'Meio', q:true, dur:15,
  objetivo:'Encarar o defensor, fintar e acelerar.',
  atletas:'2 campos (1 por treinador), 12 a 15 por campo, em 2 filas.', espaco:'2 campos de 15×20 m.', material:'6 bolas, 2 minibalizas, cones.',
  descricao:'O defensor passa ao atacante e sai a defender. O atacante marca ao conduzir pela porta de cones da esquerda ou da direita (campo A) ou na minibaliza (campo B). Se o defensor roubar, contra-ataca para a linha de partida.',
  pontos:['Conduzir direito ao defensor para o obrigar a parar.','Finta simples e mudança de velocidade.','Proteger a bola com o corpo.'],
  rotacao:'Acabado o duelo, os dois trocam de papel: o atacante leva a bola e vai para o fim da fila dos defensores; o defensor vai para o fim da fila dos atacantes. Entra logo o par seguinte. A meio do bloco, as duas metades trocam de campo (A ↔ B).',
  progressao:'2x1; depois 2x2.',
  view:{ v:'Qf', nogoal:true },
  els:[...[[4, 'A'], [30, 'B']].flatMap(([x0, n]) => {
      const e = [A(x0, 6, 18, 22), P('b', x0 + 1.5, 2.8, '', 1.5), P('b', x0 + 4.3, 2.8, '', 1.5), P('o', x0 + 9, 30.5, '', 1.5), P('o', x0 + 6.2, 30.5, '', 1.5), P('o', x0 + 3.4, 30.5, '', 1.5), T(x0 + 9, 34.6, n === 'A' ? 'A · 2 portas' : 'B · minibaliza')];
      e.push(...(n === 'A' ? [GT(x0 + 3, 6, 3.2), GT(x0 + 15, 6, 3.2)] : [MB(x0 + 9, 6, 's')]));
      e.push(P('b', x0 + 9, 9, 'D', 1.6), P('o', x0 + 9, 25, 'A', 1.6), B(x0 + 12.5, 25.5));
      e.push(pa(x0 + 9, 9, x0 + 9, 25, { s:1.9, e:1.9, k:-2 }), ru(x0 + 9, 9, x0 + 9, 16.5, { s:1.9, e:0.4 }));
      if(n === 'A') e.push({ t:'rot', d:[x0 + 15.5, 5.2, x0 + 6.8, 2.8], k:1.5, s:1, e:1.7 }, { t:'rot', d:[x0 + 9.8, 16.5, x0 - 0.5, 30.5], k:-4, s:0.5, e:1.7 });
      e.push(n === 'A' ? dr(x0 + 9, 25, x0 + 14.6, 7.2, { k:3, s:1.9, e:0.4 }) : dr(x0 + 9, 25, x0 + 3.5, 15, { s:1.9, e:0.2 }), dr(x0 + 3.5, 15, x0 + 8, 7.8, { s:0.2, e:0.4 }));
      return e; })] },

{ id:'to-tabela-remate', cat:'tec-of', sub:'Finalização', titulo:'Tabela e remate', dif:'Médio', momento:'Meio', q:true, dur:15,
  objetivo:'Rematar com qualidade após combinação, à primeira ou com 1 toque de preparação.',
  atletas:'12 a 15 em 2 filas + 1 GR + 2 apoios. A outra metade noutra estação.', espaco:'30×30 m em frente a baliza móvel.', material:'8 a 10 bolas, 1 baliza móvel, cones.',
  descricao:'O atleta conduz, faz tabela com o apoio à entrada da área e remata. Alterna lado direito e esquerdo. Quem remata vai buscar a bola e troca com o apoio.',
  pontos:['Olhar para o GR antes de rematar.','Remate colocado vale mais do que forte.','Pé de apoio ao lado da bola, corpo por cima.'],
  rotacao:'Quem remata vai buscar a bola e fica de apoio desse lado. O apoio que estava lá vai para o fim da fila do lado contrário. Assim cada atleta remata dos dois lados e passa uma vez por apoio.',
  progressao:'Um defensor sai atrás do atacante depois da tabela.',
  view:{ v:'Q', c:true },
  els:[P('g', 1.2, 17, 'GR'),
    P('o', 38, 7), P('o', 40.8, 7), P('o', 43.6, 7), B(38, 4.4, 3),
    P('o', 38, 27), P('o', 40.8, 27), P('o', 43.6, 27), B(38, 29.6, 3),
    P('y', 22, 10, 'AP'), P('y', 22, 24, 'AP'),
    dr(38, 27, 30, 29.5, { s:2.2, e:0.3 }), pa(30, 29.5, 22, 24, { s:0.4, e:2.3, n:1 }), pa(22, 24, 13, 19.5, { s:2.3, e:0.4, n:2 }),
    ru(30, 29.5, 13.5, 20.5, { k:-5, s:0.8, e:0.6 }), pa(13, 19.5, 0.8, 15, { s:0.3, e:0.2, n:3 }),
    { t:'rot', d:[12.5, 21, 20.5, 25.6], k:-1.5, s:0.6, e:1.8 }, { t:'rot', d:[23.5, 25.5, 44.8, 9.2], k:-5, s:2, e:1.8 },
    T(33, 32.5, 'conduz e faz tabela'), T(7, 25, 'remata'), T(36, 19, 'apoio vai para a outra fila', 'middle', 1.25)] },

{ id:'to-cruzamento', cat:'tec-of', sub:'Cruzamento', titulo:'Cruzamento com dois a atacar', dif:'Médio', momento:'Meio', q:false, qNota:'Em 1/4 dá com a baliza móvel a meio da linha de 50 m.', dur:15,
  objetivo:'Cruzar com o pé certo e para as zonas certas (1.º poste, 2.º poste, recuado).',
  atletas:'12 a 15: alas a cruzar, PL e MO a atacar, 1 GR.', espaco:'1/2 campo (área + corredor lateral).', material:'8 a 10 bolas, 1 baliza móvel, cones para marcar as 3 zonas.',
  descricao:'O MC passa ao ala, que conduz até à linha e cruza. Um atacante ataca o 1.º poste, outro o 2.º. Alterna os dois lados.',
  pontos:['Olhar para a área antes de cruzar.','Cruzamento tenso, entre GR e defesas.','Atacantes entram tarde e em velocidade, não esperam parados.'],
  progressao:'2 defensores passivos, depois ativos (ver “Defender o cruzamento 2x2 + GR”).',
  view:{ v:'M' },
  els:[Z(37, 1, 6, 6), Z(25, 1, 6, 6), Z(29, 11.5, 10, 5),
    P('g', 34, 1.9, 'GR'),
    P('o', 44, 40, 'MC'), P('o', 61, 33, 'ALA'), P('o', 37, 24, 'PL'), P('o', 28, 25, 'MO'), P('o', 6, 33, 'ALA'), B(4, 38, 3), B(46.5, 42.5, 3),
    pa(44, 40, 61, 33, { n:1 }), dr(61, 33, 63, 11), pa(63, 9, 40, 4, { k:-4, s:2.4, e:0.5, n:2 }),
    ru(37, 24, 39.5, 7), ru(28, 25, 28, 7.5),
    T(40, 9.6, '1.º poste'), T(28, 9.6, '2.º poste'), T(34, 19.2, 'recuado'), T(6, 28, 'outro lado'), T(60.5, 22, 'conduz', 'end')] },

{ id:'to-roda-cabeceamento', cat:'tec-of', sub:'Cabeceamento', titulo:'Roda de cabeceamento', prio:true, dif:'Fácil', momento:'Início ou meio', q:true, dur:12,
  objetivo:'Aprender a técnica de base do cabeceamento.',
  atletas:'6 grupos de 5, cada um com 1 lançador no centro.', espaco:'6 círculos de 8 m.', material:'6 bolas (se possível bem cheias mas não duras), 12 cones.',
  descricao:'O lançador atira a bola à mão para cada atleta, que cabeceia de volta para as mãos dele. Fases de 2 min: ajoelhado, de pé parado, passo à frente, salto. Troca o lançador a cada fase.',
  pontos:['Testa (zona entre as sobrancelhas e o cabelo), nunca o topo da cabeça.','Olhos abertos e boca fechada.','O tronco vai atrás e depois à frente: é o corpo que bate, não o pescoço.'],
  progressao:'Cabecear para um colega à esquerda ou direita (direção); depois cabecear para baixo.',
  view:{ v:'Qf', nogoal:true },
  els:[...roda(9, 8.5, true), ...roda(26, 8.5), ...roda(43, 8.5), ...roda(9, 25.5), ...roda(26, 25.5), ...roda(43, 25.5), T(17.5, 17.6, 'lança à mão e o atleta cabeceia de volta')] },

{ id:'to-cabeceamento-baliza', cat:'tec-of', sub:'Cabeceamento', titulo:'Cabeceamento à baliza', prio:true, dif:'Médio', momento:'Meio', q:true, dur:12,
  objetivo:'Atacar a bola em corrida e cabecear para baixo, à baliza.',
  atletas:'12 a 15 em 2 filas + 1 GR + treinador a lançar.', espaco:'Área + 10 m.', material:'8 a 10 bolas, 1 baliza móvel.',
  descricao:'O treinador lança à mão da lateral da pequena área. O atleta sai da fila, ataca a bola e cabeceia para o chão, para a baliza. Depois troca de lado.',
  pontos:['Correr para a bola, não esperar por ela.','Cabecear de cima para baixo (bola a bater no chão antes do GR).','Saltar a um pé, braços a ajudar.'],
  progressao:'Cruzamento com o pé do ala; depois com um defensor passivo.',
  view:{ v:'Q', c:true, box:[-3, 2, 34, 33] },
  els:[P('g', 1.2, 17, 'GR'), P('w', 4.5, 30, 'T'), B(1.6, 32.5, 3),
    P('o', 20, 13), P('o', 22.8, 13), P('o', 25.6, 13), P('o', 20, 22), P('o', 22.8, 22), P('o', 25.6, 22),
    ru(20, 22, 8.2, 19.2, { k:1.5 }), pa(4.5, 30, 7, 19.5, { k:-4, s:2.2, e:0.6 }), pa(6.8, 18.6, 0.8, 15.5, { s:0.4, e:0.2 }),
    T(8, 33.5, 'lança à mão', 'start'), T(7, 25, 'cabeceia para baixo', 'start'), T(23, 9.8, '2 filas')] },

// ================= 3. TÉCNICA DEFENSIVA =================
{ id:'td-encaminhar', cat:'tec-def', sub:'Posição defensiva', titulo:'Encaminhar para fora', dif:'Fácil', momento:'Início ou meio', q:true, dur:12,
  objetivo:'Posição de lado, distância certa e levar o atacante para a linha lateral.',
  atletas:'2 estações de 12 a 15, em pares que entram à vez.', espaco:'4 corredores de 8×20 m.', material:'4 bolas, cones.',
  descricao:'O atacante conduz para passar a linha do fundo do corredor. O defensor não pode roubar na 1.ª série: só acompanha, de lado, a 1 a 2 m, e encosta-o à linha. Na 2.ª série já pode desarmar.',
  pontos:['Pés desalinhados, um à frente do outro, joelhos fletidos.','Olhar para a bola, não para as fintas do corpo.','Fechar o lado de dentro, deixar só o de fora.'],
  progressao:'Corredor mais largo (12 m); o atacante marca numa minibaliza.',
  view:{ v:'Qf', nogoal:true },
  els:[...[1, 9.5, 18, 26.5].flatMap((y0, i) => {
      const e = [A(8, y0, 22, 7.5), P('o', 4.6, y0 + 2.5, '', sm), P('o', 1.8, y0 + 2.5, '', sm), P('b', 4.6, y0 + 5.4, '', sm), P('b', 1.8, y0 + 5.4, '', sm)];
      if(i === 0) e.push(P('o', 11, y0 + 4, 'A', 1.5), P('b', 15.5, y0 + 5.2, 'D', 1.5), B(12.8, y0 + 4.9), dr(11, y0 + 4, 28.5, y0 + 1, { k:1.5, s:2, e:0.5 }), ru(15.5, y0 + 5.2, 26, y0 + 3, { k:1, s:1.9, e:0.5 }));
      else e.push(P('o', 12 + i*2, y0 + 3.5, 'A', 1.5), P('b', 16 + i*2, y0 + 4.5, 'D', 1.5));
      return e; }),
    T(30.6, 35, 'linha final', 'end'), T(20.5, 7.9, 'encosta à linha', 'middle', 1.2)] },

{ id:'td-desarme', cat:'tec-def', sub:'Desarme', titulo:'Roubar e sair', dif:'Médio', momento:'Meio', q:true, dur:12,
  objetivo:'Escolher o momento do desarme e sair com a bola.',
  atletas:'2 estações de 12 a 15; 2 quadrados por estação, 1x1 à vez.', espaco:'4 quadrados de 10×10 m.', material:'4 bolas, cones.',
  descricao:'O atacante tem de manter a bola 15 segundos. O defensor tenta desarmar e sair a conduzir por qualquer lado do quadrado. Ponto para quem conseguir.',
  pontos:['Desarmar quando a bola se afasta do pé do atacante.','Não saltar para a bola: ficar de pé.','Depois de roubar, proteger e sair logo.'],
  progressao:'2x2 no mesmo quadrado (15×15 m).',
  view:{ v:'Qf', nogoal:true },
  els:[...[[8, 3], [28, 3], [8, 20], [28, 20]].flatMap(([x, y], i) => {
      const e = [A(x, y, 11, 11), P('o', x - 2.4, y + 3, '', sm), P('o', x - 2.4, y + 5.8, '', sm), P('b', x - 2.4, y + 8.6, '', sm), P('b', x - 5.2, y + 8.6, '', sm),
        P('o', x + 5, y + 6, 'A', 1.5), P('b', x + 7.5, y + 4, 'D', 1.5), B(x + 6, y + 7.8)];
      if(i === 0) e.push(ru(x + 7.5, y + 4, x + 6.5, y + 7, { s:1.8, e:0.8 }), dr(x + 6.8, y + 8.6, x + 13.5, y + 10.5, { k:-1, s:0.8, e:0.2 }));
      return e; }),
    T(21.5, 17, 'rouba e sai'), T(13.5, 1.3, 'mantém 15 s')] },

{ id:'td-intercecao', cat:'tec-def', sub:'Interceção', titulo:'Cortar o passe', dif:'Médio', momento:'Meio', q:true, dur:15,
  objetivo:'Ler a linha de passe e antecipar.',
  atletas:'2 estações de 12 a 14: 4 atacantes de cada lado e 2 a 3 defensores no meio, a rodar.', espaco:'3 zonas de 15×10 m (total 15×30 m).', material:'3 bolas por estação, coletes, cones.',
  descricao:'Os atacantes de uma ponta tentam passar para a outra ponta pelo meio, rasteiro. Os defensores no meio tentam intercetar. Quem interceta troca com quem fez o passe.',
  pontos:['Ver bola e adversário ao mesmo tempo.','Sair à bola quando o passador baixa a cabeça para bater.','Intercetar e jogar logo (não só cortar).'],
  progressao:'1 atacante pode entrar no meio para receber (aumenta a dificuldade dos defensores).',
  view:{ v:'Qf', nogoal:true },
  els:[...[1.5, 18.5].flatMap((y0, i) => {
      const e = [A(3, y0, 30, 14), L(13, y0, 13, y0 + 14), L(23, y0, 23, y0 + 14),
        P('o', 6, y0 + 3.5), P('o', 9.5, y0 + 6), P('o', 6, y0 + 10.5), P('o', 10, y0 + 11.5),
        P('o', 30, y0 + 3), P('o', 26.5, y0 + 7), P('o', 30, y0 + 11), P('o', 26.5, y0 + 12),
        P('b', 17, y0 + 4.5), P('b', 19.5, y0 + 9.5)];
      if(i === 0) e.push(B(11.6, y0 + 6), pa(9.5, y0 + 6, 26.5, y0 + 7, { faint:true }), ru(19.5, y0 + 9.5, 18.2, y0 + 7.4, { s:2.3, e:0.2 }));
      return e; }),
    T(8, 17.1, 'zona A'), T(18, 17.1, 'meio'), T(28, 17.1, 'zona B'), T(44, 9, 'interceta e', 'middle'), T(44, 11, 'troca com quem passou', 'middle', 1.25)] },

{ id:'td-afastar-cabeca', cat:'tec-def', sub:'Cabeceamento defensivo', titulo:'Afastar alto e longe', prio:true, dif:'Fácil', momento:'Início ou meio', q:true, dur:12,
  objetivo:'Cabecear de baixo da bola, para cima e para longe.',
  atletas:'6 grupos de 5: 1 lançador, 3 a cabecear, 1 apanha.', espaco:'6 corredores de 10×25 m.', material:'6 bolas, cones.',
  descricao:'O lançador atira alto à mão. O defensor cabeceia por cima de uma linha de cones a 10 m, para o colega no fundo. Fases de 3 min: parado, passo atrás e salto, salto com meia volta para o lado.',
  pontos:['Bater na parte de baixo da bola com a testa.','Saltar a 1 pé, no ponto mais alto.','Para longe e para fora, nunca para o meio.'],
  progressao:'Um atacante passivo a encostar o ombro; depois bola batida com o pé.',
  view:{ v:'Qf', nogoal:true },
  els:[...[1, 27].flatMap(x0 => [0.5, 12, 23.5].flatMap((y0, i) => {
      const y = y0 + 5, e = [A(x0, y0, 25, 10, true), P('y', x0 + 1.8, y, 'L', 1.5), P('b', x0 + 7, y, '', 1.5), P('b', x0 + 7, y - 3, '', sm), P('b', x0 + 7, y + 3, '', sm),
        { t:'cones', pts:[[x0 + 15, y0 + 2], [x0 + 15, y0 + 5], [x0 + 15, y0 + 8]] }, P('o', x0 + 23, y, '', 1.5)];
      if(x0 === 1 && i === 0) e.push(pa(x0 + 1.8, y, x0 + 7, y, { k:-2.5, s:1.9, e:1.9 }), pa(x0 + 7, y, x0 + 23, y, { k:-4, s:1.9, e:1.9 }));
      return e; })),
    T(13, 0, 'por cima dos cones, para o colega', 'middle', 1.25)] },

{ id:'td-cruzamento-2x2', cat:'tec-def', sub:'Cabeceamento defensivo', titulo:'Defender o cruzamento 2x2 + GR', prio:true, dif:'Difícil', momento:'Meio', q:false, qNota:'Em 1/4 dá com a baliza móvel a meio da linha de 50 m.', dur:15,
  objetivo:'Posição do corpo na área: ver a bola e o atacante, e atacar a bola primeiro.',
  atletas:'12 a 15: 2 DC + GR a defender, 2 atacantes, 2 alas a cruzar (rodam).', espaco:'1/2 campo (área + corredores).', material:'8 a 10 bolas, 1 baliza móvel, 2 minibalizas (para o contra-ataque).',
  descricao:'O ala conduz até à linha e cruza, de um lado e depois do outro. 2 defensores contra 2 atacantes, que atacam o 1.º e o 2.º poste. Se a defesa afasta ou o GR agarra, joga logo para uma das 2 minibalizas no meio-campo. Séries de 6 cruzamentos e troca.',
  pontos:['Corpo aberto: ver a bola e o atacante sem rodar a cabeça.','Ficar entre o atacante e a baliza, um pouco à frente dele.','Atacar a bola com decisão, gritar “minha”.','Depois de afastar, sair todos para a frente.'],
  progressao:'3x3; depois cruzamento sem aviso de lado.',
  view:{ v:'M' },
  els:[Z(24.84, 0.3, 18.32, 5.2), K(56, 22), K(56, 34), K(12, 22), K(12, 34), B(62, 40, 3), B(3.5, 40, 3),
    dr(62, 36, 62.5, 15), pa(62.5, 13, 35, 6.5, { k:-5, s:2.6, e:1.2 }), ru(37, 20, 37.5, 7.5), ru(27, 19, 30.5, 8.5),
    pa(29, 11, 20, 50, { faint:true, k:9, e:1.8 }), MB(20, 51.4, 'n'), MB(48, 51.4, 'n'),
    P('g', 34, 1.9, 'GR'), P('b', 36.2, 10, 'DC'), P('b', 29, 11, 'DC'), P('o', 37, 20, 'A'), P('o', 27, 19, 'A'), P('o', 62, 36, 'ALA'), P('o', 6, 36, 'ALA'),
    T(44, 3.6, '1.º poste', 'start'), T(24, 3.6, '2.º poste', 'end'), T(64, 11, 'cruza', 'end'), T(21, 25, 'afasta e sai'), T(34, 48.5, 'minibalizas no meio-campo'), T(6, 31, 'espera a vez')] },

{ id:'td-marcacao-par', cat:'tec-def', sub:'Marcação', titulo:'Jogo com marcação ao par', dif:'Médio', momento:'Meio ou fim', q:true, dur:15,
  objetivo:'Marcar um adversário de perto, ficar do lado da baliza.',
  atletas:'2 jogos de 6x6 (um por treinador). Cada atleta tem um par fixo na outra equipa.', espaco:'2 campos de 25×35 m.',
  material:'2 bolas, coletes de 2 cores, campo A com as 2 balizas móveis (GR numa, a outra sem GR), campo B com as 2 minibalizas.',
  descricao:'Jogo normal, mas cada atleta só pode desarmar e marcar o seu par. Se o par marca golo, o defensor faz 5 abdominais (ou outra regra leve).',
  pontos:['Posição entre o par e a baliza.','Distância: perto quando o par está perto da bola, mais solto longe dela.','Nunca perder o par de vista quando a bola muda de lado.'],
  progressao:'Marcação livre, mas com chamada de quem fica com quem.',
  view:{ v:'Qf', nogoal:true },
  els:[A(0.5, 0.5, 25, 33, true), A(27, 0.5, 25, 33, true), G(1, 17, 'e', 5), G(25, 17, 'w', 5), MB(27.5, 17, 'e'), MB(51.5, 17, 'w'), P('g', 2.6, 17, 'GR'),
    ...[[8, 7], [10, 23], [14, 13], [18, 27], [19, 6]].flatMap(([x, y]) => [L(x, y, x - 2.6, y + 1.4), P('o', x, y), P('b', x - 2.6, y + 1.4)]),
    ...[[34, 8], [36, 22], [42, 14], [46, 26], [46, 6]].flatMap(([x, y]) => [L(x, y, x - 2.6, y + 1.4), P('o', x, y), P('b', x - 2.6, y + 1.4)]),
    B(16.3, 13), T(13, 33, 'cada um com o seu par'), T(39.5, 33, 'B · minibalizas')] },

{ id:'td-cobertura', cat:'tec-def', sub:'Cobertura', titulo:'2x2 com cobertura', dif:'Médio', momento:'Meio', q:true, dur:15,
  objetivo:'1.º defensor pressiona, 2.º faz cobertura em ângulo.',
  atletas:'2 estações de 12 a 15, em grupos de 4 que entram à vez.', espaco:'2 campos de 20×25 m.', material:'6 bolas, 2 minibalizas (campo A) e portas de cones (campo B).',
  descricao:'2 atacantes contra 2 defensores. Os atacantes marcam numa de 2 minibalizas/portas. O defensor mais perto da bola pressiona; o outro fica atrás, na diagonal, pronto a ajudar. Trocam de papel quando a bola muda de jogador.',
  pontos:['Cobertura a 3 a 5 m, na diagonal, não em linha.','Comunicar: “vai!”, “estou aqui!”.','Trocar de função rápido quando a bola passa.'],
  progressao:'3x3 com 3 portas; depois 3x2 (inferioridade).',
  view:{ v:'Qf', nogoal:true },
  els:[...[[1, 'A'], [28, 'B']].flatMap(([x0, n]) => {
      const e = [A(x0, 5, 24, 22), ...(n === 'A' ? [MB(x0 + 24, 10.5, 'w'), MB(x0 + 24, 21.5, 'w')] : [GT(x0 + 24, 10.5, 3, true), GT(x0 + 24, 21.5, 3, true)]),
        P('o', x0 + 6, 11, 'A', 1.6), P('o', x0 + 6, 21, 'A', 1.6), P('b', x0 + 11.5, 12.5, 'D1', 1.6), P('b', x0 + 15.5, 17.5, 'D2', 1.6),
        P('o', x0 + 2, 30, '', sm), P('o', x0 + 4.8, 30, '', sm), P('b', x0 + 7.6, 30, '', sm), P('b', x0 + 10.4, 30, '', sm), T(x0 + 12, 2.6, n === 'A' ? 'A · minibalizas' : 'B · portas')];
      if(n === 'A') e.push(B(x0 + 7.8, 11.8), ru(x0 + 11.5, 12.5, x0 + 9, 11.8, { s:1.9, e:1.2 }), ru(x0 + 15.5, 17.5, x0 + 13.5, 15.8, { s:1.9, e:0.4 }), T(x0 + 12, 9, 'pressiona'), T(x0 + 18.5, 21.4, 'cobertura'));
      return e; })] },

// ================= 4. RONDOS E POSSE =================
{ id:'ro-5x2', cat:'rondos', titulo:'Rondo 5x2', dif:'Fácil', momento:'Início', q:true, dur:12,
  objetivo:'Passe rápido, apoios ao portador, pressão a dois.',
  atletas:'4 rondos de 7 (5 fora, 2 dentro). 2 por treinador.', espaco:'4 quadrados de 12×12 m.', material:'4 bolas (+2 de reserva), 16 cones, coletes.',
  descricao:'5 por fora passam a bola; 2 no meio tentam tocar-lhe. Quem perde a bola entra para o meio. Passe entre as pernas dos 2 do meio vale ponto.',
  pontos:['Sempre 2 apoios ao lado do portador.','Máximo 2 toques.','Os 2 do meio pressionam juntos: um vai à bola, o outro corta o passe por dentro.'],
  progressao:'1 toque; quadrado menor (10×10 m).',
  view:{ v:'Qf', nogoal:true },
  els:[...rondo(5, 4, 12, true), ...rondo(25, 4, 12), ...rondo(5, 20.5, 12), ...rondo(25, 20.5, 12), T(46, 17.5, 'perde a bola,'), T(46, 19.5, 'vai para o meio')] },

{ id:'ro-4x4-jokers', cat:'rondos', titulo:'Posse 4x4 + 3 jokers', dif:'Médio', momento:'Meio', q:true, dur:15,
  objetivo:'Manter a bola com superioridade, ocupar o espaço, desmarcar.',
  atletas:'2 jogos de 11 (4x4 + 3 jokers que jogam com quem tem a bola).', espaco:'2 quadrados de 25×25 m.', material:'2 bolas por quadrado, coletes de 3 cores.',
  descricao:'Quem tem a bola joga com os 3 jokers (7x4). 8 passes seguidos = 1 ponto. Os jokers jogam a 1 ou 2 toques. Troca os jokers a cada série. Duração: 4 x 3 min.',
  pontos:['Abrir o campo: largura e profundidade.','Desmarcar para fora da sombra do adversário.','Ao perder, pressionar logo (5 segundos).'],
  progressao:'Jokers só nas linhas laterais; 2 jokers em vez de 3.',
  view:{ v:'Qf', nogoal:true },
  els:[...[1, 27].flatMap((x0, i) => {
      const e = [A(x0, 4.5, 24.5, 24.5), P('o', x0 + 4, 9), P('o', x0 + 20, 8), P('o', x0 + 6, 24), P('o', x0 + 19, 23),
        P('b', x0 + 9, 13), P('b', x0 + 15, 11), P('b', x0 + 11, 20), P('b', x0 + 16, 18), P('y', x0 + 12.5, 7, 'J'), P('y', x0 + 2.5, 16.5, 'J'), P('y', x0 + 22, 16, 'J')];
      if(i === 0) e.push(B(x0 + 6, 9.5), pa(x0 + 4, 9, x0 + 12.5, 7, { n:1 }), pa(x0 + 12.5, 7, x0 + 22, 16, { n:2 }), pa(x0 + 22, 16, x0 + 19, 23, { n:3 }), ru(x0 + 6, 24, x0 + 12, 26.5, { e:0.4 }));
      return e; }),
    T(13.2, 32.5, '8 passes = 1 ponto'), T(39.5, 32.5, 'J joga com quem tem a bola')] },

{ id:'ro-4x2-saida', cat:'rondos', titulo:'Rondo 4x2 com saída', dif:'Médio', momento:'Meio', q:true, dur:12,
  objetivo:'Posse sob pressão e saída rápida após roubo.',
  atletas:'4 grupos de 6 a 7 (2 rondos por treinador).', espaco:'Quadrado 10×10 m + porta de cones a 10 m.', material:'4 bolas, cones, coletes.',
  descricao:'4 por fora, 2 dentro. Se os 2 do meio roubam, saem a conduzir pela porta de cones e marcam ponto; os 4 tentam recuperar nesse percurso.',
  pontos:['Quem tem a bola vê 2 linhas de passe.','Os do meio comunicam quem pressiona.','Na saída: primeiro passe para a frente.'],
  progressao:'3 dentro (4x3) num quadrado de 14×14 m.',
  view:{ v:'Qf', nogoal:true },
  els:[...[[2, 2.5], [2, 19.5], [28, 2.5], [28, 19.5]].flatMap(([x, y], i) => {
      const e = [A(x, y, 10, 10), GT(x + 20, y + 5, 3.5, true), P('o', x + 5, y - 0.2, '', 1.5), P('o', x + 10.2, y + 5, '', 1.5), P('o', x + 5, y + 10.2, '', 1.5), P('o', x - 0.2, y + 5, '', 1.5),
        P('b', x + 3.8, y + 4.2, '', 1.5), P('b', x + 7, y + 6.3, '', 1.5)];
      if(i === 0) e.push(dr(x + 7, y + 6.3, x + 20, y + 5, { s:1.8, e:0.4 }), ru(x + 10.2, y + 5, x + 15, y + 2.5, { s:1.8, e:0.3 }), T(x + 15, y + 9.6, 'rouba e sai'));
      return e; })] },

{ id:'ro-6x6-zonas', cat:'rondos', titulo:'Posse 6x6 + 2 com mudança de zona', dif:'Difícil', momento:'Meio', q:true, dur:15,
  objetivo:'Circular a bola para o lado livre (base da saída de bola).',
  atletas:'14 por jogo (6x6 + 2 jokers); a outra metade noutra estação ou 2 jogos.', espaco:'40×25 m dividido em 2 zonas de 20×25 m.', material:'3 bolas, coletes de 3 cores, cones.',
  descricao:'5 passes numa zona e passe para um colega na outra zona = 1 ponto. A equipa defende com todos.',
  pontos:['Quem está do lado da bola dá apoio curto; quem está longe abre-se.','Mudar de zona quando o adversário fecha um lado.','Passe longo rasteiro e tenso.'],
  progressao:'A mudança de zona só conta com passe pelo ar; menos toques.',
  view:{ v:'Qf', nogoal:true },
  els:[A(5, 4.5, 42, 25), L(26, 4.5, 26, 29.5),
    P('o', 9, 9), P('o', 14, 7), P('o', 20, 12), P('o', 11, 22), P('o', 35, 15), P('o', 41, 24),
    P('b', 13, 13), P('b', 17, 18), P('b', 9, 15.5), P('b', 22, 22), P('b', 33, 22), P('b', 40, 10),
    P('y', 26, 7.5, 'J'), P('y', 26, 26.5, 'J'), B(10.6, 9.8),
    pa(9, 9, 14, 7, { n:1 }), pa(14, 7, 20, 12, { n:2 }), pa(20, 12, 11, 22, { faint:true }), pa(20, 12, 35, 15, { n:5, k:-1 }),
    T(15.5, 3, 'zona 1'), T(36.5, 3, 'zona 2'), T(26, 33, '5 passes + mudar de zona = 1 ponto')] },

// ================= 5. ORGANIZAÇÃO OFENSIVA =================
{ id:'oo-padroes-saida', cat:'org-of', titulo:'Padrões de saída sem oposição', prio:true, dif:'Fácil', momento:'Meio', q:false, qNota:'Em 1/4 dá com um só grupo, em largura reduzida.', dur:12,
  objetivo:'Cada um saber onde se colocar quando o GR tem a bola.',
  atletas:'2 grupos de 7: GR + 4 defesas + MDC + MC. Os restantes noutra estação.', espaco:'1/2 campo.', material:'6 bolas, 1 baliza móvel (ou a baliza do campo), 3 portas de cones na linha do meio-campo.',
  descricao:'O GR repõe curto. Os DC abrem até às linhas da área, os laterais sobem até à linha do MDC, o MDC baixa entre os DC. Treina 3 caminhos fixos até uma porta: (1) GR → DC → lateral → MC; (2) GR → DC → MDC → outro DC → lateral; (3) GR → MDC → MC. O treinador diz o número antes de repor.',
  pontos:['DC bem abertos, corpo virado para o campo.','Receber com o pé de fora (o mais longe da pressão).','Passe para o pé de fora do colega.','Sem medo: errar aqui é parte do treino.'],
  progressao:'Acrescentar 2 pressionantes passivos; depois a saída contra pressão 7x5.',
  view:{ v:'Mf' },
  els:[GT(12, 1, 4), GT(34, 1, 4), GT(56, 1, 4), B(41, 51.6, 3),
    pa(34, 50.5, 52, 45, { n:1 }), pa(52, 45, 63, 33, { n:2 }), pa(63, 33, 47, 22, { n:3 }), dr(47, 22, 55, 3.5, { k:-2 }),
    ru(20, 47, 16, 45.5, { s:0, e:2.4, faint:true }), ru(48, 47, 52, 45.5, { s:0, e:2.4, faint:true }),
    P('g', 34, 50.5, 'GR'), P('b', 16, 45.5, 'DC'), P('b', 52, 45, 'DC'), P('b', 5, 33, 'LE'), P('b', 63, 33, 'LD'), P('b', 34, 38, 'MDC'), P('b', 47, 22, 'MC'),
    T(34, 4.8, '3 portas no meio-campo'), T(16, 40.5, 'DC abrem'), T(10, 26, 'caminho 1 no desenho', 'start'), T(10, 28.2, '(2 e 3 noutras séries)', 'start', 1.25)] },

{ id:'oo-saida-7x5', cat:'org-of', titulo:'Sair a jogar contra pressão 7x5', prio:true, dif:'Difícil', momento:'Meio', q:false, dur:20,
  objetivo:'Sair a jogar com superioridade e decidir quando jogar longo.',
  atletas:'GR + 4 defesas + MDC + MC (azul) contra PL, MO, 2 alas e 1 MC (laranja). 12 em campo, suplentes rodam.', espaco:'1/2 campo.',
  material:'8 bolas, baliza do campo, 2 minibalizas + 1 porta de cones na linha do meio-campo, coletes.',
  descricao:'Cada jogada começa no GR. A equipa azul marca ponto ao passar a bola controlada por uma minibaliza ou pela porta no meio-campo. Se a equipa laranja rouba, ataca a baliza. Ao fim de cada série troca quem pressiona. No desenho: atrair a pressão à direita (1, 2) e sair pela esquerda (3, 4). Duração: 4 x 4 min.',
  pontos:['Se não há passe seguro, o GR ou o DC joga longo para o ala (sem drama).','Atrair a pressão de um lado e sair pelo outro.','MDC sempre disponível entre os 2 pressionantes.','Ao perder: todos a recuperar atrás da linha da bola.'],
  progressao:'7x6; limitar a 2 toques os defesas.',
  view:{ v:'Mf' },
  els:[MB(12, 0.2, 's'), MB(56, 0.2, 's'), K(32, 0.8), K(36, 0.8), B(41, 51.6, 3),
    pa(34, 50.5, 48, 44, { n:1 }), pa(48, 44, 34, 36.5, { n:2 }), pa(34, 36.5, 20, 44, { n:3 }), ru(5, 33, 5, 22), pa(20, 44, 5, 22, { n:4, k:-2 }), dr(5, 22, 8, 7),
    ru(30, 41.5, 45.5, 44.5, { k:2, e:2.8 }), ru(58, 30, 62, 31.5, { e:2.6 }),
    P('g', 34, 50.5, 'GR'), P('b', 20, 44, 'DC'), P('b', 48, 44, 'DC'), P('b', 5, 33, 'LE'), P('b', 63, 33, 'LD'), P('b', 34, 36.5, 'MDC'), P('b', 42, 23, 'MC'),
    P('o', 30, 41.5, 'PL'), P('o', 31, 30.5, 'MO'), P('o', 14, 29, 'ALA'), P('o', 58, 30, 'ALA'), P('o', 46, 18, 'MC'),
    T(34, 4.5, 'meio-campo: passar por uma porta = ponto'), T(26, 47, 'PL pressiona'), T(10, 16, 'sai pelo lado livre', 'start')] },

{ id:'oo-corredor', cat:'org-of', titulo:'Ataque pelo corredor até ao cruzamento', dif:'Médio', momento:'Meio', q:false, qNota:'Em 1/4 dá com a baliza móvel a meio da linha de 50 m.', dur:15,
  objetivo:'Combinação lateral + ala + MC para chegar à linha e cruzar.',
  atletas:'3 atacantes de corredor (lateral, ala, MC) + PL e MO na área contra 2 defensores + GR. 12 a 15 por estação, a rodar.', espaco:'1/2 campo (corredor lateral + área).', material:'8 a 10 bolas, 1 baliza móvel, cones.',
  descricao:'O MC abre no lateral. O ala recebe e escolhe: tabela com o MC, ou passe para o lateral que passa por fora (sobreposição). Quem chega à linha cruza para PL e MO, contra 2 defensores. Alterna os lados.',
  pontos:['O ala recebe de lado, a ver o campo.','A sobreposição é feita em velocidade e por fora.','Na área: um ao 1.º poste, outro ao 2.º, ninguém parado.'],
  progressao:'Um defensor no corredor contra o ala (2x1 no corredor).',
  view:{ v:'M' },
  els:[B(44, 45, 3),
    pa(44, 41, 58, 43, { n:1 }), pa(58, 43, 58, 27, { n:2 }), ru(58, 43, 65, 13, { k:3.5, s:2.4, e:2.3 }), pa(58, 27, 65, 13.5, { n:3, e:2.4 }), pa(65, 11.5, 39, 4.5, { k:-4, s:2.4, e:0.6, n:4 }),
    ru(37, 22, 39.5, 7.5), ru(28, 24, 28, 8),
    P('g', 34, 1.9, 'GR'), P('b', 37, 10, 'DC'), P('b', 30, 11.5, 'DC'),
    P('o', 44, 41, 'MC'), P('o', 58, 43, 'LAT'), P('o', 58, 27, 'ALA'), P('o', 37, 22, 'PL'), P('o', 28, 24, 'MO'),
    T(66.5, 24, 'sobreposição', 'end'), T(34, 30, 'ou tabela com o MC'), T(50, 48.5, 'MC abre no lateral')] },

{ id:'oo-ataque-8x6', cat:'org-of', titulo:'Ataque 8x6 à baliza', dif:'Difícil', momento:'Meio ou fim', q:false, dur:20,
  objetivo:'Atacar com o sistema: largura dos alas, apoio do MC e MO entre linhas, PL a fixar centrais.',
  atletas:'8 atacantes (2 laterais, MDC, MC, MO, 2 alas, PL) contra 4 defesas + MDC + MC + GR. Total 15; o resto noutra estação ou a entrar por série.', espaco:'1/2 campo.',
  material:'8 bolas, baliza do campo, 2 minibalizas no meio-campo (para a defesa contra-atacar), coletes.',
  descricao:'Cada ataque começa com o treinador a passar ao MDC atacante no meio-campo. Ataque livre até rematar ou perder. Se a defesa recupera, contra-ataca para as minibalizas. Golo de cruzamento vale 2.',
  pontos:['Alas bem abertos (perto da linha lateral).','Variar o corredor se o lado está fechado.','Laterais sobem só um de cada vez.','MDC fica para trás como segurança.'],
  progressao:'8x7; depois 8x8.',
  view:{ v:'M' },
  els:[MB(20, 51.4, 'n'), MB(48, 51.4, 'n'), B(28, 51, 3),
    pa(34, 50, 34, 42, { n:1, s:2.4 }), pa(34, 42, 58, 33, { n:2 }), pa(58, 33, 63, 18, { n:3 }), dr(63, 18, 64, 9), pa(64, 8, 36, 5, { k:-4, s:2.4, e:0.6, faint:true }),
    ru(34, 13, 36, 7.5, { faint:true }),
    P('g', 34, 1.9, 'GR'), P('b', 18, 10, 'DE'), P('b', 28, 9, 'DC'), P('b', 40, 9, 'DC'), P('b', 50, 10, 'DD'), P('b', 34, 19, 'MDC'), P('b', 25, 21, 'MC'),
    P('o', 6, 32, 'LE'), P('o', 58, 33, 'LD'), P('o', 34, 42, 'MDC'), P('o', 25, 30, 'MC'), P('o', 40, 25, 'MO'), P('o', 5, 15, 'ALA'), P('o', 63, 18, 'ALA'), P('o', 34, 13, 'PL'),
    P('w', 34, 50, 'T'), T(34, 46.6, 'treinador inicia'), T(13, 46, 'defesa contra-ataca', 'middle'), T(50, 3.2, 'golo de cruzamento = 2', 'start', 1.3)] },

// ================= 6. ORGANIZAÇÃO DEFENSIVA =================
{ id:'od-linha-4', cat:'org-def', titulo:'Deslizamentos da linha de 4', dif:'Fácil', momento:'Meio', q:false, qNota:'Em 1/4 dá, rodando o campo (largura de 50 m).', dur:12,
  objetivo:'Linha de 4 + MDC a deslizar junta conforme a bola.',
  atletas:'4 defesas + MDC + GR a defender; 6 apoios a circular a bola à frente. 12 por estação.', espaco:'1/2 campo (largura toda).', material:'3 bolas, cones a marcar 4 corredores.',
  descricao:'Os apoios passam a bola de um lado para o outro, devagar, à mão ou com o pé. A linha desliza: o defesa do lado da bola sai, os outros fecham por dentro. Quando o apoio vira de costas, a linha sobe 5 m; quando tem a bola de frente e sem pressão, a linha baixa.',
  pontos:['Distância entre defesas de 8 a 10 m.','Sempre um defesa a sair e os outros a cobrir.','Falar o tempo todo (o GR e o DC comandam).'],
  progressao:'Os apoios podem passar à linha atacante (2 avançados) e rematar.',
  view:{ v:'M' },
  els:[L(17, 0, 17, 52.5), L(34, 0, 34, 16), L(34, 26, 34, 52.5), L(51, 0, 51, 52.5), K(17, 30), K(34, 30), K(51, 30),
    pa(42, 37, 56, 35, { n:1 }), B(55, 32.5),
    ru(24, 15, 29, 15, { s:2.3, e:2.3, faint:true }), ru(33, 14, 38, 14, { s:2.3, e:2.3, faint:true }), ru(42, 14, 47, 14, { s:2.3, e:2.3, faint:true }), ru(52, 15, 57, 21, { s:2.3, e:2.3 }),
    P('g', 34, 2, 'GR'), P('b', 29, 15, 'DE'), P('b', 38, 14, 'DC'), P('b', 47, 14, 'DC'), P('b', 57, 21, 'DD'), P('b', 44, 23, 'MDC'),
    P('y', 6, 33), P('y', 18, 37), P('y', 30, 38.5), P('y', 42, 37), P('y', 56, 35), P('y', 64, 31),
    T(34, 46, 'apoios circulam a bola'), T(60, 26, 'sai', 'middle'), T(30, 9, 'fecham por dentro')] },

{ id:'od-defender-area', cat:'org-def', titulo:'Defender a área a cruzamentos 6x5', prio:true, dif:'Difícil', momento:'Meio', q:false, dur:15,
  objetivo:'Organização coletiva quando a bola vem de cruzamento.',
  atletas:'GR + 4 defesas + MDC contra 3 atacantes na área + 2 alas a cruzar. 12 a 14, rodando os atacantes.', espaco:'1/2 campo.', material:'10 bolas, baliza do campo, 2 minibalizas no meio-campo.',
  descricao:'O ala recebe e cruza (1 cruzamento de cada lado, alternado). Os defesas ocupam: DC no 1.º poste, DC no meio, lateral do lado contrário no 2.º poste, MDC na zona do penálti. A defesa que afasta sai para as minibalizas. 3 séries de 8 cruzamentos.',
  pontos:['Primeiro proteger a zona à frente da baliza, depois o homem.','Ver a bola e o atacante; nunca de costas para a bola.','O GR decide e grita: “minha!” ou “fora!”.','Depois de afastar, linha sobe toda para fora da área.'],
  progressao:'4 atacantes; o ala pode cruzar recuado ou passar atrás.',
  view:{ v:'M' },
  els:[MB(20, 51.4, 'n'), MB(48, 51.4, 'n'), B(64, 26, 3),
    dr(62, 22, 63.5, 11), pa(63.5, 9, 41, 4, { k:-3, s:2.4, e:2.4 }), ru(37, 17.5, 38.5, 11, { faint:true }), ru(28, 18, 28, 11.5, { faint:true }),
    P('g', 34, 2, 'GR'), P('b', 41, 5.5, 'DC'), P('b', 34.5, 7, 'DC'), P('b', 27.5, 6, 'LE'), P('b', 34, 12.5, 'MDC'), P('b', 54, 15, 'LD'),
    P('o', 37, 17.5, 'A'), P('o', 28, 18, 'A'), P('o', 45, 18.5, 'A'), P('o', 62, 22, 'ALA'), P('o', 6, 22, 'ALA'),
    T(45, 4, '1.º poste', 'start'), T(23, 4, '2.º poste', 'end'), T(23, 13, 'penálti', 'end'), T(34, 48.5, 'afasta e sai para as minibalizas')] },

{ id:'od-pressao-alta', cat:'org-def', titulo:'Pressão à saída do adversário', dif:'Difícil', momento:'Meio', q:false, dur:15,
  objetivo:'Pressionar juntos e fechar o lado da bola.',
  atletas:'Igual à saída contra pressão 7x5, mas o foco do treinador é a equipa que pressiona (PL, MO, 2 alas, MC).', espaco:'1/2 campo.', material:'8 bolas, baliza do campo, 2 minibalizas + 1 porta, coletes.',
  descricao:'Quando o GR passa a um DC, o PL pressiona por fora (encostando a bola para a linha), o ala desse lado salta ao lateral, o MO fecha o MDC. Roubar e marcar em 10 segundos vale 3.',
  pontos:['O sinal para pressionar é o passe do GR para o DC.','O PL nunca deixa o passe para o outro DC fazer-se por dentro.','Pressionar juntos ou não pressionar.'],
  progressao:'A equipa que sai pode jogar longo; a pressão tem de recuperar em bloco.',
  view:{ v:'Mf' },
  els:[MB(12, 0.2, 's'), MB(56, 0.2, 's'), K(32, 0.8), K(36, 0.8),
    pa(34, 50.5, 48, 44, { n:1 }), ru(39, 39.5, 45.6, 42, { k:-1.5, e:2.4 }), ru(58, 26, 62, 31, { e:2.6 }), ru(31, 30, 33, 34.4, { e:2.4 }), ru(42, 20, 44, 26, { faint:true }),
    P('g', 34, 50.5, 'GR'), P('b', 20, 44, 'DC'), P('b', 48, 44, 'DC'), P('b', 5, 33, 'LE'), P('b', 63, 33, 'LD'), P('b', 34, 37, 'MDC'), P('b', 40, 28, 'MC'),
    P('o', 39, 39.5, 'PL'), P('o', 31, 30, 'MO'), P('o', 12, 26, 'ALA'), P('o', 58, 26, 'ALA'), P('o', 42, 20, 'MC'),
    T(34, 4.5, 'roubar e marcar em 10 s = 3'), T(25, 50, 'PL fecha o passe por dentro', 'end', 1.35), T(66, 22, 'ala salta ao lateral', 'end'), T(22, 33.5, 'MO fecha o MDC', 'end')] },

{ id:'od-bloco-3-zonas', cat:'org-def', titulo:'Bloco compacto em 3 zonas', dif:'Médio', momento:'Fim', q:false, dur:15,
  objetivo:'Equipa curta: pouca distância entre linhas.',
  atletas:'9x9 ou 10x10 + 1 GR (todos). A equipa sem GR defende 2 minibalizas.', espaco:'1/2 campo dividido em 3 zonas de 17 m.', material:'4 bolas, 1 baliza móvel, 2 minibalizas, coletes, cones.',
  descricao:'Jogo livre. Quando a equipa está a defender, os jogadores de campo têm de estar todos em só 2 zonas seguidas. Se um defensor fica na 3.ª zona, golo do adversário vale 2.',
  pontos:['Subir a linha quando a bola vai para trás.','Fechar o centro primeiro.','Os avançados também baixam.'],
  progressao:'Equipa a defender só pode usar 1 zona e meia (marca com cones).',
  view:{ v:'M' },
  els:[Z(0.5, 17.5, 67, 34.5), L(0, 17.5, 68, 17.5), L(0, 35, 68, 35), K(0, 17.5), K(68, 17.5), K(0, 35), K(68, 35), MB(20, 51.4, 'n'), MB(48, 51.4, 'n'),
    P('g', 34, 2, 'GR'), P('b', 14, 23), P('b', 26, 22), P('b', 38, 22), P('b', 50, 23), P('b', 20, 31), P('b', 32, 30), P('b', 44, 31), P('b', 28, 39), P('b', 40, 40),
    P('o', 6, 30), P('o', 62, 28), P('o', 30, 15), P('o', 40, 12), P('o', 18, 42), P('o', 34, 46), P('o', 50, 44), P('o', 58, 38), P('o', 10, 12),
    B(52.4, 43.2), pa(50, 44, 34, 46, { faint:true }), ru(28, 39, 30, 34, { faint:true }), ru(40, 40, 41, 35, { faint:true }),
    T(65.5, 9, 'zona 1', 'end'), T(65.5, 26.5, 'zona 2', 'end'), T(65.5, 44, 'zona 3', 'end'), T(34, 4.6, 'a defender: todos em 2 zonas seguidas', 'middle', 1.35)] },

// ================= 7. TRANSIÇÕES =================
{ id:'tr-5-segundos', cat:'transicoes', titulo:'Regra dos 5 segundos', dif:'Médio', momento:'Meio', q:true, dur:15,
  objetivo:'Reagir logo à perda da bola.',
  atletas:'2 jogos de 5x5 (um por treinador). O GR fica só no campo A.', espaco:'2 campos de 25×35 m.',
  material:'4 bolas, coletes, campo A com as balizas móveis (GR numa, a outra sem GR), campo B com as minibalizas.',
  descricao:'Jogo normal. Quem perde a bola e a recupera em menos de 5 segundos ganha 1 ponto (além dos golos). O treinador conta alto.',
  pontos:['O mais perto da bola pressiona logo.','Os outros fecham as linhas de passe perto.','Se não recuperar em 5 s, recuar e organizar.'],
  progressao:'Recuperar em 5 s e marcar vale golo duplo.',
  view:{ v:'Qf', nogoal:true },
  els:[A(0.5, 0.5, 25, 33, true), A(27, 0.5, 25, 33, true), G(1, 17, 'e', 5), G(25, 17, 'w', 5), MB(27.5, 17, 'e'), MB(51.5, 17, 'w'), P('g', 2.6, 17, 'GR'),
    P('b', 14, 15, ''), B(15.8, 15.6), P('o', 18, 13), P('o', 11, 21), P('o', 9, 8), P('o', 20, 25), P('b', 7, 14), P('b', 17, 7), P('b', 8, 26), P('b', 20, 20),
    ru(18, 13, 15.6, 14.3, { s:2, e:1.5 }), ru(11, 21, 11.5, 18, { s:2, e:0.3 }), ru(20, 25, 19, 21.5, { faint:true, s:2, e:0.5 }),
    P('o', 35, 10), P('o', 43, 24), P('o', 45, 12), P('o', 33, 22), P('b', 38, 16), P('b', 48, 18), P('b', 40, 28), P('b', 31, 6), P('w', 26.2, 3, 'T', 1.4),
    T(13, 33, 'recupera em 5 s = 1 ponto'), T(39.5, 33, 'B · minibalizas'), T(26, 6.4, 'conta alto', 'middle', 1.2)] },

{ id:'tr-ondas', cat:'transicoes', titulo:'Ondas 3x2 → 2x1', dif:'Médio', momento:'Meio', q:true, dur:15,
  objetivo:'Atacar rápido em superioridade e defender em inferioridade.',
  atletas:'12 a 15 por estação, em 3 filas de atacantes e 2 de defensores + 1 GR (o 3x2 ataca a baliza com GR; o 2x1 ataca a baliza sem GR).', espaco:'40×30 m com 2 balizas.', material:'8 bolas, 2 balizas móveis, coletes.',
  descricao:'3 atacam 2 numa baliza. Quando acaba (golo, defesa ou fora), os 2 defensores atacam a outra baliza contra 1 dos atacantes, que recua. Entra logo a onda seguinte.',
  pontos:['Conduzir para o meio para fixar um defensor.','Passe para o lado onde há superioridade.','Defensores: atrasar, não se atirar.'],
  progressao:'Limite de 8 segundos para rematar.',
  view:{ v:'Qf', nogoal:true },
  els:[A(6, 2, 40, 30, true), G(6, 17, 'e', 5), G(46, 17, 'w', 5), P('g', 7.6, 17, 'GR'),
    P('o', 49.5, 4), P('o', 49.5, 9), P('o', 49.5, 27), P('o', 52.3, 4, '', sm), P('o', 52.3, 9, '', sm), P('o', 52.3, 27, '', sm), B(49, 31, 3),
    P('o', 32, 8), P('o', 33, 17), P('o', 32, 26), P('b', 18, 13), P('b', 18, 21),
    dr(33, 17, 24, 17, { s:2, e:0.3 }), pa(24, 17, 22.5, 25.5, { s:0.3, e:0.4 }), ru(32, 26, 23, 26, { s:2, e:0.4 }), ru(32, 8, 21, 8.5, { s:2, e:0.4 }),
    pa(18, 13, 40, 13, { faint:true, k:-2 }), pa(18, 21, 41, 21, { faint:true, k:2 }),
    P('b', 2.5, 4, '', sm), P('b', 2.5, 30, '', sm), P('b', 2.5, 7, '', sm), P('b', 2.5, 27, '', sm),
    T(26, 0.8, '3x2 para a baliza com GR'), T(34, 34.6, 'depois 2x1 para a outra baliza')] },

{ id:'tr-3-equipas', cat:'transicoes', titulo:'Três equipas, quem sofre sai', dif:'Médio', momento:'Fim', q:false, qNota:'Em 1/4 dá com equipas de 6 (5+GR) e o resto a esperar.', dur:18,
  objetivo:'Atacar e defender logo a seguir, com intensidade alta.',
  atletas:'3 equipas de 8 a 10 + 1 GR numa baliza (a outra sem GR, golo só rasteiro de dentro da zona).', espaco:'1/2 campo.', material:'8 bolas junto às balizas, 2 balizas móveis, coletes de 3 cores.',
  descricao:'2 equipas jogam, a 3.ª espera atrás de uma baliza. Quem sofre golo sai e a equipa de fora entra logo a atacar com bola nova. Duração 15 a 20 min.',
  pontos:['A equipa que marca reorganiza-se já para defender.','Quem entra ataca rápido.','Tempo máximo de 2 min em campo sem golo: sai quem esteve mais tempo.'],
  progressao:'Golo em menos de 10 segundos após entrar vale 2.',
  view:{ v:'M', nogoal:true },
  els:[G(34, 1, 's', 5), G(34, 51, 'n', 5), Z(26, 39, 16, 11.5), P('g', 34, 2.6, 'GR'), B(39, 0.4, 3), B(39.5, 52, 3),
    P('o', 14, 14), P('o', 26, 10), P('o', 42, 12), P('o', 54, 16), P('o', 20, 26), P('o', 34, 24), P('o', 48, 27), P('o', 34, 33),
    P('b', 10, 22), P('b', 22, 18), P('b', 34, 16), P('b', 46, 19), P('b', 58, 24), P('b', 26, 32), P('b', 42, 34), P('b', 32, 44),
    P('y', 46, 48), P('y', 49, 50.5), P('y', 52, 48), P('y', 55, 50.5), P('y', 58, 48), P('y', 61, 50.5),
    dr(46, 48, 40, 38, { s:2.4 }), T(51, 43.5, 'entra logo com bola nova', 'start', 1.35), T(34, 38, 'zona: golo rasteiro', 'middle', 1.25)] },

{ id:'tr-afastar-contra', cat:'transicoes', titulo:'Afastar e sair em contra-ataque', prio:true, dif:'Difícil', momento:'Meio', q:false, dur:15,
  objetivo:'Depois de defender um cruzamento, sair rápido para a frente.',
  atletas:'4 defesas + MDC + GR contra 4 atacantes + 2 alas; os alas da equipa que defende esperam no meio-campo.', espaco:'1/2 campo.', material:'10 bolas, baliza do campo, 2 minibalizas no meio-campo.',
  descricao:'O ala cruza. Se a defesa afasta ou o GR agarra, joga logo para um dos alas no meio-campo, que contra-ataca para as minibalizas contra 2 atacantes que recuam.',
  pontos:['Afastar para os lados, para onde estão os alas.','O GR repõe rápido à mão.','Todos sobem depois do alívio.'],
  progressao:'Cruzamentos sem aviso de lado; contra-ataque com 3 jogadores.',
  view:{ v:'M' },
  els:[MB(20, 51.4, 'n'), MB(48, 51.4, 'n'), B(64, 26, 3),
    pa(63, 12, 38, 6, { k:-4, s:2.4, e:2.4, n:1 }), pa(38, 6, 10, 38, { k:5, s:2.4, e:2.4, n:2 }), dr(10, 38, 19, 49.5, { s:2.4, e:1.4 }), ru(28, 18, 25, 33, { faint:true }),
    P('g', 34, 2, 'GR'), P('b', 38, 6, 'DC'), P('b', 30, 7, 'DC'), P('b', 22, 9, 'LE'), P('b', 48, 9, 'LD'), P('b', 34, 13, 'MDC'), P('b', 10, 38, 'ALA'), P('b', 58, 40, 'ALA'),
    P('o', 39, 17.5), P('o', 28, 18), P('o', 46, 16), P('o', 22, 15), P('o', 63, 14, 'ALA'), P('o', 6, 18, 'ALA'),
    T(13, 31, 'afasta para o ala', 'middle'), T(34, 48.5, 'contra-ataque às minibalizas'), T(44, 29, '2 atacantes recuam', 'middle', 1.3)] },

// ================= 8. BOLAS PARADAS =================
{ id:'bp-cantos-def', cat:'bolas-paradas', titulo:'Cantos defensivos', prio:true, dif:'Médio', momento:'Fim', q:true, dur:12,
  objetivo:'Cada um saber o seu lugar num canto contra.',
  atletas:'11 a defender (com GR) contra 6 a 8 atacantes + 1 marcador de cantos.', espaco:'Área.', material:'10 bolas, baliza do campo, coletes.',
  descricao:'Defesa mista. 4 em zona à frente da pequena área (os melhores no jogo aéreo), 3 a marcar os 3 atacantes mais perigosos, 1 no limite da área para segundas bolas, 1 a 9 m do canto, PL e um ala no meio-campo para sair. 10 cantos, alternando lados.',
  pontos:['Quem está em zona ataca a bola, não espera.','Quem marca fica entre o atacante e a baliza.','Depois de afastar, todos saem da área juntos.'],
  progressao:'Canto curto do adversário: quem sai a pressionar?',
  view:{ v:'M', r:1.7 },
  els:[Z(25, 4.3, 18, 4.4), B(66.6, 1.4),
    pa(67, 1, 40, 6.5, { k:-4, s:1.6, e:2, faint:true }),
    P('g', 34, 2, 'GR'), P('b', 27.3, 6.5), P('b', 31.8, 6.5), P('b', 36.3, 6.5), P('b', 40.8, 6.5),
    P('b', 26, 12), P('o', 25, 14.4), P('b', 34, 12.5), P('o', 34.8, 15), P('b', 42, 12), P('o', 43, 14.4),
    P('o', 30, 18), P('o', 39, 18.5), P('b', 34, 22), P('b', 60, 4.5), P('o', 67.5, 0),
    P('b', 30, 42, 'PL'), P('b', 52, 40, 'ALA'),
    T(23.5, 7.2, 'zona', 'end', 1.3), T(46, 14, 'homem a homem', 'start', 1.3), T(34, 25.5, '2.ª bola'), T(60, 8, '9 m', 'middle', 1.3), T(41, 46, 'ficam para sair')] },

{ id:'bp-cantos-of', cat:'bolas-paradas', titulo:'Cantos ofensivos (2 jogadas)', dif:'Médio', momento:'Fim', q:true, dur:12,
  objetivo:'Ter 2 jogadas simples, com nome, para os cantos.',
  atletas:'7 a 8 atacantes + 1 a bater contra 6 defensores + GR.', espaco:'Área.', material:'10 bolas, baliza do campo, coletes.',
  descricao:'Jogada “1”: todos juntos na marca de penálti, saem ao mesmo tempo para 1.º poste, centro e 2.º poste; bola ao 1.º poste. Jogada “2”: canto curto para o colega que se aproxima, tabela e cruzamento da linha da área. Quem bate levanta 1 ou 2 braços.',
  pontos:['Sair todos ao mesmo tempo, quando quem bate levanta a bola.','Um jogador fica fora da área para a segunda bola.','Dois ficam atrás para o contra-ataque.'],
  progressao:'Acrescentar uma jogada “3” quando estas saírem bem.',
  view:{ v:'M', r:1.7 },
  els:[B(66.6, 1.4),
    P('o', 31.5, 12), P('o', 34, 12.8), P('o', 36.5, 12),
    ru(36.5, 12, 40, 5.5), ru(34, 12.8, 34, 6.5), ru(31.5, 12, 28, 6),
    pa(67, 1, 41.5, 4.5, { k:-3, s:1.6, e:2, n:1 }),
    P('o', 58, 9), ru(58, 9, 62.5, 5, { faint:true, e:2 }), pa(67.3, 0.8, 63, 4.6, { faint:true, s:1, e:2, n:2 }),
    P('o', 67.5, 0), P('o', 34, 23), P('o', 26, 35), P('o', 42, 35),
    P('g', 34, 2, 'GR'), P('b', 25, 9), P('b', 43, 9), P('b', 34, 16), P('b', 22, 14), P('b', 47, 14), P('b', 52, 6),
    T(34, 19.3, 'jogada 1: juntos no penálti', 'middle', 1.3), T(58, 12.8, 'jogada 2: curto', 'middle', 1.3), T(34, 27, '2.ª bola'), T(34, 39.5, '2 ficam atrás')] },

{ id:'bp-livres-laterais', cat:'bolas-paradas', titulo:'Livres laterais: defender a linha', prio:true, dif:'Médio', momento:'Fim', q:true, dur:10,
  objetivo:'Linha defensiva alta e alinhada nos livres laterais.',
  atletas:'GR + 7 a defender contra 6 atacantes + 1 a bater.', espaco:'Da linha de meio-campo até à baliza.', material:'8 bolas, baliza do campo, cones a marcar a linha.',
  descricao:'Livre a 30 m na lateral. A defesa forma linha na altura da marca de penálti, com 2 jogadores na barreira. Quando quem bate toca na bola, a linha recua a correr e ataca a bola.',
  pontos:['Linha direita: um jogador comanda (“sobe”, “fica”).','Não recuar antes de a bola ser batida.','Atacar a bola à frente do adversário.'],
  progressao:'Livre do outro lado e mais perto (20 m).',
  view:{ v:'M' },
  els:[L(14, 11, 54, 11), K(14, 11), K(54, 11), B(60, 28),
    P('o', 61.5, 29.5), P('b', 58.5, 22.5), P('b', 54, 25.5),
    P('b', 20, 11), P('b', 27, 11), P('b', 34, 11), P('b', 41, 11), P('b', 48, 11),
    P('o', 22, 13.6), P('o', 29, 14), P('o', 36, 13.6), P('o', 43, 14), P('o', 50, 13.6), P('o', 33, 22),
    ru(27, 11, 28, 6, { faint:true }), ru(34, 11, 35, 6), ru(41, 11, 41.5, 6, { faint:true }),
    P('g', 34, 2, 'GR'),
    T(14, 9.3, 'linha na marca de penálti', 'start', 1.3), T(62, 33.5, 'livre a 30 m', 'end'), T(48, 6, 'recua quando bate', 'start', 1.3), T(55, 21.5, 'barreira', 'middle', 1.3)] },

{ id:'bp-lancamento', cat:'bolas-paradas', titulo:'Lançamento lateral para manter a bola', dif:'Fácil', momento:'Fim', q:true, dur:10,
  objetivo:'Não perder a bola nos lançamentos.',
  atletas:'Grupos de 4 atacantes contra 3 defensores, 2 grupos (1 por treinador).', espaco:'20×20 m junto à linha lateral.', material:'6 bolas, cones, coletes.',
  descricao:'Um lança, 3 colegas movem-se: um vem curto ao pé, outro corre em profundidade, o terceiro fica de apoio atrás de quem lança. A jogada conta se a equipa fizer 3 passes depois do lançamento.',
  pontos:['Lançar rápido, antes de a defesa se organizar.','Movimento contrário: fingir que vai e vir.','Lançar para os pés ou peito, não para a cabeça.'],
  progressao:'4x4.',
  view:{ v:'Qf', nogoal:true, box:[-3, -4, 58.5, 37] },
  els:[...[[4, true], [30, false]].flatMap(([x0, det]) => {
      const e = [A(x0, 0, 20, 20), P('o', x0 + 10, -2, 'L', 1.5), B(x0 + 11.8, -2.8), P('o', x0 + 4, 3, '', 1.5), P('o', x0 + 8, 10, '', 1.5), P('o', x0 + 13, 9, '', 1.5),
        P('b', x0 + 7, 14.5, '', 1.5), P('b', x0 + 12.5, 14, '', 1.5), P('b', x0 + 16, 5, '', 1.5)];
      if(det) e.push(ru(x0 + 8, 10, x0 + 9.5, 4, { s:1.8, e:0.4 }), ru(x0 + 13, 9, x0 + 19, 2.2, { k:-2, s:1.8, e:0.4 }), pa(x0 + 10, -2, x0 + 9.5, 3.8, { s:1.7, e:0.5, faint:true }),
        T(x0 + 10.4, 6, 'curto', 'start', 1.2), T(x0 + 17, 11, 'profundidade', 'middle', 1.2), T(x0 + 4, 6.5, 'apoio', 'middle', 1.2));
      return e; }),
    T(14, 23.5, 'grupo 1'), T(40, 23.5, 'grupo 2'), T(27, 29.5, '3 passes depois do lançamento = conta')] },

// ================= 9. JOGOS REDUZIDOS =================
{ id:'jr-5x5', cat:'jogos', titulo:'Dois campos 5x5 + GR', dif:'Médio', momento:'Fim', q:true, dur:15,
  objetivo:'Muitos toques na bola, 1x1 e remates.',
  atletas:'2 campos com 5x5 (GR só numa baliza do campo A; a outra sem GR). Suplentes rodam a cada 3 min.', espaco:'2 campos de 25×35 m.',
  material:'6 bolas, coletes, campo A com as 2 balizas móveis, campo B com as 2 minibalizas.',
  descricao:'Jogo livre. Bolas de reserva junto às balizas para recomeçar rápido. Os vencedores sobem de campo. Duração: 4 x 3 min.',
  pontos:['Rematar sempre que há espaço.','Atacar o espaço, não só pedir ao pé.','Intensidade alta: séries curtas.'],
  progressao:'Máximo 3 toques; golo só depois de todos passarem o meio-campo.',
  view:{ v:'Qf', nogoal:true },
  els:[A(0.5, 0.5, 25, 33, true), A(27, 0.5, 25, 33, true), G(1, 17, 'e', 5), G(25, 17, 'w', 5), MB(27.5, 17, 'e'), MB(51.5, 17, 'w'), P('g', 2.6, 17, 'GR'),
    B(1, 22, 2), B(24, 22, 2), B(27.5, 22, 2), B(50.5, 22, 2),
    P('o', 9, 9), P('o', 14, 20), P('o', 18, 11), P('o', 8, 26), P('o', 21, 25), P('b', 11, 15), P('b', 17, 16), P('b', 13, 6), P('b', 20, 20), P('b', 6, 21),
    dr(14, 20, 19.5, 18.5, { s:1.8, e:0.4, faint:true }), pa(19.5, 18.5, 24.6, 16, { s:0.3, e:0.2 }),
    P('o', 33, 9), P('o', 39, 22), P('o', 44, 12), P('o', 46, 26), P('o', 35, 27), P('b', 36, 15), P('b', 42, 18), P('b', 47, 8), P('b', 31, 21), P('b', 48, 20),
    T(13, 33, 'A · balizas, GR numa'), T(39.5, 33, 'B · minibalizas'), T(26.2, 2.4, 'vencedores sobem', 'middle', 1.2)] },

{ id:'jr-cabeca-3', cat:'jogos', titulo:'Golo de cabeça vale 3', prio:true, dif:'Médio', momento:'Fim', q:true, qNota:'Em 1/4 dá com 5x5.', dur:15,
  objetivo:'Usar o cruzamento e o cabeceamento em jogo.',
  atletas:'7x7 + 1 GR + 2 jokers nos corredores laterais. Uma baliza com GR e outra sem GR; troca de lado a meio.', espaco:'40×50 m com corredores de 5 m em cada lado.', material:'6 bolas, 2 balizas móveis, coletes de 3 cores, cones.',
  descricao:'Jogo normal. Na baliza sem GR, só conta golo de cabeça ou rasteiro de dentro da área. Os jokers só jogam nos corredores e só podem cruzar. Golo normal vale 1, golo de cabeça vale 3. Na defesa, um alívio de cabeça para fora da área vale 1 ponto.',
  pontos:['Abrir no corredor e encher a área (3 atacantes).','Cruzar logo, sem muitos toques.','Defesa: ver bola e homem.'],
  progressao:'Um jogador de cada equipa pode entrar no corredor para fazer 2x1.',
  view:{ v:'M', nogoal:true },
  els:[A(14, 1, 40, 50, true), L(19, 1, 19, 51), L(49, 1, 49, 51), K(19, 1), K(19, 51), K(49, 1), K(49, 51), K(14, 1), K(54, 1), K(14, 51), K(54, 51),
    G(34, 1, 's', 5), G(34, 51, 'n', 5), Z(26, 41, 16, 10), P('g', 34, 2.6, 'GR'),
    P('y', 51.5, 33, 'J'), P('y', 16.5, 18, 'J'),
    P('o', 28, 40), P('o', 37, 39.5), P('o', 44, 44), P('o', 33, 30), P('o', 25, 24), P('o', 42, 23), P('o', 46, 31),
    P('b', 31, 44), P('b', 40, 46), P('b', 24, 34), P('b', 35, 35), P('b', 43, 36), P('b', 29, 16), P('b', 38, 14),
    pa(46, 31, 51.5, 33, { n:1 }), dr(51.5, 33, 51.5, 42), pa(51.5, 44, 38, 42.4, { k:3, s:2.4, e:0.4, n:2 }), ru(37, 39.5, 37.5, 42, { s:2.2, e:0.6 }),
    T(51.5, 10, 'J só cruza', 'middle', 1.3), T(34, 38, 'golo de cabeça = 3', 'middle', 1.35), T(9.5, 26, 'corredor', 'middle', 1.3), T(9.5, 28, '5 m', 'middle', 1.3)] },

{ id:'jr-saida-obrigatoria', cat:'jogos', titulo:'Jogo com saída obrigatória', prio:true, dif:'Difícil', momento:'Fim', q:false, dur:20,
  objetivo:'Sair a jogar em jogo real.',
  atletas:'9x9 ou 10x10 + 1 GR (todos). Só a equipa com GR faz a saída; a outra defende 2 minibalizas. Trocam a meio.', espaco:'1/2 campo.',
  material:'6 bolas, 1 baliza móvel, 2 minibalizas, coletes, cones a marcar a zona de saída (15 m da baliza).',
  descricao:'Sempre que a bola sai pela linha final ou o GR a agarra, o GR repõe curto. Os adversários só podem entrar na zona de saída depois do primeiro passe. Golo depois de saída curta bem feita vale 2.',
  pontos:['DC abrem, MDC aparece entre eles.','Os adversários pressionam logo após o 1.º passe.','Se a pressão fecha tudo: bola longa para o ala.'],
  progressao:'Tirar a regra da zona: pressão livre.',
  view:{ v:'Mf' },
  els:[Z(0.5, 37.5, 67, 14.7), L(0, 37.5, 68, 37.5), K(0, 37.5), K(68, 37.5), MB(20, 0.2, 's'), MB(48, 0.2, 's'),
    pa(34, 50.5, 50, 45, { n:1 }), ru(42, 35, 47.5, 41.4, { faint:true, s:2.2, e:2.4 }), ru(28, 35, 33, 38.5, { faint:true }),
    P('g', 34, 50.5, 'GR'), P('b', 18, 45, 'DC'), P('b', 50, 45, 'DC'), P('b', 34, 41, 'MDC'), P('b', 5, 36, 'LE'), P('b', 63, 36, 'LD'), P('b', 24, 26, 'MC'), P('b', 42, 24, 'MO'), P('b', 8, 16, 'ALA'), P('b', 60, 16, 'ALA'), P('b', 34, 12, 'PL'),
    P('o', 20, 34.5), P('o', 28, 35), P('o', 42, 35), P('o', 50, 34.5), P('o', 34, 30), P('o', 14, 26), P('o', 54, 26), P('o', 26, 18), P('o', 42, 17),
    T(4, 47, 'zona de saída (15 m)', 'start', 1.35), T(66, 31, 'só entram depois do 1.º passe', 'end', 1.3), T(34, 4.6, 'defendem 2 minibalizas')] },

{ id:'jr-11x11', cat:'jogos', titulo:'Jogo final livre 11x11 em meio campo', dif:'Médio', momento:'Fim', q:false, dur:18,
  objetivo:'Aplicar o sistema e as ideias da semana.',
  atletas:'Até 11x11 (com 30, os restantes rodam a cada 5 min). Com 1 GR: um jogador de campo vai à outra baliza e roda a cada 5 min.', espaco:'1/2 campo na largura (68×50 m), com as 2 balizas móveis.', material:'6 bolas, 2 balizas móveis, coletes.',
  descricao:'Jogo com o sistema (GR, 4 defesas, MDC, MC, MO, 2 alas, PL). O treinador só para o jogo para corrigir o tema da semana (1 paragem por cada 5 min). Duração 15 a 20 min.',
  pontos:['Cada um na sua posição.','Corrigir pouco e com exemplos.','Acabar com energia alta.'],
  progressao:'Regras condicionadas do tema (ex.: golo de cruzamento vale 2).',
  view:{ v:'M', nogoal:true, r:1.75, fs:1.35 },
  els:[G(0.4, 26, 'e', 5), G(67.6, 26, 'w', 5),
    P('g', 2.2, 26, 'GR'), P('b', 9, 8, 'LD'), P('b', 9, 20, 'DC'), P('b', 9, 32, 'DC'), P('b', 9, 44, 'LE'), P('b', 16, 26, 'MDC'), P('b', 22, 19, 'MC'), P('b', 26, 32, 'MO'), P('b', 28, 7, 'ALA'), P('b', 28, 45, 'ALA'), P('b', 31, 22, 'PL'),
    P('o', 65.8, 26, 'GR'), P('o', 59, 8, 'LE'), P('o', 59, 20, 'DC'), P('o', 59, 32, 'DC'), P('o', 59, 44, 'LD'), P('o', 52, 26, 'MDC'), P('o', 46, 33, 'MC'), P('o', 42, 20, 'MO'), P('o', 40, 45, 'ALA'), P('o', 40, 7, 'ALA'), P('o', 37, 30, 'PL'),
    T(34, 50.5, 'meio campo na largura · suplentes rodam a cada 5 min', 'middle', 1.25)] },

// ================= 10. GUARDA-REDES =================
{ id:'gr-posicao-base', cat:'gr', titulo:'Posição base e encaixe', dif:'Fácil', momento:'Início', q:true, dur:10,
  objetivo:'Posição base e agarrar bolas rasteiras, a meia altura e altas.',
  atletas:'1 GR + treinador + 1 jogador a apanhar bolas (roda).', espaco:'1 baliza móvel e 10 m à frente.', material:'3 a 4 bolas, 1 baliza móvel.',
  descricao:'Faz-se num canto do campo durante a parte técnica (10 a 15 min), com um dos treinadores. O treinador remata com a mão ou com o pé, de 8 m, 6 bolas por série: 2 rasteiras, 2 ao peito, 2 acima da cabeça. O GR volta à posição base depois de cada bola.',
  pontos:['Pernas à largura dos ombros, peso nas pontas dos pés.','Mãos em “W” nas bolas altas.','Trazer a bola para o peito logo.'],
  progressao:'Remates com o pé de 12 m.',
  view:{ v:'Q', c:true, box:[-3, 5, 24, 24] },
  els:[P('g', 1.8, 17, 'GR'), P('w', 10, 17, 'T'), B(11.6, 19.3, 3), P('y', 4, 25.5, '', 1.5),
    pa(10, 17, 2.4, 14.6, { k:0.8, s:2.1, e:0.3 }), pa(10, 17, 2.6, 17, { s:2.1, e:2.2, faint:true }), pa(10, 17, 2.4, 19.4, { k:-0.8, s:2.1, e:0.3, faint:true }),
    T(10, 13.2, '8 m'), T(6.5, 27.8, 'apanha bolas', 'start', 1.3), T(9, 8.5, 'rasteira · peito · alta', 'middle', 1.3)] },

{ id:'gr-saidas-cruzamento', cat:'gr', titulo:'Saídas a cruzamentos', prio:true, dif:'Médio', momento:'Meio', q:true, dur:12,
  objetivo:'Decidir sair, gritar e agarrar no ponto mais alto.',
  atletas:'1 GR + treinador (ou junta-se aos exercícios de defender o cruzamento).', espaco:'Área.', material:'6 bolas, 1 baliza móvel, cones.',
  descricao:'O treinador lança à mão (depois cruza com o pé) do lado da área. O GR sai, grita “minha”, salta a 1 pé com o joelho de dentro levantado e agarra. Depois, 1 atacante passivo.',
  pontos:['Posição inicial a meio da baliza, um pouco à frente.','Decidir cedo: sair ou ficar.','Joelho levantado para se proteger.'],
  progressao:'Soco a 2 mãos quando há muita gente; atacante ativo.',
  view:{ v:'Q', c:true, box:[-3, 4, 26, 31] },
  els:[P('g', 1.8, 17, 'GR'), P('w', 9, 32, 'T'), B(11, 33.6, 3), P('o', 8.5, 15, 'A', 1.6),
    pa(9, 32, 6, 19, { k:-4, s:2.1, e:0.8 }), ru(1.8, 17, 5.2, 18.6, { s:2, e:0.8 }),
    T(10, 20.5, 'agarra alto', 'start', 1.3), T(1.2, 22.5, '“minha!”', 'start', 1.3), T(12.5, 29, 'lança do lado', 'start', 1.3), T(11, 13, 'depois: atacante passivo', 'start', 1.25)] },

{ id:'gr-jogo-pes', cat:'gr', titulo:'Jogo de pés e reposição', prio:true, dif:'Médio', momento:'Meio', q:true, dur:10,
  objetivo:'Receber com o pé, rodar e passar para o DC certo.',
  atletas:'1 GR + 2 colegas a fazer de DC.', espaco:'Área.', material:'4 bolas, cones de 2 cores.',
  descricao:'O treinador passa atrasado. O GR recebe orientado e passa ao DC do lado livre (o treinador aponta o lado pressionado). A cada 5 bolas, um pontapé longo para o ala.',
  pontos:['Olhar antes de receber.','Primeiro toque para fora da baliza.','Passe rasteiro e firme.'],
  progressao:'Um pressionante a sair ao GR.',
  view:{ v:'Q', c:true, box:[-3, -1, 28, 37] },
  els:[P('g', 2.5, 17, 'GR'), P('b', 9, 4, 'DC'), P('b', 9, 30, 'DC'), P('w', 17, 17, 'T'), B(19, 19, 3), GT(13, 4, 2.6, true, 'r'), GT(13, 30, 2.6, true, 'y'),
    pa(17, 17, 2.5, 17, { n:1, s:2.1 }), pa(2.5, 17, 9, 30, { n:2 }), pa(2.5, 17, 24, 34, { faint:true, k:-3 }),
    T(17, 13.5, 'passe atrasado'), T(13, 26, 'lado livre', 'middle', 1.3), T(9, 8.8, 'pressionado', 'middle', 1.3), T(23, 31.5, 'longo p/ ala', 'end', 1.25)] },

// ================= 11. FÍSICO E COORDENAÇÃO =================
{ id:'fi-impulsao', cat:'fisico', titulo:'Impulsão para o cabeceamento', prio:true, dif:'Fácil', momento:'Início', q:true, dur:8,
  objetivo:'Saltar a 1 pé com corrida e cair bem.',
  atletas:'6 filas de 5.', espaco:'6 corredores de 15 m.', material:'Cones (4 por fila), 6 bolas (só na progressão).',
  descricao:'3 passos de corrida e salto a 1 pé em cada cone, como para cabecear (braços acima, joelho levantado). Cair nos 2 pés e seguir. 4 séries, alternando o pé de chamada.',
  pontos:['Braços a puxar para cima.','Cair com os joelhos fletidos e alinhados.','Saltar alto, não longe.'],
  progressao:'No último cone um colega lança a bola e o atleta cabeceia.',
  view:{ v:'Qf', nogoal:true, box:[-3, -1.5, 30, 37] },
  els:[...[3, 8.5, 14, 19.5, 25, 30.5].flatMap((y, i) => {
      const e = [{ t:'cones', pts:[8, 12, 16, 20].map(x => [x, y]) }, P('o', 4, y, '', sm), P('o', 1.2, y, '', sm)];
      if(i === 0) e.push(ru(4, y, 8, y, { k:-1.3, s:1.5, e:0.5 }), ru(8, y, 12, y, { k:-1.3, s:0.5, e:0.5 }), ru(12, y, 16, y, { k:-1.3, s:0.5, e:0.5 }), ru(16, y, 20, y, { k:-1.3, s:0.5, e:0.5 }));
      if(i === 5) e.push(P('y', 23.5, y, 'L', sm));
      return e; }),
    T(14, 6, 'salto a 1 pé em cada cone', 'middle', 1.3), T(23.5, 27.3, 'progressão', 'middle', 1.2)] },

{ id:'fi-reacao', cat:'fisico', titulo:'Corridas de reação ao sinal', dif:'Fácil', momento:'Início', q:true, dur:8,
  objetivo:'Velocidade de reação e arranque.',
  atletas:'Pares lado a lado, 3 a 4 pares de cada vez.', espaco:'20×20 m.', material:'Cones de 2 cores.',
  descricao:'Os atletas começam sentados, deitados ou de costas. O treinador levanta um cone: cor vermelha corre para a esquerda, amarela para a direita (10 m). Quem chega primeiro ganha. Descanso de 30 s entre corridas.',
  pontos:['Primeiros passos curtos e rápidos.','Tronco inclinado à frente no arranque.','Descansar bem: é velocidade, não resistência.'],
  progressao:'Sinal com a bola: quem ganha a corrida remata a uma minibaliza.',
  view:{ v:'Qf', nogoal:true, box:[-3, -1.5, 32, 37] },
  els:[{ t:'cones', pts:[6, 12, 18, 24, 30].map(y => [2, y]), c:'r' }, { t:'cones', pts:[6, 12, 18, 24, 30].map(y => [22, y]), c:'y' },
    ...[9, 15, 21, 27].flatMap(y => [P('o', 12, y - 1.3, '', sm), P('b', 12, y + 1.3, '', sm)]),
    P('w', 12, 2.5, 'T', 1.5), ru(12, 13.7, 2.8, 12.4, { s:1.6, e:0.5 }), ru(12, 16.3, 2.8, 17.6, { s:1.6, e:0.5 }),
    T(2, 35, 'vermelho', 'middle', 1.3), T(22, 35, 'amarelo', 'middle', 1.3), T(17, 3, 'mostra a cor', 'start', 1.3)] },

{ id:'fi-forca-equilibrio', cat:'fisico', titulo:'Circuito de força e equilíbrio (11+ fase 2)', dif:'Médio', momento:'Início ou fim', q:true, dur:10,
  objetivo:'Prevenção de lesões (joelho, tornozelo, posteriores).',
  atletas:'6 estações de 4 a 5 atletas, 1 min por estação.', espaco:'15×15 m.', material:'Cones.',
  descricao:'6 estações: prancha frontal, prancha lateral, agachamento, equilíbrio num pé, saltos laterais, nórdicos em pares (um segura os tornozelos). Muda ao apito.',
  pontos:['Qualidade antes de quantidade.','Joelho nunca para dentro nos agachamentos e saltos.','Costas direitas na prancha.'],
  progressao:'Equilíbrio com passe de bola; mais tempo por estação.',
  view:{ v:'Qf', nogoal:true, box:[-1, -1.5, 33, 37] },
  els:[...[['prancha', 5, 8], ['prancha lateral', 15.5, 8], ['agachamento', 26, 8], ['nórdicos', 5, 25], ['saltos laterais', 15.5, 25], ['equilíbrio', 26, 25]].flatMap(([n, x, y]) =>
      [K(x - 4, y - 4), K(x + 4, y - 4), K(x - 4, y + 4), K(x + 4, y + 4), P('o', x - 1.6, y - 1.4, '', sm), P('o', x + 1.6, y - 1.4, '', sm), P('o', x - 1.6, y + 1.6, '', sm), P('o', x + 1.6, y + 1.6, '', sm), T(x, y + 6.6, n, 'middle', 1.2)]),
    ru(9.5, 8, 11, 8, { s:0.2, e:0.2 }), ru(20, 8, 21.5, 8, { s:0.2, e:0.2 }), ru(26, 12.6, 26, 18.6, { s:0.2, e:0.2 }), ru(21.5, 25, 20, 25, { s:0.2, e:0.2 }), ru(11, 25, 9.5, 25, { s:0.2, e:0.2 }),
    T(15.5, 17.4, 'muda ao apito (1 min)', 'middle', 1.3)] },
];
