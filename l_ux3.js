/* Aula UX/UI 3 — Arquitetura da informação e wireframes
   Caso único: o Studio Lume (fictício) reorganiza o menu e desenha o fluxo de agendamento em 4 telas. */
(function(){
const {K}=Aula;
const MENU_A=['Home','Institucional','Procedimentos','Tabela','Blog','Galeria','Depoimentos','Política','Fale conosco'];
const MENU_B=['Serviços e preços','Agendar','Resultados','Contato'];
const ROT=[['VB-02','Volume Brasileiro'],['Procedimentos','Serviços'],['Tabela','Preços'],['Manut. 15d','Manutenção (até 15 dias)'],['Fale conosco','WhatsApp']];
const wf=(i)=>[
 K.tx('1 · Serviço',{fs:13,fw:700,c:'var(--mut)'})+K.box(16,{w:'60%'})+K.box(44)+K.box(44)+K.box(44)+K.box(40,{c:'var(--mut)'}),
 K.tx('2 · Horário',{fs:13,fw:700,c:'var(--mut)'})+K.box(16,{w:'50%'})+`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">${Array.from({length:8},()=>K.box(30)).join('')}</div>`+K.box(40,{c:'var(--mut)'}),
 K.tx('3 · Seus dados',{fs:13,fw:700,c:'var(--mut)'})+K.box(12,{w:'30%'})+K.box(36,{s:'border:2px solid var(--mut);background:none'})+K.box(12,{w:'30%'})+K.box(36,{s:'border:2px solid var(--mut);background:none'})+K.box(40,{c:'var(--mut)'}),
 K.tx('4 · Confirmado',{fs:13,fw:700,c:'var(--mut)'})+K.box(48,{w:'48px',r:24,s:'margin:auto'})+K.box(16,{w:'70%',s:'margin:auto'})+K.box(12,{w:'50%',s:'margin:auto'})+K.box(40,{c:'var(--mut)'})][i];
const FID={b:K.box(18,{w:'55%'})+K.box(60)+K.box(14)+K.box(14,{w:'80%'})+K.box(40,{c:'var(--mut)'}),
 m:K.tx('Volume Brasileiro',{fs:16,fw:700})+K.box(60)+K.tx('2 h · R$ 180',{c:'var(--mut)'})+K.tx('Fios mais cheios e marcados')+K.btn('Escolher horário',{bg:'var(--mut)'}),
 a:K.tx('Volume Brasileiro',{fs:17,fw:700})+`<div style="height:60px;border-radius:10px;background:linear-gradient(135deg,var(--s),var(--c))"></div>`+K.tx('2 h · <b>R$ 180</b>',{c:'var(--mut)'})+K.tx('Fios mais cheios e marcados')+K.btn('Escolher horário')};

Aula.def({id:'ux3',line:'ux',title:'Arquitetura da informação e wireframes',
sources:[
 {t:'UX / UI: Fundamentos para o design de interface (Coursera, em português)',u:'https://www.coursera.org/learn/ux-ui-design-de-interface'},
 {t:'NN/g: Card Sorting',u:'https://www.nngroup.com/articles/card-sorting-definition/'},
 {t:'NN/g: Information Architecture vs. Navigation',u:'https://www.nngroup.com/articles/ia-vs-navigation/'},
 {t:'Figma Design for beginners (curso oficial)',u:'https://help.figma.com/hc/en-us/articles/30848209492887'},
 {t:'Google UX Design Professional Certificate (Coursera)',u:'https://www.coursera.org/professional-certificates/google-ux-design'}],
screens:[
{kick:'Para começar',t:'Nove itens e nenhum “Preços”',steps:[
 'O menu antigo do Lume tinha nove itens. A pergunta mais comum das clientes era “quanto custa?”.',
 'O preço existia, escondido em “Tabela”, um nome que só fazia sentido para quem trabalhava no studio.',
 'O conteúdo estava lá. Faltava organizar e nomear. Isso é <b>arquitetura da informação</b>.'],
 draw:(p)=>K.chips(MENU_A,{hi:p>=1?[3]:[]})},
{kick:'Vocabulário',t:'As quatro partes da arquitetura da informação',steps:[
 '<b>Arquitetura da informação</b> (AI) é decidir como o conteúdo se organiza, se chama e se encontra.',
 'A navegação, o menu que você vê, é só a parte visível. Por baixo estão a organização e os rótulos.'],
 draw:(p)=>K.cards([{b:'Organização',p:'em que grupos o conteúdo fica'},{b:'Rótulos',p:'que nome cada grupo recebe'},{b:'Navegação',p:'como se vai de um lugar a outro',hi:p===1},{b:'Busca',p:'como se encontra digitando'}])},
{kick:'Rótulos',t:'As palavras da cliente',init:{v:'i'},
 steps:[st=>st.v==='i'?'Estes são os nomes internos: fazem sentido para a equipe, que usa todo dia.':'Estes são os nomes que as clientes usaram nas entrevistas. É com eles que elas procuram.',
  'Regra: o rótulo certo é o que a pessoa procuraria, não o que a empresa usa por dentro.'],
 on:(a,v,st)=>{if(a==='v')st.v=v},
 draw:(p,st)=>K.col(K.seg('v',[['i','Nomes internos'],['c','Nomes das clientes']],st.v),K.chips(ROT.map(r=>st.v==='i'?r[0]:r[1]),{nw:[0,1,2,3,4]}))},
{kick:'Organização',t:'Card sorting: deixe as clientes agruparem',steps:[
 'No <b>card sorting</b>, você entrega cartões com o conteúdo e pede que as pessoas formem grupos e deem nomes a eles.',
 'Os grupos que se repetem mostram como as clientes pensam o conteúdo. É o ponto de partida para o menu.'],
 draw:(p)=>p===0?K.chips(['preço do Volume','duração da Fox','fotos de resultado','endereço','manutenção','cuidados pós','marcar horário','WhatsApp','depoimentos']):K.cards([{b:'Serviços e preços',p:'preço · duração · manutenção · cuidados',n:1},{b:'Resultados',p:'fotos · depoimentos',n:1},{b:'Agendar e contato',p:'marcar · WhatsApp · endereço',n:1}])},
{kick:'Navegação',t:'Menu antes e depois',init:{m:'a'},
 steps:[st=>st.m==='a'?'Antes: nove itens, nomes internos, três que quase ninguém abria.':'Depois: quatro itens com os nomes das clientes. “Agendar” fica sempre visível.',
  'Menos itens não é a meta em si. A meta é que cada item seja óbvio.'],
 on:(a,v,st)=>{if(a==='m')st.m=v},
 draw:(p,st)=>K.col(K.seg('m',[['a','Antes'],['d','Depois']],st.m),K.phone(K.tx('Studio Lume',{fs:17,fw:700})+(st.m==='a'?MENU_A:MENU_B).map(x=>K.tx(x,{fs:15,s:'padding:6px 0;border-bottom:1px solid var(--rule)'+(x==='Agendar'?';font-weight:700;color:var(--c)':'')})).join(''),{tag:'menu · simulação',hi:st.m==='d'}))},
{kick:'Fluxo',t:'O fluxo do usuário',steps:[
 'O <b>fluxo do usuário</b> é o caminho, tela a tela, da entrada até a tarefa concluída.',
 'No Lume, quatro telas: serviço, horário, dados e confirmação.',
 'Cada tela a mais é uma chance de desistir. Pergunte de cada passo: dá para tirar ou juntar?'],
 draw:(p)=>K.flow([{b:'Início'},{b:'Serviço',hi:p>=1},{b:'Horário',hi:p>=1},{b:'Seus dados',hi:p>=1},{b:'Confirmado',hi:p>=1}])},
{kick:'Fluxo',t:'O caminho infeliz',steps:[
 'Desenhe também o que acontece quando algo dá errado. Por exemplo: o horário foi tomado enquanto a Carla preenchia os dados.',
 'Bom caminho infeliz: voltar à tela de horários, com aviso claro e os dados dela já preenchidos.'],
 draw:(p)=>K.col(K.flow([{b:'Horário'},{b:'Seus dados'},{b:'Horário ocupado',s:'erro',hi:1}]),p===1?K.flow([{b:'Aviso',s:'“Esse horário acabou de ser ocupado”',n:1},{b:'Horário',s:'dados mantidos',hi:1,n:1}]):'')},
{kick:'Wireframes',t:'O wireframe: estrutura sem enfeite',steps:[
 'Um <b>wireframe</b> é o esqueleto da tela: caixas cinzas no lugar de imagem, texto e botões.',
 'Sem cor nem foto, a conversa fica no que importa agora: o que aparece, em que ordem e onde está a ação principal.'],
 draw:(p)=>`<div class="flow">${[0,1,2,3].map(i=>K.phone(wf(i),{tag:'wireframe',w:170,gap:7,hi:p===1&&i===1})).join('')}</div>`},
{kick:'Wireframes',t:'Três níveis de fidelidade',init:{f:'b'},
 steps:[st=>st.f==='b'?'<b>Baixa fidelidade</b>: caixas. Rápido de fazer e de jogar fora. Ótimo para testar estrutura.':st.f==='m'?'<b>Média fidelidade</b>: texto real e hierarquia, ainda em cinza.':'<b>Alta fidelidade</b>: cores, tipografia e imagens finais. É o que vai para o protótipo.',
  'Suba a fidelidade só quando a etapa anterior estiver resolvida.'],
 on:(a,v,st)=>{if(a==='f')st.f=v},
 draw:(p,st)=>K.col(K.seg('f',[['b','Baixa'],['m','Média'],['a','Alta']],st.f),K.phone(FID[st.f],{tag:'cartão de serviço',w:240,n:1}))},
{kick:'Hierarquia',t:'O que o olho vê primeiro',steps:[
 '<b>Hierarquia visual</b> é a ordem em que a pessoa percebe as coisas: tamanho, peso, contraste e posição decidem.',
 'Na tela de serviço, a ordem certa é: nome do serviço, preço e duração, depois a ação. Teste: aperte os olhos e veja o que sobra.'],
 draw:(p)=>K.phone(FID.a.replace('Volume Brasileiro</div>','Volume Brasileiro'+(p===1?' <span style="color:var(--c)">①</span>':'')+'</div>').replace('R$ 180</b>','R$ 180</b>'+(p===1?' <span style="color:var(--c)">②</span>':'')).replace('Escolher horário</div>','Escolher horário'+(p===1?' ③':'')+'</div>'),{tag:'ordem de leitura',w:250})},
{kick:'Figma',t:'O básico do Figma',steps:[
 'No Figma, cada tela é um <b>frame</b>. Você escolhe o tamanho do celular e desenha dentro dele.',
 'O <b>auto layout</b> organiza os itens em linha ou coluna com espaço fixo entre eles. Se o texto crescer, o botão cresce junto.',
 '<b>Componentes</b> são peças reutilizáveis. Mude o componente principal e todas as cópias mudam.'],
 draw:(p)=>K.cards([{b:'Frame',p:'a tela, com o tamanho do aparelho',hi:p===0},{b:'Auto layout',p:'espaço e alinhamento automáticos',hi:p===1},{b:'Componente',p:'uma peça, muitas cópias',hi:p===2}])},
{kick:'Figma',t:'Auto layout na prática',init:{t:'c'},
 steps:[st=>st.t==='c'?'Texto curto: o botão se ajusta com 16 px de respiro dos lados.':'Texto longo: o mesmo botão cresce sozinho, mantendo os 16 px. Sem ajustar nada à mão.',
  'Configure uma vez: direção, espaço entre itens e margem interna.'],
 on:(a,v,st)=>{if(a==='t')st.t=v},
 draw:(p,st)=>K.col(K.seg('t',[['c','Texto curto'],['l','Texto longo']],st.t),`<div style="display:inline-flex;padding:12px 16px;border-radius:12px;background:var(--c);color:light-dark(#fff,#0b100e);font-weight:700;outline:2px dashed var(--mut);outline-offset:4px">${st.t==='c'?'Agendar':'Agendar Volume Brasileiro'}</div>`,`<p class="cap">tracejado: o auto layout · margem interna 16 px</p>`)},
{kick:'Prática 1 de 3',t:'Que rótulo usar?',quiz:{q:'No card sorting, 7 de 8 clientes juntaram “preço”, “duração” e “manutenção” num grupo. Que rótulo usar no menu?',
 opts:[{t:'Procedimentos',fb:'É o nome interno. As clientes não usaram essa palavra.'},
 {t:'Serviços e preços',ok:1,fb:'Diz o que tem dentro com palavras que elas usam. E responde a dúvida mais comum.'},
 {t:'Tabela',fb:'“Tabela” não diz de quê. Foi esse o rótulo que escondia o preço.'}]}},
{kick:'Prática 2 de 3',t:'Que fidelidade agora?',quiz:{q:'Você ainda não sabe se o agendamento terá 3 ou 4 telas. Que tipo de desenho fazer?',
 opts:[{t:'Alta fidelidade, para impressionar a cliente.',fb:'Gastaria tempo em cor e imagem numa estrutura que ainda vai mudar.'},
 {t:'Wireframe de baixa fidelidade.',ok:1,fb:'Rápido de fazer e de descartar. Primeiro resolva quantas telas e o que vai em cada uma.'},
 {t:'Direto no código.',fb:'Mudar estrutura no código custa bem mais que mover caixas.'}]}},
{kick:'Prática 3 de 3',t:'Caminho infeliz',quiz:{q:'O pagamento do sinal falhou. Qual é o melhor caminho?',
 opts:[{t:'Voltar ao início do agendamento.',fb:'A cliente perde tudo o que escolheu e provavelmente desiste.'},
 {t:'Mostrar “Erro no pagamento” e parar.',fb:'Não diz o que fazer em seguida.'},
 {t:'Manter serviço e horário, explicar o problema e oferecer outra forma de pagar.',ok:1,fb:'Preserva o que ela fez e mostra a saída. Também é a heurística de ajudar a corrigir erros.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Organize e nomeie com as palavras das clientes; desenhe o fluxo, inclusive o caminho infeliz; resolva a estrutura em wireframe antes da cor.',
 'Miniprojeto: desenhe o fluxo e os wireframes de um agendamento online em 4 telas: serviço, horário, confirmação e sucesso.'],
 draw:(p)=>K.cards([{b:'Rótulos',p:'palavras da cliente'},{b:'Card sorting',p:'grupos que elas formam'},{b:'Fluxo',p:'feliz e infeliz'},{b:'Wireframe',p:'estrutura antes da cor'}].map(c=>({...c,hi:p===0})))}
]});
})();
