// Sugestões de treino: regras sobre a biblioteca de exercícios (sem IA e sem custos).
// Entram o objetivo, a carga física e o espaço; nunca repete exercícios da mesma semana.

export const CARGAS = [['baixa','Baixa'],['media','Média'],['alta','Alta']];

// pesos: categoria ou "categoria/subcategoria". kw: palavras no título ou no objetivo do exercício.
export const TEMAS = [
  { nome:'Sair a jogar', kw:/sair a jogar|saida|padroes/, pesos:{ rondos:2, 'tec-of/Passe':2, 'tec-of/Receção orientada':3 } },
  { nome:'Posse e passe', kw:/posse|passe|manter a bola|apoios/, pesos:{ rondos:4, 'tec-of/Passe':4, 'tec-of/Receção orientada':3 } },
  { nome:'Defender cruzamentos', kw:/cruzamento|bolas aereas|afastar/, pesos:{ 'tec-def/Cabeceamento defensivo':5, 'org-def':2, 'tec-def/Marcação':2 } },
  { nome:'Cabeceamento', kw:/cabec/, pesos:{ 'tec-of/Cabeceamento':4, 'tec-def/Cabeceamento defensivo':4, 'tec-of/Cruzamento':2 } },
  { nome:'Cruzamento e ataque pelos corredores', kw:/cruza|corredor|amplitude/, pesos:{ 'tec-of/Cruzamento':5, 'org-of':2, 'tec-of/Cabeceamento':2 } },
  { nome:'Finalização', kw:/remat|\ba baliza|finaliz/, pesos:{ 'tec-of/Finalização':5, 'tec-of/Cabeceamento':2, 'org-of':2, jogos:1 } },
  { nome:'1x1 ofensivo e drible', kw:/1x1|drible|fintar|conduzir/, pesos:{ 'tec-of/Drible e 1x1':5, 'tec-of/Condução':4, 'tec-of/Finalização':2 } },
  { nome:'Defender 1x1 e marcação', kw:/marca|desarme|cobertura|defensor/, pesos:{ 'tec-def/Desarme':4, 'tec-def/Marcação':4, 'tec-def/Cobertura':4, 'tec-def/Posição defensiva':4, 'tec-def/Interceção':3 } },
  { nome:'Pressão e organização defensiva', kw:/pression|pressao|linha de 4|compact|equipa curta/, pesos:{ 'org-def':5, 'tec-def/Cobertura':3, 'tec-def/Interceção':3, 'tec-def/Posição defensiva':2 } },
  { nome:'Transições', kw:/transic|perda|contra-ataque|roubo|atacar rapido/, pesos:{ transicoes:5 } },
  { nome:'Bolas paradas', kw:/canto|livre lateral|livres laterais|lancamento|bola parada/, pesos:{ 'bolas-paradas':6, 'tec-of/Cabeceamento':2, 'tec-def/Cabeceamento defensivo':2 } },
];

// Minutos por carga e nº de exercícios (3 ou 4, a contar cada estação como 1). Poucos exercícios e mais tempo em cada um.
// 3: aquecer, principal, final. 4: aquecer, técnica, principal, final.
// est3/est4: o principal são 2 estações ao mesmo tempo. Com 4 fica sem a técnica; com 3 fica sem o jogo final.
const MINUTOS = {
  baixa: { 3:[10,25,25], 4:[10,15,20,15], est4:[10,30,20], est3:[10,50] },
  media: { 3:[10,30,30], 4:[10,20,20,20], est4:[10,35,25], est3:[10,60] },
  alta:  { 3:[15,30,30], 4:[10,20,20,25], est4:[10,40,25], est3:[15,60] },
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
  return pCarga + (/^org-|transicoes/.test(e.cat) ? 4 : 0);
}

// Jogos que ganham com o campo inteiro.
const APROVEITA_INTEIRO = new Set(['jr-11x11', 'jr-saida-obrigatoria', 'od-bloco-3-zonas']);

// ctx: { todos, espaco ('q' 1/4, 'm' 1/2, 'c' inteiro), carga, objetivo, usados:Set, recentes:Set, evitar:Set, av }
function pontos(e, parte, ctx){
  if(ctx.usados.has(e.id) || (ctx.espaco==='q' && !e.q)) return null;
  const p = pesoParte(e, parte, ctx.carga); if(p==null) return null;
  const nota = ctx.av?.[e.id]?.estrelas;
  return p + pesoTema(e, ctx.objetivo) * (parte==='aquecer' ? .5 : 1) + (nota ? (nota - 3) * 2 : 0) + (e.prio ? 1 : 0)
    + (ctx.espaco==='c' && APROVEITA_INTEIRO.has(e.id) ? 4 : 0)
    - (ctx.recentes.has(e.id) ? 3 : 0) - (ctx.evitar.has(e.id) ? 5 : 0) + Math.random() * 1.5;
}
const melhores = (parte, ctx, filtro = ()=>true) => ctx.todos.filter(filtro).map(e=>({ e, p:pontos(e, parte, ctx) })).filter(x=>x.p!=null).sort((a,b)=>b.p-a.p).map(x=>x.e);
// 2 estações ao mesmo tempo: só há 1 GR, e 2 exercícios de 1/2 campo só cabem em campo inteiro ('c').
const combinam = (a, b, espaco) => a.id!==b.id && !(usaGR(a) && usaGR(b)) && (a.q || b.q || espaco==='c');

