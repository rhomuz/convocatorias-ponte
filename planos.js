// Sugestões de treino: regras sobre a biblioteca de exercícios (sem IA e sem custos).
// Entram o objetivo, a carga física e o espaço; nunca repete exercícios da mesma semana.

export const CARGAS = [['baixa','Baixa'],['media','Média'],['alta','Alta']];

// pesos: categoria ou "categoria/subcategoria". kw: palavras no título ou no objetivo do exercício. gr: trabalho do GR no aquecimento.
export const TEMAS = [
  { nome:'Sair a jogar', gr:'gr-jogo-pes', kw:/sair a jogar|saida|padroes/, pesos:{ rondos:2, 'tec-of/Passe':2, 'tec-of/Receção orientada':3 } },
  { nome:'Posse e passe', gr:'gr-jogo-pes', kw:/posse|passe|manter a bola|apoios/, pesos:{ rondos:4, 'tec-of/Passe':4, 'tec-of/Receção orientada':3 } },
  { nome:'Defender cruzamentos', gr:'gr-saidas-cruzamento', kw:/cruzamento|bolas aereas|afastar/, pesos:{ 'tec-def/Cabeceamento defensivo':5, 'org-def':2, 'tec-def/Marcação':2 } },
  { nome:'Cabeceamento', gr:'gr-saidas-cruzamento', kw:/cabec/, pesos:{ 'tec-of/Cabeceamento':4, 'tec-def/Cabeceamento defensivo':4, 'tec-of/Cruzamento':2 } },
  { nome:'Cruzamento e ataque pelos corredores', gr:'gr-saidas-cruzamento', kw:/cruza|corredor|amplitude/, pesos:{ 'tec-of/Cruzamento':5, 'org-of':2, 'tec-of/Cabeceamento':2 } },
  { nome:'Finalização', gr:'gr-posicao-base', kw:/remat|baliza|finaliz/, pesos:{ 'tec-of/Finalização':5, 'tec-of/Cabeceamento':2, 'org-of':2, jogos:1 } },
  { nome:'1x1 ofensivo e drible', gr:'gr-posicao-base', kw:/1x1|drible|fintar|conduzir/, pesos:{ 'tec-of/Drible e 1x1':5, 'tec-of/Condução':4, 'tec-of/Finalização':2 } },
  { nome:'Defender 1x1 e marcação', gr:'gr-posicao-base', kw:/marca|desarme|cobertura|defensor/, pesos:{ 'tec-def/Desarme':4, 'tec-def/Marcação':4, 'tec-def/Cobertura':4, 'tec-def/Posição defensiva':4, 'tec-def/Interceção':3 } },
  { nome:'Pressão e organização defensiva', gr:'gr-posicao-base', kw:/pression|pressao|linha de 4|compact|equipa curta/, pesos:{ 'org-def':5, 'tec-def/Cobertura':3, 'tec-def/Interceção':3, 'tec-def/Posição defensiva':2 } },
  { nome:'Transições', gr:'gr-jogo-pes', kw:/transic|perda|contra-ataque|roubo|atacar rapido/, pesos:{ transicoes:5 } },
  { nome:'Bolas paradas', gr:'gr-saidas-cruzamento', kw:/canto|livre lateral|livres laterais|lancamento|bola parada/, pesos:{ 'bolas-paradas':6, 'tec-of/Cabeceamento':2, 'tec-def/Cabeceamento defensivo':2 } },
];

// Partes do treino por carga: [parte, minutos]. Mais carga = mais tempo e mais jogo.
const PARTES = {
  baixa: [['aquecer',10],['tecnica',15],['principal',20],['final',15]],
  media: [['aquecer',10],['tecnica',20],['principal',20],['final',20]],
  alta:  [['aquecer',10],['tecnica',15],['principal',15],['intenso',15],['final',20]],
};
// Títulos das fases do treino (dá para mudar em cada bloco).
export const FASES = ['Aquecimento','Técnica','Parte principal','Bolas paradas','Jogo','Retorno à calma'];
const faseParte = (parte, e) => parte==='aquecer' ? 'Aquecimento' : e.cat==='bolas-paradas' ? 'Bolas paradas' : parte==='tecnica' ? 'Técnica' : parte==='final' ? 'Jogo' : 'Parte principal';
export function faseDe(e, i){
  if(e?.cat==='aquecimento' || (i===0 && /início/i.test(e?.momento||''))) return 'Aquecimento';
  return e?.cat==='bolas-paradas' ? 'Bolas paradas' : e?.cat==='jogos' ? 'Jogo' : /^tec-|^rondos|^gr$/.test(e?.cat||'') ? 'Técnica' : 'Parte principal';
}
const NIVEL = { baixa:0, media:1, alta:2 };
const norm = x => String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

