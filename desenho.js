// Desenho dos exercícios no campo (SVG). Unidades = metros.
//
// Vistas (view.v):
//   'M'  meio campo, baliza em cima. x 0..68 (largura), y 0..52.5 (0 = linha de fundo, 52.5 = meio-campo)
//   'Mf' meio campo, baliza em baixo (mesmas coordenadas, y invertido no desenho)
//   'Q'  1/4 de campo deitado, baliza à esquerda. x 0..52.5 (0 = linha de fundo), y 0..34 (largura)
//   'Qf' igual mas baliza à direita (x 0 = meio-campo)
//   view.c: só nas vistas Q — true = faixa do meio (com a baliza inteira); false = canto (linha lateral em y=0)
//   view.nogoal: não desenha a baliza do campo
//   view.box: [x0,y0,w,h] para recortar outra zona
//
// Elementos (els):
//   ex.rot: setas de rotação ({t:'rot', d:[...], k}) desenhadas por cima.
//   {t:'p', c:'o'|'b'|'y'|'g'|'w', x, y, l:'DC'}   jogador (laranja ataca, azul defende/sai, amarelo apoio, g = GR, w = treinador)
//   {t:'pass'|'run'|'drib'|'rot' (rotação: para onde vai o atleta depois, a amarelo), d:[x1,y1,x2,y2], k:curva, n:número, faint:true, s/e:recuo no início/fim}
//   {t:'cone', x, y, c:'o'|'r'|'y'|'b'}   {t:'cones', pts:[[x,y],...], c}
//   {t:'gate', x, y, w, v:true(vertical), c}   porta de 2 cones
//   {t:'goal', x, y, o:'n'|'s'|'e'|'w', w, d}   baliza móvel (o = para onde está virada a boca)
//   {t:'mini', x, y, o}   minibaliza
//   {t:'ball', x, y, n}   {t:'zone', x,y,w,h}   {t:'area', x,y,w,h, nc:true(sem cones)}
//   {t:'circ', x,y,r}   {t:'line', d:[x1,y1,x2,y2], dash:true}   {t:'txt', x,y,s, a:'start'|'middle'|'end', fs}

const COR = { o:['#ff7a1a','#fff'], b:['#1f6fe5','#fff'], y:['#ffd400','#1b1b00'], g:['#151515','#fff'], w:['#ffffff','#0b3d24'] };
const CONE = { o:['#ff8c1a','#7a3a00'], r:['#e53935','#6d0f0f'], y:['#ffd400','#7a6500'], b:['#2f80ff','#0b2c6b'] };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
let seq = 0;

function vista(v){
  const t = v.v || 'M', q = t[0] === 'Q', off = v.c ? 17 : 0;
  const box = v.box || (q ? [-3, -1.5, 58.5, 37] : t === 'Mf' ? [-2, -1.5, 72, 57.5] : [-2, -3, 72, 57.5]);
  const m = t === 'M' ? null : t === 'Mf' ? '1 0 0 -1 0 52.5' : t === 'Q' ? `0 1 1 0 0 ${-off}` : `0 1 -1 0 52.5 ${-off}`;
  const f = v.box ? Math.max(0.5, Math.min(1, box[2] / (q ? 58.5 : 72))) : 1; // zoom: tudo mais pequeno
  return { box, m, q, f, R: v.r || (q ? 1.75 : 2.1)*f, fs: v.fs || (q ? 1.45 : 1.65)*f };
}

function campo(v, id){
  const H = 52.5, ln = 'fill="none" stroke="#f4fff6" stroke-width="0.28" stroke-opacity="0.9"', L = [];
  for(let i = -2; i < 12; i++) L.push(`<rect x="-30" y="${i*5.25}" width="128" height="5.25" fill="${(i+20)%2 ? '#2f7d3a' : '#358a40'}"/>`);
  L.push(`<rect x="0" y="0" width="68" height="${H}" ${ln}/><rect x="13.84" y="0" width="40.32" height="16.5" ${ln}/><rect x="24.84" y="0" width="18.32" height="5.5" ${ln}/>`);
  L.push(`<circle cx="34" cy="11" r="0.3" fill="#f4fff6"/><circle cx="34" cy="${H}" r="0.3" fill="#f4fff6"/>`);
  L.push(`<clipPath id="d${id}"><rect x="-4" y="16.5" width="76" height="40"/></clipPath><clipPath id="m${id}"><rect x="0" y="0" width="68" height="${H}"/></clipPath>`);
  L.push(`<circle cx="34" cy="11" r="9.15" ${ln} clip-path="url(#d${id})"/><circle cx="34" cy="${H}" r="9.15" ${ln} clip-path="url(#m${id})"/>`);
  if(!v.nogoal) L.push(baliza(34, 0, 's', 7.32, 2));
  return L.join('');
}