// 2.ª estação para meio plantel: tenta a parte pedida e depois a técnica.
function par(e, parte, ctx){
  const f = x => combinam(e, x, ctx.espaco) && orgEx(x)!=='todos';
  return melhores(parte, ctx, f)[0] || melhores('tecnica', ctx, f)[0];
}
// ctx.max = nº máximo de exercícios no treino (3 ou 4).
export function sugerirTreino(ctx){
  ctx = { ...ctx, usados:new Set(ctx.usados) };
  const sozinho = e => orgEx(e)!=='metade', usa = ids => { ids.forEach(id=>ctx.usados.add(id)); return ids; };
  const um = parte => { const e = melhores(parte, ctx, sozinho)[0]; return e ? usa([e.id]) : null; };
  // O principal escolhe-se primeiro e tem de ser do objetivo, se houver. Prefere-se um exercício para todos:
  // um para meio plantel obriga a 2 estações, o que é mais difícil de gerir.
  const doTema = e => pesoTema(e, ctx.objetivo)>=3, lista = melhores('principal', ctx);
  let principal = null;
  for(const e of [...lista.filter(e=>doTema(e) && sozinho(e)), ...lista.filter(e=>doTema(e) && !sozinho(e)), ...lista.filter(e=>!doTema(e))]){
    if(sozinho(e)){ principal = usa([e.id]); break; }
    const b = par(e, 'principal', ctx); if(b){ principal = usa([e.id, b.id]); break; }
  }
  const est = principal?.length===2, partes = ctx.max===3 ? (est ? ['aquecer','principal'] : ['aquecer','principal','final']) : est ? ['aquecer','principal','final'] : ['aquecer','tecnica','principal','final'];
  const feitos = { principal };
  for(const x of ['final','aquecer','tecnica']) if(partes.includes(x)) feitos[x] = um(x);
  const min = MINUTOS[ctx.carga][est ? 'est'+ctx.max : ctx.max];
  return partes.map((parte, i)=>feitos[parte] && { fase:faseParte(parte, ctx.todos.find(e=>e.id===feitos[parte][0])), min:min[i], ex:feitos[parte] }).filter(Boolean);
}

// Exercícios semelhantes ao que está no bloco i, estação j, do mais parecido para o menos.
// Ficam de fora os já usados na semana e os que não cabem (espaço, 1 só GR, 2.ª estação).
export function semelhantes(blocos, i, j, ctx){
  const por = id => ctx.todos.find(e=>e.id===id), a = por(blocos[i].ex[j]), outro = por(blocos[i].ex[1-j]), fase = blocos[i].fase;
  const usados = new Set([...ctx.usados, ...blocos.flatMap(b=>b.ex)]), comGrupo = outro && outro.cat!=='gr';
  const serve = e => !usados.has(e.id) && (ctx.espaco!=='q' || e.q) && (e.cat==='gr') === (a?.cat==='gr')
    && !(ctx.carga==='baixa' && cargaEx(e)==='alta')
    && (e.cat==='gr' || (comGrupo ? combinam(e, outro, ctx.espaco) && orgEx(e)!=='todos' : orgEx(e)!=='metade' || (a && orgEx(a)==='metade')));
  const pts = e => { const nota = ctx.av?.[e.id]?.estrelas;
    return (a && e.cat===a.cat ? 5 : 0) + (a?.sub && e.sub===a.sub ? 4 : 0) + (a && norm(e.momento)===norm(a.momento) ? 2 : 0) + (faseDe(e, i)===fase ? 3 : 0)
      - (a ? 1.5 * Math.abs(NIVEL[cargaEx(e)] - NIVEL[cargaEx(a)]) : 0) + pesoTema(e, ctx.objetivo) * .6 + (nota ? (nota - 3) * 1.5 : 0) - (ctx.recentes.has(e.id) ? 2 : 0); };
  return ctx.todos.filter(serve).map(e=>({ e, p:pts(e) })).sort((x,y)=>y.p-x.p).map(x=>x.e);
}
