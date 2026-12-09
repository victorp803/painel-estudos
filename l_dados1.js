/* Aula Dados 1 — Fundamentos de dados
   Caso único: a planilha de atendimentos de novembro do Salão Aurora (dados fictícios). */
(function(){
const {K}=Aula;
const COLS=['id','data','cliente_id','servico','valor','pago'];
const ROWS=[[1,'03/11',1,'Corte',120,'sim'],[2,'05/11',2,'Escova',60,'sim'],[3,'10/11',3,'Hidratação',90,'sim'],[4,'12/11',1,'Escova',60,'sim'],[5,'18/11',2,'Corte',120,'sim'],[6,'21/11',3,'Coloração',350,'não'],[7,'25/11',1,'Hidratação',90,'sim'],[8,'28/11',2,'Corte',120,'sim']];
const CLI=[[1,'Ana'],[2,'Bia'],[3,'Carla']];
const V=ROWS.map(r=>r[4]);
const brl=v=>'R$ '+v.toFixed(2).replace('.',',');
const n2=v=>v.toFixed(2).replace('.',',');
function tbl(o={}){const cols=o.cols||COLS,rows=(o.rows||ROWS);const ci=cols.map(c=>COLS.indexOf(c));
 return `<div class="tblw${o.n?' new':''}" style="${o.w?'width:'+o.w:''}"><table class="tbl"><thead><tr>${cols.map((c,i)=>`<th class="${o.hc===c?'hi':''}" style="${o.hc===c?'background:var(--s);color:var(--c)':''}">${c}${o.types&&o.hc===c?` <span style="font-size:12px">· ${o.types}</span>`:''}</th>`).join('')}</tr></thead><tbody>${rows.map((r,ri)=>`<tr class="${(o.hr||[]).includes(ri)?'hi':''}">${ci.map((j,k)=>`<td class="${[0,2,4].includes(j)?'n':''}${o.hc===cols[k]?' hi':''}">${j===4&&o.brl?K.brl(r[j]):r[j]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
const stat=(l,v,o={})=>`<div class="card${o.hi?' hi':''}${o.n?' new':''}" style="text-align:center;min-width:150px"><p style="margin:0 0 4px">${l}</p><b style="font-size:30px">${v}</b>${o.s?`<p>${o.s}</p>`:''}</div>`;
function dots(arr,hi,label){const W=400,min=40,max=180,x=v=>20+(v-min)/(max-min)*(W-40),m=K.mean(arr),s=K.std(arr);
 return `<svg viewBox="0 0 ${W} 86" style="width:min(${W}px,100%);height:auto" role="img" aria-label="${label}"><line x1="20" y1="50" x2="${W-20}" y2="50" stroke="var(--rule)" stroke-width="2"/>${hi?`<rect x="${x(m-s)}" y="30" width="${x(m+s)-x(m-s)}" height="40" rx="8" fill="var(--s)" class="new"/>`:''}${arr.map(v=>`<circle cx="${x(v)}" cy="50" r="9" fill="var(--c)"/>`).join('')}<line x1="${x(m)}" y1="24" x2="${x(m)}" y2="76" stroke="var(--ink)" stroke-width="2"/><text x="${x(m)}" y="16" text-anchor="middle" font-size="13" fill="var(--ink)">média ${m}</text>${[60,110,160].map(t=>`<text x="${x(t)}" y="84" text-anchor="middle" font-size="14" fill="var(--mut)">${t}</text>`).join('')}</svg>`}
const A=[100,105,110,115,120],B=[60,80,110,140,160];

Aula.def({id:'dados1',line:'dados',title:'Fundamentos de dados',
sources:[
 {t:'Kaggle Learn',u:'https://www.kaggle.com/learn'},
 {t:'Khan Academy: estatística e probabilidade',u:'https://pt.khanacademy.org/math/statistics-probability'},
 {t:'RFC 4180: formato CSV',u:'https://www.rfc-editor.org/rfc/rfc4180'},
 {t:'JSON.org: introdução ao JSON',u:'https://www.json.org/json-pt.html'}],
screens:[
{kick:'Para começar',t:'Quanto gasta uma cliente típica?',steps:[
 'A dona do Salão Aurora quer saber quanto uma cliente típica gasta por visita. Esta é a planilha de novembro.',
 `A média dá <b>${brl(K.mean(V))}</b>.`,
 'Mas repare: 7 dos 8 atendimentos custaram R$ 120 ou menos. Como a “típica” pode gastar mais que quase todo mundo?'],
 draw:(p)=>`<div class="flow tight">${tbl({brl:1,hr:p>=2?[0,1,2,3,4,6,7]:[]})}${p>=1?stat('média por atendimento',brl(K.mean(V)),{hi:1,n:p===1}):''}</div>`},
{kick:'A virada',t:'Um número resume, e também esconde',steps:[
 'Uma única coloração de R$ 350 puxou a média para cima.',
 'Entender a forma dos dados, e escolher o resumo certo, muda a resposta. É isso que esta aula ensina.'],
 draw:(p)=>K.col(K.chips(V.map(v=>'R$ '+v),{hi:[5],nw:p===0?[5]:[]}),p>=1?`<p class="cap new">resumo errado → decisão errada</p>`:'')},
{kick:'Vocabulário',t:'Tabela: linhas e colunas',steps:[
 'Cada <b>linha</b> é um registro: aqui, um atendimento.',
 'Cada <b>coluna</b> é um atributo desse registro: a data, a cliente, o serviço, o valor.',
 'Uma boa tabela tem uma coisa por linha e um tipo de informação por coluna.'],
 draw:(p)=>tbl({brl:1,hr:p===0?[0]:[],hc:p===1?'servico':null})},
{kick:'Vocabulário',t:'Cada coluna tem um tipo',steps:[
 '<b>Data</b>: dia, mês e ano. Permite contar dias entre visitas ou filtrar por semana.',
 '<b>Número</b>: valor em reais. É o único tipo em que soma e média fazem sentido.',
 '<b>Texto</b>: o nome do serviço. Serve para agrupar e filtrar, não para somar.',
 '<b>Booleano</b>: só dois valores, sim ou não. Aqui, se o atendimento foi pago.'],
 draw:(p)=>tbl({brl:1,hc:['data','valor','servico','pago'][p],types:['data','número decimal','texto','booleano'][p]})},
{kick:'Vocabulário',t:'Por que o tipo importa',steps:[
 'Se o valor foi digitado como texto, a planilha pode juntar em vez de somar.',
 'Antes de qualquer conta, confira os tipos. Muitos erros de relatório começam aqui.'],
 draw:(p)=>K.split(K.pane('valor como texto',`<p style="margin:0;font:600 22px ui-monospace,monospace">"120" + "60" = <span class="mark">"12060"</span></p>`,{tag:'simulação',hi:p===0}),K.pane('valor como número',`<p style="margin:0;font:600 22px ui-monospace,monospace">120 + 60 = <span class="markok">180</span></p>`,{tag:'simulação',hi:p===1,n:p===1}))},
{kick:'Vocabulário',t:'Chave primária: o RG de cada linha',steps:[
 'A coluna <b>id</b> tem um valor diferente em cada linha. Isso é uma <b>chave primária</b>.',
 'Com ela, dá para falar de um atendimento específico sem confusão, mesmo se dois forem iguais em tudo o mais.'],
 draw:(p)=>tbl({brl:1,hc:'id',hr:p===1?[4,7]:[]})},
{kick:'Vocabulário',t:'Chave estrangeira: a ponte entre tabelas',steps:[
 'O nome das clientes fica em outra tabela, <b>clientes</b>, com a sua própria chave primária.',
 'Em atendimentos, <b>cliente_id</b> aponta para essa chave. Isso é uma <b>chave estrangeira</b>.',
 'Assim o nome da Ana é guardado uma vez só. Se mudar, muda num lugar.'],
 draw:(p)=>`<div class="tight" style="width:100%">`+K.split(`<div class="pane${p>=1?' hi':''}">${K.sim('tabela clientes')}<h3>clientes</h3>${K.table(['id','nome'],CLI,{hiRows:p>=1?[0]:[],num:[0]})}</div>`,
  `<div class="pane${p===0?' dim':''}">${K.sim('tabela atendimentos')}<h3>atendimentos</h3>${tbl({cols:['id','cliente_id','servico'],hc:p>=1?'cliente_id':null,hr:p>=2?[0,3,6]:[]})}</div>`)+'</div>'},
{kick:'Vocabulário',t:'Estruturado ou não estruturado',steps:[
 '<b>Estruturado</b>: cabe em linhas e colunas com tipos definidos, como a planilha de atendimentos.',
 '<b>Não estruturado</b>: mensagens de WhatsApp, fotos de antes e depois, áudios. Tem informação, mas sem colunas prontas.'],
 draw:(p)=>K.split(K.pane('Estruturado',K.ul(['planilha de atendimentos','tabela de clientes','extrato do banco']),{hi:p===0}),K.pane('Não estruturado',K.ul(['conversas de WhatsApp','fotos de antes e depois','avaliações escritas no Google']),{hi:p===1,dim:p===0,n:p===1}))},
{kick:'Formatos',t:'Os mesmos dados, três formatos',init:{f:'csv'},
 steps:['Troque o formato e compare. A informação é a mesma.',st=>st.f==='csv'?'<b>CSV</b>: texto puro, uma linha por registro, colunas separadas por vírgula. Abre em qualquer ferramenta.':st.f==='xlsx'?'<b>Excel</b>: guarda também fórmulas, abas e formatação. Ótimo para pessoas, pior para trocar dados entre sistemas.':'<b>JSON</b>: pares de nome e valor. É o formato que APIs e sites usam para conversar.'],
 on:(a,v,st)=>{if(a==='f')st.f=v},
 draw:(p,st)=>K.col(K.seg('f',[['csv','CSV'],['xlsx','Excel'],['json','JSON']],st.f),st.f==='csv'?K.term('id,data,cliente_id,servico,valor,pago\n1,2026-11-03,1,Corte,120,sim\n2,2026-11-05,2,Escova,60,sim\n3,2026-11-10,3,Hidratação,90,sim',{tag:'atendimentos.csv'}):st.f==='xlsx'?`<div style="position:relative;padding-top:24px">${K.sim('atendimentos.xlsx')}${tbl({brl:1,rows:ROWS.slice(0,3)})}</div>`:K.term('[\n  {"id": 1, "data": "2026-11-03", "cliente_id": 1,\n   "servico": "Corte", "valor": 120, "pago": true},\n  {"id": 2, "data": "2026-11-05", "cliente_id": 2,\n   "servico": "Escova", "valor": 60, "pago": true}\n]',{tag:'atendimentos.json'}))},
{kick:'Estatística',t:'Média: somar e dividir',steps:[
 `Some os 8 valores: ${V.join(' + ')} = ${V.reduce((a,b)=>a+b,0)}.`,
 `Divida por 8: a <b>média</b> é ${brl(K.mean(V))}. Ela usa todos os valores, por isso sente cada extremo.`],
 draw:(p)=>K.col(K.chips(V.map(String)),p>=0?`<div class="big${p===1?' new':''}" style="font-size:clamp(32px,5vw,56px)">${p===0?V.reduce((a,b)=>a+b,0):'1010 ÷ 8 = '+n2(K.mean(V))}</div>`:'')},
{kick:'Estatística',t:'Mediana: o valor do meio',steps:[
 'Coloque os valores em ordem, do menor para o maior.',
 `Com 8 valores, o meio fica entre o 4º e o 5º: (90 + 120) ÷ 2 = <b>${brl(K.median(V))}</b>. Esta é a <b>mediana</b>.`],
 draw:(p)=>{const s=[...V].sort((a,b)=>a-b);return K.col(K.chips(s.map(String),{hi:p>=1?[3,4]:[],nw:p===0?[0,1,2,3,4,5,6,7]:[]}),p>=1?stat('mediana',brl(K.median(V)),{hi:1,n:1}):'')}},
{kick:'Estatística',t:'Moda: o que mais se repete',steps:[
 'Conte quantas vezes cada valor aparece.',
 'R$ 120 aparece 3 vezes. É a <b>moda</b>: útil para saber o serviço ou preço mais comum.'],
 draw:(p)=>K.bars([{l:'R$ 120',v:3},{l:'R$ 60',v:2},{l:'R$ 90',v:2},{l:'R$ 350',v:1}],{top:p>=1,fmt:v=>v+'×',max:3})},
{kick:'Prova real',t:'O efeito de um valor extremo',init:{on:'1',seen:{'1':1}},need:st=>Object.keys(st.seen).length>=2,
 steps:[st=>Object.keys(st.seen).length<2?'Tire a coloração de R$ 350 da conta e veja o que acontece com cada número.':'Compare: a média mudou muito; a mediana, bem menos.',
  'Quando há valores extremos, a <b>mediana</b> descreve melhor a cliente típica. Mostre as duas e diga qual usou.'],
 on:(a,v,st)=>{if(a==='on'){st.on=v;st.seen[v]=1}},
 draw:(p,st)=>{const arr=st.on==='1'?V:V.filter(v=>v!==350);return K.col(K.seg('on',[['1','com a coloração'],['0','sem a coloração']],st.on),`<div class="flow">${stat('média',brl(K.mean(arr)),{hi:1})}${stat('mediana',brl(K.median(arr)))}</div>`,`<p class="cap">${arr.length} atendimentos</p>`)}},
{kick:'Estatística',t:'Desvio padrão: o quanto os valores se espalham',steps:[
 'Dois salões com a mesma média de R$ 110 por atendimento.',
 `No primeiro, os valores ficam perto da média: <b>desvio padrão</b> de ${n2(K.std(A))}. No segundo, se espalham: ${n2(K.std(B))}.`,
 'Média diz onde fica o centro. Desvio padrão diz o quanto dá para confiar nesse centro.'],
 draw:(p)=>K.col(`<p class="cap" style="font-weight:600">Salão 1</p>`,dots(A,p>=1,'Valores do salão 1, próximos da média'),`<p class="cap" style="font-weight:600">Salão 2</p>`,dots(B,p>=1,'Valores do salão 2, espalhados'),p>=1?`<p class="cap new">faixa sombreada: média ± 1 desvio padrão (dados ilustrativos)</p>`:'')},
{kick:'Estatística',t:'Percentis: onde cada valor está na fila',steps:[
 'O <b>percentil 25</b> é o valor abaixo do qual fica um quarto dos atendimentos.',
 `Aqui: P25 = ${brl(K.pct(V,.25))}, P50 = ${brl(K.pct(V,.5))} (a mediana), P75 = ${brl(K.pct(V,.75))}.`,
 'Leitura prática: metade dos atendimentos ficou entre R$ 82,50 e R$ 120. Calculado como a função PERCENTIL.INC do Excel.'],
 draw:(p)=>{const s=[...V].sort((a,b)=>a-b);return K.col(K.chips(s.map(String)),p>=1?`<div class="flow">${stat('P25',brl(K.pct(V,.25)),{n:p===1})}${stat('P50',brl(K.pct(V,.5)),{n:p===1})}${stat('P75',brl(K.pct(V,.75)),{n:p===1})}</div>`:'',p>=2?`<p class="cap new">50% do meio: de R$ 82,50 a R$ 120</p>`:'')}},
{kick:'Do dado à decisão',t:'Da pergunta de negócio ao indicador',steps:[
 'Pergunta vaga: “o salão está indo bem?”. Ninguém consegue medir isso direto.',
 'Torne concreta: “quanto cada atendimento rende, mês a mês?”',
 'Agora vira um <b>KPI</b>, um indicador-chave: faturamento ÷ número de atendimentos, acompanhado todo mês.'],
 draw:(p)=>K.flow([{b:'Pergunta vaga',s:'“está indo bem?”',hi:p===0},{b:'Pergunta concreta',s:'quanto rende cada atendimento?',hi:p===1,dim:p<1,n:p===1},{b:'KPI',s:'ticket médio mensal',hi:p===2,dim:p<2,n:p===2}])},
{kick:'Do dado à decisão',t:'Quatro KPIs para um negócio de serviço',steps:[
 `Em novembro: faturamento de R$ 1.010, 8 atendimentos, ticket médio de ${brl(K.mean(V))} e mediana de ${brl(K.median(V))}.`,
 'Um KPI sozinho engana. Leia sempre junto com outro que o complete.'],
 draw:(p)=>K.cards([{b:'Faturamento',p:'R$ 1.010 em novembro'},{b:'Atendimentos',p:'8 no mês'},{b:'Ticket médio',p:brl(K.mean(V))+' · mediana '+brl(K.median(V)),hi:p===1},{b:'Clientes que voltaram',p:'3 de 3 voltaram no mês',hi:p===1}])},
{kick:'Prática 1 de 4',t:'Qual tipo?',quiz:{q:'A planilha vai ganhar uma coluna “telefone”, com números como 021987654321. Qual tipo é o mais adequado?',
 opts:[{t:'Número inteiro.',fb:'Telefone não entra em conta, e como número o zero do começo se perde.'},
 {t:'Texto.',ok:1,fb:'Telefone é um identificador: não se soma nem se tira média. Como texto, os zeros à esquerda e a formatação ficam intactos.'},
 {t:'Booleano.',fb:'Booleano só guarda sim ou não. Um telefone tem muito mais valores possíveis.'}]}},
{kick:'Prática 2 de 4',t:'Média ou mediana?',quiz:{q:'Em dezembro, uma noiva fez um pacote de R$ 1.200 e os outros 20 atendimentos ficaram entre R$ 60 e R$ 120. Para descrever a cliente típica, qual resumo usar?',
 opts:[{t:'A média, porque usa todos os valores.',fb:'Justamente por usar todos, a média é puxada pelo pacote de R$ 1.200 e deixa de representar a cliente comum.'},
 {t:'A mediana, porque um valor extremo quase não a altera.',ok:1,fb:'A mediana olha o meio da fila. Um único valor muito alto mexe pouco nela.'},
 {t:'A moda, porque é sempre a mais exata.',fb:'A moda mostra o valor mais repetido, que pode nem existir de forma clara. Não é “a mais exata” por regra.'}]}},
{kick:'Prática 3 de 4',t:'Encontre a chave estrangeira',quiz:{q:'Na tabela de atendimentos (id, data, cliente_id, servico, valor, pago), qual coluna é a chave estrangeira?',
 opts:[{t:'id',fb:'id identifica cada atendimento dentro da própria tabela. É a chave primária.'},
 {t:'cliente_id',ok:1,fb:'cliente_id aponta para a chave primária da tabela clientes. É a ponte entre as duas tabelas.'},
 {t:'servico',fb:'servico é um texto descritivo. Não aponta para outra tabela aqui.'},
 {t:'valor',fb:'valor é uma medida numérica, não uma referência a outra tabela.'}]}},
{kick:'Prática 4 de 4',t:'Pergunta vira KPI',quiz:{q:'A dona pergunta: “as clientes estão voltando?”. Qual KPI responde melhor?',
 opts:[{t:'Faturamento total do mês.',fb:'Faturamento pode subir só com clientes novas. Não diz nada sobre retorno.'},
 {t:'Percentual de clientes que voltaram em até 60 dias.',ok:1,fb:'Mede exatamente o retorno, com um prazo definido. Dá para acompanhar mês a mês.'},
 {t:'Número de serviços diferentes oferecidos.',fb:'Fala do catálogo do salão, não do comportamento das clientes.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Antes de qualquer gráfico ou ferramenta, estas quatro ideias.',
 'Miniprojeto: monte uma planilha com dados seus, como projetos e valores de clientes, e calcule e explique 5 KPIs.'],
 draw:(p)=>K.cards([{b:'Uma coisa por linha',p:'um tipo de informação por coluna'},{b:'Confira os tipos',p:'texto não soma'},{b:'Média e mediana juntas',p:'valores extremos puxam a média'},{b:'Pergunta concreta vira KPI',p:'e um KPI se lê junto com outro'}].map(c=>({...c,hi:p===0})))}
]});
})();