function baliza(x, y, o, w, d){
  const h = w / 2, net = [];
  let r;
  if(o === 's' || o === 'n'){ const y0 = o === 's' ? y - d : y; r = [x - h, y0, w, d];
    for(let i = 1; i < w / 0.9; i++) net.push(`<line x1="${x - h + i*0.9}" y1="${y0}" x2="${x - h + i*0.9}" y2="${y0 + d}"/>`); }
  else { const x0 = o === 'e' ? x - d : x; r = [x0, y - h, d, w];
    for(let i = 1; i < w / 0.9; i++) net.push(`<line x1="${x0}" y1="${y - h + i*0.9}" x2="${x0 + d}" y2="${y - h + i*0.9}"/>`); }
  return `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" fill="#ffffff22" stroke="#fff" stroke-width="0.32"/><g stroke="#fff" stroke-width="0.08" opacity=".6">${net.join('')}</g>`;
}

const recua = (x1, y1, x2, y2, a, b) => { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1; return [x1 + dx/l*a, y1 + dy/l*a, x2 - dx/l*b, y2 - dy/l*b]; };
function seta(e, R, id, f = 1){
  let [x1, y1, x2, y2] = recua(...e.d, e.s != null ? e.s*f : R + 0.4*f, e.e != null ? e.e*f : R + 0.5*f);
  const rot = e.t === 'rot', cor = rot ? '#ffe14d' : '#fff';
  const base = `fill="none" stroke="${cor}" stroke-width="${(rot ? 0.55 : 0.38)*f}" stroke-linecap="round" marker-end="url(#${rot ? 'ar' : 'ah'}${id})"${e.faint ? ' opacity="0.55"' : ''}`;
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1;
  if(e.t === 'drib'){
    const nx = -dy/l, ny = dx/l, n = Math.max(2, Math.round((l - 1.6*f)/(2.2*f))); let p = `M${x1.toFixed(2)} ${y1.toFixed(2)}`;
    for(let i = 1; i <= n*8; i++){ const t = i/(n*8)*(l - 1.6*f)/l, w = Math.sin(i/8*Math.PI*2)*0.75*f; p += ` L${(x1 + dx*t + nx*w).toFixed(2)} ${(y1 + dy*t + ny*w).toFixed(2)}`; }
    return `<path d="${p} L${x2.toFixed(2)} ${y2.toFixed(2)}" ${base}/>`;
  }
  const k = e.k || 0, mx = (x1 + x2)/2, my = (y1 + y2)/2, cx = mx - dy/l*k, cy = my + dx/l*k;
  let out = `<path d="M${x1.toFixed(2)} ${y1.toFixed(2)} Q${cx.toFixed(2)} ${cy.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}" ${base}${e.t === 'run' ? ` stroke-dasharray="${1.1*f} ${0.9*f}"` : rot ? ` stroke-dasharray="${0.05*f} ${0.8*f}"` : ''}/>`;
  if(e.n != null){ const nx = (mx + cx)/2, ny = (my + cy)/2;
    out += `<circle cx="${nx}" cy="${ny}" r="${1.15*f}" fill="#0b3d24" stroke="#fff" stroke-width="0.2"/><text x="${nx}" y="${ny + 0.45*f}" font-size="${1.3*f}" font-weight="700" text-anchor="middle" fill="#fff">${esc(e.n)}</text>`; }
  return out;
}
const cone = (x, y, c = 'o', k = 1) => { const [f, s] = CONE[c] || CONE.o; return `<path d="M${x - 0.7*k} ${y + 0.5*k}L${x} ${y - 0.8*k}L${x + 0.7*k} ${y + 0.5*k}z" fill="${f}" stroke="${s}" stroke-width="0.1"/>`; };

