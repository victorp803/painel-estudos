/* Aula Eng 06 — Avaliação
   Caso único: uma mudança no prompt fez o atendente dos 50 salões responder em inglês às vezes, e ninguém percebeu. */
(function(){
const {K}=Aula;
const asserts=`import re

def checar(resposta: str, caso: dict) -> list[str]:
    erros = []
    if caso.get("preco") and caso["preco"] not in resposta:
        erros.append("preço ausente")
    if re.search(r"\\b(the|your|please)\\b", resposta.lower()):
        erros.append("resposta em inglês")
    if len(resposta) > 400:
        erros.append("longa demais")
    return erros`;
const CAT=[['preços',12,12,11],['agendar e remarcar',15,14,14],['fora do escopo',8,7,8],['clientes irritadas',6,3,5],['mensagens em inglês',4,4,1],['erros de digitação',5,4,4]];
const tot=i=>CAT.reduce((a,c)=>a+c[i],0);
const ERR=[['não citou a fonte',9],['respondeu em inglês',6],['inventou horário',4],['tom ríspido',3],['resposta longa',2]];

Aula.def({id:'eng7',line:'eng',title:'Avaliação',
sources:[
 {t:'Hamel Husain: Your AI product needs evals',u:'https://hamel.dev/blog/posts/evals/'},
 {t:'Eugene Yan: Task-specific LLM evals',u:'https://eugeneyan.com/writing/evals/'},
 {t:'OpenTelemetry: convenções semânticas de GenAI',u:'https://opentelemetry.io/docs/specs/semconv/gen-ai/'},
 {t:'What we learned from a year of building with LLMs',u:'https://applied-llms.org/'},
 {t:'roadmap-engenharia-ia, de Felipe Bossolani',u:'https://github.com/felipebossolani/roadmap-engenharia-ia'}],
screens:[
{kick:'Para começar',t:'A mudança de sexta',steps:[
 'Sexta, você melhorou o prompt para lidar com clientes irritadas. Testou três conversas, ficou ótimo e publicou.',
 'Segunda, reclamações: para quem escreve com uma palavra em inglês, o atendente agora responde em inglês.',
 'Três testes à mão não pegam isso. Um conjunto de testes rodando a cada mudança, sim. Isso é <b>eval</b>.'],
 draw:(p)=>p<1?K.cards([{ic:K.icon('check'),b:'3 conversas testadas',p:'todas boas'}]):K.chat([{r:'u',who:'Cliente',h:'Oi! Tem horário para um brushing amanhã?'},{r:'a',who:'Atendente',h:'<span class="mark">Sure! We have slots at 10am and 2pm.</span>',n:p===1}])},
{kick:'A virada',t:'Evals são os testes da IA',steps:[
 'Em software comum, testes automáticos dizem se uma mudança quebrou algo. Em IA, o papel é dos evals.',
 'Sem eles, toda mudança de prompt, modelo ou busca é um chute. Com eles, vira uma comparação.'],
 draw:(p)=>K.flow([{b:'Mudança',s:'prompt, modelo, busca'},{b:'Eval',s:'50 casos',hi:1},{b:p===1?'Comparação':'Decisão',s:'melhorou ou piorou?',hi:p===1,n:p===1}])},
{kick:'Tipos',t:'Três jeitos de conferir',steps:[
 '<b>Checagens em código</b>: regras objetivas. Tem o preço? Está em português? Cabe no tamanho?',
 '<b>Modelo como juiz</b>: outro modelo avalia critérios difíceis de programar, como tom ou se respondeu à pergunta.',
 '<b>Avaliação humana</b>: a referência de verdade. Cara, então usada para calibrar as outras duas.'],
 draw:(p)=>K.cards([{b:'Código',p:'barato, rápido, objetivo',hi:p===0},{b:'Modelo juiz',p:'critérios subjetivos, em escala',hi:p===1},{b:'Pessoas',p:'a referência, em amostras',hi:p===2}])},
{kick:'Tipos',t:'Checagens em código',steps:[
 'Comece pelo que dá para verificar com regras. São rápidas, não custam tokens e não erram.',
 'A regra de idioma teria pegado o problema de segunda antes do deploy.'],
 draw:(p)=>K.cell(asserts,null,{stack:1,tight:1})},
{kick:'Dados',t:'O conjunto de testes',steps:[
 'Monte a partir de conversas reais, não inventadas. Separe por categoria.',
 'Inclua de propósito os casos difíceis: clientes irritadas, mensagens com erro de digitação, pedidos fora do escopo.',
 'Comece com 50 a 100 casos. Cresce com o tempo: cada erro encontrado em produção vira um caso novo.'],
 draw:(p)=>K.table(['categoria','casos'],CAT.map(c=>[c[0],c[1]]).concat([['<b>total</b>','<b>'+tot(1)+'</b>']]),{hiRows:p===1?[3,4,5]:[],num:[1]})},
{kick:'Juiz',t:'Modelo como juiz',steps:[
 'Dê ao juiz um critério por vez e peça <b>passou ou não passou</b>, com uma justificativa curta. Notas de 1 a 10 variam demais.',
 'Antes de confiar no juiz, compare com pessoas: rotule 40 casos à mão e veja em quantos o juiz concorda.',
 'Discordou muito? Ajuste o prompt do juiz com exemplos dos casos em que ele errou.'],
 draw:(p)=>p<1?K.term(K.esc('Critério: a resposta trata a cliente com cordialidade,\nmesmo que ela esteja irritada?\n\n<conversa> … </conversa>\n\nResponda PASSOU ou NÃO PASSOU e uma frase explicando.'),{tag:'prompt do juiz'}):K.col(K.bars([{l:'concordância',v:p===1?0.78:0.93}],{max:1,top:true}),`<p class="cap">${p===1?'juiz versus rótulos humanos, 40 casos':'depois de ajustar o juiz'} · ilustrativo</p>`)},
{kick:'Rotina',t:'Rodar a cada mudança',steps:[
 'Cada versão roda no conjunto inteiro, por categoria. A comparação mostra onde melhorou e onde piorou.',
 `A v2 melhorou “clientes irritadas”, mas derrubou “mensagens em inglês” de ${CAT[4][2]} para ${CAT[4][3]}. Bloqueie o deploy quando uma categoria cair.`],
 draw:(p)=>K.table(['categoria','casos','v1','v2'],CAT.map(c=>[c[0],c[1],c[2],c[3]]).concat([['<b>total</b>',tot(1),tot(2),tot(3)]]),{hiRows:p===1?[4]:[],num:[1,2,3]})},
{kick:'Erros',t:'Análise de erros',steps:[
 'Leia as conversas que falharam, uma a uma, e escreva o que deu errado com as suas palavras.',
 'Agrupe as anotações em tipos e conte. A lista ordenada diz o que atacar primeiro.',
 'Parece trabalho manual demais, e é. É também o passo que mais melhora sistemas reais.'],
 draw:(p)=>p===0?K.table(['conversa','anotação'],[['#14','respondeu “we have” para quem escreveu “brushing”'],['#22','disse “sábado 15h” sem consultar a agenda'],['#31','não citou de onde tirou o preço']]):K.bars(ERR.map(([l,v])=>({l,v})),{fmt:v=>v+'×',lw:'190px',lwm:'120px'})},
{kick:'Produção',t:'Métricas em produção',steps:[
 'O conjunto de testes não cobre tudo. Em produção, acompanhe o que acontece de verdade.',
 'Sinais úteis: feedback das clientes, quantas conversas vão para uma pessoa, quantos agendamentos saem, latência e custo por conversa.'],
 draw:(p)=>K.cards([{b:'Feedback',p:'👍 / 👎 da cliente'},{b:'Escalonamento',p:'% que vai para pessoa'},{b:'Conversão',p:'agendamentos feitos'},{b:'Latência e custo',p:'P95 e R$ por conversa'}].map(c=>({...c,hi:p===1})))},
{kick:'Tracing',t:'Tracing: o raio-x de uma resposta',steps:[
 'Um <b>trace</b> registra cada etapa de uma resposta como um trecho com início e fim: busca, chamada ao modelo, ferramenta.',
 'Dá para ver onde o tempo foi gasto e o que cada etapa recebeu e devolveu.',
 'As convenções de GenAI do OpenTelemetry padronizam os campos, como gen_ai.request.model e gen_ai.usage.input_tokens.'],
 draw:(p)=>{const S=[['resposta',0,100],['busca híbrida',2,18],['reranker',20,30],['modelo',32,92],['ferramenta: ver_horarios',58,70]];return `<div class="tight" style="width:min(720px,100%);display:grid;gap:6px">${S.map(([l,a,b],i)=>`<div style="display:grid;grid-template-columns:170px minmax(0,1fr);gap:10px;align-items:center;font-size:14px"><span style="text-align:right">${l}</span><span style="position:relative;height:22px"><span style="position:absolute;left:${a}%;width:${b-a}%;top:0;bottom:0;border-radius:5px;background:${p===1&&i===3?'var(--c)':'color-mix(in srgb,var(--c) 40%,var(--rule))'}"></span></span></div>`).join('')}<p class="cap">${p===1?'o modelo ocupa 60% do tempo':'tempo de uma resposta, 0 a 2,4 s'} · ilustrativo</p></div>`}},
{kick:'Ciclo',t:'Do trace ao teste',steps:[
 'Uma conversa ruim em produção aparece no feedback ou no monitoramento.',
 'Você abre o trace, entende a causa e transforma a conversa num caso novo do conjunto de testes.',
 'Corrige, roda o eval inteiro e publica. O mesmo erro não volta sem você saber.'],
 draw:(p)=>K.flow([{b:'Conversa ruim',hi:p===0},{b:'Trace',s:'achar a causa',hi:p===1,dim:p<1},{b:'Caso de teste',hi:p===1,dim:p<1,n:p===1},{b:'Corrigir + eval',hi:p===2,dim:p<2,n:p===2}])},
{kick:'Prática 1 de 4',t:'Que checagem usar?',quiz:{q:'Você quer garantir que a resposta sempre traga o preço que está na tabela. Qual checagem?',
 opts:[{t:'Checagem em código: o valor da tabela aparece no texto?',ok:1,fb:'Critério objetivo, barato e sem erro. Deixe o juiz para o que não dá para programar.'},
 {t:'Modelo como juiz.',fb:'Funciona, mas custa tokens e pode errar num critério que uma regra resolve.'},
 {t:'Avaliação humana de todas as respostas.',fb:'Cara e lenta para um critério objetivo.'}]}},
{kick:'Prática 2 de 4',t:'Confiar no juiz?',quiz:{q:'Seu modelo juiz aprova 95% das respostas. O que fazer antes de confiar nesse número?',
 opts:[{t:'Nada, 95% é ótimo.',fb:'Um juiz frouxo aprova tudo. Sem comparar com pessoas, você não sabe.'},
 {t:'Rotular uma amostra à mão e medir a concordância com o juiz.',ok:1,fb:'É assim que se calibra o juiz. Se ele discorda muito das pessoas, o número não vale.'},
 {t:'Pedir ao juiz notas de 1 a 10.',fb:'Notas largas costumam ser menos consistentes que passou ou não passou.'}]}},
{kick:'Prática 3 de 4',t:'Leia a tabela',quiz:{q:`A v2 melhora “clientes irritadas” (de 3 para 5), mas o total cai de ${tot(2)} para ${tot(3)} e “mensagens em inglês” despenca. Publicar?`,
 opts:[{t:'Sim, o objetivo era melhorar clientes irritadas.',fb:'Melhorou uma categoria e quebrou outras. As clientes que escrevem em inglês vão sentir.'},
 {t:'Não: investigar as categorias que caíram, corrigir e rodar de novo.',ok:1,fb:'O eval por categoria mostra o efeito colateral. Corrija antes de publicar.'},
 {t:'Sim, e corrigir depois em produção.',fb:'Você sabe do problema antes. Publicar assim é escolher reclamações.'}]}},
{kick:'Prática 4 de 4',t:'Onde está a demora?',quiz:{q:'O P95 subiu de 2 s para 6 s. Qual ferramenta mostra em qual etapa o tempo foi parar?',
 opts:[{t:'O conjunto de testes.',fb:'Mede qualidade das respostas, não onde o tempo é gasto em produção.'},
 {t:'O tracing.',ok:1,fb:'Cada etapa vira um trecho com duração. Você vê se foi a busca, o modelo ou uma ferramenta.'},
 {t:'O feedback das clientes.',fb:'Mostra que está lento, não onde.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Sem eval, você só descobre o erro pelas clientes.',
 'Exercício: monte 50 casos reais do seu projeto, escreva 3 checagens em código e rode antes de cada mudança.'],
 draw:(p)=>K.cards([{b:'Código, juiz, pessoas',p:'cada um no seu papel'},{b:'Casos reais por categoria',p:'inclua os difíceis'},{b:'Análise de erros',p:'ler, anotar, contar'},{b:'Tracing',p:'do problema ao teste novo'}].map(c=>({...c,hi:p===0})))}
]});
})();
