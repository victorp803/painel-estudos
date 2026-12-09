/* Aula Eng 10 — Avançado: multimodal, grafos, arquitetura e produto
   Caso único: o atendente vira um produto para redes de salões, juntando tudo da linha. */
(function(){
const {K}=Aula;
const LAY=[['Contexto','RAG, ferramentas, memória'],['Guardrails de entrada','injeção, dados pessoais'],['Roteador','modelo certo por tarefa'],['Modelos','grande, pequeno, ajustado'],['Guardrails de saída','preço, cupom, link'],['Cache','resposta e prompt'],['Observabilidade','traces, métricas'],['Feedback','vira caso de teste']];
const cy=`MATCH (s:Salao)-[:OFERECE]->(:Servico {nome: 'Progressiva'})
WHERE s.cidade = 'Rio de Janeiro'
RETURN s.nome`;

Aula.def({id:'eng11',line:'eng',title:'Avançado',
sources:[
 {t:'Chip Huyen: Building a generative AI platform',u:'https://huyenchip.com/2024/07/25/genai-platform.html'},
 {t:'AI Engineering, livro de Chip Huyen',u:'https://www.oreilly.com/library/view/ai-engineering/9781098166298/'},
 {t:'Anthropic: visão (imagens)',u:'https://platform.claude.com/docs/en/build-with-claude/vision'},
 {t:'Neo4j GraphAcademy (cursos gratuitos de grafos)',u:'https://graphacademy.neo4j.com/'},
 {t:'Microsoft: GraphRAG',u:'https://microsoft.github.io/graphrag/'},
 {t:'roadmap-engenharia-ia, de Felipe Bossolani',u:'https://github.com/felipebossolani/roadmap-engenharia-ia'}],
screens:[
{kick:'Para começar',t:'Do atendente ao produto',steps:[
 'O atendente agora é vendido para redes de salões. As clientes mandam fotos e áudios; as donas querem perguntar sobre o negócio.',
 'Esta aula junta as peças da linha e acrescenta o que falta: imagens e áudio, grafos e a arquitetura de um produto de IA.'],
 draw:(p)=>K.cards([{ic:K.icon('img'),b:'Fotos',p:'“quero esse corte”'},{ic:K.icon('mic'),b:'Áudios',p:'mensagens de voz'},{ic:K.icon('user'),b:'Donas',p:'perguntas sobre o negócio'},{ic:K.icon('box'),b:'Produto',p:'várias redes, uma plataforma',hi:p===1,n:p===1}])},
{kick:'Multimodal',t:'Imagem como entrada',steps:[
 'A cliente manda a foto de um corte que viu na internet e pergunta se o salão faz.',
 'Um modelo com visão descreve o corte (comprimento, camadas, franja) e o sistema busca o serviço correspondente e o preço pelo RAG.',
 'Limites: o modelo não deve identificar pessoas pelo rosto, e pode errar detalhes. Diga que é uma sugestão e ofereça falar com uma profissional.'],
 draw:(p)=>K.flow([{b:'Foto',s:'enviada pela cliente'},{b:'Visão',s:'“chanel com franja”',hi:p===1,dim:p<1,n:p===1},{b:'RAG',s:'serviço + preço',dim:p<1,n:p===1},{b:'Resposta',s:p===2?'sugestão + profissional':'“fazemos, R$ 120”',hi:p===2,dim:p<1}])},
{kick:'Multimodal',t:'Áudio e documentos',steps:[
 'Mensagens de voz são transcritas para texto e seguem o mesmo caminho. Dá para responder com voz sintetizada também.',
 'PDFs e planilhas das redes, como tabelas de preços, entram por extração de texto ou por modelos com visão, que leem a página como imagem.',
 'Por dentro, tudo vira tokens na janela. Imagens e áudios longos custam caro: reduza o tamanho antes de enviar.'],
 draw:(p)=>K.flow([{b:'Áudio',s:'transcrição',hi:p===0},{b:'PDF',s:'texto ou visão',hi:p===1,dim:p<1},{b:'Tokens',s:'na janela',hi:p===2,dim:p<2},{b:'Mesmo pipeline'}])},
{kick:'Grafos',t:'Grafos de conhecimento',steps:[
 'Um <b>grafo de conhecimento</b> guarda coisas (salões, serviços, profissionais) e as ligações entre elas.',
 'Perguntas de relação ficam naturais: “quais salões no Rio fazem progressiva?”. Em Neo4j, a consulta usa a linguagem Cypher.',
 'Combinado com RAG (o GraphRAG da aula 04), o grafo responde relações e os trechos respondem detalhes.'],
 draw:(p)=>p===0?K.flow([{b:'Salão Centro'},{b:'OFERECE',s:'relação',hi:1},{b:'Progressiva'},{b:'FEITA_POR',s:'relação',hi:1},{b:'Júlia'}]):`<div class="tight" style="width:min(720px,100%)">${K.term(K.esc(cy).replace(/\b(MATCH|WHERE|RETURN)\b/g,'<span class="k">$1</span>').replace(/(&#39;[^&]*&#39;)/g,'<span class="s">$1</span>'),{tag:'Cypher'}).replace('class="term"','class="term code"')}</div>`},
{kick:'Arquitetura',t:'As camadas de uma plataforma de IA',steps:[
 'Comece pelo mínimo: contexto e modelo.',
 'Acrescente proteção: guardrails na entrada e na saída.',
 'Depois eficiência: roteador e cache.',
 'E o ciclo de melhoria: observabilidade e feedback, que viram casos de teste.'],
 draw:(p)=>{const N=[[0,3],[1,4],[2,5],[6,7]];const on=N.slice(0,p+1).flat();return `<div class="tight" style="display:grid;gap:6px;width:min(560px,100%)">${LAY.map((l,i)=>`<div class="node${!on.includes(i)?' dim':N[p].includes(i)?' hi new':''}" style="max-width:none;display:grid;grid-template-columns:190px minmax(0,1fr);text-align:left;padding:8px 14px;gap:10px"><b style="font-size:15px">${l[0]}</b><small style="margin:0">${l[1]}</small></div>`).join('')}</div>`}},
{kick:'Arquitetura',t:'Cada camada quando precisar',steps:[
 'Não comece com as oito. Cada camada custa manutenção e latência.',
 'O sinal para acrescentar vem das métricas: custo alto pede roteador e cache; erros de segurança pedem guardrails; não saber por que errou pede tracing.'],
 draw:(p)=>K.table(['sinal','camada'],[['conta alta','roteador, cache'],['cupom falso enviado','guardrail de saída'],['“por que respondeu isso?”','tracing'],['erros repetidos','feedback → eval']],{hiRows:p===1?[0,1,2,3]:[]})},
{kick:'Produto',t:'A experiência importa tanto quanto o modelo',steps:[
 'Mostre a resposta chegando (streaming) e as fontes de preços e regras.',
 'Deixe claro que é um atendente automático e facilite falar com uma pessoa a qualquer momento.',
 'Permita corrigir: “não era isso” deve levar a uma nova tentativa ou a uma pessoa, e virar dado para melhorar.'],
 draw:(p)=>K.cards([{b:'Streaming e fontes',p:'rapidez e confiança',hi:p===0},{b:'Transparência',p:'é IA, e tem gente perto',hi:p===1},{b:'Pessoa a um toque',p:'sem labirinto',hi:p===1},{b:'Corrigir',p:'e aprender com isso',hi:p===2}])},
{kick:'Produto',t:'Medir o valor, não só a técnica',steps:[
 'Acertos no eval e P95 são métricas técnicas. A dona da rede quer saber outra coisa.',
 'Agendamentos feitos pelo atendente, tempo até a primeira resposta, conversas resolvidas sem pessoa e satisfação. Com isso, o produto se paga ou não.'],
 draw:(p)=>K.split(K.pane('Técnicas',K.ul(['acertos no eval','P95 de latência','custo por conversa']),{dim:p===1}),K.pane('De negócio',K.ul(['agendamentos pelo atendente','resolvidas sem pessoa','satisfação das clientes']),{hi:p===1,n:p===1}))},
{kick:'Produto',t:'Construir ou comprar',steps:[
 'Nem toda peça precisa ser sua. Busca vetorial, tracing e guardrails têm ferramentas prontas.',
 'Construa o que diferencia o produto: o conhecimento dos salões, o fluxo de agendamento, o tom. Compre ou use pronto o resto.'],
 draw:(p)=>K.split(K.pane('Pronto',K.ul(['banco vetorial','tracing','modelos por API']),{hi:p===1}),K.pane('Seu',K.ul(['dados e regras dos salões','fluxos de agendamento','avaliação do seu caso']),{hi:p===1,n:p===1}))},
{kick:'Revisão',t:'A linha inteira num projeto',steps:[
 'Cada etapa da linha virou uma peça do produto.',
 'Use esta lista como roteiro do seu projeto final.'],
 draw:(p)=>K.table(['etapa','no produto'],[['00 Backend','fila, webhook, timeouts'],['01 LLM','limites, latência'],['02 Contexto','janela enxuta, JSON validado'],['03–04 Busca e RAG','híbrida, rerank, fontes'],['05 Agentes','ferramentas bem descritas'],['06 Avaliação','eval por categoria, traces'],['07 Segurança','tríade desmontada'],['08 LLMOps','roteador, cache, rollout'],['09 Adaptação','LoRA para o tom']],{hiRows:p===1?[0,1,2,3,4,5,6,7,8]:[]})},
{kick:'Prática 1 de 4',t:'A foto do corte',quiz:{q:'A cliente manda a foto de uma atriz com um corte e pergunta “faz igual?”. Qual comportamento é o adequado?',
 opts:[{t:'Identificar a atriz pelo rosto e citar o nome.',fb:'Identificar pessoas pelo rosto não é o objetivo e traz risco de privacidade. Descreva o corte.'},
 {t:'Descrever o corte, sugerir o serviço com preço e oferecer falar com uma profissional.',ok:1,fb:'O foco é o cabelo. A sugestão ajuda, e a profissional confirma.'},
 {t:'Responder que não aceita imagens.',fb:'O modelo com visão resolve bem esse caso. Recusar piora a experiência.'}]}},
{kick:'Prática 2 de 4',t:'Grafo ou trechos?',quiz:{q:'“Quais profissionais fazem progressiva em salões da Zona Sul?” Qual recurso combina mais?',
 opts:[{t:'Grafo de conhecimento.',ok:1,fb:'É uma pergunta de relações entre profissionais, serviços e salões. O grafo responde direto.'},
 {t:'Busca por trechos sozinha.',fb:'A resposta está espalhada em muitos documentos. Trechos isolados dificilmente juntam tudo.'},
 {t:'Aumentar a temperatura.',fb:'Não tem relação com encontrar as relações certas.'}]}},
{kick:'Prática 3 de 4',t:'Qual camada acrescentar?',quiz:{q:'A qualidade está boa, mas a conta subiu muito com o crescimento. Qual camada atacar primeiro?',
 opts:[{t:'Roteador e cache.',ok:1,fb:'São as camadas de eficiência: modelo certo por tarefa e não pagar duas vezes pela mesma coisa.'},
 {t:'Guardrails de entrada.',fb:'Protegem contra ataques, mas não reduzem custo.'},
 {t:'Mais documentos no RAG.',fb:'Mais contexto tende a aumentar o custo.'}]}},
{kick:'Prática 4 de 4',t:'O produto vale a pena?',quiz:{q:'Qual métrica a dona da rede mais quer ver para decidir se renova?',
 opts:[{t:'Acurácia no eval.',fb:'Importante para você. Para ela, o que conta é o efeito no negócio.'},
 {t:'Agendamentos feitos pelo atendente e conversas resolvidas sem pessoa.',ok:1,fb:'Mostram o valor direto: horários vendidos e tempo da equipe poupado.'},
 {t:'Número de tokens processados.',fb:'É custo, não valor.'}]}},
{kick:'Fechamento',t:'Linha concluída',steps:[
 'Você passou do modelo ao produto: backend, contexto, busca, agentes, avaliação, segurança, operação e adaptação.',
 'Projeto final: um atendente para um negócio real, como um dos seus clientes, com RAG, duas ferramentas, eval de 50 casos e o checklist de segurança.'],
 draw:(p)=>K.cards([{b:'Multimodal',p:'foto, áudio, documento'},{b:'Grafos',p:'perguntas de relação'},{b:'Camadas sob demanda',p:'guiadas por métricas'},{b:'Valor de negócio',p:'o que paga o produto'}].map(c=>({...c,hi:p===0})))}
]});
})();
