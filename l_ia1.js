/* Aula IA 1 — Fundamentos de IA e LLMs
   Caso único: o modelo inventa o preço do corte no Salão Aurora (salão fictício). */
(function(){
const {K}=Aula;
const LOG=[['lindo',2.0],['ótimo',1.3],['perfeito',0.8],['incrível',0.6],['curto',0.1]];
const probs=T=>{const p=K.softmax(LOG.map(x=>x[1]),T);return LOG.map((x,i)=>({l:x[0],v:p[i]}))};
const ask='Quanto custa o corte feminino no Salão Aurora?';
const fake='O corte feminino no Salão Aurora custa <span class="mark">R$ 85</span>, com lavagem inclusa.';

function rings(step){
 const R=[['Inteligência artificial',190],['Machine learning',145],['Deep learning',102],['IA generativa',60]];
 return `<svg viewBox="0 0 420 400" style="width:min(380px,100%);height:auto" role="img" aria-label="Círculos um dentro do outro: IA contém machine learning, que contém deep learning, que contém IA generativa">${R.map(([l,r],i)=>{const on=i<=step,cur=i===step;
  return `<g class="${cur?'new':''}" opacity="${on?1:.12}"><circle cx="210" cy="${200+(190-r)*0.55}" r="${r}" fill="${cur?'var(--s)':'var(--surf)'}" stroke="${cur?'var(--c)':'var(--rule)'}" stroke-width="${cur?3:2}"/><text x="210" y="${200+(190-r)*0.55-r+28}" text-anchor="middle" font-family="Inter Tight,Inter,sans-serif" font-weight="700" font-size="${i===3?15:17}" fill="${cur?'var(--c)':'var(--ink)'}">${l}</text></g>`}).join('')}${step>=3?`<text x="210" y="352" text-anchor="middle" font-size="14" font-weight="600" fill="var(--c)" class="new">LLMs moram aqui</text>`:''}</svg>`}

function net(step){
 const L=[3,4,4,2],W=460,H=300,xs=L.map((_,i)=>50+i*(W-100)/(L.length-1));
 const ys=n=>Array.from({length:n},(_,j)=>H/2+(j-(n-1)/2)*64);
 let lines='',dots='';
 for(let i=0;i<L.length-1;i++)ys(L[i]).forEach((y1,a)=>ys(L[i+1]).forEach((y2,b)=>{const w=((a*3+b*5+i*7)%5)/4;lines+=`<line x1="${xs[i]}" y1="${y1}" x2="${xs[i+1]}" y2="${y2}" stroke="${step>=1?'var(--c)':'var(--rule)'}" stroke-width="${step>=1?0.8+w*3.2:1.5}" opacity="${step>=1?0.25+w*0.6:1}"/>`}));
 L.forEach((n,i)=>ys(n).forEach(y=>{dots+=`<circle cx="${xs[i]}" cy="${y}" r="15" fill="var(--surf)" stroke="${step===0?'var(--c)':'var(--ink)'}" stroke-width="2.5"/>`}));
 const lab=['entrada','camada','camada','saída'].map((t,i)=>`<text x="${xs[i]}" y="${H-6}" text-anchor="middle" font-size="16" fill="var(--mut)">${t}</text>`).join('');
 return `<svg viewBox="0 0 ${W} ${H+10}" style="width:min(560px,100%);height:auto" role="img" aria-label="Rede neural com camada de entrada, duas camadas internas e saída">${lines}${dots}${lab}${step>=2?`<text x="${W/2}" y="22" text-anchor="middle" font-size="15" font-weight="600" fill="var(--c)" class="new">treinar = ajustar a espessura de cada ligação</text>`:''}</svg>`}

function windowBox(step){
 const blocks=[['Instruções','sys'],['Sua 1ª mensagem','u'],['Resposta','a'],['Arquivo anexado','f'],['Sua 2ª mensagem','u'],['Resposta','a']];
 const shown=step===0?2:step===1?5:6;const out=step>=2?1:0;
 const bl=(b,i,o)=>`<div class="node${o?' dim':''}${(step===1&&i>=2&&i<5)||(step>=2&&i===5)?' new':''}" style="min-width:0;max-width:none;padding:10px 14px;text-align:left;${b[1]==='u'?'border-color:var(--c)':''}"><b style="font-size:15px">${b[0]}</b></div>`;
 return `<div style="display:grid;gap:8px;width:min(460px,100%)">${out?`<div style="display:grid;gap:6px">${blocks.slice(0,out).map((b,i)=>bl(b,i,1)).join('')}<span class="cap new">saiu da janela</span></div>`:''}
 <div style="border:3px dashed var(--c);border-radius:18px;padding:14px;display:grid;gap:8px;position:relative"><span class="cap" style="position:absolute;top:-12px;left:14px;background:var(--bg);padding:0 6px;color:var(--c);font-weight:600">janela de contexto</span>${blocks.slice(out,shown).map((b,i)=>bl(b,i+out,0)).join('')}</div></div>`}

Aula.def({id:'ia1',line:'ia',title:'Fundamentos de IA e LLMs',
sources:[
 {t:'3Blue1Brown: série sobre redes neurais',u:'https://www.3blue1brown.com/topics/neural-networks'},
 {t:'Andrej Karpathy: Intro to Large Language Models',u:'https://www.youtube.com/watch?v=zjkBMFhNj_g'},
 {t:'Hugging Face: LLM Course',u:'https://huggingface.co/learn/llm-course'},
 {t:'Anthropic: janelas de contexto',u:'https://platform.claude.com/docs/en/build-with-claude/context-windows'},
 {t:'Anthropic: glossário',u:'https://platform.claude.com/docs/en/about-claude/glossary'},
 {t:'OpenAI: o que são tokens',u:'https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them'}],
screens:[
{kick:'Para começar',t:'Uma resposta segura e errada',steps:[
 'Você pergunta o preço do corte no Salão Aurora, um salão que <b>nunca publicou preços</b> na internet.',
 'O modelo responde na hora, com número e tudo.',
 'Esse preço não existe em lugar nenhum. Nesta aula você vai entender de onde ele saiu.'],
 draw:(p)=>K.chat([{r:'u',who:'Você',h:ask,n:p===0},...(p>=1?[{r:'a',who:'Modelo',h:p>=2?fake:fake.replace('class="mark"',''),n:p===1}]:[])])},
{kick:'A virada',t:'O modelo não consulta nada: ele continua o texto',steps:[
 'Um modelo de linguagem recebe o seu texto…',
 '…e calcula qual pedaço de texto tem mais chance de vir em seguida.',
 'Nenhuma etapa desse caminho consulta a tabela de preços do salão. Por isso ele consegue inventar.'],
 draw:(p)=>K.flow([{b:'Seu texto',s:'“Quanto custa o corte…”'},{b:'Modelo',s:'faz contas com o texto',hi:p===1,n:p===1,dim:p<1},{b:'Próximo pedaço',s:'“O”, “corte”, “custa”…',n:p===1,dim:p<1}].map((n,i)=>p===2&&i===1?{...n,hi:true,s:'sem tabela, sem internet'}:n))},
{kick:'Vocabulário',t:'Caixas dentro de caixas',steps:[
 '<b>Inteligência artificial</b> é o campo inteiro: sistemas que fazem tarefas que parecem exigir inteligência.',
 '<b>Machine learning</b> é a parte da IA que aprende com exemplos, em vez de seguir regras escritas à mão.',
 '<b>Deep learning</b> é o machine learning feito com redes neurais de muitas camadas.',
 '<b>IA generativa</b> usa deep learning para criar coisas novas: texto, imagem, áudio. Os modelos de linguagem estão aqui.'],
 draw:(p)=>rings(p)},
{kick:'Vocabulário',t:'Regras escritas ou exemplos?',steps:[
 'Jeito antigo: alguém escreve a regra. “Se o e-mail tiver ‘grátis’, é spam.”',
 'Machine learning: você mostra milhares de e-mails já marcados e o sistema descobre o padrão sozinho.',
 'A diferença: no machine learning, a regra <b>sai dos dados</b>, não da cabeça de quem programou.'],
 draw:(p)=>K.split(K.pane('Regra escrita à mão',K.ul(['se contém “grátis” → spam','se vem de contato conhecido → ok','quebra quando o spammer muda a palavra']),{hi:p===0,dim:p===2}),
  K.pane('Aprendido com exemplos',K.ul(['10 mil e-mails marcados “spam” ou “ok”','o sistema ajusta números até acertar','funciona em casos que ninguém previu']),{hi:p>=1,dim:p===0,n:p===1}))},
{kick:'Vocabulário',t:'Rede neural: números ligados por pesos',steps:[
 'Cada bolinha guarda um número. Os números da entrada passam pelas camadas até virar uma saída.',
 'Cada ligação tem um <b>peso</b>: um número que diz o quanto um sinal influencia o próximo.',
 '<b>Treinar</b> é ajustar esses pesos, aos bilhões, até a saída acertar mais vezes.'],
 draw:(p)=>net(p)},
{kick:'Vocabulário',t:'LLM: modelo de linguagem grande',steps:[
 '<b>Grande</b>: bilhões de pesos, também chamados de parâmetros.',
 '<b>De linguagem</b>: treinado com uma quantidade enorme de texto.',
 '<b>Modelo</b>: uma aproximação estatística da linguagem, não um banco de dados de fatos.'],
 draw:(p)=>K.cards([{ic:K.icon('box'),b:'Grande',p:'bilhões de parâmetros ajustados no treino',hi:p===0,n:p===0},{ic:K.icon('file'),b:'De linguagem',p:'aprendeu com livros, sites, código e conversas',hi:p===1,n:p===1},{ic:K.icon('bolt'),b:'Modelo',p:'imita padrões; não guarda uma tabela de verdades',hi:p===2,n:p===2}].slice(0,p+1))},
{kick:'O modelo',t:'Tokens: os pedaços do texto',steps:[
 'O modelo não lê palavras inteiras. Primeiro, o texto é cortado em pedaços.',
 'Cada pedaço é um <b>token</b>. Às vezes é uma palavra, às vezes só parte dela.',
 'Em inglês, um token tem em média uns 4 caracteres. Em português, o mesmo texto costuma virar mais tokens.',
 'Limites e preços das ferramentas são contados em tokens, não em palavras.'],
 draw:(p)=>K.col(p===0?K.chips(['O corte ficou lindo no salão']):K.chips(['O',' corte',' fic','ou',' lindo',' no',' sal','ão'],{hi:p===1?[2,3,6,7]:[],nw:p===1?[0,1,2,3,4,5,6,7]:[]}),p>=1?`<p class="cap">divisão ilustrativa: cada modelo tem o seu jeito de cortar</p>`:'',p>=2?`<div class="big new" style="font-size:clamp(28px,4vw,44px)">6 palavras → 8 tokens</div>`:'')},
{kick:'O mecanismo',t:'Uma chance para cada próximo token',steps:[
 'Dado o começo “O corte ficou”, o modelo atribui uma chance a cada token que poderia vir depois.',
 '“lindo” tem a maior chance aqui, mas não é a única opção possível.',
 'Os números são ilustrativos. Um modelo real dá uma chance para dezenas de milhares de tokens.'],
 draw:(p)=>K.col(K.chips(['O corte ficou','?'],{ghost:[1]}),p>=0?K.bars(probs(1),{top:p>=1}):'',`<p class="cap">valores ilustrativos</p>`)},
{kick:'O mecanismo',t:'Um token de cada vez',steps:[
 'O modelo escolhe um token, por exemplo “lindo”, e o coloca no fim do texto.',
 'Então roda de novo, agora com o texto maior, e escolhe o próximo.',
 'E de novo. Cada token depende de tudo o que veio antes.',
 'É assim que nasce uma resposta inteira: token por token, sem um rascunho pronto guardado.'],
 draw:(p)=>{const t=['O corte ficou',' lindo',',',' leve',' e',' fácil',' de',' pentear'];const n=[2,3,5,8][p];return K.col(K.chips(t.slice(0,n).concat(p<3?['?']:[]),{hi:[n-1],ghost:p<3?[n]:[],nw:[n-1]}),`<p class="cap">passada ${p+1}${p===3?' em diante':''}</p>`)}},
{kick:'O mecanismo',t:'Temperatura: o quanto o modelo arrisca',init:{T:'1',seen:{}},need:st=>Object.keys(st.seen).length>=2,
 steps:[st=>{const n=Object.keys(st.seen).length;return n>=2?'Repare: a ordem não muda, só a distância entre os tokens. Continue quando quiser.':'Toque em pelo menos dois valores de temperatura e veja as chances mudarem.'},
 st=>st.T==='0.2'?'Com <b>0,2</b>, “lindo” quase sempre ganha: respostas previsíveis, boas para tarefas com resposta certa.':st.T==='1.5'?'Com <b>1,5</b>, tokens menos prováveis ganham espaço: mais variedade, e mais chance de sair do trilho.':'Com <b>1</b>, as chances ficam como o modelo calculou: um meio-termo.'],
 on:(a,v,st)=>{if(a==='T'){st.T=v;st.seen[v]=1}},
 draw:(p,st)=>K.col(K.seg('T',[['0.2','0,2'],['1','1'],['1.5','1,5']],st.T),K.bars(probs(+st.T)),`<p class="cap">temperatura ${st.T.replace('.',',')} · valores ilustrativos</p>`)},
{kick:'O mecanismo',t:'Treinamento e inferência são momentos diferentes',steps:[
 '<b>Treinamento</b>: meses de computação em cima de muito texto, ajustando os pesos. Acontece antes de você usar.',
 '<b>Inferência</b>: cada vez que você manda uma mensagem. Leva segundos e usa os pesos que já existem.',
 'Durante a conversa os pesos não mudam: o modelo não aprende de verdade com você enquanto responde.'],
 draw:(p)=>K.split(K.pane('Treinamento',K.ul(['acontece uma vez, antes do lançamento','usa uma quantidade enorme de texto','ajusta os pesos','custa caro e demora']),{hi:p===0,dim:p===1,n:p===0}),
  K.pane('Inferência',K.ul(['acontece a cada mensagem sua','usa os pesos prontos','não altera os pesos','leva segundos']),{hi:p>=1,dim:p===0,n:p===1}))},
{kick:'O mecanismo',t:'O modelo para no tempo',steps:[
 'O treino usa textos até uma data, chamada <b>data de corte</b> do conhecimento.',
 'O que aconteceu depois disso, o modelo simplesmente não viu.',
 'Para perguntas sobre hoje, a ferramenta precisa buscar na web ou você precisa colar a informação.'],
 draw:(p)=>`<div style="width:min(720px,100%);display:grid;gap:10px"><div style="display:grid;grid-template-columns:3fr 1fr;height:56px;border-radius:14px;overflow:hidden;border:2px solid var(--rule)"><div style="background:var(--s);display:grid;place-items:center;font-weight:600;color:var(--c)">textos do treino</div><div class="${p>=1?'new':''}" style="background:${p>=1?'repeating-linear-gradient(45deg,var(--bg) 0 8px,var(--rule) 8px 16px)':'var(--bg)'};display:grid;place-items:center;font-weight:600;color:var(--mut)">${p>=1?'não visto':''}</div></div><div style="display:grid;grid-template-columns:3fr 1fr" class="cap"><span style="text-align:right;padding-right:6px">data de corte ▲</span><span>hoje</span></div>${p>=2?K.flow([{b:'Pergunta sobre hoje',n:1},{b:'Busca na web',s:'ou texto colado por você',hi:1,n:1},{b:'Resposta atual',n:1}]):''}</div>`},
{kick:'O modelo',t:'A janela de contexto',steps:[
 'Tudo o que o modelo enxerga numa conversa cabe numa <b>janela</b> de tamanho fixo, medida em tokens.',
 'Entram ali as instruções, as suas mensagens, as respostas e os arquivos que você anexou.',
 'Se a conversa passa do limite, as partes mais antigas saem ou precisam ser resumidas.'],
 draw:(p)=>windowBox(p)},
{kick:'Prova real',t:'De onde saiu o R$ 85',steps:[
 'Na janela só havia a sua pergunta. Nenhum preço do Salão Aurora.',
 'Mas o modelo viu milhares de textos sobre cortes de cabelo com preços. “R$ 85” <b>combina com o padrão</b>.',
 'Isso se chama <b>alucinação</b>: um texto plausível e falso. É efeito do próprio mecanismo, não um defeito raro.'],
 draw:(p)=>K.flow([{b:'Janela',s:'só a pergunta',hi:p===0},{b:'Padrões do treino',s:'preços de mil salões',hi:p===1,dim:p<1,n:p===1},{b:'“R$ 85”',s:p>=2?'plausível, mas inventado':'o token mais provável',hi:p===2,dim:p<1,n:p===1}])},
{kick:'Prova real',t:'O remédio: colocar o fato na janela',steps:[
 'Agora você cola a tabela de preços do salão antes de perguntar.',
 'O modelo responde com o valor que está na janela.',
 'Com o fato no contexto, ele copia em vez de chutar. Ainda assim, confira números importantes.'],
 draw:(p)=>K.chat([{r:'sys',h:'<b>Tabela do Salão Aurora</b><br>Corte feminino: R$ 120 · Escova: R$ 60 · Hidratação: R$ 90',n:p===0},{r:'u',who:'Você',h:ask},...(p>=1?[{r:'a',who:'Modelo',h:'Pela tabela que você enviou, o corte feminino custa <span class="markok">R$ 120</span>.',n:p===1}]:[])])},
{kick:'Panorama',t:'Os modelos que você vai encontrar',steps:[
 '<b>Fechados</b>: você usa pelo app ou pela API da empresa. Os pesos não são públicos.',
 '<b>Abertos</b>: os pesos podem ser baixados e rodados no seu próprio computador ou servidor.',
 'As versões mudam a cada poucos meses. Compare pelo que a sua tarefa precisa, não pelo nome.'],
 draw:(p)=>K.col(`<p class="cap" style="font-weight:600">fechados</p>`,K.cards([{b:'Claude',p:'Anthropic'},{b:'GPT',p:'OpenAI'},{b:'Gemini',p:'Google'}].map(c=>({...c,hi:p===0}))),
  p>=1?`<p class="cap new" style="font-weight:600">abertos</p>`:'',p>=1?K.cards([{b:'Llama',p:'Meta'},{b:'Mistral',p:'Mistral AI'},{b:'Qwen',p:'Alibaba'}].map(c=>({...c,hi:p===1,n:p===1}))):'')},
{kick:'Panorama',t:'Fechado ou aberto?',steps:[
 'Fechados costumam ser os mais capazes e os mais fáceis: é só abrir e usar, pagando por uso ou assinatura.',
 'Abertos dão mais controle e privacidade, mas pedem uma máquina boa e configuração.',
 'Para começar, os fechados no navegador bastam. Abertos fazem sentido quando privacidade ou custo em grande volume pesam.'],
 draw:(p)=>K.split(K.pane('Fechado',K.ul(['pronto para usar','em geral, mais capaz','seus dados vão para o provedor','paga por uso ou assinatura']),{hi:p===0||p===2}),
  K.pane('Aberto',K.ul(['roda onde você quiser','mais controle sobre os dados','exige hardware e configuração','sem custo por mensagem']),{hi:p===1,n:p===1}))},
{kick:'Panorama',t:'Além do texto: multimodalidade',steps:[
 'Os modelos atuais aceitam mais do que texto: imagens, áudio e arquivos.',
 'Exemplo prático: mandar o print de uma landing page e pedir uma crítica do layout.',
 'Por dentro, tudo vira tokens. Imagens e arquivos também ocupam espaço na janela de contexto.'],
 draw:(p)=>K.col(K.cards([{ic:K.icon('chat'),b:'Texto'},{ic:K.icon('img'),b:'Imagem',hi:p===1},{ic:K.icon('mic'),b:'Áudio'},{ic:K.icon('file'),b:'Arquivos',p:'PDF, planilha'}]),p>=2?K.flow([{b:'Imagem',n:1},{b:'Tokens',hi:1,n:1},{b:'Janela',s:'ocupa espaço',n:1}]):'')},
{kick:'Uso responsável',t:'Quatro cuidados que valem sempre',steps:[
 'Os dois primeiros protegem dados: os seus e os dos seus clientes.',
 'Os outros dois protegem o seu trabalho: o que sai do modelo é rascunho até você conferir.'],
 draw:(p)=>K.cards([{ic:K.icon('lock'),b:'Nada de senhas',p:'nem dados pessoais de clientes'},{ic:K.icon('eye'),b:'Veja as configurações',p:'se suas conversas podem ser usadas no treino'},{ic:K.icon('check'),b:'Confira fatos',p:'números, nomes, datas e links',hi:p===1,n:p===1},{ic:K.icon('user'),b:'Seja transparente',p:'quando o cliente espera saber que houve IA',hi:p===1,n:p===1}].map((c,i)=>i<2?{...c,hi:p===0}:c).slice(0,p===0?2:4))},
{kick:'Prática 1 de 3',t:'Explique o erro',quiz:{q:'O modelo disse que o corte custa R$ 85, mas o salão nunca publicou preços. Qual é a melhor explicação?',
 opts:[{t:'Ele consultou um site antigo do salão.',fb:'Nenhuma etapa do mecanismo consulta a internet. Só ferramentas com busca ativada fazem isso, e mostram a fonte.'},
 {t:'Ele gerou um número que combina com o padrão de textos parecidos.',ok:1,fb:'O modelo prevê o token mais provável. Preços de corte apareceram milhares de vezes no treino, então “R$ 85” soa certo, mesmo sem ser.'},
 {t:'O preço estava na janela de contexto.',fb:'Se estivesse, ele teria repetido o valor certo. A janela só tinha a sua pergunta.'},
 {t:'A temperatura alta faz o modelo mentir de propósito.',fb:'Temperatura só muda o quanto ele arrisca. Não existe intenção, e mesmo com temperatura baixa ele pode inventar.'}]}},
{kick:'Prática 2 de 3',t:'Escolha a temperatura',quiz:{q:'Você colou uma tabela e quer que o modelo extraia os preços exatamente como estão. Qual temperatura faz mais sentido?',
 opts:[{t:'Baixa, como 0,2.',ok:1,fb:'É uma tarefa com resposta certa. Temperatura baixa deixa o token mais provável ganhar quase sempre: o número da tabela.'},
 {t:'Alta, como 1,5.',fb:'Temperatura alta dá espaço para tokens menos prováveis. Ótimo para variar uma legenda, péssimo para copiar números.'},
 {t:'Tanto faz, a temperatura não afeta números.',fb:'Afeta sim: números também são tokens, e a temperatura muda a chance de cada um ser escolhido.'}]}},
{kick:'Prática 3 de 3',t:'A conversa longa',quiz:{q:'Uma conversa começou com a lista de serviços do salão. Muitas mensagens depois, o modelo erra um preço que estava na lista. O que provavelmente aconteceu?',
 opts:[{t:'Os pesos do modelo mudaram durante a conversa.',fb:'Na inferência os pesos ficam fixos. O modelo não aprende nem desaprende enquanto conversa.'},
 {t:'A lista saiu da janela de contexto.',ok:1,fb:'Conversas longas passam do limite de tokens. O início, onde estava a lista, sai da janela ou é resumido, e o modelo volta a chutar.'},
 {t:'A temperatura sobe sozinha com o tempo.',fb:'A temperatura é um ajuste fixo da ferramenta. Ela não muda ao longo da conversa.'},
 {t:'O modelo foi treinado de novo no meio da conversa.',fb:'Treinar leva semanas ou meses e acontece antes do lançamento, nunca no meio de uma conversa sua.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Quatro ideias para usar toda vez que abrir um modelo.',
 'Miniprojeto: rode a mesma tarefa real, como um briefing de cliente, em 3 modelos e anote onde cada um acerta e erra.'],
 draw:(p)=>K.cards([{b:'Prevê o próximo token',p:'não consulta fatos sozinho'},{b:'A janela é tudo o que ele vê',p:'o que não está nela, ele chuta'},{b:'Temperatura regula o risco',p:'baixa para fatos, alta para variar'},{b:'Fato importante vai no contexto',p:'e você confere a resposta'}].map(c=>({...c,hi:p===0})))}
]});
})();
