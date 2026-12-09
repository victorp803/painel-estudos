/* Aula Eng 09 — Adaptação (fine-tuning, PEFT, LoRA, QLoRA, distilação)
   Caso único: uma rede de salões quer respostas no seu tom e uma classificação própria, com prompts menores. */
(function(){
const {K}=Aula;
const d=4096,r=8,full=d*d,lora=2*d*r;
const n=v=>v.toLocaleString('pt-BR');
const jsonl=`{"messages": [
  {"role": "system",
   "content": "Atendente da Rede Bella."},
  {"role": "user",
   "content": "tem horário pra escova amanhã?"},
  {"role": "assistant",
   "content": "Oi, flor! Amanhã temos 10h e 15h. 💛"}
]}`;
const peft=`from peft import LoraConfig, get_peft_model

config = LoraConfig(r=8, lora_alpha=16, lora_dropout=0.05,
                    target_modules=["q_proj", "v_proj"])
modelo = get_peft_model(modelo_base, config)
modelo.print_trainable_parameters()`;

Aula.def({id:'eng10',line:'eng',title:'Adaptação',
sources:[
 {t:'Hugging Face: documentação do PEFT',u:'https://huggingface.co/docs/peft'},
 {t:'LoRA: Low-Rank Adaptation of Large Language Models',u:'https://arxiv.org/abs/2106.09685'},
 {t:'QLoRA: Efficient Finetuning of Quantized LLMs',u:'https://arxiv.org/abs/2305.14314'},
 {t:'Distilling the Knowledge in a Neural Network',u:'https://arxiv.org/abs/1503.02531'},
 {t:'Documentação do Unsloth',u:'https://unsloth.ai/docs'},
 {t:'roadmap-engenharia-ia, de Felipe Bossolani',u:'https://github.com/felipebossolani/roadmap-engenharia-ia'}],
screens:[
{kick:'Para começar',t:'Quando o prompt já não dá conta',steps:[
 'A Rede Bella, com 20 salões, quer que o atendente fale do jeito da marca: “flor”, frases curtas, um coração no fim.',
 'O prompt já tem 3 mil tokens de exemplos de tom, e mesmo assim o jeito escorrega. Cada chamada paga esses tokens.',
 'Quando o problema é <b>comportamento</b> repetido, e não falta de informação, vale considerar ajustar o próprio modelo.'],
 draw:(p)=>p===0?K.chat([{r:'u',who:'Cliente',h:'tem horário pra escova amanhã?'},{r:'a',who:'Tom da Rede Bella',h:'Oi, flor! Amanhã temos 10h e 15h. Qual fica melhor? 💛'}]):K.bars([{l:'exemplos de tom',v:3},{l:'regras',v:1},{l:'pergunta',v:0.1}],{top:p===1,fmt:v=>String(v).replace('.',',')+' mil'})+`<p class="cap">tokens por chamada · ilustrativo</p>`},
{kick:'A virada',t:'A escada da adaptação',steps:[
 'Suba um degrau por vez: prompt melhor, exemplos no prompt, RAG e, só então, fine-tuning.',
 'Fine-tuning ensina <b>forma</b>: tom, formato, uma tarefa estreita. Não serve para guardar fatos que mudam, como preços. Para isso, RAG.'],
 draw:(p)=>K.flow([{b:'Prompt'},{b:'Exemplos'},{b:'RAG',s:'fatos que mudam',hi:p===1},{b:'Fine-tuning',s:'comportamento',hi:1}])},
{kick:'Fine-tuning',t:'Continuar o treino com os seus exemplos',steps:[
 'Fine-tuning continua o treinamento do modelo com pares de entrada e saída que você prepara. Os pesos mudam.',
 'O modelo passa a responder no estilo dos exemplos sem precisar deles no prompt. Prompt menor, resposta mais consistente.'],
 draw:(p)=>K.flow([{b:'Modelo base'},{b:'+ 1.000 exemplos',s:'seus pares',hi:p===0},{b:'Treino',s:'ajusta pesos'},{b:'Modelo ajustado',s:'tom da marca, prompt curto',hi:p===1,n:p===1}])},
{kick:'Dados',t:'Os dados decidem tudo',steps:[
 'Cada exemplo é uma conversa completa, no formato de chat, normalmente num arquivo JSONL: um exemplo por linha.',
 'Qualidade vale mais que quantidade. Centenas de exemplos bons, revisados por pessoas, costumam bastar para tom e formato.',
 'Separe uma parte para validação e guarde um conjunto de teste que o treino nunca vê.'],
 draw:(p)=>`<div class="tight" style="width:min(760px,100%)">${K.term(K.py(jsonl),{tag:'treino.jsonl · 1 linha por exemplo'}).replace('class="term"','class="term code"')}</div>`},
{kick:'Custo',t:'Ajustar todos os pesos é caro',steps:[
 'No fine-tuning completo, todos os bilhões de pesos são atualizados. Precisa de muita memória de GPU e gera uma cópia inteira do modelo.',
 'Uma cópia por cliente? Com 20 redes de salões, seriam 20 modelos completos para guardar e servir.'],
 draw:(p)=>K.cards([{b:'Memória',p:'pesos + gradientes + otimizador',hi:p===0},{b:'Armazenamento',p:'uma cópia inteira por ajuste',hi:p===1},{b:'Servir',p:'um modelo inteiro por cliente',hi:p===1}])},
{kick:'PEFT',t:'Treinar só um pouco',steps:[
 '<b>PEFT</b> (ajuste eficiente de parâmetros) congela o modelo original e treina só uma pequena quantidade de parâmetros novos.',
 'O resultado costuma ficar perto do fine-tuning completo, com uma fração da memória e um arquivo pequeno no fim.'],
 draw:(p)=>K.split(K.pane('Completo',K.ul(['todos os pesos mudam','muita memória','cópia inteira']),{dim:p===1}),K.pane('PEFT',K.ul(['modelo base congelado','poucos parâmetros novos','arquivo pequeno']),{hi:1,n:p===0}))},
{kick:'LoRA',t:'LoRA: a mudança cabe em duas matrizes pequenas',steps:[
 'Uma camada tem uma matriz de pesos W, por exemplo de 4096 × 4096.',
 'O <b>LoRA</b> não mexe em W. Aprende duas matrizes finas, B (4096 × 8) e A (8 × 4096), e soma o produto delas a W.',
 `Parâmetros treinados nessa camada: ${n(lora)} em vez de ${n(full)}. Cerca de ${(lora/full*100).toFixed(2).replace('.',',')}%.`],
 draw:(p)=>K.col(K.flow([{b:'W',s:'4096 × 4096 · congelada'},{b:'+',s:''},{b:'B · A',s:'(4096 × 8)(8 × 4096)',hi:p>=1,dim:p<1,n:p===1}]),p>=2?K.bars([{l:'completo',v:full},{l:'LoRA r = 8',v:lora}],{top:false,fmt:v=>v>1e6?(v/1e6).toFixed(1).replace('.',',')+' mi':(v/1e3).toFixed(1).replace('.',',')+' mil',lw:'120px',lwm:'96px'}):'')},
{kick:'LoRA',t:'LoRA na prática',steps:[
 'Com a biblioteca PEFT, da Hugging Face, poucas linhas configuram o LoRA. r é o “posto”: o tamanho das matrizes finas.',
 'target_modules diz em quais camadas aplicar. print_trainable_parameters mostra quanto do modelo será treinado.'],
 draw:(p)=>K.cell(peft,null,{stack:1,tight:1})},
{kick:'QLoRA',t:'QLoRA: LoRA num modelo quantizado',steps:[
 'O <b>QLoRA</b> carrega o modelo base em 4 bits, como na aula de LLMOps, e treina adaptadores LoRA por cima.',
 'Resultado: dá para ajustar modelos grandes numa única GPU que não comportaria nem o modelo em 16 bits.'],
 draw:(p)=>K.flow([{b:'Base em 4 bits',s:'congelada',hi:p===0},{b:'+ LoRA',s:'em 16 bits, treinável',hi:p===0},{b:'1 GPU',s:'cabe',hi:p===1,dim:p<1,n:p===1}])},
{kick:'Servir',t:'Um modelo, vários adaptadores',steps:[
 'O adaptador LoRA é um arquivo pequeno. O modelo base fica um só.',
 'Cada rede de salões ganha o seu adaptador, e o servidor troca de adaptador conforme a conversa.'],
 draw:(p)=>K.flow([{b:'Modelo base',s:'um só'},{b:'Adaptador Bella',hi:p===1},{b:'Adaptador Aurora',hi:p===1},{b:'Adaptador Ponto Belo',hi:p===1}])},
{kick:'Distilação',t:'O grande ensina o pequeno',steps:[
 'Na <b>distilação</b>, um modelo grande (o professor) gera respostas para muitas entradas.',
 'Um modelo pequeno (o aluno) é treinado para imitar essas respostas. Ele herda boa parte da qualidade naquela tarefa, por bem menos custo.',
 'Confira os termos de uso do provedor: alguns proíbem usar as saídas para treinar modelos concorrentes.'],
 draw:(p)=>K.flow([{b:'Professor',s:'modelo grande',hi:p===0},{b:'Respostas',s:'10 mil exemplos',hi:p===0},{b:'Aluno',s:'modelo pequeno',hi:p===1,dim:p<1,n:p===1},{b:'Termos de uso',s:'confira antes',hi:p===2,dim:p<2,n:p===2}])},
{kick:'Avaliar',t:'Ajustou? Prove',steps:[
 'Compare o modelo ajustado com o melhor prompt no mesmo eval. Às vezes o prompt já empata.',
 'Confira também se o modelo não esqueceu outras habilidades, como responder bem fora do tom da marca quando a cliente está irritada.'],
 draw:(p)=>K.table(['versão','tom da marca','respostas corretas','tokens por chamada'],[['melhor prompt','78%','92%','3.400'],['LoRA','95%','91%','400']],{hiRows:p===0?[1]:[],num:[1,2,3]})+`<p class="cap">números ilustrativos</p>`},
{kick:'Prática 1 de 4',t:'Fine-tuning ou RAG?',quiz:{q:'Os preços dos salões mudam todo mês. Como fazer o modelo responder os preços certos?',
 opts:[{t:'Fine-tuning com a tabela do mês.',fb:'Teria de treinar de novo a cada mudança, e o modelo ainda pode misturar valores antigos.'},
 {t:'RAG com a tabela atual.',ok:1,fb:'Fatos que mudam ficam fora do modelo e entram no contexto na hora. Fine-tuning é para comportamento.'},
 {t:'Aumentar a temperatura.',fb:'Não tem relação com saber preços.'}]}},
{kick:'Prática 2 de 4',t:'Conte os parâmetros',quiz:{q:'Numa camada de 4096 × 4096, quantos parâmetros o LoRA com r = 8 treina?',
 opts:[{t:'65.536',ok:1,fb:'B tem 4096 × 8 e A tem 8 × 4096: 2 × 4096 × 8 = 65.536.'},
 {t:'16.777.216',fb:'Esse é o tamanho de W inteira, que o LoRA mantém congelada.'},
 {t:'8',fb:'8 é o posto r, não a quantidade de parâmetros.'}]}},
{kick:'Prática 3 de 4',t:'Para que serve o QLoRA?',quiz:{q:'Qual é a principal vantagem do QLoRA?',
 opts:[{t:'Ajustar modelos grandes com pouca memória de GPU.',ok:1,fb:'O modelo base em 4 bits ocupa bem menos memória; só os adaptadores são treinados.'},
 {t:'Dispensar dados de treino.',fb:'Continua precisando de bons exemplos.'},
 {t:'Garantir que o modelo não esqueça nada.',fb:'Ainda é preciso avaliar se outras habilidades se mantêm.'}]}},
{kick:'Prática 4 de 4',t:'Vale a pena?',quiz:{q:'O modelo ajustado empata com o melhor prompt em qualidade, mas usa 8× menos tokens por chamada. O que considerar?',
 opts:[{t:'Custo e latência por chamada contra o trabalho de manter dados e treinos.',ok:1,fb:'Com qualidade igual, a decisão é operacional: economia por chamada versus manutenção do ajuste.'},
 {t:'Sempre ficar com o prompt.',fb:'Em volume alto, 8× menos tokens pode pagar o esforço.'},
 {t:'Sempre ficar com o ajuste.',fb:'Com pouco volume, a manutenção pode custar mais que a economia.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Ajuste o modelo para comportamento, nunca para fatos que mudam. E prove com eval.',
 'Exercício: separe 200 conversas reais no tom que você quer, revise e monte um JSONL. É o primeiro passo de qualquer ajuste.'],
 draw:(p)=>K.cards([{b:'Escada',p:'prompt, exemplos, RAG, ajuste'},{b:'Dados de qualidade',p:'centenas bem revisados'},{b:'LoRA e QLoRA',p:'pouco treino, pouca memória'},{b:'Distilação',p:'grande ensina pequeno'}].map(c=>({...c,hi:p===0})))}
]});
})();
