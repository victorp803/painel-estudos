/* Kit e player das aulas interativas.
   Uma aula = lista de telas. Cada tela tem passos (uma frase cada) e um desenho calculado
   a partir do passo e do estado da tela: o mesmo passo sempre gera o mesmo desenho. */
(function(){
'use strict';
const PAINEL_ARTIFACT='https://claude.ai/artifact/TbdhLAmx6pT4ko1jqWBmR3';
const COLORS={ia:['light-dark(#d4452f,#ff7a64)','light-dark(#fde9e5,#3a1b16)','Linha IA'],dados:['light-dark(#1d7a3f,#9fdc6a)','light-dark(#e3f3e6,#1a2c15)','Linha Dados'],eng:['light-dark(#1f5fa8,#8cc8ff)','light-dark(#e6effa,#16223a)','Linha Engenharia de IA'],ms:['light-dark(#9a6200,#ffc857)','light-dark(#fdf1d8,#2e2410)','Curso de Agentes (Microsoft)'],ux:['light-dark(#6a46c9,#b8a4ff)','light-dark(#efeafd,#221a3a)','Curso de UX/UI']};
/* catálogo: ordem do plano; ready = aula pronta */
const CAT=[
 ['ia1','ia','Fundamentos de IA e LLMs',1],['ia2','ia','Engenharia de prompt',1],['dados1','dados','Fundamentos de dados',1],['dados2','dados','SQL',1],
 ['dados3','dados','Python para dados',1],['ia3','ia','Engenharia de IA',1],['dados4','dados','Power BI',1],['ia4','ia','Arquitetura de agentes',1],['dados5','dados','IA para dados',1],
 ['eng1','eng','00 · Fundamentos de backend',1],['eng2','eng','01 · Fundamentos de LLM',1],['eng3','eng','02 · Prompt e contexto',1],['eng4','eng','03 · Representações',1],['eng5','eng','04 · RAG',1],['eng6','eng','05 · Ferramentas e agentes',1],['eng7','eng','06 · Avaliação',1],['eng8','eng','07 · Segurança',1],['eng9','eng','08 · LLMOps e serving',1],['eng10','eng','09 · Adaptação',1],['eng11','eng','10 · Avançado',1],
 ['ux1','ux','UX/UI 1 · O que é UX e o que é UI',1],['ux2','ux','UX/UI 2 · Pesquisa com usuários',1],['ux3','ux','UX/UI 3 · Arquitetura da informação e wireframes',1],['ux4','ux','UX/UI 4 · Design de interface',1],['ux5','ux','UX/UI 5 · Protótipo, teste e design system',1]
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const painelHref=()=>/\/aulas(\/|\.html)/.test(location.pathname)?'/':PAINEL_ARTIFACT;
/* ---------- blocos ---------- */
const K={esc,
 sim:(t='simulação')=>`<span class="sim">${t}</span>`,
 nw:(on)=>on?' new':'',
 chat(msgs,o={}){return `<div class="chat${o.cls?' '+o.cls:''}">${K.sim(o.tag)}${msgs.map(m=>`<div class="msg ${m.r}${K.nw(m.n)}">${m.who?`<span class="who">${m.who}</span>`:''}${m.h}</div>`).join('')}</div>`},
 flow(nodes,o={}){return `<div class="flow${o.v?' v':''}">${nodes.map((n,i)=>(i?`<span class="arr${K.nw(n.n)}" aria-hidden="true">→</span>`:'')+`<div class="node${n.hi?' hi':''}${n.dim?' dim':''}${K.nw(n.n)}"><b>${n.b}</b>${n.s?`<small>${n.s}</small>`:''}</div>`).join('')}</div>`},
 cards(items){return `<div class="cards">${items.map(c=>`<div class="card${c.hi?' hi':''}${K.nw(c.n)}">${c.ic?`<div class="ic">${c.ic}</div>`:''}<b>${c.b}</b><p>${c.p||''}</p></div>`).join('')}</div>`},
 chips(t,o={}){return `<div class="chips">${t.map((x,i)=>`<span class="chip${(o.hi||[]).includes(i)?' hi':''}${(o.ghost||[]).includes(i)?' ghost':''}${(o.nw||[]).includes(i)?' new':''}">${esc(x)}</span>`).join('')}</div>`},
 bars(items,o={}){const mx=Math.max(...items.map(i=>i.v));return `<div class="bars" style="${o.lw?`--lw:${o.lw};--lwm:${o.lwm||o.lw}`:''}">${items.map((it,i)=>`<div class="brow${i===0&&o.top!==false?' top':''}"><span class="l">${esc(it.l)}</span><span class="t"><span style="width:${(it.v/(o.max||mx)*100).toFixed(1)}%"></span></span><span class="v">${o.fmt?o.fmt(it.v):Math.round(it.v*100)+'%'}</span></div>`).join('')}</div>`},
 split(a,b){return `<div class="split">${a}${b}</div>`},
 pane(h,body,o={}){return `<div class="pane${o.hi?' hi':''}${o.dim?' dim':''}${K.nw(o.n)}">${o.tag?K.sim(o.tag):''}<h3>${h}</h3>${body}</div>`},
 ul:(xs)=>`<ul>${xs.map(x=>`<li>${x}</li>`).join('')}</ul>`,
 term(html,o={}){return `<div class="term">${K.sim(o.tag)}${html}</div>`},
 seg(act,opts,val){return `<div class="seg" role="group">${opts.map(([v,l])=>`<button data-act="${act}" data-v="${v}" aria-pressed="${String(v)===String(val)}">${l}</button>`).join('')}</div>`},
 col:(...xs)=>`<div class="col">${xs.join('')}</div>`,
 table(head,rows,o={}){return `<div class="tblw${K.nw(o.n)}"><table class="tbl"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r,i)=>`<tr class="${(o.hiRows||[]).includes(i)?'hi':''}">${r.map((c,j)=>`<td class="${(o.num||[]).includes(j)?'n':''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`},
 sql(code){const KW=/\b(SELECT|FROM|WHERE|ORDER BY|GROUP BY|HAVING|LIMIT|AS|AND|OR|DESC|ASC|JOIN|LEFT JOIN|INNER JOIN|ON|WITH|CASE|WHEN|THEN|ELSE|END|OVER|PARTITION BY|COUNT|SUM|AVG|MIN|MAX|ROW_NUMBER|LAG|CREATE INDEX|NULL|IS|IN|DISTINCT)\b/g;
  return esc(code).replace(/(&#39;.*?&#39;)/g,'\u0001$1\u0002').replace(/--[^\n]*/g,m=>`<span class="c">${m}</span>`).split(/(\u0001[^\u0002]*\u0002)/).map(s=>s.startsWith('\u0001')?`<span class="s">${s.slice(1,-1)}</span>`:s.replace(KW,'<span class="k">$1</span>')).join('')},
 py:s=>esc(s).replace(/(#[^\n]*)|(&#39;.*?&#39;|&quot;.*?&quot;)|\b(import|from|as|for|in|def|return|if|else|print|True|False|None|while|break)\b/g,(m,c,st,kw)=>c?`<span class="c">${c}</span>`:st?`<span class="s">${st}</span>`:`<span class="k">${kw}</span>`),
 cell:(code,out,o={})=>`<div class="con${o.tight?' tight':''}${o.stack?' stack':''}">${K.term(o.raw?code:K.py(code),{tag:o.tag||'notebook · simulação'}).replace('class="term"','class="term code"')}${out!=null?`<div class="term out${o.n?' new':''}">${K.sim(o.otag||'saída')}${o.rawOut?out:esc(out)}</div>`:''}</div>`,
 mean:a=>a.reduce((x,y)=>x+y,0)/a.length,
 median:a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2},
 std:a=>{const m=K.mean(a);return Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/a.length)},
 pct:(a,p)=>{const s=[...a].sort((x,y)=>x-y),r=(s.length-1)*p,lo=Math.floor(r);return s[lo]+(s[Math.min(lo+1,s.length-1)]-s[lo])*(r-lo)},
 brl:v=>'R$ '+v.toFixed(v%1?2:0).replace('.',','),
 softmax(logits,T){const m=Math.max(...logits);const e=logits.map(l=>Math.exp((l-m)/T));const s=e.reduce((a,b)=>a+b,0);return e.map(x=>x/s)},
 icon(n){const P={chat:'M4 5h16v10H9l-5 4z',img:'M4 5h16v14H4zM7 15l3-4 3 3 2-2 3 4',mic:'M12 4a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v3',file:'M6 3h8l4 4v14H6zM14 3v4h4',lock:'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',check:'M5 12l4 4 10-10',box:'M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10',db:'M5 6c0-2 14-2 14 0v12c0 2-14 2-14 0zM5 6c0 2 14 2 14 0M5 12c0 2 14 2 14 0',bolt:'M13 3L5 14h6l-1 7 8-11h-6z',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6',globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'};return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]||P.box}"/></svg>`}
};
/* mocks de tela: celular e caixas de wireframe */
K.box=(h,o={})=>`<div style="height:${h}px;border-radius:${o.r||8}px;background:${o.c||'var(--rule)'}${o.w?';width:'+o.w:''}${o.s?';'+o.s:''}"></div>`;
K.tx=(t,o={})=>`<div style="font-size:${o.fs||14}px;font-weight:${o.fw||400};line-height:1.35;color:${o.c||'inherit'}${o.s?';'+o.s:''}">${t}</div>`;
K.btn=(t,o={})=>`<div style="min-height:${o.h||44}px;display:grid;place-items:center;border-radius:${o.r||12}px;font-weight:700;font-size:15px;background:${o.bg||'var(--c)'};color:${o.fg||'light-dark(#fff,#0b100e)'}${o.s?';'+o.s:''}">${t}</div>`;
K.phone=(inner,o={})=>`<div class="pane${o.hi?' hi':''}${o.n?' new':''}" style="width:min(${o.w||260}px,100%);border-radius:28px;padding:32px 14px 16px">${K.sim(o.tag||'simulação')}<div style="display:grid;gap:${o.gap||8}px">${inner}</div></div>`;
/* ---------- player ---------- */
function run(L){
 const col=COLORS[L.line]||COLORS.ia;
 document.documentElement.style.setProperty('--c',col[0]);document.documentElement.style.setProperty('--s',col[1]);
 document.title=L.title+' · Aula';
 const key='aula-pos-'+L.id;
 const S=L.screens;S.forEach(s=>{s.st=Object.assign({},s.init||{});if(s.quiz&&!s.steps)s.steps=[st=>st.pick==null?(s.quiz.say||'Escolha uma resposta.'):s.quiz.opts[st.pick].ok?'Continue quando quiser.':'Leia a explicação e tente outra opção, ou continue.']});
 const total=S.reduce((a,s)=>a+s.steps.length,0);
 let si=0,pi=0;
 try{const p=JSON.parse(localStorage.getItem(key)||'null');if(p&&S[p.si]){si=p.si;pi=Math.min(p.pi,S[p.si].steps.length-1)}}catch(e){}
 document.body.innerHTML=`<div class="app"><div><header class="bar"><a class="home" href="${painelHref()}" ${/\/aulas\//.test(location.pathname)?'':'target="_blank" rel="noopener"'}>← <span>Painel</span></a><span class="ttl"><i>${esc(col[2])}</i> · ${esc(L.title)}</span><button class="lnk" id="src">Fontes</button></header><div class="prog"><span id="pg"></span></div></div>
 <main class="stage" id="stage"><div><div class="kick" id="kick"></div><h2 id="h"></h2></div><div class="scene" id="scene" aria-live="polite"></div><div><p class="say" id="say"></p><div class="dots" id="dots"></div></div></main>
 <footer class="foot"><button class="btn" id="back">Voltar</button><span class="n" id="n"></span><button class="btn go" id="go">Continuar</button></footer></div>
 <dialog id="dlg"><h3>Fontes desta aula</h3><ul>${(L.sources||[]).map(s=>`<li><a href="${s.u}" target="_blank" rel="noopener">${esc(s.t)}</a></li>`).join('')}</ul><p class="cap" style="text-align:left">Telas marcadas com “simulação” imitam a interface; valores marcados como ilustrativos não são medições reais.</p><button class="btn" id="dlgx">Fechar</button></dialog>`;
 const $=id=>document.getElementById(id);
 let lastKey='';
 function draw(){
  const s=S[si],st=s.st;
  const done=S.slice(0,si).reduce((a,x)=>a+x.steps.length,0)+pi+1;
  $('pg').style.width=(done/total*100)+'%';
  $('kick').textContent=s.kick||'';$('h').textContent=s.t;
  const k=si+':'+pi;const fresh=k!==lastKey;lastKey=k;
  let html='';
  if(s.quiz){html=quizHTML(s)}else html=s.draw(pi,st,K);
  $('scene').innerHTML=html;
  if(!fresh)$('scene').querySelectorAll('.new').forEach(e=>e.classList.remove('new'));
  const say=typeof s.steps[pi]==='function'?s.steps[pi](st):s.steps[pi];
  $('say').innerHTML=say;
  $('dots').innerHTML=s.steps.length>1?s.steps.map((_,i)=>`<i class="${i<=pi?'on':''}"></i>`).join(''):'';
  $('n').textContent=`Tela ${si+1} de ${S.length}`;
  $('back').disabled=si===0&&pi===0;
  const last=si===S.length-1&&pi===s.steps.length-1;
  const gate=s.quiz&&st.pick==null || (s.need&&!s.need(st));
  $('go').disabled=!!gate&&!last;
  $('go').textContent=last?'Concluir aula':'Continuar';
  try{localStorage.setItem(key,JSON.stringify({si,pi}))}catch(e){}
 }
 function quizHTML(s){const q=s.quiz,st=s.st;
  return `<div class="quiz"><p class="q">${q.q}</p>${q.opts.map((o,i)=>{const right=st.pick!=null&&q.opts[st.pick].ok;const cls=st.pick===i?(o.ok?' ok':' no'):(right&&o.ok?' ok':'');return `<button class="opt${cls}" data-act="pick" data-v="${i}" ${st.pick!=null&&o.ok?'aria-label="Resposta certa"':''}><span class="lt">${'ABCD'[i]}</span><span>${o.t}</span></button>`}).join('')}
  ${st.pick!=null?`<div class="fb ${q.opts[st.pick].ok?'ok':'no'} new"><b>${q.opts[st.pick].ok?(q.right||'Isso mesmo.'):(q.wrong||'Ainda não.')}</b>${q.opts[st.pick].fb}</div>`:''}</div>`}
 function next(){const s=S[si];
  if(pi<s.steps.length-1)pi++;else if(si<S.length-1){si++;pi=0}else{finish();return}
  draw();window.scrollTo(0,0)}
 function prev(){if(pi>0)pi--;else if(si>0){si--;pi=S[si].steps.length-1}draw()}
 function finish(){try{localStorage.setItem('aula-done-'+L.id,'1');localStorage.removeItem(key)}catch(e){}
  $('stage').innerHTML=`<div></div><div class="scene"><div class="col"><div class="big new">Aula concluída</div><p class="say" style="text-align:center">Volte ao painel e marque os tópicos de <b>${esc(L.title)}</b> que você já domina.</p><a class="btn go" style="display:inline-flex;align-items:center;text-decoration:none" href="${painelHref()}">Ir para o painel</a><button class="btn" id="again">Refazer a aula</button></div></div><div></div>`;
  $('again').onclick=()=>{si=0;pi=0;S.forEach(s=>s.st=Object.assign({},s.init||{}));location.reload()};$('go').disabled=true;$('pg').style.width='100%'}
 $('go').onclick=next;$('back').onclick=prev;
 $('src').onclick=()=>$('dlg').showModal();$('dlgx').onclick=()=>$('dlg').close();
 $('scene').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const s=S[si];
  if(b.dataset.act==='pick'){if(s.st.pick==null||!s.quiz.opts[s.st.pick].ok)s.st.pick=+b.dataset.v}
  else if(s.on)s.on(b.dataset.act,b.dataset.v,s.st);
  draw()});
 addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('dialog'))return;
  if((e.key==='ArrowRight'||e.key==='Enter')&&!$('go').disabled&&!(e.key==='Enter'&&e.target.tagName==='BUTTON')){e.preventDefault();next()}
  if(e.key==='ArrowLeft'){e.preventDefault();prev()}});
 draw();
}
/* ---------- índice e carregamento ---------- */
function index(){
 const done=id=>{try{return localStorage.getItem('aula-done-'+id)==='1'}catch(e){return false}};
 document.body.innerHTML=`<div class="idx"><a class="lnk" style="display:inline-flex;align-items:center;text-decoration:none;margin-bottom:18px" href="${painelHref()}">← Painel</a><h1>Aulas interativas</h1><p class="sub">Uma aula por fase do roadmap, na ordem do plano. Use Continuar ou a seta → para avançar.</p><div class="ilist">${CAT.map(([id,line,t,ok])=>{const c=COLORS[line];return `<a href="#${id}" class="${ok?'':'soon'}" style="--c:${c[0]}"><b>${esc(t)}</b><span>${esc(c[2])} · ${ok?(done(id)?'Concluída':'Pronta'):'Em produção'}</span></a>`}).join('')}</div></div>`;
}
window.Aula={K,def:run,CAT};
function route(){const id=location.hash.slice(1);const item=CAT.find(c=>c[0]===id&&c[3]);
 if(!item){index();return}
 const sc=document.createElement('script');const P=window.__L&&window.__L['l/'+id+'.js'];if(P)sc.textContent=P;else sc.src='/l_'+id+'.js';sc.onerror=()=>{document.body.innerHTML='<p style="padding:24px">Não foi possível carregar esta aula. Recarregue a página.</p>'};document.body.appendChild(sc)}
addEventListener('hashchange',()=>location.reload());
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',route);else route();
})();