// Os exercícios da biblioteca geral podem não trazer carga/org/gr: deduz-se da categoria e do texto.
const CARGA_CAT = { aquecimento:'media', rondos:'media', 'tec-of':'media', 'tec-def':'media', 'org-of':'media', 'org-def':'media', transicoes:'alta', 'bolas-paradas':'baixa', jogos:'alta', gr:'baixa', fisico:'alta' };
export function cargaEx(e){
  if(e.carga) return e.carga;
  if(/Cabeceamento/.test(e.sub||'')) return 'baixa';
  if(/Desarme|1x1/.test(e.sub||'')) return 'alta';
  return CARGA_CAT[e.cat] || 'media';
}
const usaGR = e => e.gr ?? (e.cat==='gr' || /com o GR|\(com GR\)/.test(`${e.atletas} ${e.material}`));
const orgEx = e => e.org || (/^Estação/.test(e.atletas||'') ? 'metade' : e.cat==='jogos' || e.cat==='aquecimento' ? 'todos' : 'dividir');

export const temaDe = objetivo => TEMAS.find(t=>norm(t.nome)===norm(objetivo));
function pesoTema(e, objetivo){
  const tema = temaDe(objetivo), txt = norm(`${e.titulo} ${e.objetivo}`);
  if(tema) return Math.max(tema.pesos[`${e.cat}/${e.sub}`] || 0, tema.pesos[e.cat] || 0) + (tema.kw.test(txt) ? 4 : 0);
  // objetivo escrito à mão: conta as palavras (pelo radical) que aparecem no exercício
  const ps = norm(objetivo).split(/[^a-z0-9]+/).filter(w=>w.length>3 || /\dx\d/.test(w)).map(w=>w.length>6 ? w.slice(0, 6) : w.slice(0, 5));
  return Math.min(8, ps.filter(w=>norm(`${txt} ${e.sub||''} ${e.descricao || e.joga.join(' ')}`).includes(w)).length * 4);
}

// Serve para esta parte do treino? Devolve pontos, ou null se não serve.
function pesoParte(e, parte, carga){
  const m = norm(e.momento), c = cargaEx(e), n = NIVEL[c], alvo = NIVEL[carga], tec = /^tec-/.test(e.cat);
  if(e.cat==='gr') return null;
  if(parte==='aquecer'){
    if(!/inicio/.test(m)) return null;
    return (e.cat==='aquecimento' ? 3 : e.cat==='rondos' ? 2 : 0) - (carga==='baixa' && n===2 ? 4 : 0);
  }
  if(carga==='baixa' && n===2) return null; // nada de intenso num treino leve
  const pCarga = -3 * Math.abs(n - alvo);
  if(parte==='final'){
    if(!/fim/.test(m) || e.cat==='fisico') return null;
    return pCarga + (e.cat==='jogos' ? 5 : 0) + (orgEx(e)==='todos' ? 3 : 0);
  }
  if(e.cat==='jogos' || e.cat==='aquecimento' || e.cat==='fisico') return null;
  if(e.cat==='bolas-paradas') return parte==='principal' ? pCarga - 1 : null;
  if(!/meio/.test(m)) return null;
  if(parte==='tecnica') return pCarga + (tec ? 4 : e.cat==='rondos' ? 3 : 0);
  if(parte==='intenso') return n===2 ? 3 + (e.cat==='transicoes' ? 3 : 0) : -4;
  return pCarga + (/^org-|transicoes/.test(e.cat) ? 4 : 0);
}

