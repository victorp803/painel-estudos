/* Aula UX/UI 4 — Design de interface (UI)
   Caso único: os wireframes do agendamento do Studio Lume (fictício) viram telas finais, consistentes e legíveis. */
(function(){
const {K}=Aula;
/* contraste WCAG 2: (L1 + 0,05) / (L2 + 0,05) */
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const f2=v=>v.toFixed(2).replace('.',',');
const TXT={a:'#a0a4ab',b:'#6b7280',c:'#374151'};
const R=Object.fromEntries(Object.entries(TXT).map(([k,v])=>[k,ratio(v,'#ffffff')]));
const SP={r:[13,7,22,9,17],o:[16,8,24,8,16]};
const card=(s)=>`<div class="pane" style="width:min(270px,100%);padding:${s[0]}px;border-radius:16px">${K.sim(s===SP.o?'múltiplos de 8':'espaços aleatórios')}<div style="font-weight:700;font-size:17px;margin:14px 0 ${s[1]}px">Volume Brasileiro</div><div style="color:var(--mut);font-size:14px;margin-bottom:${s[2]}px">2 h · R$ 180</div><div style="font-size:14px;margin-bottom:${s[3]}px">Fios mais cheios e marcados.</div>${K.btn('Escolher horário',{s:'margin-top:'+s[4]+'px'})}</div>`;
const BST={p:['Padrão','var(--c)','light-dark(#fff,#0b100e)',''],f:['Foco','var(--c)','light-dark(#fff,#0b100e)','outline:3px solid var(--c);outline-offset:3px'],d:['Desabilitado','var(--rule)','var(--mut)',''],l:['Carregando','var(--c)','light-dark(#fff,#0b100e)','opacity:.8']};
const BSAY={p:'<b>Padrão</b>: como o botão aparece normalmente.',f:'<b>Foco</b>: contorno visível para quem navega com teclado. Nunca remova sem colocar outro no lugar.',d:'<b>Desabilitado</b>: ainda falta escolher o horário. Diga perto do botão o que falta.',l:'<b>Carregando</b>: a reserva está sendo feita. Mostre progresso e evite toque duplo.'};

Aula.def({id:'ux4',line:'ux',title:'Design de interface',
sources:[
 {t:'Learn UI Design: 7 Rules for Creating Gorgeous UI (parte 1)',u:'https://learnui.design/blog/7-rules-for-creating-gorgeous-ui-part-1.html'},
 {t:'Learn UI Design: 7 Rules for Creating Gorgeous UI (parte 2)',u:'https://learnui.design/blog/7-rules-for-creating-gorgeous-ui-part-2.html'},
 {t:'Material Design 3: fundamentos',u:'https://m3.material.io/foundations'},
 {t:'W3C: Understanding WCAG 2.2, Contrast (Minimum)',u:'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html'},
 {t:'web.dev: Learn Accessibility',u:'https://web.dev/learn/accessibility'},
 {t:'Apple Human Interface Guidelines: Accessibility',u:'https://developer.apple.com/design/human-interface-guidelines/accessibility'}],
screens:[
{kick:'Para começar',t:'O wireframe aprovado que ficou bagunçado',steps:[
 'Os wireframes do Lume foram aprovados. Na hora de pôr cor e fonte, as telas ficaram com cara de improviso.',
 'O motivo: cada espaço foi decidido a olho (13, 7, 22 px…), cinco tamanhos de fonte, seis cores sem papel definido.',
 'Interface bonita é, antes de tudo, interface <b>consistente</b>. Esta aula dá as regras.'],
 draw:(p)=>p===0?card(SP.o):K.col(card(SP.r),K.chips(['13 px','7 px','22 px','9 px','17 px'],{hi:p===1?[0,1,2,3,4]:[]}))},
{kick:'Espaçamento',t:'Grid de 8',steps:[
 'Escolha uma base e use só os múltiplos dela. A mais comum é <b>8 px</b>: 8, 16, 24, 32, 48.',
 'Com poucas opções, as decisões ficam rápidas e as telas combinam entre si.'],
 draw:(p)=>`<div class="flow" style="align-items:end">${[8,16,24,32,48].map(v=>`<div style="display:grid;gap:6px;justify-items:center"><div style="width:${v}px;height:${v}px;background:var(--c);border-radius:4px"></div><span class="cap">${v}</span></div>`).join('')}</div>`},
{kick:'Espaçamento',t:'O mesmo cartão, dois espaçamentos',init:{s:'r'},
 steps:[st=>st.s==='r'?'Espaços aleatórios: nada está errado sozinho, mas o conjunto parece desalinhado.':'Múltiplos de 8, e itens relacionados mais perto entre si: o cartão parece organizado sem mudar mais nada.',
  'Proximidade agrupa. Nome e preço ficam juntos; o botão ganha mais respiro.'],
 on:(a,v,st)=>{if(a==='s')st.s=v},
 draw:(p,st)=>K.col(K.seg('s',[['r','Aleatório'],['o','Grid de 8']],st.s),card(SP[st.s]))},
{kick:'Tipografia',t:'Uma escala de tipos',steps:[
 'Defina poucos tamanhos com papel claro: título, subtítulo, corpo e legenda.',
 'Para o corpo no celular, 16 px é um bom ponto de partida, com altura de linha entre 1,4 e 1,6.',
 'Varie o <b>peso</b> antes de variar o tamanho: negrito já cria hierarquia.'],
 draw:(p)=>K.pane('Escala do Lume',[['Título',28,700],['Subtítulo',20,700],['Corpo',16,400],['Legenda',13,400]].map(([n,s,w],i)=>`<div style="display:flex;gap:14px;align-items:baseline;padding:6px 0;border-bottom:1px solid var(--rule)"><span class="cap" style="width:70px;text-align:left">${s} px</span><span style="font-size:${s}px;font-weight:${w};line-height:1.4;${p===1&&i===2?'color:var(--c)':''}">${n}</span></div>`).join(''),{hi:p===2})},
{kick:'Cor',t:'Contraste mínimo: 4,5 para 1',init:{c:'a'},
 steps:[st=>`Este cinza sobre fundo branco tem contraste de <b>${f2(R[st.c])}:1</b>. ${R[st.c]>=4.5?'Passa no nível AA da WCAG para texto comum.':'Não passa: o mínimo AA para texto comum é 4,5:1.'}`,
  'Cinza claro parece elegante no monitor e some no celular ao sol. Meça sempre; não confie no olho.'],
 on:(a,v,st)=>{if(a==='c')st.c=v},
 draw:(p,st)=>K.col(K.seg('c',[['a','Cinza claro'],['b','Cinza médio'],['c','Cinza escuro']],st.c),`<div style="background:#fff;border:1px solid var(--rule);border-radius:16px;padding:20px 24px;width:min(420px,100%)"><p style="margin:0;color:${TXT[st.c]};font-size:16px">Manutenção recomendada a cada 15 a 21 dias.</p></div>`,`<div class="big new" style="font-size:clamp(32px,5vw,52px)">${f2(R[st.c])}:1 ${R[st.c]>=4.5?'✓':'✗'}</div>`,`<p class="cap">${TXT[st.c]} sobre #ffffff · cálculo da WCAG</p>`)},
{kick:'Cor',t:'Cada cor com um papel',steps:[
 'Uma cor de destaque para a ação principal, neutros para texto e fundo, e cores de estado para sucesso e erro.',
 'Nunca informe só pela cor: um campo com erro leva ícone e texto, além do vermelho. Assim funciona também para quem não distingue cores.'],
 draw:(p)=>K.cards([{b:'Destaque',p:'botão principal, links',hi:p===0},{b:'Neutros',p:'texto, bordas, fundos'},{b:'Sucesso',p:'“Horário confirmado”'},{b:'Erro',p:'ícone ⚠ + texto + cor',hi:p===1}])},
{kick:'Componentes',t:'Os estados de um botão',init:{b:'p'},
 steps:[st=>BSAY[st.b],'Desenhe todos os estados no Figma. O que não foi desenhado será improvisado no código.'],
 on:(a,v,st)=>{if(a==='b')st.b=v},
 draw:(p,st)=>{const b=BST[st.b];return K.col(K.seg('b',Object.entries(BST).map(([k,v])=>[k,v[0]]),st.b),`<div style="width:min(300px,100%)">${K.btn(st.b==='l'?'Reservando…':'Confirmar horário',{bg:b[1],fg:b[2],s:b[3]})}</div>`,st.b==='d'?`<p class="cap">Escolha um horário para continuar</p>`:'')}},
{kick:'Componentes',t:'Os estados de uma tela',steps:[
 'Telas também têm estados. Na lista de horários: <b>carregando</b>, <b>vazia</b>, <b>com erro</b> e <b>normal</b>.',
 'O estado vazio é o mais esquecido. Em vez de “Nenhum horário”, ofereça a saída: “Sexta está cheia. Sábado tem 10h e 14h.”'],
 draw:(p)=>`<div class="flow">${K.phone(K.box(20,{w:'60%'})+K.box(30)+K.box(30)+K.box(30),{tag:'carregando',w:190})}${K.phone(K.tx('Sexta está cheia.',{fw:700})+K.tx('Sábado tem 10h e 14h.')+K.btn('Ver sábado'),{tag:'vazia',w:190,hi:p===1})}${K.phone(K.tx('Sexta, 19/12',{fw:700})+K.tx('10:00 · 14:00 · 16:00'),{tag:'normal',w:190})}</div>`},
{kick:'Layout',t:'Mobile primeiro',steps:[
 'Comece pela tela pequena: ela obriga a escolher o essencial.',
 'Depois expanda: no computador, os mesmos cartões passam de uma coluna para duas ou três. O conteúdo é o mesmo; o arranjo muda.'],
 draw:(p)=>`<div style="display:flex;gap:16px;align-items:flex-start;justify-content:center;flex-wrap:wrap;width:min(640px,100%)"><div style="width:160px;flex:none">${K.phone(K.box(56)+K.box(56)+K.box(56),{tag:'celular',w:160})}</div>${p===1?`<div class="pane new" style="width:min(400px,100%);flex:none;padding:32px 14px 16px">${K.sim('computador')}<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${K.box(56)+K.box(56)+K.box(56)}</div></div>`:''}</div>`},
{kick:'Layout',t:'Alvos de toque',steps:[
 'Dedo não é cursor. As diretrizes da Apple pedem alvos de pelo menos 44 × 44 pontos; o Material Design, 48 × 48 dp.',
 'Na grade de horários do Lume, cada horário vira um botão de 48 px de altura, com 8 px entre eles.'],
 draw:(p)=>`<div style="display:grid;grid-template-columns:repeat(3,minmax(72px,1fr));gap:${p===1?8:2}px;width:min(300px,100%)">${['10:00','11:00','14:00','15:00','16:00','17:00'].map(h=>`<div style="height:${p===1?48:24}px;display:grid;place-items:center;border:1px solid var(--c);border-radius:10px;font-size:${p===1?15:12}px;font-weight:600">${h}</div>`).join('')}</div>`},
{kick:'Prática 1 de 3',t:'Passa no contraste?',quiz:{q:`O texto ${TXT.b} sobre branco tem contraste de ${f2(R.b)}:1. Para texto comum, no nível AA da WCAG, ele…`,
 opts:[{t:'Passa, porque está acima de 4,5:1.',ok:1,fb:`${f2(R.b)} é maior que 4,5. Passa no AA para texto comum, por pouco.`},
 {t:'Não passa, precisa de 7:1.',fb:'7:1 é o nível AAA, mais exigente. O AA pede 4,5:1.'},
 {t:'Não dá para saber sem ver na tela.',fb:'Contraste é um cálculo entre as duas cores. Dá para saber com exatidão.'}]}},
{kick:'Prática 2 de 3',t:'Espaçamento',quiz:{q:'Num sistema com base 8, qual destes espaçamentos você evitaria?',
 opts:[{t:'24 px',fb:'24 = 3 × 8. Faz parte da escala.'},{t:'20 px',ok:1,fb:'20 não é múltiplo de 8. Use 16 ou 24.'},{t:'32 px',fb:'32 = 4 × 8. Faz parte da escala.'}]}},
{kick:'Prática 3 de 3',t:'Estado esquecido',quiz:{q:'A cliente escolhe um dia sem horários livres. O que a tela deve mostrar?',
 opts:[{t:'Uma área em branco.',fb:'Parece erro ou travamento. Ela não sabe o que fazer.'},
 {t:'“Nenhum resultado.”',fb:'Correto, mas sem saída. Ela precisa voltar e adivinhar outro dia.'},
 {t:'O aviso de dia cheio e o próximo dia com horários, com botão para ir até ele.',ok:1,fb:'Estado vazio útil: explica e oferece o próximo passo.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Consistência faz a beleza: espaços em base 8, poucos tamanhos de fonte, cores com papel e contraste medido.',
 'Miniprojeto: leve os wireframes do agendamento para alta fidelidade, no celular e no computador, com todos os estados dos botões e do formulário.'],
 draw:(p)=>K.cards([{b:'Grid de 8',p:'8, 16, 24, 32, 48'},{b:'Tipografia',p:'escala curta, corpo 16 px'},{b:'Contraste',p:'mínimo 4,5:1'},{b:'Estados',p:'botões e telas'}].map(c=>({...c,hi:p===0})))}
]});
})();