export function desenhar(ex){
  const id = ++seq, V = vista(ex.view || {}), R = V.R, fs = V.fs, f = V.f, [x0, y0, w, h] = V.box;
  let s = `<svg viewBox="${x0} ${y0} ${w} ${h}" role="img" aria-label="${esc(ex.titulo || '')}" font-family="Inter,system-ui,sans-serif"><defs><marker id="ah${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker><marker id="ar${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ffe14d"/></marker><clipPath id="cp${id}"><rect x="${x0}" y="${y0}" width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#cp${id})"><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#2f7d3a"/>`;
  s += V.m ? `<g transform="matrix(${V.m})">${campo(ex.view || {}, id)}</g>` : campo(ex.view || {}, id);
  const meio = [], topo = [];
  for(const e of [...(ex.els || []), ...(ex.rot || [])]){
    switch(e.t){
      case 'zone': s += `<rect x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" rx="0.8" fill="#ffd400" fill-opacity="0.16" stroke="#ffd400" stroke-width="0.2" stroke-dasharray="0.8 0.6"/>`; break;
      case 'area': s += `<rect x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" fill="#ffffff0d" stroke="#fff" stroke-opacity=".7" stroke-width="0.2" stroke-dasharray="0.9 0.7"/>`;
        if(!e.nc) [[e.x, e.y], [e.x + e.w, e.y], [e.x, e.y + e.h], [e.x + e.w, e.y + e.h]].forEach(([a, b]) => meio.push(cone(a, b, e.c, f))); break;
      case 'line': s += `<line x1="${e.d[0]}" y1="${e.d[1]}" x2="${e.d[2]}" y2="${e.d[3]}" stroke="#fff" stroke-opacity=".6" stroke-width="0.22"${e.dash !== false ? ' stroke-dasharray="0.9 0.7"' : ''}/>`; break;
      case 'circ': s += `<circle cx="${e.x}" cy="${e.y}" r="${e.r}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="0.18" stroke-dasharray="0.7 0.6"/>`; break;
      case 'goal': s += baliza(e.x, e.y, e.o || 's', e.w || 5, e.d || 1.6); break;
      case 'mini': s += baliza(e.x, e.y, e.o || 's', e.w || 3, e.d || 1.1); break;
      case 'cone': meio.push(cone(e.x, e.y, e.c, f)); break;
      case 'cones': e.pts.forEach(([a, b]) => meio.push(cone(a, b, e.c, f))); break;
      case 'gate': { const g = (e.w || 2)/2; meio.push(e.v ? cone(e.x, e.y - g, e.c, f) + cone(e.x, e.y + g, e.c, f) : cone(e.x - g, e.y, e.c, f) + cone(e.x + g, e.y, e.c, f)); break; }
      case 'ball': for(let i = 0; i < (e.n || 1); i++) meio.push(`<circle cx="${e.x + i*1.1*f}" cy="${e.y}" r="${0.55*f}" fill="#fff" stroke="#222" stroke-width="0.12"/>`); break;
      case 'pass': case 'run': case 'drib': case 'rot': meio.push(seta(e, R, id, f)); break;
      case 'txt': topo.push(`<text x="${e.x}" y="${e.y}" font-size="${e.fs ? e.fs*f : fs*0.9}" font-weight="600" text-anchor="${e.a || 'middle'}" fill="#fff" paint-order="stroke" stroke="#0b3d24" stroke-width="0.5">${esc(e.s)}</text>`); break;
      case 'p': { const [bg, fg] = COR[e.c] || COR.o, r = e.r ? e.r*f : R;
        topo.push(`<circle cx="${e.x}" cy="${e.y + 0.35}" r="${r}" fill="#00000040"/><circle cx="${e.x}" cy="${e.y}" r="${r}" fill="${bg}" stroke="${e.c === 'w' ? '#0b3d24' : '#fff'}" stroke-width="0.3"/>` +
          (e.l ? `<text x="${e.x}" y="${e.y + fs*0.36*(r/R)}" font-size="${(e.l.length > 2 ? 0.8 : 1)*fs*(r/R)}" font-weight="700" text-anchor="middle" fill="${fg}">${esc(e.l)}</text>` : ''));
        break; }
    }
  }
  return s + meio.join('') + topo.join('') + '</g></svg>';
}

// Legenda das setas (para pôr por cima ou por baixo do desenho)
export const LEGENDA = `<span><svg width="30" height="10"><line x1="2" y1="5" x2="22" y2="5" stroke="currentColor" stroke-width="2.2"/><path d="M20 1L28 5L20 9z" fill="currentColor"/></svg>passe/remate</span>
<span><svg width="30" height="10"><line x1="2" y1="5" x2="22" y2="5" stroke="currentColor" stroke-width="2.2" stroke-dasharray="4 3"/><path d="M20 1L28 5L20 9z" fill="currentColor"/></svg>sem bola</span>
<span><svg width="30" height="10"><path d="M2 5q2.5-4 5 0t5 0t5 0t5 0" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M20 1L28 5L20 9z" fill="currentColor"/></svg>condução</span>
<span><svg width="30" height="10"><line x1="2" y1="5" x2="21" y2="5" stroke="#e0b000" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="0.1 4.5"/><path d="M20 1L28 5L20 9z" fill="#e0b000"/></svg>rotação</span>`;
