/* Aula Eng 01 — Fundamentos de LLM (aprofundamento da aula IA 1)
   Caso único: o que acontece dentro do modelo entre a mensagem da cliente e cada token da resposta.
   Pesos de atenção e probabilidades são ilustrativos. */
(function(){
const {K}=Aula;
const LOG=[['lindo',2.0],['ótimo',1.3],['perfeito',0.8],['incrível',0.6],['curto',0.1]];
const P=K.softmax(LOG.map(x=>x[1]),1);
function dec(mode){let keep=LOG.map((x,i)=>({l:x[0],v:P[i]}));
 if(mode==='greedy')keep=keep.map((x,i)=>({...x,v:i===0?1:0}));
 else if(mode==='topk'){const s=keep[0].v+keep[1].v;keep=keep.map((x,i)=>({...x,v:i<2?x.v/s:0}))}
 else if(mode==='topp'){let c=0,n=0;for(const x of keep){c+=x.v;n++;if(c>=0.9)break}const s=keep.slice(0,n).reduce((a,x)=>a+x.v,0);keep=keep.map((x,i)=>({...x,v:i<n?x.v/s:0}))}
 return keep}
const ATT=[['A',0.03],['cliente',0.62],['pediu',0.08],['corte',0.15],['e',0.04],['ela',0.08]];
const MERGES=[['c a b e l o',''],['ca b e l o','c + a → ca'],['ca be l o','b + e → be'],['ca be lo','l + o → lo'],['cabe lo','ca + be → cabe']];

Aula.def({id:'eng2',line:'eng',title:'Fundamentos de LLM',
sources:[
 {t:'The Illustrated Transformer, de Jay Alammar',u:'https://jalammar.github.io/illustrated-transformer/'},
 {t:'Attention Is All You Need (artigo original)',u:'https://arxiv.org/abs/1706.03762'},
 {t:"Let's build GPT, de Andrej Karpathy",u:'https://www.youtube.com/watch?v=kCc8FmEb1nY'},
 {t:'Hugging Face: LLM Course',u:'https://huggingface.co/learn/llm-course'},
 {t:'Lost in the Middle: How Language Models Use Long Contexts',u:'https://arxiv.org/abs/2307.03172'},
 {t:'roadmap-engenharia-ia, de Felipe Bossolani',u:'https://github.com/felipebossolani/roadmap-engenharia-ia'}],
screens:[
{kick:'Para começar',t:'Abrindo a caixa',steps:[
 'Na primeira aula, o modelo era uma caixa que prevê o próximo token.',
 'Agora você vai ver o que tem dentro: como o texto vira números, como as palavras se relacionam e como cada token é escolhido.',
 'Isso explica custos, latência e limites que você vai sentir em produção.'],
 draw:(p)=>K.flow([{b:'Texto',s:'“O corte ficou”'},{b:p===0?'?':'Tokens → vetores → camadas',s:p===0?'caixa fechada':'o que vamos abrir',hi:p>=1,n:p===1},{b:'Próximo token',s:'“lindo”'}])},
{kick:'Tokenização',t:'Como o texto vira tokens',steps:[
 'O tokenizador mais comum, o <b>BPE</b>, começa com caracteres soltos.',
 'Ele junta os pares que mais aparecem nos textos de treino, um de cada vez.',
 'Depois de milhares de junções, palavras comuns viram um token só e palavras raras ficam em pedaços. Por isso “cabelo” pode virar dois tokens.'],
 draw:(p)=>{const m=MERGES[[0,2,4][p]];return K.col(K.chips(m[0].split(' '),{nw:[0,1,2,3,4,5].slice(0,6)}),`<p class="cap">${p===0?'começa letra por letra':p===1?'junções: c+a, b+e':'junções: … ca+be → cabe'} · ilustrativo</p>`)}},
{kick:'Tokenização',t:'Consequências práticas',steps:[
 'O modelo vê IDs de tokens, não letras. Contar letras de uma palavra é difícil para ele.',
 'Línguas com menos texto no treino, como o português, costumam gastar mais tokens para dizer o mesmo. Mais tokens, mais custo e mais janela usada.'],
 draw:(p)=>K.split(K.pane('O que você vê','<p style="margin:0;font-size:22px">cabelo</p>',{hi:p===0}),K.pane('O que o modelo vê','<p style="margin:0;font:600 22px ui-monospace,monospace">[ 48213, 1932 ]</p><p class="cap" style="text-align:left">IDs ilustrativos</p>',{hi:p===0,n:p===0}))},
{kick:'Arquitetura',t:'Do token ao vetor',steps:[
 'Cada ID vira um <b>vetor</b>: uma lista com centenas ou milhares de números, aprendida no treino.',
 'Soma-se uma informação de posição, porque “a cliente pediu” e “pediu a cliente” têm as mesmas palavras em ordens diferentes.'],
 draw:(p)=>K.flow([{b:'“corte”',s:'token'},{b:'48213',s:'ID'},{b:'[0,12 · −0,8 · 1,3 …]',s:'vetor',hi:1},{b:'+ posição',s:'3ª palavra',hi:p===1,dim:p<1,n:p===1}])},
{kick:'Arquitetura',t:'O transformer em uma tela',steps:[
 'Os vetores passam por dezenas de <b>blocos</b> empilhados. Cada bloco tem duas partes: atenção e uma rede neural comum.',
 'No fim, o último vetor vira uma chance para cada token do vocabulário. É a lista de probabilidades da primeira aula.'],
 draw:(p)=>K.flow([{b:'Vetores',s:'+ posição'},{b:'Bloco 1',s:'atenção + rede',hi:p===0},{b:'…',s:'dezenas',hi:p===0},{b:'Bloco N',s:'atenção + rede',hi:p===0},{b:'Probabilidades',s:'próximo token',hi:p===1,dim:p<1,n:p===1}])},
{kick:'Atenção',t:'Atenção: quem olha para quem',steps:[
 'Na frase “A cliente pediu corte e ela adorou”, quem é “ela”?',
 'A <b>atenção</b> deixa cada token olhar para os anteriores e decidir quanto peso dar a cada um. “ela” presta mais atenção em “cliente”.',
 'O vetor de “ela” passa a carregar informação de “cliente”. É assim que o contexto entra no significado.'],
 draw:(p)=>K.col(K.chips(['A','cliente','pediu','corte','e','ela','adorou'],{hi:p>=1?[1,5]:[5]}),p>=1?K.bars(ATT.map(([l,v])=>({l,v})).sort((a,b)=>b.v-a.v),{fmt:v=>Math.round(v*100)+'%'})+`<p class="cap">atenção de “ela” · pesos ilustrativos</p>`:'')},
{kick:'Atenção',t:'Pergunta, chave e valor',steps:[
 'Cada token gera três vetores: uma <b>pergunta</b> (query), uma <b>chave</b> (key) e um <b>valor</b> (value).',
 'A pergunta de “ela” é comparada com a chave de cada token anterior. Quanto mais combinam, maior o peso.',
 'O resultado é uma mistura dos valores, pesada por essas combinações. Várias “cabeças” fazem isso em paralelo, cada uma reparando em algo diferente.'],
 draw:(p)=>K.flow([{b:'Query de “ela”',hi:p>=1},{b:'× Keys',s:'compara com cada token',hi:p===1,dim:p<1,n:p===1},{b:'Pesos',s:'cliente 62%…',dim:p<1,n:p===1},{b:'Σ Values',s:'mistura pesada',hi:p===2,dim:p<2,n:p===2}])},
{kick:'Atenção',t:'Só olhar para trás',steps:[
 'Na geração, um token só pode prestar atenção nos anteriores. Os seguintes ainda não existem.',
 'Essa <b>máscara causal</b> é o que permite gerar um token por vez, da esquerda para a direita.'],
 draw:(p)=>`<div class="tight" style="display:grid;grid-template-columns:repeat(5,44px);gap:4px">${Array.from({length:25},(_,k)=>{const r=Math.floor(k/5),c=k%5;return `<span style="height:44px;border-radius:6px;background:${c<=r?'var(--c)':'var(--rule)'};opacity:${c<=r?1:.5}"></span>`}).join('')}</div><p class="cap">linha = token que olha · coluna = token olhado</p>`},
{kick:'Treino',t:'De prever texto a seguir instruções',steps:[
 'O <b>pré-treino</b> ensina a prever o próximo token em uma quantidade enorme de texto. Sai um modelo que completa textos.',
 'O <b>pós-treino</b> ajusta esse modelo com exemplos de instruções e respostas e com avaliações de pessoas. Sai um assistente.'],
 draw:(p)=>K.flow([{b:'Pré-treino',s:'prever o próximo token',hi:p===0},{b:'Modelo base',s:'completa textos'},{b:'Pós-treino',s:'instruções e preferências',hi:p===1,dim:p<1,n:p===1},{b:'Assistente',s:'segue pedidos',dim:p<1,n:p===1}])},
{kick:'Decodificação',t:'Como o próximo token é escolhido',init:{m:'greedy',seen:{}},need:st=>Object.keys(st.seen).length>=2,
 steps:[st=>Object.keys(st.seen).length<2?'Troque a estratégia e veja quais tokens continuam no sorteio.':'Repare como cada estratégia corta as opções de um jeito diferente.',
  st=>st.m==='greedy'?'<b>Greedy</b>: sempre o mais provável. Determinístico, mas pode ficar repetitivo.':st.m==='topk'?'<b>Top-k = 2</b>: sorteia só entre os 2 mais prováveis.':st.m==='topp'?'<b>Top-p = 0,9</b>: sorteia entre os menores conjuntos que somam 90% de chance. O tamanho do conjunto se adapta.':'<b>Amostragem livre</b>: todos podem sair, na proporção da chance. A temperatura muda essas chances antes do sorteio.'],
 on:(a,v,st)=>{if(a==='m'){st.m=v;st.seen[v]=1}},
 draw:(p,st)=>K.col(K.seg('m',[['greedy','Greedy'],['topk','Top-k 2'],['topp','Top-p 0,9'],['livre','Livre']],st.m),K.bars(dec(st.m),{max:1,top:false}),`<p class="cap">chance de cada token ser sorteado · ilustrativo</p>`)},
{kick:'Inferência',t:'Duas fases: ler e escrever',steps:[
 '<b>Prefill</b>: o modelo processa o prompt inteiro de uma vez, em paralelo. Prompts longos aumentam o tempo até o primeiro token.',
 '<b>Decode</b>: depois, um token por vez. Respostas longas aumentam o tempo total.',
 'Por isso se medem duas coisas: o tempo até o primeiro token e os tokens por segundo.'],
 draw:(p)=>K.flow([{b:'Prefill',s:'prompt todo de uma vez',hi:p===0},{b:'1º token',s:'TTFT',hi:p===2},{b:'Decode',s:'um token por vez',hi:p===1,dim:p<1,n:p===1},{b:'Fim',s:'tokens/s',hi:p===2,dim:p<1}])},
{kick:'Inferência',t:'KV cache: não refazer contas',steps:[
 'A cada token novo, a atenção precisa das chaves e valores de todos os anteriores.',
 'O <b>KV cache</b> guarda esses vetores em memória. Só o token novo é calculado. É o que torna a geração viável.',
 'O custo: memória. Contextos longos e muitas conversas simultâneas enchem a GPU.'],
 draw:(p)=>K.col(K.chips(['O','corte','ficou','lindo','?'],{hi:p>=1?[0,1,2,3]:[],ghost:[4]}),`<p class="cap">${p===0?'sem cache: recalcula tudo a cada passo':'com cache: tokens anteriores já guardados'}</p>`)},
{kick:'Limites',t:'Janelas longas têm preço',steps:[
 'Na atenção, cada token olha para todos os anteriores. Dobrar o contexto mais que dobra esse trabalho.',
 'E nem tudo na janela é usado igual. Estudos mostram que informação no meio de contextos longos tende a ser usada pior que no começo ou no fim.',
 'Prático: coloque o que importa no início ou no fim e não encha a janela só porque cabe.'],
 draw:(p)=>p<1?K.bars([{l:'2 mil tokens',v:1},{l:'4 mil tokens',v:4}],{fmt:v=>'×'+v,top:false})+`<p class="cap">pares de tokens comparados na atenção (cresce com o quadrado)</p>`:K.bars([{l:'início',v:0.75},{l:'meio',v:0.55},{l:'fim',v:0.72}],{max:1,top:false})+`<p class="cap">acerto conforme a posição do fato · ilustrativo, a partir de “Lost in the Middle”</p>`},
{kick:'Prática 1 de 4',t:'Letras e tokens',quiz:{q:'Por que um modelo pode errar quantas letras “r” há numa palavra?',
 opts:[{t:'Porque ele vê IDs de tokens, que podem juntar várias letras, e não as letras uma a uma.',ok:1,fb:'A tokenização esconde as letras. Contar caracteres exige que ele “lembre” a grafia de cada token.'},
 {t:'Porque a temperatura está alta.',fb:'Mesmo com temperatura zero, o problema da tokenização continua.'},
 {t:'Porque a janela de contexto é pequena.',fb:'Uma palavra cabe tranquila na janela. O problema é como ela é representada.'}]}},
{kick:'Prática 2 de 4',t:'Para que serve a atenção?',quiz:{q:'O que a atenção faz com o vetor de “ela” em “A cliente pediu corte e ela adorou”?',
 opts:[{t:'Mistura nele informação dos tokens anteriores mais relevantes, como “cliente”.',ok:1,fb:'Os pesos vêm da comparação entre query e keys; o resultado é uma mistura dos values.'},
 {t:'Apaga os tokens que não importam.',fb:'Nada é apagado. Tokens pouco relevantes só recebem peso baixo.'},
 {t:'Escolhe o próximo token.',fb:'Quem escolhe é a decodificação, no fim, a partir das probabilidades.'}]}},
{kick:'Prática 3 de 4',t:'Latência',quiz:{q:'O tempo até o primeiro token do seu atendente subiu muito depois que você colocou 30 páginas de documentos no prompt. Qual fase pesou?',
 opts:[{t:'Prefill, que processa o prompt inteiro antes de gerar.',ok:1,fb:'Prompt maior, mais trabalho no prefill. Prompt caching e menos documentos (RAG) ajudam.'},
 {t:'Decode, que gera a resposta.',fb:'Decode afeta a velocidade depois do primeiro token. O atraso inicial vem do prefill.'},
 {t:'Tokenização.',fb:'Tokenizar é rápido. O custo está em passar tudo pelas camadas.'}]}},
{kick:'Prática 4 de 4',t:'Onde colocar o fato',quiz:{q:'Num prompt longo, onde a regra mais importante tem mais chance de ser seguida?',
 opts:[{t:'No meio, cercada pelos documentos.',fb:'É a posição que tende a ser mais ignorada em contextos longos.'},
 {t:'No início ou no fim do prompt.',ok:1,fb:'Modelos tendem a usar melhor o começo e o fim. Repetir a regra no fim também é comum.'},
 {t:'Tanto faz.',fb:'Em contextos curtos quase tanto faz. Em longos, a posição pesa.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Tokens, atenção, decodificação e as duas fases da inferência explicam custo, latência e limites.',
 'Exercício: assista “Let’s build GPT”, de Andrej Karpathy, e reconheça cada peça desta aula no código.'],
 draw:(p)=>K.cards([{b:'BPE',p:'pedaços frequentes viram tokens'},{b:'Atenção',p:'query, key, value'},{b:'Decodificação',p:'greedy, top-k, top-p'},{b:'Prefill e decode',p:'KV cache, contexto longo custa'}].map(c=>({...c,hi:p===0})))}
]});
})();
