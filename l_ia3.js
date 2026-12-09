/* Aula IA 3 — Engenharia de IA
   Caso único: um atendente automático para o site do Salão Aurora (fictício), feito com a API de um modelo.
   Código em Python com o SDK oficial da Anthropic; nomes de modelo mudam, confira a documentação. */
(function(){
const {K}=Aula;
const call=`import anthropic

client = anthropic.Anthropic()   # lê a chave da variável ANTHROPIC_API_KEY

resposta = client.messages.create(
    model="claude-sonnet-5-5",   # confira o nome atual na documentação
    max_tokens=300,
    system="Você atende clientes do Salão Aurora. Responda em até 2 frases.",
    messages=[{"role": "user", "content": "Vocês abrem no domingo?"}],
)
print(resposta.content[0].text)`;
const toolDef=`tools = [{
    "name": "ver_horarios",
    "description": "Lista os horários livres do salão em uma data.",
    "input_schema": {
        "type": "object",
        "properties": {
            "data": {"type": "string", "description": "Data no formato AAAA-MM-DD"}
        },
        "required": ["data"],
    },
}]`;
/* embeddings 2D ilustrativos */
const PTS=[['quanto custa o corte?',[0.90,0.30],'q',-6,28,'end'],['preço do corte feminino',[0.84,0.40],'d',-14,-6,'end'],['tabela de valores da escova',[0.66,0.58],'d',-14,5,'end'],['horário de domingo',[0.15,0.92],'d',14,5,'start'],['estacionamento perto do salão',[0.10,0.75],'d',14,5,'start']];
const cos=(a,b)=>(a[0]*b[0]+a[1]*b[1])/Math.hypot(...a)/Math.hypot(...b);
function plot(step){const W=400,H=300,x=v=>40+v*(W-80),y=v=>H-30-v*(H-60),q=PTS[0][1];
 return `<svg viewBox="0 0 ${W} ${H}" style="width:min(${W}px,100%);height:auto" role="img" aria-label="Frases como pontos: as de significado parecido ficam perto"><rect x="20" y="10" width="${W-40}" height="${H-30}" rx="12" fill="var(--surf)" stroke="var(--rule)"/>${step>=1?PTS.slice(1).map(p=>`<line x1="${x(q[0])}" y1="${y(q[1])}" x2="${x(p[1][0])}" y2="${y(p[1][1])}" stroke="${cos(q,p[1])>0.95?'var(--c)':'var(--rule)'}" stroke-width="${cos(q,p[1])>0.95?3:1.5}" stroke-dasharray="${cos(q,p[1])>0.95?'':'4 4'}"/>`).join(''):''}${PTS.map(p=>`<circle cx="${x(p[1][0])}" cy="${y(p[1][1])}" r="${p[2]==='q'?9:7}" fill="${p[2]==='q'?'var(--c)':'var(--ink)'}"/><text x="${x(p[1][0])+p[3]}" y="${y(p[1][1])+p[4]}" text-anchor="${p[5]}" font-size="15" fill="${p[2]==='q'?'var(--c)':'var(--ink)'}" font-weight="${p[2]==='q'?700:400}">${p[0]}</text>`).join('')}</svg>`}
const sims=PTS.slice(1).map(p=>({l:p[0],v:cos(PTS[0][1],p[1])})).sort((a,b)=>b.v-a.v);

Aula.def({id:'ia3',line:'ia',title:'Engenharia de IA',
sources:[
 {t:'Anthropic: cursos (API, tool use, RAG)',u:'https://github.com/anthropics/courses'},
 {t:'Documentação da API do Claude',u:'https://platform.claude.com/docs'},
 {t:'Anthropic: Contextual Retrieval',u:'https://www.anthropic.com/news/contextual-retrieval'},
 {t:'Anthropic: prompt caching',u:'https://platform.claude.com/docs/en/build-with-claude/prompt-caching'},
 {t:'Hamel Husain: Your AI product needs evals',u:'https://hamel.dev/blog/posts/evals/'},
 {t:'DeepLearning.AI: cursos curtos',u:'https://www.deeplearning.ai/short-courses/'}],
screens:[
{kick:'Para começar',t:'Do chat para o site',steps:[
 'No chat, você copia a pergunta da cliente, cola no modelo e copia a resposta de volta.',
 'O Salão Aurora quer um atendente no site que responda sozinho, a qualquer hora. Aí não tem ninguém para copiar e colar.',
 'Quem conversa com o modelo passa a ser um <b>programa</b>. É disso que trata a engenharia de IA.'],
 draw:(p)=>K.flow([{b:'Cliente',s:'pergunta no site'},{b:p===0?'Você':'Seu programa',s:p===0?'copia e cola':'faz a ponte sozinho',hi:p>=1,n:p===1},{b:'Modelo',s:'responde'}])},
{kick:'A virada',t:'API: o modelo como um serviço',steps:[
 'Uma <b>API</b> é uma porta para programas. O seu código manda um pedido pela internet e recebe a resposta em texto estruturado.',
 'O <b>SDK</b> é uma biblioteca que monta esse pedido para você. Em Python: pip install anthropic.'],
 draw:(p)=>K.flow([{b:'Seu código',s:'Python'},{b:'SDK',s:'monta o pedido',hi:p===1,dim:p<1,n:p===1},{b:'API',s:'pela internet',hi:p===0},{b:'Modelo',s:'gera a resposta'}])},
{kick:'Segurança',t:'A chave da API fica fora do código',steps:[
 'Cada pedido leva uma <b>chave de API</b>: ela diz quem está pagando o uso. Quem tiver a chave gasta em seu nome.',
 'Guarde a chave numa <b>variável de ambiente</b>, nunca escrita no código ou num arquivo que vai para o GitHub.'],
 draw:(p)=>K.split(K.pane('Errado',`<div class="term code" style="padding:14px">${K.py('client = anthropic.Anthropic(\n    api_key="sk-ant-123abc..."\n)')}</div>`,{hi:p===0,tag:'exemplo'}),K.pane('Certo',`<div class="term code" style="padding:14px">${K.py('# no terminal, uma vez:\n# export ANTHROPIC_API_KEY=...\nclient = anthropic.Anthropic()')}</div>`,{hi:p===1,dim:p===0,n:p===1,tag:'exemplo'}))},
{kick:'Primeira chamada',t:'Pedir uma resposta por código',steps:[
 'model escolhe o modelo. max_tokens limita o tamanho da resposta. system recebe o prompt de sistema da aula de prompts.',
 'messages é a conversa: uma lista de mensagens com papel e conteúdo.',
 'A resposta vem em resposta.content. Este é o seu primeiro atendente.'],
 draw:(p)=>K.cell(call,p>=2?'Não abrimos no domingo. Funcionamos de terça a sábado, das 9h às 19h.':null,{tag:'atendente.py · simulação',tight:1,n:1,stack:1})},
{kick:'Primeira chamada',t:'O que volta da API',steps:[
 'A resposta é um objeto com várias partes, não só o texto.',
 '<b>stop_reason</b> diz por que o modelo parou: terminou a resposta, bateu no max_tokens ou quer usar uma ferramenta.',
 '<b>usage</b> traz os tokens de entrada e de saída. É por eles que você paga.'],
 draw:(p)=>K.term(K.py(`{
  "role": "assistant",
  "content": [{"type": "text", "text": "Não abrimos no domingo. ..."}],
  "stop_reason": "end_turn",
  "usage": {"input_tokens": 41, "output_tokens": 23}
}`).replace(/(&quot;stop_reason&quot;: &quot;end_turn&quot;)/,p===1?'<span class="mark">$1</span>':'$1').replace(/(&quot;usage&quot;[^}]*\})/,p===2?'<span class="mark">$1</span>':'$1'),{tag:'resposta · tokens ilustrativos'})},
{kick:'O mecanismo',t:'A API não lembra da conversa',steps:[
 'Cada chamada é independente. O modelo não guarda nada entre um pedido e outro.',
 'Para continuar uma conversa, o seu programa reenvia o histórico inteiro a cada chamada.',
 'Por isso conversas longas custam mais: o histórico entra de novo como tokens de entrada, e cresce na janela de contexto.'],
 draw:(p)=>K.col(K.chips(['user: abrem domingo?','assistant: não…','user: e sábado?'],{hi:p>=1?[0,1,2]:[2],nw:p===1?[0,1]:[]}),`<p class="cap">${p===0?'só a última pergunta: o modelo não sabe do que se trata':'histórico reenviado a cada chamada'}</p>`)},
{kick:'Parâmetros',t:'Temperatura, limite e streaming',steps:[
 '<b>temperature</b>: o mesmo controle da primeira aula. Para um atendente que informa fatos, use baixa.',
 '<b>max_tokens</b>: corta a resposta nesse limite. Se cortar no meio, stop_reason vem como max_tokens.',
 '<b>streaming</b>: a resposta chega em pedaços enquanto é gerada. A cliente vê o texto aparecer, em vez de esperar.'],
 draw:(p)=>K.cards([{b:'temperature',p:'baixa para fatos, alta para variar',hi:p===0},{b:'max_tokens',p:'teto de tamanho e de custo',hi:p===1},{b:'stream',p:'texto aparece aos poucos',hi:p===2}])},
{kick:'Estrutura',t:'Saídas estruturadas: JSON que o código entende',steps:[
 'Para o programa usar a resposta, peça os dados num formato fixo, como JSON com campos definidos.',
 'Sempre valide. Se o JSON vier quebrado ou faltar um campo, trate o erro ou peça de novo. Algumas APIs garantem o formato com um schema.'],
 draw:(p)=>K.cell(`import json

pedido = "Extraia serviço e data de: 'quero marcar corte sábado dia 12'"
# ... chamada à API pedindo só JSON com "servico" e "data" ...
dados = json.loads(resposta.content[0].text)
print(dados["servico"], dados["data"])`,p>=0?'Corte 2026-12-12':null,{n:p===0,stack:1})},
{kick:'Ferramentas',t:'Tool use: o modelo pede para usar uma função',steps:[
 'Pergunta: “tem horário sábado?”. O modelo não sabe a agenda do salão, e não deve inventar.',
 'Você descreve uma função do seu sistema, como ver_horarios. O modelo pode pedir para usá-la.',
 'Quem executa a função é o <b>seu código</b>. O modelo só decide quando chamar e com quais argumentos.'],
 draw:(p)=>p===0?K.chat([{r:'u',who:'Cliente',h:'Tem horário para corte no sábado, dia 12?'},{r:'a',who:'Modelo sem ferramenta',h:'<span class="mark">Sim, temos às 10h e às 15h!</span>'}],{tag:'simulação'}):K.cell(toolDef,null,{tight:1})},
{kick:'Ferramentas',t:'O ciclo de uma ferramenta',steps:[
 'Você envia a pergunta junto com a lista de ferramentas.',
 'O modelo responde com stop_reason “tool_use” e um bloco com o nome da função e os argumentos: {"data": "2026-12-12"}.',
 'Seu código roda ver_horarios("2026-12-12") e devolve o resultado como tool_result.',
 'Com o dado real na janela, o modelo escreve a resposta final para a cliente.'],
 draw:(p)=>K.flow([{b:'1. Pergunta',s:'+ tools',hi:p===0},{b:'2. tool_use',s:'ver_horarios(2026-12-12)',hi:p===1,dim:p<1},{b:'3. Seu código',s:'consulta a agenda',hi:p===2,dim:p<2},{b:'4. Resposta',s:'“Sábado temos 10h e 14h30.”',hi:p===3,dim:p<3}].map((n,i)=>({...n,n:i===p})))},
{kick:'Busca',t:'Embeddings: frases viram pontos',steps:[
 'Um <b>embedding</b> transforma um texto numa lista de números. Textos de significado parecido viram pontos próximos.',
 'A pergunta da cliente fica perto de “preço do corte feminino”, mesmo sem usar as mesmas palavras.'],
 draw:(p)=>K.col(plot(p),`<p class="cap">2 dimensões para caber na tela; embeddings reais têm centenas · posições ilustrativas</p>`)},
{kick:'Busca',t:'Busca vetorial: os vizinhos mais próximos',steps:[
 'Para buscar, calcule a semelhança entre a pergunta e cada trecho guardado. A mais usada é a <b>similaridade de cosseno</b>.',
 'Os trechos mais parecidos vêm primeiro. Um <b>banco vetorial</b> faz essa busca rápido, mesmo com milhões de trechos.'],
 draw:(p)=>K.col(`<p class="cap" style="font-weight:600">semelhança com “quanto custa o corte?”</p>`,K.bars(sims,{fmt:v=>v.toFixed(2).replace('.',','),max:1,lw:'230px',lwm:'130px'}),`<p class="cap">calculado com as posições ilustrativas da tela anterior</p>`)},
{kick:'RAG',t:'RAG: buscar antes de responder',steps:[
 '<b>RAG</b> (geração aumentada por recuperação) junta tudo: busca os trechos certos e coloca no prompt antes de perguntar.',
 'É o remédio da primeira aula, automatizado: o fato vai para a janela, e o modelo responde com base nele.',
 'E pode citar de onde tirou cada informação.'],
 draw:(p)=>K.flow([{b:'Pergunta',s:'“quanto custa o corte?”'},{b:'Busca',s:'trechos parecidos',hi:p===0},{b:'Prompt',s:'pergunta + trechos',hi:p===1,dim:p<1},{b:'Resposta',s:p>=2?'com a fonte citada':'baseada nos trechos',hi:p===2,dim:p<1}])},
{kick:'RAG',t:'Chunking: cortar os documentos',steps:[
 'Os documentos do salão (tabela de preços, regras, FAQ) são cortados em trechos, os <b>chunks</b>.',
 'Trecho grande demais traz informação sobrando. Pequeno demais perde o contexto. Um caminho comum: cortar por seção e manter o título junto.'],
 draw:(p)=>K.col(K.chips(['# Preços · Corte feminino R$ 120…','# Preços · Escova R$ 60…','# Horários · Terça a sábado…','# Regras · Atrasos de 15 min…'],{hi:p===1?[0,1,2,3]:[],nw:[0,1,2,3]}),`<p class="cap">cada chunk leva o título da seção</p>`)},
{kick:'RAG',t:'Recuperar, reordenar e citar',steps:[
 'A busca traz os k trechos mais parecidos. É comum combinar busca vetorial com busca por palavra-chave.',
 'Um <b>reranker</b> reordena esses trechos com mais cuidado e deixa só os melhores para o prompt.',
 'O prompt pede: responda só com base nos trechos e cite a fonte. Se não estiver lá, diga que não sabe.'],
 draw:(p)=>p<2?K.table(['trecho','busca','após rerank'],[['Preços · Corte feminino','2º','1º'],['Preços · Escova','1º','2º'],['Regras · Atrasos','3º','—']],{hiRows:p===1?[0]:[]})
  :K.chat([{r:'u',who:'Cliente',h:'Quanto custa o corte feminino?'},{r:'a',who:'Atendente',h:'O corte feminino custa <span class="markok">R$ 120</span>. [Fonte: Preços]'},{r:'u',who:'Cliente',h:'Vocês fazem mega hair?'},{r:'a',who:'Atendente',h:'Não encontrei essa informação. Posso pedir para a equipe responder?',n:1}])},
{kick:'Qualidade',t:'Evals: medir antes de mudar',steps:[
 'Monte um conjunto de perguntas reais com a resposta esperada. Vinte já mostram muita coisa.',
 'Rode o atendente em todas e conte os acertos. Esse é o seu <b>eval</b>.',
 'Mudou o prompt, o chunking ou o modelo? Rode o eval de novo e compare. É o “teste, não ache” da aula de prompts, em escala.'],
 draw:(p)=>K.table(['versão','acertos','não sabia','inventou'],[['v1: sem RAG','9/20','0','11'],['v2: com RAG','17/20','2','1'],['v3: + rerank','19/20','1','0']].slice(0,p===0?0:p===1?1:3),{hiRows:p===2?[2]:[]})+(p===0?`<p class="cap">20 perguntas com resposta esperada</p>`:'')+`<p class="cap">números ilustrativos</p>`},
{kick:'Operação',t:'Custo, latência e cache',steps:[
 'Custo = tokens de entrada × preço + tokens de saída × preço. Os preços estão na página de preços do provedor.',
 'Latência é o tempo até a resposta. Prompts menores e streaming ajudam.',
 'Com <b>prompt caching</b>, o início fixo do prompt (regras, documentos) fica guardado. As chamadas seguintes saem mais baratas e rápidas.'],
 draw:(p)=>K.cards([{b:'Custo',p:'cada token conta, entrada e saída',hi:p===0},{b:'Latência',p:'prompt menor, stream',hi:p===1},{b:'Cache',p:'reaproveitar o início fixo do prompt',hi:p===2}])},
{kick:'Prática 1 de 4',t:'A conversa que esqueceu',quiz:{q:'No seu atendente, a cliente pergunta “e no sábado?” e o modelo não entende a que se refere. Qual é a causa mais provável?',
 opts:[{t:'O modelo está com temperatura alta.',fb:'Temperatura muda o quanto ele arrisca, não o que ele sabe da conversa.'},
 {t:'O programa enviou só a última mensagem, sem o histórico.',ok:1,fb:'A API não guarda a conversa. Sem o histórico em messages, “e no sábado?” fica sem contexto.'},
 {t:'O max_tokens está baixo demais.',fb:'max_tokens limita a resposta, não a compreensão da pergunta.'}]}},
{kick:'Prática 2 de 4',t:'Quem executa a ferramenta?',quiz:{q:'No tool use, quem roda de fato a função ver_horarios?',
 opts:[{t:'O modelo, nos servidores do provedor.',fb:'O modelo só pede a chamada, com o nome e os argumentos. Ele não acessa a sua agenda.'},
 {t:'O seu código, que depois devolve o resultado ao modelo.',ok:1,fb:'Você recebe o tool_use, executa a função no seu sistema e envia o tool_result. Assim você controla o que é permitido.'},
 {t:'A cliente, pelo navegador.',fb:'A cliente só conversa. A ponte entre modelo e agenda é o seu programa.'}]}},
{kick:'Prática 3 de 4',t:'O RAG errou',quiz:{q:'Seu atendente com RAG respondeu errado o preço da hidratação, que está na tabela. O que verificar primeiro?',
 opts:[{t:'Se o trecho com o preço da hidratação foi recuperado e entrou no prompt.',ok:1,fb:'Se a busca não trouxe o trecho certo, o modelo responde sem o fato. Olhe a recuperação antes do resto.'},
 {t:'Se o modelo é grande o suficiente.',fb:'Um modelo maior também erra se o fato não estiver na janela.'},
 {t:'Se a temperatura está em 1,5.',fb:'Pode influenciar, mas o suspeito número um é a recuperação: o trecho certo chegou ao prompt?'}]}},
{kick:'Prática 4 de 4',t:'A chave',quiz:{q:'Onde guardar a chave de API do atendente?',
 opts:[{t:'Escrita no código, para não esquecer.',fb:'Se o código for para o GitHub ou para outra pessoa, a chave vai junto e alguém pode gastar em seu nome.'},
 {t:'Numa variável de ambiente, fora do código.',ok:1,fb:'O SDK lê ANTHROPIC_API_KEY do ambiente. O código pode ser compartilhado sem expor a chave.'},
 {t:'No prompt de sistema.',fb:'O prompt vai para o modelo e pode aparecer em respostas. Chave nunca entra no prompt.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'API, ferramentas, RAG e evals: os blocos de quase toda aplicação com modelos de linguagem.',
 'Miniprojeto: um chatbot de perguntas frequentes com RAG sobre documentos de um cliente, respondendo sempre com a fonte.'],
 draw:(p)=>K.cards([{b:'API + chave no ambiente',p:'o histórico vai em cada chamada'},{b:'Tool use',p:'o modelo pede, seu código executa'},{b:'RAG',p:'buscar, colocar no prompt, citar'},{b:'Evals',p:'medir antes e depois de mudar'}].map(c=>({...c,hi:p===0})))}
]});
})();
