/* Aula UX/UI 1 — O que é UX e o que é UI
   Caso único: o Studio Lume, um studio de cílios fictício, lançou um site bonito em que quase ninguém conclui o agendamento. */
(function(){
const {K}=Aula;
const FUNIL=[{l:'Entraram no site',v:1},{l:'Viram os serviços',v:.72},{l:'Escolheram horário',v:.38},{l:'Confirmaram',v:.3}];
const HEU=[['Visibilidade do status do sistema','Mostrar onde a pessoa está e o que acabou de acontecer.'],['Correspondência com o mundo real','Usar as palavras da cliente, não as da empresa.'],['Controle e liberdade','Deixar voltar e desfazer sem castigo.'],['Consistência e padrões','O mesmo nome e o mesmo jeito para a mesma coisa.'],['Prevenção de erros','Evitar que o erro aconteça.'],['Reconhecer em vez de lembrar','Deixar as opções à vista.'],['Flexibilidade e eficiência','Atalhos para quem já conhece.'],['Estética e minimalismo','Só o que ajuda a tarefa.'],['Ajudar a reconhecer e corrigir erros','Dizer o problema e a saída.'],['Ajuda e documentação','Ajuda fácil de achar, quando precisar.']];
const ANTES={st:K.tx('Agendamento',{fs:17,fw:700})+K.box(70)+K.box(70)+K.btn('Próximo'),
 mr:K.tx('Escolha o serviço',{fs:17,fw:700})+K.tx('☐ VB-02 · 120 min')+K.tx('☐ MVB-03 · 150 min')+K.tx('☐ FX-01 · 90 min'),
 pe:K.tx('Sexta, 19/12',{fs:17,fw:700})+K.tx('10:00 · 11:00 · 14:00 · 16:00')+K.tx('Toque em um horário',{fs:13,c:'var(--mut)'})+K.btn('Confirmar')};
const DEPOIS={st:K.tx('Passo 2 de 3 · Horário',{fs:13,fw:700,c:'var(--c)'})+`<div style="display:flex;gap:4px">${K.box(6,{c:'var(--c)',s:'flex:1'})}${K.box(6,{c:'var(--c)',s:'flex:1'})}${K.box(6,{s:'flex:1'})}</div>`+K.box(70)+K.btn('Próximo'),
 mr:K.tx('Escolha o serviço',{fs:17,fw:700})+K.tx('☐ Volume Brasileiro · 2 h')+K.tx('☐ Mega Volume Brasileiro · 2 h 30')+K.tx('☐ Fox · 1 h 30'),
 pe:K.tx('Sexta, 19/12',{fs:17,fw:700})+K.tx('10:00 · <s style="color:var(--mut)">11:00</s> · 14:00 · <s style="color:var(--mut)">16:00</s>')+K.tx('Riscados já estão ocupados',{fs:13,c:'var(--mut)'})+K.btn('Confirmar')};
const LEIS=[{b:'Lei de Jakob',p:'as pessoas passam a maior parte do tempo em outros sites; siga os padrões que elas já conhecem'},{b:'Lei de Fitts',p:'alvo grande e perto é mais rápido de tocar'},{b:'Lei de Hick',p:'mais opções de uma vez deixam a decisão mais lenta'},{b:'Lei de Miller',p:'a memória de curto prazo guarda pouco; agrupe a informação'}];

Aula.def({id:'ux1',line:'ux',title:'O que é UX e o que é UI',
sources:[
 {t:'FutureLearn e Canva: Introdução ao Design de UX',u:'https://www.futurelearn.com/pt/courses/user-experience-design'},
 {t:'Google: Fundamentos do design da experiência do usuário (Coursera)',u:'https://www.coursera.org/learn/fundamentos-do-design-da-experiencia-do-usuario-ux'},
 {t:'NN/g: 10 Usability Heuristics for User Interface Design',u:'https://www.nngroup.com/articles/ten-usability-heuristics/'},
 {t:'NN/g: Usability 101',u:'https://www.nngroup.com/articles/usability-101-introduction-to-usability/'},
 {t:'Laws of UX, de Jon Yablonski',u:'https://lawsofux.com'},
 {t:'web.dev: Learn Accessibility',u:'https://web.dev/learn/accessibility'}],
screens:[
{kick:'Para começar',t:'O site bonito que não agenda',steps:[
 'O Studio Lume lançou um site novo: fotos lindas, cores da marca, tudo no lugar.',
 'Mas de cada 100 pessoas que entram, só 30 confirmam um horário. O resto desiste e chama no WhatsApp.',
 'A aparência estava ótima. O problema estava na experiência. Esta aula separa as duas coisas.'],
 draw:(p)=>p===0?K.phone(K.box(110,{c:'var(--s)'})+K.tx('Studio Lume',{fs:20,fw:700})+K.tx('Cílios com acabamento natural',{c:'var(--mut)'})+K.btn('Agendar agora'),{tag:'site do Lume · simulação'}):K.col(K.bars(FUNIL),`<p class="cap">valores ilustrativos</p>`)},
{kick:'Vocabulário',t:'UI, UX e design gráfico',steps:[
 '<b>UI</b> (interface do usuário) é o que a pessoa vê e toca: telas, botões, textos, cores.',
 '<b>UX</b> (experiência do usuário) é tudo o que ela vive para cumprir o objetivo: achar, entender, conseguir e sair satisfeita.',
 '<b>Design gráfico</b> comunica com imagem e tipografia, como um post. Os três se encostam, mas não são a mesma coisa.'],
 draw:(p)=>K.cards([{b:'UI',p:'aparência e componentes da tela',hi:p===0},{b:'UX',p:'a experiência inteira, antes, durante e depois da tela',hi:p===1},{b:'Design gráfico',p:'comunicação visual: posts, logos, peças',hi:p===2}])},
{kick:'Vocabulário',t:'A mesma tela, duas lentes',init:{l:'ui'},
 steps:[st=>st.l==='ui'?'Pela lente da <b>UI</b>: o botão tem a cor da marca, a fonte é legível, os espaços estão alinhados?':'Pela lente da <b>UX</b>: a cliente sabe quanto custa e quanto tempo leva? Consegue marcar em poucos passos? Recebe confirmação?',
  'Troque a lente e compare. Um site pode passar em uma e falhar na outra.'],
 on:(a,v,st)=>{if(a==='l')st.l=v},
 draw:(p,st)=>K.col(K.seg('l',[['ui','Lente UI'],['ux','Lente UX']],st.l),st.l==='ui'?K.cards([{b:'Cor',p:'segue a marca'},{b:'Tipografia',p:'legível no celular'},{b:'Alinhamento',p:'grid consistente'}]):K.cards([{b:'Entender',p:'preço e duração à vista?'},{b:'Conseguir',p:'quantos passos até marcar?'},{b:'Confiar',p:'confirmação clara no fim?'}]))},
{kick:'Processo',t:'Design centrado no usuário',steps:[
 'O trabalho de UX costuma seguir cinco etapas: <b>empatizar</b>, <b>definir</b>, <b>idear</b>, <b>prototipar</b> e <b>testar</b>.',
 'Empatizar e definir vêm antes de desenhar: primeiro entender quem usa e qual é o problema de verdade.',
 'Não é uma linha reta. O teste costuma mandar você de volta a uma etapa anterior, e isso é normal.'],
 draw:(p)=>K.col(K.flow([{b:'Empatizar',hi:p===1},{b:'Definir',hi:p===1},{b:'Idear'},{b:'Prototipar'},{b:'Testar',hi:p===2}]),p===2?`<p class="cap new">↺ o teste realimenta as etapas anteriores</p>`:'')},
{kick:'Usabilidade',t:'O que torna um site usável',steps:[
 '<b>Usabilidade</b> é o quanto uma interface é fácil de usar. A Nielsen Norman Group mede com cinco qualidades.',
 'No Lume, o problema principal era <b>erros</b>: clientes escolhiam horários já ocupados e só descobriam no fim.'],
 draw:(p)=>K.cards([{b:'Aprendizado',p:'dá para usar na primeira vez?'},{b:'Eficiência',p:'é rápido depois de aprender?'},{b:'Memorização',p:'lembra depois de um tempo?'},{b:'Erros',p:'quantos, quão graves, dá para sair?',hi:p===1,n:p===1},{b:'Satisfação',p:'é agradável de usar?'}])},
{kick:'Heurísticas',t:'As 10 heurísticas de Nielsen',steps:[
 '<b>Heurísticas</b> são regras práticas para avaliar uma interface. As 10 de Jakob Nielsen são as mais usadas.',
 'Avaliar com heurísticas troca “não gostei” por “este passo fere a prevenção de erros”. Isso vira tarefa que dá para corrigir.'],
 draw:(p)=>`<div style="zoom:.82">${K.chips(HEU.map((h,i)=>(i+1)+'. '+h[0]),{hi:p===1?[4]:[]})}</div>`},
{kick:'Heurísticas',t:'Três heurísticas no agendamento do Lume',init:{h:'st'},
 steps:[st=>st.h==='st'?'<b>Visibilidade do status</b>: sem indicador, a cliente não sabe quanto falta. Com “Passo 2 de 3”, ela sabe.':st.h==='mr'?'<b>Mundo real</b>: “VB-02” é o código interno. A cliente procura “Volume Brasileiro”.':'<b>Prevenção de erros</b>: em vez de avisar no fim que o horário está ocupado, mostre antes quais já foram tomados.',
  'Troque a heurística e compare antes e depois.'],
 on:(a,v,st)=>{if(a==='h')st.h=v},
 draw:(p,st)=>K.col(K.seg('h',[['st','Status'],['mr','Mundo real'],['pe','Prevenção de erros']],st.h),`<div class="flow">${K.phone(ANTES[st.h],{tag:'antes',w:230})}${K.phone(DEPOIS[st.h],{tag:'depois',w:230,hi:1})}</div>`)},
{kick:'Leis de UX',t:'Quatro leis que você vai usar sempre',steps:[
 '<b>Jakob</b>: siga os padrões que as pessoas já conhecem. Por isso o logo leva ao início.',
 '<b>Fitts</b>: o botão “Confirmar” do Lume fica largo e embaixo, perto do polegar.',
 '<b>Hick</b>: doze serviços numa lista só travam a escolha.',
 '<b>Miller</b>: telefone em blocos, 21 98765-4321, é mais fácil de conferir.'],
 draw:(p)=>K.cards(LEIS.map((l,i)=>({...l,hi:p===i})))},
{kick:'Leis de UX',t:'Hick na prática: agrupar ajuda a escolher',init:{g:'0'},
 steps:[st=>st.g==='0'?'Doze serviços soltos: a cliente precisa ler todos para achar o que quer.':'Os mesmos doze, em três grupos: ela escolhe o grupo e depois lê só quatro.',
  'Mesmo conteúdo, decisão mais leve. Agrupar também aplica a Lei de Miller.'],
 on:(a,v,st)=>{if(a==='g')st.g=v},
 draw:(p,st)=>{const S=['Fox','Volume Brasileiro','Mega Volume','Fio a fio','Manutenção 15 dias','Manutenção 21 dias','Remoção','Lash lifting','Design de sobrancelha','Henna','Brow lamination','Tintura de cílios'];
  return K.col(K.seg('g',[['0','Lista única'],['1','Em grupos']],st.g),st.g==='0'?K.chips(S):K.cards([{b:'Extensão',p:S.slice(0,4).join(' · ')},{b:'Manutenção',p:S.slice(4,7).join(' · ')},{b:'Sobrancelha e lifting',p:S.slice(7).join(' · ')}].map(c=>({...c,n:1}))))}},
{kick:'Acessibilidade',t:'Acessibilidade desde o primeiro rascunho',steps:[
 'Projetar para quem enxerga pouco, usa leitor de tela ou só o teclado melhora o site para todo mundo.',
 'Quatro cuidados de base: contraste suficiente, alvos de toque grandes, texto alternativo nas imagens e nunca depender só da cor.',
 'Corrigir isso no fim custa caro. No rascunho, custa quase nada.'],
 draw:(p)=>K.cards([{b:'Contraste',p:'texto legível sobre o fundo',hi:p===1},{b:'Alvos de toque',p:'botões grandes o bastante para o dedo',hi:p===1},{b:'Texto alternativo',p:'imagens descritas para leitores de tela',hi:p===1},{b:'Não só cor',p:'erro com ícone e texto, não só vermelho',hi:p===1}])},
{kick:'Prática 1 de 3',t:'UX ou UI?',quiz:{q:'A cliente não sabe se o agendamento foi confirmado depois de tocar em “Confirmar”. Esse problema é principalmente de…',
 opts:[{t:'UI: a cor do botão está fraca.',fb:'A cor pode até ajudar, mas o problema é a falta de retorno ao fim da tarefa.'},
 {t:'UX: falta retorno sobre o resultado da ação.',ok:1,fb:'É experiência: ela não sabe se conseguiu. Também fere a heurística de visibilidade do status.'},
 {t:'Design gráfico: falta uma imagem.',fb:'Imagem não diz se o horário foi marcado.'}]}},
{kick:'Prática 2 de 3',t:'Qual heurística?',quiz:{q:'O formulário só avisa que o telefone está errado depois de enviar, com a mensagem “Erro 422”. Que heurística está mais ferida?',
 opts:[{t:'Ajudar a reconhecer e corrigir erros',ok:1,fb:'A mensagem não diz o problema nem a saída. Melhor: “Falta o DDD. Exemplo: 21 98765-4321.”'},
 {t:'Estética e minimalismo',fb:'A tela pode ser limpa e ainda assim deixar a pessoa sem saída.'},
 {t:'Flexibilidade e eficiência',fb:'Essa heurística fala de atalhos para quem já usa muito.'}]}},
{kick:'Prática 3 de 3',t:'Qual lei?',quiz:{q:'No celular, o botão “Confirmar” é um link pequeno no topo da tela. Mover para baixo e deixá-lo largo aplica qual lei?',
 opts:[{t:'Lei de Miller',fb:'Miller fala da memória de curto prazo.'},
 {t:'Lei de Hick',fb:'Hick fala do número de opções.'},
 {t:'Lei de Fitts',ok:1,fb:'Alvo maior e mais perto do polegar é mais rápido e mais fácil de acertar.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'UI é a tela; UX é a experiência inteira. Um site bonito ainda pode falhar na tarefa.',
 'Miniprojeto: avalie um site do seu portfólio com as 10 heurísticas. Liste 5 problemas, a heurística de cada um e o que mudaria primeiro.'],
 draw:(p)=>K.cards([{b:'UX ≠ UI',p:'experiência e aparência'},{b:'Processo',p:'empatizar antes de desenhar'},{b:'Heurísticas',p:'critério em vez de gosto'},{b:'Leis de UX',p:'Jakob, Fitts, Hick, Miller'}].map(c=>({...c,hi:p===0})))}
]});
})();
