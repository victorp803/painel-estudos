/* Aula IA 2 — Engenharia de prompt
   Caso único: pedir ao modelo a legenda da promoção de dezembro do Salão Aurora (fictício). */
(function(){
const {K}=Aula;
const vague='Faz uma legenda pro salão';
const generic='✨ Venha se sentir ainda mais linda! ✨ Agende já o seu horário e arrase! 💇‍♀️💅 #beleza #salão #autoestima';
const PARTS=[
 ['Papel','Você é redator de redes sociais de um salão de beleza de bairro.'],
 ['Contexto','O Salão Aurora atende mulheres de 25 a 45 anos. A promoção de dezembro é corte + escova por R$ 150, válida até 20/12. Agendamento pelo link na bio.'],
 ['Tarefa','Escreva a legenda do post do Instagram que anuncia essa promoção.'],
 ['Restrições','Use no máximo 2 frases curtas e 1 emoji. Cite o preço e o prazo.'],
 ['Formato','Responda só com a legenda, sem aspas e sem comentários.']];
const good='Dezembro chegou com corte + escova por R$ 150 no Salão Aurora. Garanta o seu até 20/12 pelo link na bio ✂️';
function pdoc(n,hi,o={}){return `<div class="pane" style="width:min(720px,100%);padding:14px 16px">${K.sim(o.tag||'prompt')}<div style="display:grid;gap:8px;margin-top:8px">${PARTS.slice(0,n).map((p,i)=>`<div class="${i===hi?'new':''}" style="display:grid;grid-template-columns:96px minmax(0,1fr);gap:10px;align-items:start;padding:6px 8px;border-radius:8px;${i===hi?'background:var(--s)':''}"><span style="font-size:13px;font-weight:700;color:${i===hi?'var(--c)':'var(--mut)'}">${p[0]}</span><span style="font-size:15px">${p[1]}</span></div>`).join('')}</div></div>`}
const xml=`Você é redator de redes sociais do Salão Aurora.

&lt;briefing&gt;
Promoção de dezembro: corte + escova por R$ 150, até 20/12.
&lt;/briefing&gt;

&lt;exemplos&gt;
Novembro azul no Aurora: escova grátis na hidratação. Até 30/11, link na bio 💙
Volta às aulas pede cabelo leve: corte por R$ 90 até sexta. Agende na bio.
&lt;/exemplos&gt;

Escreva a legenda do &lt;briefing&gt; no tom dos &lt;exemplos&gt;.`;
const hl=s=>s.replace(/(&lt;\/?[a-z]+&gt;)/g,'<span class="k">$1</span>');
const TESTS=[['Promoção de corte',[0,1]],['Serviço novo: botox capilar',[0,1]],['Aviso de feriado',[0,0]]];

Aula.def({id:'ia2',line:'ia',title:'Engenharia de prompt',
sources:[
 {t:'Anthropic: visão geral de engenharia de prompt',u:'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview'},
 {t:'Anthropic: tutorial interativo de prompts',u:'https://github.com/anthropics/prompt-eng-interactive-tutorial'},
 {t:'Anthropic: Effective context engineering for AI agents',u:'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents'},
 {t:'Learn Prompting',u:'https://learnprompting.org'}],
screens:[
{kick:'Para começar',t:'Uma legenda que serve para qualquer salão',steps:[
 'Você precisa anunciar a promoção de dezembro do Salão Aurora e pede assim, rapidinho.',
 'O modelo devolve isto.',
 'Ele não errou. Recebeu quase nada e completou o resto com o que é <b>mais comum</b> em legendas de salão.'],
 draw:(p)=>K.chat([{r:'u',who:'Você',h:vague,n:p===0},...(p>=1?[{r:'a',who:'Modelo',h:p>=2?`<span class="mark">${generic}</span>`:generic,n:p===1}]:[])])},
{kick:'A virada',t:'O que falta no prompt, o modelo chuta',steps:[
 'Lembra da aula anterior: o modelo só enxerga o que está na janela de contexto.',
 'Preço, prazo, público, tom: nada disso estava no pedido. Então ele usou o token mais provável para cada lacuna.',
 '<b>Engenharia de prompt</b> é colocar na janela tudo o que muda a resposta, de um jeito fácil de seguir.'],
 draw:(p)=>K.flow([{b:'Seu pedido',s:'6 palavras',hi:p===0},{b:'Lacunas',s:'preço? prazo? tom?',hi:p===1,dim:p<1,n:p===1},{b:'Texto genérico',s:'o mais comum',dim:p<1,n:p===1}].map((x,i)=>p===2&&i===2?{...x,b:'Texto sob medida',s:'lacunas preenchidas por você',hi:true,dim:false,n:true}:x))},
{kick:'Vocabulário',t:'As cinco partes de um bom prompt',steps:[
 '<b>Papel</b>: quem o modelo deve ser. Ajusta vocabulário e tom.',
 '<b>Contexto</b>: os fatos que só você sabe. Público, preço, prazo, onde vai ser publicado.',
 '<b>Tarefa</b>: o que fazer, com um verbo claro.',
 '<b>Restrições</b>: os limites. Tamanho, o que precisa aparecer, o que evitar.',
 '<b>Formato</b>: como a resposta deve vir. Só a legenda? Uma lista? Uma tabela?'],
 draw:(p)=>K.cards(['Papel','Contexto','Tarefa','Restrições','Formato'].map((b,i)=>({b,p:['quem responde','os fatos','o que fazer','os limites','o jeito de entregar'][i],hi:i===p,n:i===p})).slice(0,p+1))},
{kick:'O modelo',t:'Montando o prompt da promoção',steps:[
 'Começamos pelo papel e pelo contexto: é aqui que entram os fatos do Salão Aurora.',
 'Depois, a tarefa em uma frase.',
 'As restrições dizem o que uma boa legenda precisa ter.',
 'E o formato evita que venha “Aqui está sua legenda:” junto.'],
 draw:(p)=>pdoc([2,3,4,5][p],[1,2,3,4][p])},
{kick:'Prova real',t:'O mesmo modelo, outro resultado',steps:[
 'Com as cinco partes, a resposta muda.',
 'Preço, prazo e chamada para ação aparecem, no tamanho certo. Nada disso foi sorte: estava no prompt.'],
 draw:(p)=>K.split(K.pane('Pedido curto',`<p style="margin:0;font-size:15px">${generic}</p>`,{tag:'simulação',dim:p===1}),K.pane('Prompt completo',`<p style="margin:0;font-size:16px">${p>=1?good.replace('R$ 150','<span class="markok">R$ 150</span>').replace('20/12','<span class="markok">20/12</span>').replace('link na bio','<span class="markok">link na bio</span>'):good}</p>`,{tag:'simulação',hi:1,n:p===0}))},
{kick:'Clareza',t:'O teste do colega novo',steps:[
 'Imagine um colega no primeiro dia de trabalho, sem saber nada do salão, lendo o seu prompt.',
 'Se ele precisaria perguntar alguma coisa para fazer bem feito, o modelo também precisa. Escreva a resposta no prompt.'],
 draw:(p)=>K.split(K.pane('Ele perguntaria…',K.ul(['Qual promoção?','Até quando?','Para quem?','Onde vai ser postado?']),{hi:p===0}),K.pane('Então o prompt diz',K.ul(['corte + escova por R$ 150','até 20/12','mulheres de 25 a 45 anos','Instagram, com link na bio']),{hi:p===1,dim:p===0,n:p===1}))},
{kick:'Clareza',t:'Diga como é uma boa resposta',steps:[
 'Critérios de sucesso transformam “ficou bom?” em itens que dá para conferir.',
 'Eles servem duas vezes: guiam o modelo e viram a sua lista de revisão.'],
 draw:(p)=>K.cards([{ic:K.icon('check'),b:'Até 2 frases',p:'cabe na prévia do feed'},{ic:K.icon('check'),b:'Preço e prazo',p:'R$ 150 e 20/12 aparecem'},{ic:K.icon('check'),b:'Chamada para ação',p:'termina dizendo o que fazer'},{ic:K.icon('check'),b:'1 emoji no máximo',p:'sem excesso'}].map(c=>({...c,hi:p===1})))},
{kick:'Clareza',t:'Peça o que fazer, não só o que evitar',steps:[
 '“Não use muitos emojis” deixa o modelo adivinhando quanto é muito.',
 'Diga o comportamento que você quer. Instruções positivas e concretas são mais fáceis de seguir.'],
 draw:(p)=>K.col(...[['Não use muitos emojis.','Use 1 emoji, no fim da legenda.'],['Não seja formal.','Escreva como quem fala com uma cliente antiga, em frases curtas.'],['Não invente informação.','Use só os dados do briefing. Se faltar algo, escreva [CONFIRMAR].']].map(([a,b],i)=>`<div class="split" style="width:min(820px,100%)"><div class="pane${p===1?' dim':''}" style="padding:12px 16px"><span style="color:var(--bad);font-weight:700">✕</span> ${a}</div><div class="pane${p===1?' hi new':''}" style="padding:12px 16px"><span style="color:var(--ok);font-weight:700">✓</span> ${b}</div></div>`))},
{kick:'Técnica',t:'Few-shot: ensinar pelo exemplo',steps:[
 'Às vezes é mais fácil mostrar do que descrever. Você cola duas legendas antigas que o salão gostou.',
 'O modelo imita o tom, o tamanho e a estrutura dos exemplos.',
 'Cuidado: ele copia até o que você não queria. Se todos os exemplos começam igual, a nova também vai começar.'],
 draw:(p)=>K.chat([{r:'sys',h:'<b>Exemplos</b><br>Novembro azul no Aurora: escova grátis na hidratação. Até 30/11, link na bio 💙<br>Volta às aulas pede cabelo leve: corte por R$ 90 até sexta. Agende na bio.',n:p===0},{r:'u',who:'Você',h:'Agora a da promoção de dezembro: corte + escova por R$ 150 até 20/12.'},...(p>=1?[{r:'a',who:'Modelo',h:'Dezembro no Aurora: corte + escova por R$ 150. Até 20/12, link na bio ✨',n:p===1}]:[])])},
{kick:'Técnica',t:'Tags para separar as partes',steps:[
 'Quando o prompt mistura instruções e material colado, separe cada parte com tags, como &lt;briefing&gt; e &lt;exemplos&gt;.',
 'Os nomes das tags são seus. O que importa é usar sempre os mesmos.',
 'Agora dá para apontar: “no tom dos &lt;exemplos&gt;”. O modelo não confunde exemplo com instrução.'],
 draw:(p)=>K.term(p>=1?hl(xml):xml,{tag:'prompt'})},
{kick:'Técnica',t:'Deixe o modelo pensar antes de responder',steps:[
 'Nova tarefa: escolher qual de três promoções postar primeiro. Pedindo só a resposta, ele escolhe rápido e às vezes mal.',
 'Peça para ele comparar as opções primeiro, dentro de &lt;analise&gt;, e só depois dar a resposta em &lt;resposta&gt;.',
 'Por que funciona: cada token depende dos anteriores. Escrever a análise antes coloca bons argumentos na janela antes da decisão.'],
 draw:(p)=>p<2?K.chat([{r:'u',who:'Você',h:p===0?'Qual destas promoções devo postar primeiro? A, B ou C? Responda só a letra.':'Compare as promoções A, B e C em &lt;analise&gt; (prazo, margem, público). Depois responda a letra em &lt;resposta&gt;.',n:1},{r:'a',who:'Modelo',h:p===0?'B':'&lt;analise&gt;A vence antes, em 20/12… C tem margem baixa…&lt;/analise&gt;<br>&lt;resposta&gt;A&lt;/resposta&gt;',n:1}])
  :K.col(K.chips(['pergunta','resposta'],{hi:[1]}),`<p class="cap">sem pensar: a decisão vem logo depois da pergunta</p>`,K.chips(['pergunta','análise…','…análise','resposta'],{hi:[3],nw:[1,2]}),`<p class="cap new">pensando antes: a decisão vem depois dos argumentos</p>`)},
{kick:'Estrutura',t:'Prompt de sistema e mensagem',steps:[
 'O <b>prompt de sistema</b> guarda o que vale para a conversa inteira: papel, regras, tom da marca.',
 'A <b>mensagem</b> traz o pedido do momento. Assim você não repete as regras a cada pedido.'],
 draw:(p)=>K.split(K.pane('Prompt de sistema',K.ul(['Você é redator do Salão Aurora','tom próximo, frases curtas','nunca invente preços']),{hi:p===0}),K.pane('Mensagem',K.ul(['Legenda da promoção de dezembro','corte + escova, R$ 150, até 20/12']),{hi:p===1,dim:p===0,n:p===1}))},
{kick:'Estrutura',t:'Encadear prompts',steps:[
 'Uma tarefa grande sai melhor dividida em etapas, cada uma com um prompt simples.',
 'A saída de uma etapa vira a entrada da próxima.',
 'E quando algo dá errado, você sabe exatamente em qual etapa consertar.'],
 draw:(p)=>K.flow([{b:'1. Resumir',s:'briefing do cliente'},{b:'2. Ideias',s:'5 ângulos de post',dim:p<1,n:p===1},{b:'3. Escrever',s:'legenda do melhor',dim:p<1,n:p===1},{b:'4. Revisar',s:'contra os critérios',dim:p<1,hi:p===2,n:p===1}])},
{kick:'Método',t:'Teste, não ache',steps:[
 'Junte algumas entradas reais que o prompt precisa resolver. Três já ajudam.',
 'Rode cada versão do prompt (V1 e V2) em todas elas e confira os critérios de sucesso.',
 'A versão 2 passou em duas, mas falhou no aviso de feriado. Mude uma coisa por vez e rode tudo de novo.'],
 draw:(p)=>K.table(['Entrada','V1','V2'],TESTS.map(([e,r])=>[e,p>=1?(r[0]?'✓ passou':'✕ falhou'):'—',p>=1?(r[1]?'✓ passou':'✕ falhou'):'—']),{hiRows:p===2?[2]:[]})},
{kick:'Prática 1 de 4',t:'O que mais melhora este prompt?',quiz:{q:'“Você é redator de um salão. Escreva uma legenda sobre a promoção de dezembro.” Qual mudança traz o maior ganho?',
 opts:[{t:'Acrescentar “por favor” e “obrigado”.',fb:'Educação não atrapalha, mas não traz nenhuma informação nova. As lacunas continuam lá.'},
 {t:'Acrescentar o contexto: o que é a promoção, preço, prazo, público e onde será postado.',ok:1,fb:'É exatamente o que falta. Sem esses fatos, o modelo preenche cada lacuna com o texto mais comum.'},
 {t:'Escrever o pedido todo em letras maiúsculas.',fb:'Maiúsculas não acrescentam fatos. O modelo continua sem saber preço, prazo e público.'},
 {t:'Trocar por outro modelo.',fb:'Qualquer modelo vai chutar as mesmas lacunas. O problema está no que falta no prompt.'}]}},
{kick:'Prática 2 de 4',t:'O efeito dos exemplos',quiz:{q:'Você colou três legendas antigas como exemplo, e todas começam com “Atenção!”. O que deve acontecer com a nova legenda?',
 opts:[{t:'O modelo vai ignorar esse detalhe.',fb:'Padrões repetidos nos exemplos pesam muito. O modelo tende a imitá-los.'},
 {t:'Ela provavelmente vai começar com “Atenção!” também.',ok:1,fb:'Few-shot ensina tudo o que se repete, inclusive o que você não queria. Varie os exemplos ou diga o que não copiar.'},
 {t:'O modelo vai dar erro por excesso de exemplos.',fb:'Três exemplos são poucos. Não há erro nenhum, só imitação.'}]}},
{kick:'Prática 3 de 4',t:'A instrução mais fácil de seguir',quiz:{q:'Qual instrução tem mais chance de gerar o tom que você quer?',
 opts:[{t:'Não seja formal.',fb:'Diz o que evitar, mas não o que fazer. “Não formal” pode virar gíria demais.'},
 {t:'Escreva como quem fala com uma cliente antiga, em frases curtas e diretas.',ok:1,fb:'Descreve o comportamento desejado de forma concreta. O modelo sabe o que fazer, não só o que evitar.'},
 {t:'Não use linguagem ruim.',fb:'“Ruim” é vago. O modelo precisa adivinhar o que você considera ruim.'}]}},
{kick:'Prática 4 de 4',t:'Hora de trocar o prompt?',quiz:{q:'Você ajustou o prompt e a legenda da promoção de corte ficou melhor. Já pode trocar a versão antiga pela nova?',
 opts:[{t:'Sim, melhorou no teste.',fb:'Melhorou em um caso. A mudança pode ter piorado outros, como o aviso de feriado.'},
 {t:'Ainda não: rode a nova versão nas outras entradas do conjunto e compare.',ok:1,fb:'Só o conjunto de testes mostra se a mudança ajuda no geral. É a diferença entre impressão e evidência.'},
 {t:'Só depois de testar em outro modelo.',fb:'Trocar de modelo muda outra variável. Primeiro, compare as versões do prompt nas mesmas entradas.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Cinco partes, exemplos, tags, espaço para pensar e testes. Com isso, a resposta deixa de ser sorte.',
 'Miniprojeto: monte uma biblioteca de 10 prompts para o seu trabalho e teste cada um com 3 entradas diferentes.'],
 draw:(p)=>K.cards([{b:'Papel, contexto, tarefa, restrições, formato',p:'o que falta, o modelo chuta'},{b:'Mostre exemplos',p:'e varie para não copiar vícios'},{b:'Separe com tags',p:'material de um lado, instrução do outro'},{b:'Teste em várias entradas',p:'mude uma coisa por vez'}].map(c=>({...c,hi:p===0})))}
]});
})();
