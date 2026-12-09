/* Aula Eng 04 — RAG (aprofundamento do RAG da aula IA 3)
   Caso único: o RAG dos 50 salões responde com a tabela de preços do salão errado. */
(function(){
const {K}=Aula;
const chunkA='Escova: R$ 60 · Hidratação: R$ 90';
const chunkB='[Salão Aurora Centro (salão 12), tabela de preços de dezembro] Escova: R$ 60 · Hidratação: R$ 90';

Aula.def({id:'eng5',line:'eng',title:'RAG',
sources:[
 {t:'Anthropic: Contextual Retrieval',u:'https://www.anthropic.com/news/contextual-retrieval'},
 {t:'Microsoft: GraphRAG',u:'https://microsoft.github.io/graphrag/'},
 {t:'Documentação do LlamaIndex',u:'https://developers.llamaindex.ai/python/framework/'},
 {t:'What we learned from a year of building with LLMs',u:'https://applied-llms.org/'},
 {t:'Sentence Transformers: cross-encoders',u:'https://sbert.net/'},
 {t:'roadmap-engenharia-ia, de Felipe Bossolani',u:'https://github.com/felipebossolani/roadmap-engenharia-ia'}],
screens:[
{kick:'Para começar',t:'O preço do salão errado',steps:[
 'Uma cliente do salão 12 pergunta o preço da escova. O atendente responde R$ 45.',
 'R$ 45 é o preço do salão 7. O trecho recuperado dizia só “Escova: R$ 45”, sem dizer de qual salão era.',
 'O modelo fez o certo com o que recebeu. O erro aconteceu antes, na <b>recuperação</b>.'],
 draw:(p)=>p===0?K.chat([{r:'u',who:'Cliente · salão 12',h:'Quanto custa a escova?'},{r:'a',who:'Atendente',h:'<span class="mark">A escova custa R$ 45.</span>'}]):K.split(K.pane('Trecho recuperado','<p style="margin:0;font-size:18px">Escova: R$ 45 · Corte: R$ 100</p>',{hi:1}),K.pane('De onde veio',`<p style="margin:0;font-size:18px">tabela do <span class="mark">salão 7</span></p>`,{hi:p===2,n:p===1}))},
{kick:'A virada',t:'RAG é um pipeline com etapas',steps:[
 'Preparar os trechos, recuperar, reordenar e gerar. Cada etapa pode falhar sozinha.',
 'Na prática, a maior parte das respostas erradas vem de trechos errados ou ausentes. Melhore e meça a recuperação primeiro.'],
 draw:(p)=>K.flow([{b:'Preparar',s:'chunks + metadados',hi:p===1},{b:'Recuperar',s:'híbrida',hi:p===1},{b:'Reordenar',s:'reranker'},{b:'Gerar',s:'com fontes'}])},
{kick:'Preparar',t:'Três jeitos de cortar',steps:[
 '<b>Tamanho fixo</b>: cortes de N tokens. Simples, mas pode partir uma tabela no meio.',
 '<b>Por estrutura</b>: seguir títulos, seções e linhas de tabela. Para documentos organizados, costuma ser o melhor começo.',
 '<b>Semântico</b>: cortar onde o assunto muda, medindo a similaridade entre frases vizinhas.'],
 draw:(p)=>K.cards([{b:'Tamanho fixo',p:'500 tokens, com sobreposição',hi:p===0},{b:'Por estrutura',p:'títulos e seções',hi:p===1},{b:'Semântico',p:'onde o assunto muda',hi:p===2}])},
{kick:'Preparar',t:'Sobreposição',steps:[
 'No corte por tamanho, uma frase importante pode cair bem na divisa entre dois trechos.',
 'Uma <b>sobreposição</b> de algumas frases repete o fim de um trecho no começo do próximo. Custa um pouco mais de espaço e evita perder a ideia.'],
 draw:(p)=>K.col(K.chips(['…regras de atraso. Tolerância de','15 minutos','após isso o horário é liberado…'],{hi:p===1?[1]:[]}),`<p class="cap">${p===1?'o trecho do meio aparece nos dois chunks':'a frase foi partida entre dois chunks'}</p>`)},
{kick:'Preparar',t:'Contexto dentro do trecho',steps:[
 'O trecho “Escova: R$ 60” sozinho não diz de qual salão nem de quando.',
 'Na <b>recuperação contextual</b>, antes de gerar o embedding, um modelo escreve uma frase de contexto e cola no início do trecho.',
 'Segundo a Anthropic, isso reduziu bastante as falhas de recuperação nos testes deles, e mais ainda junto com reranking.'],
 draw:(p)=>K.col(K.pane('trecho',`<p style="margin:0;font-size:17px">${p>=1?`<span class="markok">${chunkB.split(']')[0]}]</span>${chunkB.split(']')[1]}`:chunkA}</p>`,{hi:p>=1,n:p===1}))},
{kick:'Recuperar',t:'Metadados e filtros',steps:[
 'Guarde junto de cada trecho: salão, tipo de documento, data de validade.',
 'Filtre antes de buscar: só trechos do salão 12, só documentos válidos. O erro do salão 7 deixa de ser possível.'],
 draw:(p)=>K.table(['trecho','salao_id','tipo','validade'],[['Escova: R$ 60…','12','preços','dez/2026'],['Escova: R$ 45…','7','preços','dez/2026'],['Escova: R$ 55…','12','preços','nov/2026']],{hiRows:p===1?[0]:[]})},
{kick:'Recuperar',t:'Busca híbrida no RAG',steps:[
 'Como na aula de representações: busca semântica e BM25 em paralelo, combinadas com RRF.',
 'Pergunte por “progressiva” e por “PX-12” no mesmo sistema, e os dois casos funcionam.'],
 draw:(p)=>K.flow([{b:'Pergunta'},{b:'Semântica',s:'top 50'},{b:'BM25',s:'top 50'},{b:'RRF',s:'lista única',hi:p===1}])},
{kick:'Reordenar',t:'Reranker: ler pergunta e trecho juntos',steps:[
 'O embedding resume pergunta e trecho separadamente. É rápido, mas perde nuances.',
 'Um <b>reranker</b> (cross-encoder) lê a pergunta e cada trecho juntos e dá uma nota de relevância. É mais preciso e mais lento.',
 'Padrão comum: recuperar 50 trechos rápido, reordenar com o reranker e mandar só os 5 melhores ao modelo.'],
 draw:(p)=>K.split(K.pane('Bi-encoder (embeddings)',K.ul(['pergunta → vetor','trecho → vetor','compara os vetores']),{hi:p===0}),K.pane('Cross-encoder (reranker)',K.ul(['[pergunta + trecho] → nota','mais preciso','usado só nos finalistas']),{hi:p>=1,dim:p===0,n:p===1}))},
{kick:'Consulta',t:'Reescrever a pergunta',steps:[
 'No meio da conversa a cliente escreve: “e a escova?”. Sozinha, essa frase não recupera nada útil.',
 'Antes de buscar, um modelo reescreve a pergunta completa usando o histórico: “preço da escova no salão 12”.',
 'Variações: gerar várias versões da pergunta e juntar os resultados, ou gerar uma resposta hipotética e buscar com ela.'],
 draw:(p)=>K.flow([{b:'“e a escova?”',s:'pergunta original',hi:p===0},{b:'Reescrita',s:'usa o histórico',hi:p===1,dim:p<1,n:p===1},{b:'“preço da escova no salão 12”',s:'pergunta de busca',hi:p>=1,dim:p<1,n:p===1}])},
{kick:'Grafos',t:'GraphRAG: quando a resposta está espalhada',steps:[
 'Algumas perguntas cruzam muitos documentos: “quais salões oferecem os mesmos serviços que o salão 12?”.',
 'O <b>GraphRAG</b> extrai entidades e relações dos documentos e monta um grafo: salões, serviços, profissionais.',
 'Ajuda em perguntas de visão geral e de relação. Custa mais para construir e manter. Use quando a busca por trechos não der conta.'],
 draw:(p)=>K.flow([{b:'Salão 12'},{b:'oferece',s:'relação',hi:p>=1},{b:'Progressiva'},{b:'também em',s:'relação',hi:p>=1,dim:p<1},{b:'Salões 3, 7',dim:p<1,n:p===1}])},
{kick:'Gerar',t:'Responder com fontes, ou não responder',steps:[
 'Numere os trechos no prompt e peça para citar o número de cada informação.',
 'Peça também: se a resposta não estiver nos trechos, diga que não sabe. Uma resposta “não sei” é melhor que um preço inventado.'],
 draw:(p)=>K.chat([{r:'u',who:'Cliente',h:'Quanto custa a escova?'},{r:'a',who:'Atendente',h:'A escova custa <span class="markok">R$ 60</span> [trecho 2].'},...(p>=1?[{r:'u',who:'Cliente',h:'E fazem mega hair?'},{r:'a',who:'Atendente',h:'Não encontrei essa informação. Vou pedir para a equipe responder.',n:1}]:[])])},
{kick:'Avaliar',t:'Medir cada etapa separada',steps:[
 'Recuperação: o trecho certo apareceu entre os k primeiros? Isso é o <b>recall@k</b>.',
 'Geração: a resposta é fiel aos trechos, sem inventar, e responde à pergunta?',
 'Medindo separado, você sabe onde mexer.'],
 draw:(p)=>K.table(['etapa','métrica','resultado'],[['recuperação','recall@5','84%'],['geração','fiel às fontes','96%'],['geração','responde à pergunta','91%']],{hiRows:p===0?[0]:p===1?[1,2]:[0,1,2]})+`<p class="cap">números ilustrativos</p>`},
{kick:'Prática',t:'Lições de quem já fez',steps:[
 'Comece simples: BM25 + embeddings + reranker resolvem muita coisa.',
 'Olhe os dados: leia as perguntas reais e os trechos recuperados. Muitos problemas aparecem só lendo.',
 'Só adicione complexidade, como grafos ou agentes de busca, quando as métricas pedirem.'],
 draw:(p)=>K.cards([{b:'Simples primeiro',p:'híbrida + reranker',hi:p===0},{b:'Leia os dados',p:'perguntas e trechos reais',hi:p===1},{b:'Complexidade sob demanda',p:'guiada por métricas',hi:p===2}])},
{kick:'Prática 1 de 4',t:'Onde está o erro?',quiz:{q:'O atendente citou o preço de outro salão. O trecho recuperado não dizia o salão. O que corrigir primeiro?',
 opts:[{t:'Trocar o modelo que gera a resposta.',fb:'O modelo usou o que recebeu. O problema veio antes.'},
 {t:'Filtrar por salão com metadados e colocar contexto em cada trecho.',ok:1,fb:'Com filtro por salão, o trecho errado nem entra. Com contexto no trecho, a busca e o modelo sabem de onde ele é.'},
 {t:'Aumentar a temperatura.',fb:'Temperatura não muda quais trechos foram recuperados.'}]}},
{kick:'Prática 2 de 4',t:'Pergunta incompleta',quiz:{q:'A cliente escreve “e a hidratação?” depois de perguntar o preço do corte. A busca volta vazia. O que ajuda?',
 opts:[{t:'Reescrever a pergunta com o histórico antes de buscar.',ok:1,fb:'“preço da hidratação no salão 12” recupera o trecho certo.'},
 {t:'Buscar com a conversa inteira.',fb:'O histórico inteiro mistura assuntos e dilui a busca.'},
 {t:'Responder que não entendeu.',fb:'A pergunta é clara para uma pessoa. Dá para resolver no sistema.'}]}},
{kick:'Prática 3 de 4',t:'Para que serve o reranker?',quiz:{q:'Por que não usar o cross-encoder direto em todos os trechos?',
 opts:[{t:'Porque ele é menos preciso que embeddings.',fb:'É o contrário: é mais preciso.'},
 {t:'Porque ele lê pergunta e trecho juntos, o que é lento para milhares de trechos.',ok:1,fb:'Por isso ele entra só nos finalistas da busca rápida.'},
 {t:'Porque ele só funciona em inglês.',fb:'Existem rerankers multilíngues.'}]}},
{kick:'Prática 4 de 4',t:'Medir o quê?',quiz:{q:'As respostas estão ruins. O recall@5 é 95% e a fidelidade às fontes é 60%. Onde mexer?',
 opts:[{t:'Na recuperação.',fb:'Com 95% de recall, os trechos certos estão chegando.'},
 {t:'Na geração: prompt, instruções de citar e de dizer “não sei”.',ok:1,fb:'O modelo recebe os trechos certos, mas não se prende a eles.'},
 {t:'No chunking.',fb:'O chunking afeta a recuperação, que está boa.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Quase todo RAG ruim é recuperação ruim. Meça cada etapa.',
 'Exercício: pegue 20 perguntas reais, olhe os trechos recuperados de cada uma e anote os padrões de erro antes de mudar qualquer coisa.'],
 draw:(p)=>K.cards([{b:'Chunks com contexto',p:'e metadados para filtrar'},{b:'Híbrida + reranker',p:'recuperar muito, enviar pouco'},{b:'Reescrever a pergunta',p:'conversa vira busca'},{b:'Medir separado',p:'recall e fidelidade'}].map(c=>({...c,hi:p===0})))}
]});
})();
