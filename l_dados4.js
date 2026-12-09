/* Aula Dados 4 — Power BI
   Caso único: o painel de faturamento do Salão Aurora (dados fictícios). Novembro usa os mesmos
   8 atendimentos das aulas anteriores; os outros meses são valores fictícios. Telas do Power BI são simulações. */
(function(){
const {K}=Aula;
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov'];
const FAT=[780,820,870,910,880,940,960,990,950,900,1010];
const NOV={fat:1010,n:8};
const SERV=[['Corte',360,3],['Coloração',350,1],['Hidratação',180,2],['Escova',120,2]];
const ytd=FAT.reduce((a,b)=>a+b,0);
const varMes=(FAT[10]-FAT[9])/FAT[9];
const pct=v=>(v*100).toFixed(1).replace('.',',')+'%';
const reais=v=>'R$ '+v.toLocaleString('pt-BR',{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2});
const dax=s=>K.esc(s).replace(/(&quot;.*?&quot;)/g,'<span class="s">$1</span>').replace(/\b(SUM|COUNTROWS|DIVIDE|CALCULATE|TOTALYTD|DATEADD|MONTH)\b/g,'<span class="k">$1</span>').replace(/(\[[^\]]+\])/g,'<span style="color:#9fd4ff">$1</span>');
const kpi=(l,v,o={})=>`<div class="card${o.hi?' hi':''}${o.n?' new':''}" style="padding:12px 16px"><p style="margin:0">${l}</p><b style="font-size:24px;margin:2px 0 0">${v}</b>${o.s?`<p style="font-size:13px">${o.s}</p>`:''}</div>`;
function cols(vals,labels,o={}){const mx=Math.max(...vals);return `<div style="display:grid;grid-template-columns:repeat(${vals.length},minmax(0,1fr));gap:6px;align-items:end;height:${o.h||150}px;width:100%">${vals.map((v,i)=>`<div style="display:grid;gap:4px;justify-items:center;align-self:end"><span style="font-size:12px;color:var(--mut)">${o.lab?v:''}</span><span style="width:100%;height:${Math.round(v/mx*(o.h||150)*0.72)}px;border-radius:5px 5px 0 0;background:${(o.hi||[]).includes(i)?'var(--c)':'color-mix(in srgb,var(--c) 35%,var(--rule))'}"></span><span style="font-size:12px;color:var(--mut)">${labels[i]}</span></div>`).join('')}</div>`}
function dash(o={}){return `<div class="pane tight" style="width:min(820px,100%);padding:34px 16px 16px">${K.sim('relatório · simulação')}<p style="margin:0 0 10px;font:700 18px 'Inter Tight',sans-serif">${o.title||'Faturamento do Salão Aurora · 2026'}</p><div class="cards" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-bottom:12px">${kpi('Faturamento nov',reais(NOV.fat),{s:'+'+pct(varMes)+' vs out'})}${kpi('Atendimentos nov',NOV.n)}${kpi('Ticket médio nov',reais(NOV.fat/NOV.n))}${kpi('Acumulado no ano',reais(ytd))}</div>${cols(FAT,MES,{hi:[10],h:130})}</div>`}
const steps=['Fonte','Cabeçalhos promovidos','Tipo alterado','Linhas filtradas','Duplicatas removidas'];

Aula.def({id:'dados4',line:'dados',title:'Power BI',
sources:[
 {t:'Microsoft Learn: trilhas de Power BI',u:'https://learn.microsoft.com/pt-br/training/powerplatform/power-bi'},
 {t:'Microsoft Learn: esquema em estrela no Power BI',u:'https://learn.microsoft.com/pt-br/power-bi/guidance/star-schema'},
 {t:'DAX Guide',u:'https://dax.guide'},
 {t:'DAX Guide: CALCULATE',u:'https://dax.guide/calculate/'},
 {t:'DAX Guide: TOTALYTD',u:'https://dax.guide/totalytd/'}],
screens:[
{kick:'Para começar',t:'O relatório que se monta sozinho',steps:[
 'Toda semana a dona do salão pede os mesmos números. Você já sabe calcular com SQL e Python.',
 'O Power BI transforma esses cálculos num painel que se atualiza com um clique e que ela mesma abre no celular.',
 'Nesta aula você vai montar este painel, peça por peça.'],
 draw:(p)=>p===0?K.cards([{ic:K.icon('file'),b:'Toda segunda',p:'faturamento, atendimentos, ticket médio, comparação com o mês anterior'}]):dash()},
{kick:'A virada',t:'O caminho de um painel',steps:[
 'Todo relatório de Power BI passa pelas mesmas etapas. Elas são o roteiro desta aula.',
 'O erro mais comum de iniciante é pular direto para os gráficos. As etapas do meio decidem se os números estarão certos.'],
 draw:(p)=>K.flow([{b:'Obter dados',s:'CSV, Excel, banco'},{b:'Power Query',s:'limpar',hi:p===1},{b:'Modelo',s:'relacionar',hi:p===1},{b:'DAX',s:'medir',hi:p===1},{b:'Relatório',s:'visualizar'},{b:'Publicar',s:'compartilhar'}])},
{kick:'Interface',t:'Desktop e serviço online',steps:[
 'No <b>Power BI Desktop</b>, gratuito e para Windows, você monta o modelo e o relatório.',
 'No <b>serviço do Power BI</b>, pelo navegador, o relatório publicado é visto, compartilhado e atualizado.'],
 draw:(p)=>K.split(K.pane('Power BI Desktop',K.ul(['importa e limpa os dados','cria relações e medidas','desenha as páginas']),{hi:p===0}),K.pane('Serviço do Power BI',K.ul(['abre no navegador e no celular','compartilha com outras pessoas','agenda atualizações']),{hi:p===1,dim:p===0,n:p===1}))},
{kick:'Power Query',t:'Limpar uma vez, repetir sempre',steps:[
 'No Power Query você abre o atendimentos.csv e faz a limpeza da aula de Python, só que clicando.',
 'Cada clique vira uma <b>etapa aplicada</b>, guardada em ordem.',
 'No mês seguinte, chega o arquivo novo: você clica em Atualizar e todas as etapas rodam de novo.'],
 draw:(p)=>`<div class="pane" style="width:min(520px,100%)">${K.sim('Power Query · simulação')}<h3>Etapas aplicadas</h3><div style="display:grid;gap:6px">${steps.map((s,i)=>`<div class="node${p>=1&&i<=4?'':' dim'}${p===2?' hi':''}" style="max-width:none;text-align:left;padding:8px 12px"><b style="font-size:15px">${i+1}. ${s}</b></div>`).join('')}</div></div>`},
{kick:'Modelo',t:'Esquema em estrela',steps:[
 'No centro fica a <b>tabela fato</b>: os eventos que você mede. Aqui, cada atendimento com seu valor.',
 'Em volta ficam as <b>dimensões</b>: quem, o quê e quando. Clientes, Serviços e Calendário.',
 'É a mesma ideia das chaves da aula de fundamentos, organizada para análise.'],
 draw:(p)=>{const box=(t,s,o)=>`<div class="node${o.hi?' hi':''}${o.dim?' dim':''}" style="max-width:none"><b>${t}</b><small>${s}</small></div>`;return `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;width:min(640px,100%);align-items:center">${box('Clientes','dimensão',{dim:p<1,hi:p===1})}<div></div>${box('Serviços','dimensão',{dim:p<1,hi:p===1})}<div></div>${box('Atendimentos','fato: valor, data, ids',{hi:p===0})}<div></div><div></div>${box('Calendário','dimensão',{dim:p<1,hi:p===1})}<div></div></div>`}},
{kick:'Modelo',t:'Relacionamentos: o filtro corre numa direção',steps:[
 'Cada dimensão se liga à fato por uma chave: um cliente para muitos atendimentos, o “um para muitos”.',
 'Quando você filtra a dimensão, por exemplo escolhe “Ana”, o filtro desce pela relação até a tabela fato.'],
 draw:(p)=>K.flow([{b:'Clientes',s:'1 · filtro: Ana',hi:p===1},{b:'Atendimentos',s:p===1?'só as 3 linhas da Ana':'* muitos',hi:p===1,n:p===1}])},
{kick:'Modelo',t:'A tabela Calendário',steps:[
 'Uma tabela com uma linha por dia do ano, mais colunas como mês e trimestre.',
 'Ela é ligada à data dos atendimentos e marcada como tabela de datas. Sem ela, as funções de tempo do DAX não funcionam direito.'],
 draw:(p)=>K.table(['Data','Ano','Mês','Trimestre'],[['01/11/2026','2026','nov','T4'],['02/11/2026','2026','nov','T4'],['03/11/2026','2026','nov','T4'],['…','','','']])},
{kick:'DAX',t:'Coluna ou medida?',steps:[
 'Uma <b>coluna calculada</b> é calculada linha a linha e guardada na tabela. Exemplo: a faixa premium ou padrão de cada atendimento.',
 'Uma <b>medida</b> é calculada na hora, para o que estiver no visual. Faturamento, ticket médio e variação são medidas.'],
 draw:(p)=>K.split(K.pane('Coluna calculada',K.ul(['um valor por linha','ocupa espaço no arquivo','boa para classificar e filtrar']),{hi:p===0}),K.pane('Medida',K.ul(['calculada para cada célula do visual','muda com os filtros','boa para somas, médias e taxas']),{hi:p===1,dim:p===0,n:p===1}))},
{kick:'DAX',t:'As três primeiras medidas',steps:[
 'Faturamento soma a coluna valor. Atendimentos conta as linhas.',
 'Ticket Médio reaproveita as duas outras medidas. Use DIVIDE em vez da barra: se não houver atendimentos, ele devolve vazio em vez de erro.',
 `Com o filtro em novembro: ${reais(NOV.fat)}, ${NOV.n} atendimentos e ticket de ${reais(NOV.fat/NOV.n)}.`],
 draw:(p)=>K.col(K.term(dax('Faturamento = SUM(Atendimentos[valor])\n\nAtendimentos = COUNTROWS(Atendimentos)'+(p>=1?'\n\nTicket Médio = DIVIDE([Faturamento], [Atendimentos])':'')),{tag:'DAX'}),p>=2?`<div class="flow new">${kpi('Faturamento',reais(NOV.fat))}${kpi('Atendimentos',NOV.n)}${kpi('Ticket médio',reais(NOV.fat/NOV.n),{hi:1})}</div>`:'')},
{kick:'DAX',t:'Contexto de filtro',steps:[
 'A mesma medida Faturamento, numa tabela por serviço, mostra um número diferente em cada linha.',
 'Cada célula tem o seu <b>contexto de filtro</b>: a linha “Corte” filtra só os cortes antes de somar.',
 'A linha de total não tem filtro de serviço. Por isso volta a dar R$ 1.010.'],
 draw:(p)=>K.table(['Serviço','Faturamento'],SERV.map(s=>[s[0],reais(s[1])]).concat([['<b>Total</b>','<b>'+reais(NOV.fat)+'</b>']]),{hiRows:p===1?[0]:p===2?[4]:[],num:[1]})},
{kick:'DAX',t:'CALCULATE: mudar o filtro',steps:[
 '<b>CALCULATE</b> calcula uma medida com filtros que você define.',
 'Faturamento Corte soma só os cortes, em qualquer visual. Resultado em novembro: R$ 360.'],
 draw:(p)=>K.col(K.term(dax('Faturamento Corte =\nCALCULATE([Faturamento], Servicos[servico] = "Corte")'),{tag:'DAX'}),p>=1?`<div class="flow new">${kpi('Faturamento Corte · nov',reais(360),{hi:1})}</div>`:'')},
{kick:'DAX',t:'Inteligência de tempo',steps:[
 '<b>TOTALYTD</b> acumula do início do ano até a data do filtro.',
 '<b>DATEADD</b> desloca o calendário. Com −1 mês, você obtém o faturamento do mês anterior.',
 `Novembro (${reais(FAT[10])}) contra outubro (${reais(FAT[9])}): crescimento de ${pct(varMes)}.`],
 draw:(p)=>K.col(K.term(dax(p===0?'Faturamento Ano = TOTALYTD([Faturamento], Calendario[Data])':'Faturamento Mês Anterior =\nCALCULATE([Faturamento], DATEADD(Calendario[Data], -1, MONTH))'),{tag:'DAX'}),p===0?`<div class="flow">${kpi('Acumulado até nov',reais(ytd),{hi:1})}</div>`:`<div style="width:min(620px,100%)">${cols(FAT,MES,{hi:p===2?[9,10]:[9],lab:p===2,h:150})}</div>`,`<p class="cap">meses anteriores com valores fictícios</p>`)},
{kick:'Relatório',t:'Desenhar para quem vai ler',steps:[
 'Comece pelos números-chave no topo, depois o gráfico principal e, por último, os detalhes.',
 'Uma pergunta por página. Barras para comparar, linhas para tendência. Evite pizza com muitas fatias.',
 'Cores com significado: a mesma cor sempre para a mesma coisa, e destaque só no que importa.'],
 draw:(p)=>dash()},
{kick:'Relatório',t:'O título conta a história',steps:[
 'Um título genérico obriga a pessoa a descobrir sozinha o que importa.',
 'Um título com a conclusão já entrega a leitura. O gráfico vira a prova.'],
 draw:(p)=>K.split(K.pane('Genérico','<p style="margin:0;font-size:18px">Faturamento por mês</p>',{dim:p===1}),K.pane('Com a conclusão',`<p style="margin:0;font-size:18px">Faturamento cresceu ${pct(varMes)} em novembro e bateu o recorde do ano</p>`,{hi:p===1,n:p===1}))},
{kick:'Publicar',t:'Do seu computador para o celular da cliente',steps:[
 'No Desktop, Publicar envia o relatório para um <b>workspace</b> no serviço do Power BI.',
 'Lá você compartilha e agenda a atualização. Arquivos do seu computador precisam de um gateway para atualizar sozinhos.',
 'Compartilhar com outras pessoas em geral exige licença paga. Confira as opções da sua conta.'],
 draw:(p)=>K.flow([{b:'Desktop',s:'Publicar'},{b:'Workspace',s:'no serviço',hi:p===0},{b:'Atualização',s:'agendada',hi:p===1,dim:p<1},{b:'Dona do salão',s:'navegador ou celular',hi:p===2,dim:p<2}])},
{kick:'Prática 1 de 4',t:'Coluna ou medida?',quiz:{q:'Você quer mostrar o ticket médio por mês e por serviço. Como criar?',
 opts:[{t:'Como coluna calculada na tabela Atendimentos.',fb:'Coluna é calculada linha a linha. Um atendimento sozinho não tem “ticket médio”: a média depende do grupo que está no visual.'},
 {t:'Como medida, com DIVIDE([Faturamento], [Atendimentos]).',ok:1,fb:'A medida é recalculada para cada combinação de mês e serviço do visual, sempre com o filtro certo.'},
 {t:'Digitando os valores numa tabela nova.',fb:'Números digitados não se atualizam. No mês seguinte estariam errados.'}]}},
{kick:'Prática 2 de 4',t:'Onde limpar?',quiz:{q:'O CSV de dezembro chegou com linhas duplicadas. Onde resolver para que isso não volte a acontecer todo mês?',
 opts:[{t:'No Power Query, com uma etapa de remover duplicatas.',ok:1,fb:'A etapa fica gravada e roda a cada atualização. Você resolve uma vez.'},
 {t:'Apagando à mão no CSV todo mês.',fb:'Funciona uma vez, mas depende de alguém lembrar todo mês. Erro manual na certa.'},
 {t:'Com um filtro no gráfico.',fb:'O filtro do visual esconde, não corrige. Outras medidas continuam contando as duplicadas.'}]}},
{kick:'Prática 3 de 4',t:'Leia o contexto',quiz:{q:'Numa tabela por serviço, a linha “Escova” mostra Faturamento = R$ 120. Por quê?',
 opts:[{t:'Porque a medida foi escrita só para escova.',fb:'A medida é a mesma em todas as linhas: SUM(Atendimentos[valor]).'},
 {t:'Porque o contexto de filtro daquela célula mantém só as linhas de escova antes de somar.',ok:1,fb:'Cada célula filtra a tabela fato pelo serviço da linha. 2 escovas de R$ 60 dão R$ 120.'},
 {t:'Porque escova é o serviço mais barato.',fb:'O preço não explica a soma. O que explica é o filtro aplicado à célula.'}]}},
{kick:'Prática 4 de 4',t:'Qual é a fato?',quiz:{q:'No modelo do salão, qual tabela é a fato?',
 opts:[{t:'Clientes',fb:'Clientes descreve quem. É uma dimensão.'},
 {t:'Calendário',fb:'Calendário descreve quando. É uma dimensão.'},
 {t:'Atendimentos',ok:1,fb:'Atendimentos guarda os eventos medidos, com valor e as chaves para as dimensões. É o centro da estrela.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Limpar, relacionar, medir e só então desenhar.',
 'Miniprojeto: dashboard de vendas com uma página executiva e uma de detalhes, publicado no serviço do Power BI.'],
 draw:(p)=>K.cards([{b:'Power Query',p:'limpeza gravada em etapas'},{b:'Estrela',p:'fato no centro, dimensões em volta'},{b:'Medidas DAX',p:'DIVIDE, CALCULATE, tempo'},{b:'Título com conclusão',p:'o gráfico é a prova'}].map(c=>({...c,hi:p===0})))}
]});
})();