// ctx: { todos, espaco, carga, objetivo, usados:Set, recentes:Set, evitar:Set, av }
function pontos(e, parte, ctx){
  if(ctx.usados.has(e.id) || (ctx.espaco==='q' && !e.q)) return null;
  const p = pesoParte(e, parte, ctx.carga); if(p==null) return null;
  const nota = ctx.av?.[e.id]?.estrelas;
  return p + pesoTema(e, ctx.objetivo) * (parte==='aquecer' ? .5 : 1) + (nota ? (nota - 3) * 2 : 0) + (e.prio ? 1 : 0)
    - (ctx.recentes.has(e.id) ? 3 : 0) - (ctx.evitar.has(e.id) ? 5 : 0) + Math.random() * 1.5;
}
const melhores = (parte, ctx, filtro = ()=>true) => ctx.todos.filter(filtro).map(e=>({ e, p:pontos(e, parte, ctx) })).filter(x=>x.p!=null).sort((a,b)=>b.p-a.p).map(x=>x.e);
// 2 estações ao mesmo tempo: só há 1 GR e só cabe um exercício que precise de 1/2 campo.
const combinam = (a, b) => a.id!==b.id && !(usaGR(a) && usaGR(b)) && (a.q || b.q);

// 2.ª estação para meio plantel: tenta a parte pedida e depois a técnica.
function par(e, parte, ctx){
  const f = x => combinam(e, x) && orgEx(x)!=='todos';
  return melhores(parte, ctx, f)[0] || melhores('tecnica', ctx, f)[0];
}
export function sugerirTreino(ctx){
  ctx = { ...ctx, usados:new Set(ctx.usados) };
  const blocos = [];
  for(const [parte, min] of PARTES[ctx.carga]){
    let ex = null;
    const f = parte==='aquecer' ? e=>orgEx(e)!=='metade' : undefined;
    for(const e of melhores(parte, ctx, f)){
      if(orgEx(e)!=='metade'){ ex = [e.id]; break; }
      const b = par(e, parte, ctx); if(b){ ex = [e.id, b.id]; break; }
    }
    if(!ex) continue;
    if(parte==='aquecer'){ const g = ctx.todos.find(x=>x.id===temaDe(ctx.objetivo)?.gr); if(g && !ctx.usados.has(g.id)) ex.push(g.id); }
    ex.forEach(id=>ctx.usados.add(id));
    blocos.push({ fase:faseParte(parte, ctx.todos.find(e=>e.id===ex[0])), min, ex });
  }
  return blocos;
}

// Exercícios semelhantes ao que está no bloco i, estação j, do mais parecido para o menos.
// Ficam de fora os já usados na semana e os que não cabem (espaço, 1 só GR, 2.ª estação).
export function semelhantes(blocos, i, j, ctx){
  const por = id => ctx.todos.find(e=>e.id===id), a = por(blocos[i].ex[j]), outro = por(blocos[i].ex[1-j]), fase = blocos[i].fase;
  const usados = new Set([...ctx.usados, ...blocos.flatMap(b=>b.ex)]), comGrupo = outro && outro.cat!=='gr';
  const serve = e => !usados.has(e.id) && (ctx.espaco!=='q' || e.q) && (e.cat==='gr') === (a?.cat==='gr')
    && !(ctx.carga==='baixa' && cargaEx(e)==='alta')
    && (e.cat==='gr' || (comGrupo ? combinam(e, outro) && orgEx(e)!=='todos' : orgEx(e)!=='metade' || (a && orgEx(a)==='metade')));
  const pts = e => { const nota = ctx.av?.[e.id]?.estrelas;
    return (a && e.cat===a.cat ? 5 : 0) + (a?.sub && e.sub===a.sub ? 4 : 0) + (a && norm(e.momento)===norm(a.momento) ? 2 : 0) + (faseDe(e, i)===fase ? 3 : 0)
      - (a ? 1.5 * Math.abs(NIVEL[cargaEx(e)] - NIVEL[cargaEx(a)]) : 0) + pesoTema(e, ctx.objetivo) * .6 + (nota ? (nota - 3) * 1.5 : 0) - (ctx.recentes.has(e.id) ? 2 : 0); };
  return ctx.todos.filter(serve).map(e=>({ e, p:pts(e) })).sort((x,y)=>y.p-x.p).map(x=>x.e);
}
