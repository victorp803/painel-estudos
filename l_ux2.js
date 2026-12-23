/* Aula UX/UI 2 — Pesquisa com usuários
   Caso único: o Studio Lume (fictício) quer refazer o agendamento online e descobre, entrevistando clientes, o que elas realmente precisam. */
(function(){
const {K}=Aula;
const MET={ent:['Entrevista','dizem','qualitativa'],tes:['Teste de usabilidade','fazem','qualitativa'],que:['Questionário','dizem','quantitativa'],ana:['Analytics do site','fazem','quantitativa']};
const PERG={
 a:{q:'Por que 70% desistem antes de confirmar?',m:'ana',w:'Primeiro os números do site mostram <b>onde</b> desistem. Depois um teste mostra <b>por quê</b>.'},
 b:{q:'Como as clientes marcam horário hoje?',m:'ent',w:'Uma <b>entrevista</b> revela o contexto: quando, onde, com quem e com que dificuldade.'},
 c:{q:'Quantas preferem pagar sinal pelo Pix?',m:'que',w:'Para contar opiniões de muita gente, um <b>questionário</b> curto resolve.'}};
const NOTAS=['marca no intervalo do almoço','não sabe o preço antes de chamar','espera horas pela resposta','usa só o celular','quer saber quanto tempo dura','desiste se demora','confunde Fox com Volume','gosta de ver fotos do resultado'];
const GRUPOS=[{b:'Falta informação',p:'preço · duração · diferença entre técnicas',i:[1,4,6]},{b:'Pouco tempo',p:'intervalo do almoço · desiste se demora · espera horas',i:[0,2,5]},{b:'Contexto',p:'só celular · confia em fotos reais',i:[3,7]}];

Aula.def({id:'ux2',line:'ux',title:'Pesquisa com usuários',
sources:[
 {t:'NN/g: User Interviews 101',u:'https://www.nngroup.com/articles/user-interviews/'},
 {t:'NN/g: When to Use Which User-Experience Research Methods',u:'https://www.nngroup.com/articles/which-ux-research-methods/'},
 {t:'NN/g: Empathy Mapping',u:'https://www.nngroup.com/articles/empathy-mapping/'},
 {t:'IxDF: User Interviews',u:'https://ixdf.org/literature/topics/user-interviews'},
 {t:'Google UX Design Professional Certificate (Coursera)',u:'https://www.coursera.org/professional-certificates/google-ux-design'}],
screens:[
{kick:'Para começar',t:'O que achávamos e o que era',steps:[
 'A dona do Lume tinha certeza: “as clientes querem mais fotos no site”.',
 'Foram feitas 6 entrevistas. Ninguém pediu fotos. Todas queriam saber <b>preço e duração</b> antes de marcar, sem esperar resposta.',
 'Pesquisa serve para isso: trocar suposição por evidência antes de gastar tempo desenhando.'],
 draw:(p)=>K.split(K.pane('Suposição',K.ul(['mais fotos','galeria maior','vídeo na capa']),{dim:p>=1}),p>=1?K.pane('O que as entrevistas mostraram',K.ul(['preço à vista','duração de cada serviço','marcar sem esperar resposta']),{hi:1,n:1}):K.pane('O que as entrevistas mostraram',`<p class="cap">ainda não pesquisado</p>`))},
{kick:'Métodos',t:'O que dizem e o que fazem',steps:[
 'Os métodos de pesquisa se dividem em dois eixos. Um: ouvir o que as pessoas <b>dizem</b> ou observar o que <b>fazem</b>.',
 'Outro: entender o <b>porquê</b> com poucas pessoas (qualitativa) ou medir <b>quanto</b> com muitas (quantitativa).',
 'O que alguém diz e o que faz nem sempre batem. Por isso se combinam métodos.'],
 draw:(p)=>K.table(['','dizem','fazem'],[['<b>qualitativa</b>','Entrevista','Teste de usabilidade'],['<b>quantitativa</b>','Questionário','Analytics do site']],{hiRows:p===1?[0]:[]})},
{kick:'Métodos',t:'Que método responde?',init:{q:'b'},
 steps:[st=>PERG[st.q].w,'Escolha outra pergunta e veja o método indicado.'],
 on:(a,v,st)=>{if(a==='q')st.q=v},
 draw:(p,st)=>{const m=PERG[st.q].m;return K.col(K.seg('q',[['b','Como marcam hoje?'],['a','Por que desistem?'],['c','Quantas preferem Pix?']],st.q),`<p class="cap" style="font-weight:600">${PERG[st.q].q}</p>`,K.cards(Object.entries(MET).map(([k,v])=>({b:v[0],p:'o que '+v[1]+' · '+v[2],hi:k===m,n:k===m}))))}},
{kick:'Entrevistas',t:'O roteiro de uma entrevista',steps:[
 'Uma entrevista tem quatro partes. Começa leve, para a pessoa relaxar.',
 'O centro é pedir histórias reais: “me conte a última vez que você marcou cílios”.',
 'Fecha com espaço aberto: “tem algo que eu não perguntei e você acha importante?”. Comece com 5 a 8 pessoas por perfil.'],
 draw:(p)=>K.flow([{b:'Aquecimento',s:'quem é, rotina',hi:p===0},{b:'Contexto',s:'como faz hoje',hi:p===1},{b:'Histórias',s:'a última vez que…',hi:p===1},{b:'Fechamento',s:'algo a mais?',hi:p===2}])},
{kick:'Entrevistas',t:'Pergunta aberta, não indutora',init:{k:'0'},
 steps:[st=>st.k==='0'?'“Você gostaria de agendar online?” induz o “sim” e não ensina nada.':st.k==='1'?'“Você não acha difícil marcar pelo WhatsApp?” já entrega a resposta que você quer ouvir.':'“Me conte como foi a última vez que você marcou um horário.” Aberta, concreta, sem sugerir resposta.',
  'Prefira perguntas sobre fatos passados a perguntas sobre o futuro: as pessoas são ruins em prever o próprio comportamento.'],
 on:(a,v,st)=>{if(a==='k')st.k=v},
 draw:(p,st)=>K.col(K.seg('k',[['0','Sim ou não'],['1','Indutora'],['2','Aberta']],st.k),K.pane(st.k==='2'?'Boa pergunta':'Evite',`<p style="margin:0;font-size:18px">${['“Você gostaria de agendar online?”','“Você não acha difícil marcar pelo WhatsApp?”','“Me conte como foi a última vez que você marcou um horário.”'][+st.k]}</p>`,{hi:st.k==='2',n:1}))},
{kick:'Entrevistas',t:'Durante a conversa',steps:[
 'Fale pouco. O silêncio depois de uma resposta costuma trazer a parte mais útil.',
 'Quando ouvir algo importante, aprofunde: “por quê?”, “pode me dar um exemplo?”. Anote as palavras exatas da pessoa.'],
 draw:(p)=>K.cards([{b:'Ouça mais',p:'fale menos de 20% do tempo',hi:p===0},{b:'Silêncio',p:'espere alguns segundos',hi:p===0},{b:'Aprofunde',p:'por quê? um exemplo?',hi:p===1},{b:'Palavras dela',p:'anote como foi dito',hi:p===1}])},
{kick:'Síntese',t:'De anotações a padrões',steps:[
 'Depois das entrevistas, escreva cada observação em uma nota curta.',
 'Agrupe as notas parecidas e dê um nome a cada grupo. Esse <b>mapa de afinidade</b> mostra os padrões.'],
 draw:(p)=>p===0?K.chips(NOTAS):K.cards(GRUPOS.map(g=>({b:g.b,p:g.p,n:1})))},
{kick:'Síntese',t:'Persona feita de dados',steps:[
 'Uma <b>persona</b> resume um perfil real de cliente em uma pessoa fictícia. Tudo nela precisa vir da pesquisa.',
 'Ela ajuda a decidir: “isso funciona para a Carla, no intervalo do almoço, pelo celular?”'],
 draw:(p)=>K.pane('Carla, 29 anos · atendente',K.ul(['marca pelo celular no intervalo do almoço','quer ver preço e duração antes de escolher','desiste se precisar esperar resposta','confunde Fox com Volume Brasileiro']),{hi:p===1,tag:'persona · fictícia'})},
{kick:'Síntese',t:'Mapa de empatia',steps:[
 'O <b>mapa de empatia</b> organiza o que a persona diz, pensa, faz e sente.',
 'O que ela diz e o que sente podem divergir: “tanto faz o horário”, mas se sente ansiosa com a falta de resposta.'],
 draw:(p)=>K.cards([{b:'Diz',p:'“tanto faz o horário”',hi:p===1},{b:'Pensa',p:'“será que cabe no meu almoço?”'},{b:'Faz',p:'manda mensagem e fica esperando'},{b:'Sente',p:'ansiedade com a demora',hi:p===1}])},
{kick:'Síntese',t:'Jornada do usuário',steps:[
 'A <b>jornada</b> mostra as etapas da experiência, do primeiro interesse até depois do atendimento.',
 'Em cada etapa: o que ela faz e como se sente. O ponto mais baixo é onde está a maior oportunidade.'],
 draw:(p)=>K.table(['etapa','o que faz','sente'],[['Descobrir','vê post no Instagram','😊'],['Comparar','procura preço e duração','😐'],['Marcar','manda mensagem e espera','😟'],['Ir ao studio','é atendida','😊']],{hiRows:p===1?[2]:[]})},
{kick:'Definir',t:'Do problema ao “Como podemos…”',steps:[
 'Escreva o problema do ponto de vista da persona: quem, o que precisa e por quê.',
 'Depois transforme em uma pergunta de oportunidade, que abre espaço para várias soluções.'],
 draw:(p)=>K.col(K.pane('Problema',`<p style="margin:0;font-size:17px">A Carla precisa marcar sem esperar resposta, porque só tem o intervalo do almoço.</p>`,{hi:p===0}),p===1?K.pane('Como podemos…',`<p style="margin:0;font-size:17px">Como podemos permitir que ela escolha e confirme um horário em menos de 2 minutos pelo celular?</p>`,{hi:1,n:1}):'')},
{kick:'Prática 1 de 3',t:'Qual pergunta usar?',quiz:{q:'Qual pergunta funciona melhor numa entrevista?',
 opts:[{t:'Você usaria um app para marcar cílios?',fb:'Pergunta sobre o futuro e de sim ou não. As pessoas tendem a dizer sim.'},
 {t:'Me conte como você escolheu o último studio onde fez cílios.',ok:1,fb:'Aberta e sobre um fato real. Traz motivos que você nem imaginava.'},
 {t:'O preço é o mais importante para você, certo?',fb:'Induz a resposta. A pessoa tende a concordar.'}]}},
{kick:'Prática 2 de 3',t:'Qual método?',quiz:{q:'Você quer saber em qual passo do agendamento as clientes mais desistem. Por onde começar?',
 opts:[{t:'Analytics do site',ok:1,fb:'Os dados de uso mostram onde a queda acontece. Depois um teste com pessoas mostra por quê.'},
 {t:'Questionário perguntando onde desistiram',fb:'As pessoas não lembram com precisão. O comportamento registrado é mais confiável.'},
 {t:'Mapa de empatia',fb:'O mapa organiza o que você já descobriu; não mede onde as pessoas desistem.'}]}},
{kick:'Prática 3 de 3',t:'Persona confiável?',quiz:{q:'Qual destes detalhes não deveria estar na persona da Carla?',
 opts:[{t:'Marca pelo celular no intervalo do almoço.',fb:'Veio das entrevistas. Pode ficar.'},
 {t:'Adora gatos e pratica yoga.',ok:1,fb:'Se não veio da pesquisa e não muda nenhuma decisão de design, é enfeite. Tire.'},
 {t:'Desiste se precisar esperar resposta.',fb:'É um achado da pesquisa e muda o design. Fica.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Pesquisar antes de desenhar troca suposições por evidências.',
 'Miniprojeto: entreviste 3 clientes de um negócio real sobre como marcam um serviço. Monte uma persona e uma jornada com os pontos de dor.'],
 draw:(p)=>K.cards([{b:'Dizem e fazem',p:'combine métodos'},{b:'Perguntas abertas',p:'sobre fatos passados'},{b:'Afinidade',p:'notas viram padrões'},{b:'Persona e jornada',p:'só com dados reais'}].map(c=>({...c,hi:p===0})))}
]});
})();
