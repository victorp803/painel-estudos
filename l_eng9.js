/* Aula Eng 08 — LLMOps e serving
   Caso único: a conta do atendente dos 50 salões triplicou, e 80% das perguntas eram simples. */
(function(){
const {K}=Aula;
const REL=10;            /* modelo grande custa 10× o pequeno por token (ilustrativo) */
const before=100, after=Math.round(80*1+20*REL)*100/(100*REL); /* em % do custo antigo */
const MEM=[[7,'7 bi'],[13,'13 bi'],[70,'70 bi']];
const gb=(b,bits)=>b*bits/8;
const fmt=v=>(v%1?v.toFixed(1):String(v)).replace('.',',')+' GB';

Aula.def({id:'eng9',line:'eng',title:'LLMOps e serving',
sources:[
 {t:'Documentação do vLLM',u:'https://docs.vllm.ai/'},
 {t:'Hugging Face: Text Generation Inference',u:'https://huggingface.co/docs/text-generation-inference'},
 {t:'Eugene Yan: Patterns for building LLM-based systems',u:'https://eugeneyan.com/writing/llm-patterns/'},
 {t:'Anthropic: prompt caching',u:'https://platform.claude.com/docs/en/build-with-claude/prompt-caching'},
 {t:'Efficient Memory Management for LLM Serving with PagedAttention',u:'https://arxiv.org/abs/2309.06180'},
 {t:'roadmap-engenharia-ia, de Felipe Bossolani',u:'https://github.com/felipebossolani/roadmap-engenharia-ia'}],
screens:[
{kick:'Para começar',t:'A conta que triplicou',steps:[
 'Com 50 salões, a fatura do modelo triplicou em dois meses.',
 'Olhando os traces: 80% das perguntas eram simples, como horário de funcionamento e endereço. Todas iam para o modelo maior e mais caro.',
 'Operar modelos em produção, com custo, velocidade e estabilidade sob controle, é o que se chama <b>LLMOps</b>.'],
 draw:(p)=>p===0?K.bars([{l:'set',v:1},{l:'out',v:1.8},{l:'nov',v:3}],{top:false,fmt:v=>'×'+String(v).replace('.',',')}):K.bars([{l:'simples',v:0.8},{l:'complexas',v:0.2}],{max:1})+`<p class="cap">tipo de pergunta · ilustrativo</p>`},
{kick:'Escolha',t:'Grande, pequeno ou os dois',steps:[
 'Modelos maiores costumam acertar mais em tarefas difíceis. Também são mais caros e mais lentos.',
 'Para “que horas abre?”, um modelo pequeno resolve igual, por uma fração do preço. Escolha por tarefa, medindo no seu eval.'],
 draw:(p)=>K.split(K.pane('Modelo grande',K.ul(['raciocínio difícil','mais caro por token','mais lento']),{hi:p===0}),K.pane('Modelo pequeno',K.ul(['perguntas simples','barato','rápido']),{hi:p===1,n:p===1}))},
{kick:'Roteamento',t:'Mandar cada pergunta para o modelo certo',steps:[
 'Um <b>roteador</b> classifica a pergunta e escolhe o modelo. Pode ser um modelo pequeno ou até regras simples.',
 'Variante em <b>cascata</b>: tenta o pequeno; se a resposta não passar numa checagem, sobe para o grande.',
 `Se o grande custa ${REL}× o pequeno por token e 80% das perguntas vão para o pequeno, o custo cai para cerca de ${Math.round(after)}% do anterior.`],
 draw:(p)=>p<2?K.flow([{b:'Pergunta'},{b:p===1?'Pequeno primeiro':'Roteador',s:p===1?'checagem ok?':'simples ou complexa?',hi:1,n:1},{b:'Pequeno',s:p===1?'se passou':'80%'},{b:'Grande',s:p===1?'se não passou':'20%'}]):K.bars([{l:'antes',v:before},{l:'depois',v:after}],{top:false,max:100,fmt:v=>Math.round(v)+'%'})+`<p class="cap">custo relativo · ilustrativo</p>`},
{kick:'Cache',t:'Não pagar duas vezes',steps:[
 '<b>Cache de resposta</b>: pergunta idêntica, resposta guardada. Bom para “endereço do salão 12”.',
 '<b>Prompt caching</b>: o começo fixo do prompt (regras e documentos) fica guardado no provedor e sai mais barato nas chamadas seguintes.',
 '<b>Cache semântico</b>: reaproveita respostas de perguntas parecidas. Cuidado: “corte feminino” e “corte infantil” são parecidas e têm preços diferentes.'],
 draw:(p)=>K.cards([{b:'Resposta exata',p:'mesma pergunta, mesma resposta',hi:p===0},{b:'Prompt caching',p:'início do prompt reaproveitado',hi:p===1},{b:'Semântico',p:'parecidas; risco de errar',hi:p===2}])},
{kick:'Velocidade',t:'Diminuir a espera',steps:[
 'Streaming: a cliente vê a resposta nascer, em vez de esperar o fim.',
 'Prompt menor acelera o prefill. Etapas independentes, como buscar e consultar a agenda, rodam em paralelo.',
 'Um modelo menor, ou um servidor mais perto das clientes, também reduz a latência.'],
 draw:(p)=>K.cards([{b:'Streaming',p:'percepção de rapidez',hi:p===0},{b:'Prompt menor',p:'prefill mais rápido',hi:p===1},{b:'Paralelo',p:'etapas ao mesmo tempo',hi:p===1},{b:'Modelo e região',p:'menor e mais perto',hi:p===2}])},
{kick:'Próprio',t:'Rodar um modelo aberto',steps:[
 'Por que rodar um modelo aberto no seu próprio servidor: dados que não podem sair, custo em volume muito alto, ou um modelo ajustado só para você.',
 'O preço: GPUs, configuração, monitoramento e plantão. Para a maioria dos projetos, começar com API é o caminho mais curto.'],
 draw:(p)=>K.split(K.pane('API de provedor',K.ul(['sem infraestrutura','paga por token','modelos de ponta']),{hi:p===1}),K.pane('Modelo próprio',K.ul(['controle dos dados','custo fixo de GPU','você opera tudo']),{hi:p===0}))},
{kick:'Servidores',t:'vLLM e TGI',steps:[
 '<b>vLLM</b> e <b>TGI</b> (Text Generation Inference, da Hugging Face) são servidores feitos para rodar modelos abertos com alto desempenho.',
 'Os dois oferecem uma API compatível com o formato da OpenAI. O código do seu atendente muda pouco: troca o endereço e o nome do modelo.'],
 draw:(p)=>K.flow([{b:'Seu código',s:'mesmo formato de API'},{b:'vLLM ou TGI',s:'servidor',hi:1},{b:'GPU',s:'modelo aberto'}])},
{kick:'Servidores',t:'Batching contínuo',steps:[
 'Uma GPU fica ociosa atendendo um pedido por vez. Juntar vários pedidos num lote aproveita melhor.',
 'No <b>batching contínuo</b>, assim que um pedido termina, outro entra no lote, sem esperar o lote inteiro acabar.',
 'O vLLM também organiza a memória do KV cache em páginas (PagedAttention), para caber mais conversas ao mesmo tempo.'],
 draw:(p)=>K.col(K.chips(p===0?['A','—','—','—']:['A','B','C','D'],{hi:p>=1?[0,1,2,3]:[0]}),`<p class="cap">${p===0?'um pedido por vez':'vagas do lote sempre ocupadas'}</p>`)},
{kick:'Memória',t:'Quantização: menos bits por peso',steps:[
 'Cada peso do modelo é um número. Em 16 bits, ocupa 2 bytes. Um modelo de 7 bilhões de parâmetros precisa de uns 14 GB só para os pesos.',
 '<b>Quantizar</b> é guardar os pesos com menos bits: 8 ou 4. Em 4 bits, os mesmos pesos cabem em uns 3,5 GB.',
 'A qualidade costuma cair pouco. Meça no seu eval antes de adotar.'],
 draw:(p)=>K.bars([{l:'16 bits',v:gb(7,16)},{l:'8 bits',v:gb(7,8)},{l:'4 bits',v:gb(7,4)}].slice(0,p===0?1:3),{top:false,fmt:fmt,max:14})+`<p class="cap">só os pesos de um modelo de 7 bilhões · KV cache e sistema somam mais</p>`},
{kick:'Memória',t:'Quanto cabe na sua GPU',steps:[
 'A conta é simples: parâmetros × bits ÷ 8 = bytes. Some uma folga para o KV cache e o sistema.',
 'Uma GPU de 24 GB roda um modelo de 13 bilhões em 8 bits, mas não um de 70 bilhões nem em 4 bits.'],
 draw:(p)=>K.table(['modelo','16 bits','8 bits','4 bits'],MEM.map(([b,l])=>[l,fmt(gb(b,16)),fmt(gb(b,8)),fmt(gb(b,4))]),{hiRows:p===1?[1]:[],num:[1,2,3]})},
{kick:'Ciclo de vida',t:'Mudar sem medo',steps:[
 'Versione prompts e configurações como código. Toda mudança passa pelo eval antes de ir para produção.',
 'Publique aos poucos: 5% das conversas na versão nova, depois 25%, depois todas. Compare as métricas.',
 'Se piorar, volte para a versão anterior em um clique.'],
 draw:(p)=>K.flow([{b:'Versão nova',s:'prompt v7'},{b:'Eval',hi:p===0},{b:'5% → 25% → 100%',s:'publicação gradual',hi:p===1,dim:p<1,n:p===1},{b:'Voltar',s:'se piorar',hi:p===2,dim:p<2,n:p===2}])},
{kick:'Ciclo de vida',t:'Plano B',steps:[
 'Provedores ficam fora do ar às vezes. Tenha um modelo reserva de outro provedor, testado no mesmo eval.',
 'Com timeout e fallback, a cliente recebe resposta mesmo num dia ruim.'],
 draw:(p)=>K.flow([{b:'Modelo principal',s:'503 ou timeout'},{b:'Fallback',s:'modelo reserva',hi:1},{b:'Cliente',s:'atendida'}])},
{kick:'Prática 1 de 4',t:'Onde economizar?',quiz:{q:'80% das perguntas são simples e todas vão para o modelo grande. Qual a mudança de maior impacto no custo?',
 opts:[{t:'Rotear as perguntas simples para um modelo menor.',ok:1,fb:'É o maior volume indo para o modelo mais caro. Roteamento ataca exatamente isso.'},
 {t:'Diminuir o max_tokens pela metade.',fb:'Pode cortar respostas e economiza menos que trocar o modelo das perguntas simples.'},
 {t:'Trocar de provedor.',fb:'Pode ajudar, mas não resolve o desperdício de usar o maior modelo para tudo.'}]}},
{kick:'Prática 2 de 4',t:'Cache semântico',quiz:{q:'Qual o risco de um cache semântico no atendente dos salões?',
 opts:[{t:'Responder uma pergunta parecida com a resposta de outra, como preço de corte infantil para corte feminino.',ok:1,fb:'Parecido não é igual. Use limites altos de semelhança e não use cache semântico para preços.'},
 {t:'Ficar mais lento.',fb:'Cache acelera. O problema é a resposta errada.'},
 {t:'Gastar mais tokens.',fb:'Gasta menos. O risco é de qualidade.'}]}},
{kick:'Prática 3 de 4',t:'Faça a conta',quiz:{q:'Quanto ocupam só os pesos de um modelo de 13 bilhões de parâmetros em 4 bits?',
 opts:[{t:'Cerca de 6,5 GB',ok:1,fb:'13 bilhões × 4 bits ÷ 8 = 6,5 bilhões de bytes. Some a folga do KV cache.'},
 {t:'Cerca de 26 GB',fb:'26 GB é em 16 bits (2 bytes por peso).'},
 {t:'Cerca de 52 GB',fb:'Seria em 32 bits, 4 bytes por peso.'}]}},
{kick:'Prática 4 de 4',t:'Publicar o prompt novo',quiz:{q:'O prompt v7 passou no eval. Como publicar com menos risco?',
 opts:[{t:'Trocar para todas as conversas de uma vez.',fb:'Se houver um problema que o eval não pegou, todas as clientes sentem.'},
 {t:'Publicar para uma fração das conversas, comparar métricas e ir aumentando.',ok:1,fb:'Publicação gradual limita o estrago e permite voltar rápido.'},
 {t:'Publicar na sexta à noite, quando há menos movimento.',fb:'Sexta à noite é justamente pico nos salões, e com menos gente para reagir.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Custo, latência e estabilidade se controlam com decisões de engenharia, não só com o modelo.',
 'Exercício: classifique 100 perguntas reais do seu projeto em simples e complexas e calcule quanto o roteamento economizaria.'],
 draw:(p)=>K.cards([{b:'Rotear',p:'modelo certo por tarefa'},{b:'Cache',p:'exato e de prompt'},{b:'Quantizar',p:'parâmetros × bits ÷ 8'},{b:'Publicar aos poucos',p:'eval, fração, voltar'}].map(c=>({...c,hi:p===0})))}
]});
})();
