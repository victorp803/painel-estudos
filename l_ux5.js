/* Aula UX/UI 5 — Protótipo, teste e design system
   Caso único: o agendamento do Studio Lume (fictício) é testado com 5 clientes, corrigido e organizado num design system pequeno. */
(function(){
const {K}=Aula;
/* Nielsen e Landauer: problemas encontrados = 1 − (1 − L)^n, com L = 31% em média */
const L=.31,found=n=>1-(1-L)**n;
const pc=v=>Math.round(v*100)+'%';
const ACH=[['Botão Confirmar abaixo da dobra','4 de 5','alta'],['Não entende “sinal”','3 de 5','média'],['Horário ocupado só avisa no fim','2 de 5','alta'],['Ícone de voltar pequeno','1 de 5','baixa']];
const TOK=[['cor-destaque','#6a46c9','botão principal, links'],['cor-texto','#1f2328','texto do corpo'],['texto-corpo','16 px / 1,5','parágrafos'],['espaco-2','16 px','entre itens de um grupo'],['raio-botao','12 px','todos os botões']];

Aula.def({id:'ux5',line:'ux',title:'Protótipo, teste e design system',
sources:[
 {t:'NN/g: Why You Only Need to Test with 5 Users',u:'https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/'},
 {t:'NN/g: Thinking Aloud, the #1 Usability Tool',u:'https://www.nngroup.com/articles/thinking-aloud-the-1-usability-tool/'},
 {t:'Figma: Introduction to design systems',u:'https://help.figma.com/hc/en-us/sections/14548397990423-Introduction-to-design-systems'},
 {t:'Figma Design for beginners (curso oficial)',u:'https://help.figma.com/hc/en-us/articles/30848209492887'},
 {t:'Material Design 3: começar',u:'https://m3.material.io/get-started'},
 {t:'Google UX Design Professional Certificate (Coursera)',u:'https://www.coursera.org/professional-certificates/google-ux-design'}],
screens:[
{kick:'Para começar',t:'Perfeito para quem desenhou',steps:[
 'A equipe do Lume achou o protótipo ótimo. Todos sabiam onde estava cada coisa, afinal tinham desenhado.',
 'A primeira cliente a testar rolou a tela de horários três vezes procurando o botão “Confirmar”. Estava abaixo da dobra.',
 'Quem desenha não consegue ver com olhos de primeira vez. Por isso se testa com outras pessoas.'],
 draw:(p)=>K.phone(K.tx('Sexta, 19/12',{fs:17,fw:700})+K.tx('10:00 · 14:00 · 16:00')+K.box(60)+K.box(60)+(p>=1?`<div class="new" style="border-top:2px dashed var(--c);padding-top:6px">${K.tx('dobra da tela ↓',{fs:12,c:'var(--c)'})}</div>`:'')+K.btn('Confirmar',{s:p>=1?'opacity:.35':''}),{tag:'protótipo · simulação',w:240})},
{kick:'Protótipo',t:'Protótipo navegável',steps:[
 'Um <b>protótipo</b> liga as telas para que a pessoa toque e navegue como se fosse o site real.',
 'No Figma, você liga um botão a outro frame e escolhe a interação: ao tocar, navegar para a tela seguinte.',
 'Só precisa funcionar o caminho do teste. Não é preciso ligar o site inteiro.'],
 draw:(p)=>K.flow([{b:'Serviço',s:'toque em “Escolher horário”'},{b:'Horário',s:'toque em “Continuar”',hi:p===1},{b:'Seus dados',s:'toque em “Confirmar”'},{b:'Confirmado',hi:p===2}])},
{kick:'Teste',t:'Como funciona um teste de usabilidade',steps:[
 'A pessoa recebe uma tarefa realista e tenta cumprir sozinha, <b>pensando em voz alta</b>.',
 'Quem modera observa e anota. Não explica, não ajuda, não defende o design. Se ela travar, pergunte “o que você esperava ver aqui?”.'],
 draw:(p)=>K.cards([{b:'Tarefa',p:'realista, sem dar o caminho'},{b:'Pensar em voz alta',p:'ela diz o que procura e o que espera',hi:p===0},{b:'Moderação',p:'observar sem ajudar',hi:p===1},{b:'Registro',p:'onde travou, quanto tempo, o que disse'}])},
{kick:'Teste',t:'Escrever a tarefa',init:{t:'r'},
 steps:[st=>st.t==='r'?'“Clique em Agendar e escolha Volume Brasileiro” entrega o caminho e as palavras da tela. O teste vira um ditado.':'“Você quer fazer volume brasileiro na sexta depois das 18h. Marque pelo site.” Dá o objetivo e deixa ela achar o caminho.',
  'Boa tarefa: objetivo concreto, contexto real, nenhum nome de botão.'],
 on:(a,v,st)=>{if(a==='t')st.t=v},
 draw:(p,st)=>K.col(K.seg('t',[['r','Ruim'],['b','Boa']],st.t),K.pane(st.t==='r'?'Entrega o caminho':'Dá o objetivo',`<p style="margin:0;font-size:18px">${st.t==='r'?'“Clique em Agendar e escolha Volume Brasileiro.”':'“Você quer fazer volume brasileiro na sexta depois das 18h. Marque pelo site.”'}</p>`,{hi:st.t==='b',n:1}))},
{kick:'Teste',t:'Por que 5 pessoas bastam',init:{n:'5'},
 steps:[st=>`Pela pesquisa de Nielsen e Landauer, cada pessoa revela em média 31% dos problemas. Com ${st.n} ${st.n==='1'?'pessoa':'pessoas'}, cerca de <b>${pc(found(+st.n))}</b>.`,
  'Depois de 5, cada pessoa nova repete o que você já viu. Melhor: testar com 5, corrigir e testar de novo com outras 5.'],
 on:(a,v,st)=>{if(a==='n')st.n=v},
 draw:(p,st)=>K.col(K.seg('n',[['1','1'],['3','3'],['5','5'],['10','10']],st.n),K.bars([1,3,5,10].map(n=>({l:n+(n===1?' pessoa':' pessoas'),v:found(n)})),{max:1,top:false,fmt:pc}),`<p class="cap">fórmula 1 − (1 − 0,31)ⁿ · média de vários estudos, não uma garantia</p>`)},
{kick:'Achados',t:'Registrar o que aconteceu',steps:[
 'Depois dos 5 testes, liste cada problema, quantas pessoas tropeçaram nele e a gravidade.',
 '<b>Gravidade</b> alta: impede a tarefa ou leva a erro caro. Baixa: incomoda, mas ela consegue.'],
 draw:(p)=>K.table(['problema','quantas','gravidade'],ACH,{hiRows:p===1?[0,2]:[]})},
{kick:'Achados',t:'Priorizar e corrigir',steps:[
 'Comece pelo que é grave <b>e</b> frequente. No Lume: o botão escondido e o horário ocupado avisado tarde.',
 'Corrija, teste de novo com outras pessoas e repita. Cada rodada é curta.'],
 draw:(p)=>p===0?K.table(['problema','quantas','gravidade'],ACH.slice(0,3),{hiRows:[0,2]}):K.flow([{b:'Testar',s:'5 pessoas'},{b:'Priorizar',s:'grave e frequente'},{b:'Corrigir'},{b:'Testar de novo',s:'outras 5',hi:1,n:1}])},
{kick:'Design system',t:'O que é um design system',steps:[
 'Um <b>design system</b> é o conjunto de decisões que se repetem, guardadas num lugar só.',
 'Ele tem camadas: <b>tokens</b> (cor, tipo, espaço), <b>componentes</b> (botão, campo, cartão), <b>padrões</b> (formulário, lista de horários) e documentação.',
 'Para um projeto pequeno, uma página no Figma com tokens e 5 componentes já resolve.'],
 draw:(p)=>K.flow([{b:'Tokens',s:'cor, tipo, espaço',hi:p===1},{b:'Componentes',s:'botão, campo, cartão',hi:p===1},{b:'Padrões',s:'formulário, horários',hi:p===1},{b:'Documentação',s:'quando usar',hi:p===2}])},
{kick:'Design system',t:'Tokens: decisões com nome',steps:[
 '<b>Token</b> é um valor com nome e uso: em vez de “#6a46c9”, “cor-destaque”.',
 'Mude o token e tudo o que o usa muda junto, no Figma e no código. O nome também diz para que serve.'],
 draw:(p)=>K.table(['token','valor','uso'],TOK,{hiRows:p===1?[0]:[]})},
{kick:'Entrega',t:'Entrega para desenvolvimento',steps:[
 'Quem vai programar precisa de mais que telas bonitas: medidas, tokens, todos os estados e o comportamento no celular e no computador.',
 'Anote o que não aparece na imagem: o que acontece se o horário for ocupado, o texto de cada erro, o tempo de carregamento.'],
 draw:(p)=>K.cards([{b:'Medidas e tokens',p:'nada de valor solto'},{b:'Estados',p:'padrão, foco, erro, vazio'},{b:'Responsivo',p:'celular e computador'},{b:'Comportamento',p:'o que acontece quando…',hi:p===1}])},
{kick:'Portfólio',t:'Estudo de caso',steps:[
 'O estudo de caso conta o processo, não só mostra telas. Quem contrata quer ver como você pensa.',
 'Estrutura simples: problema, sua participação, pesquisa, decisões, telas, teste e resultado.'],
 draw:(p)=>K.flow([{b:'Problema'},{b:'Pesquisa'},{b:'Decisões',hi:p===1},{b:'Telas'},{b:'Teste',hi:p===1},{b:'Resultado'}])},
{kick:'Prática 1 de 3',t:'Quantas pessoas?',quiz:{q:'Você tem orçamento para 10 testes. Qual é o melhor uso?',
 opts:[{t:'10 pessoas de uma vez.',fb:`Com 10 você acha cerca de ${pc(found(10))}, mas depois de 5 quase tudo se repete e você não confere se as correções funcionaram.`},
 {t:'5 pessoas, corrigir, depois outras 5.',ok:1,fb:`A primeira rodada acha cerca de ${pc(found(5))} dos problemas; a segunda confere as correções e acha o que estava escondido atrás deles.`},
 {t:'1 pessoa por semana, sem mudar nada.',fb:'Sem corrigir entre as rodadas, você vê os mesmos problemas de novo.'}]}},
{kick:'Prática 2 de 3',t:'Tarefa de teste',quiz:{q:'Qual tarefa é melhor para um teste de usabilidade?',
 opts:[{t:'“Toque no botão roxo de Agendar.”',fb:'Dá o caminho e o nome do botão. Você não descobre se ela acharia sozinha.'},
 {t:'“Sua manutenção vence semana que vem. Marque um horário que caiba depois do trabalho.”',ok:1,fb:'Objetivo real, com contexto, sem nomes de botão.'},
 {t:'“O que você achou das cores?”',fb:'É pergunta de opinião, não tarefa. Teste de usabilidade observa o que a pessoa faz.'}]}},
{kick:'Prática 3 de 3',t:'Por que tokens?',quiz:{q:'A marca do Lume mudou o roxo. Com tokens, o que acontece?',
 opts:[{t:'Troca o valor de “cor-destaque” e todas as telas e o código seguem.',ok:1,fb:'Uma decisão, um lugar. É o maior ganho de um design system.'},
 {t:'Procura o roxo antigo tela por tela.',fb:'É o que acontece sem tokens: lento e sempre sobra algum.'},
 {t:'Nada; tokens só servem para o código.',fb:'Tokens ligam o Figma e o código à mesma decisão.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Teste cedo com 5 pessoas, corrija o que é grave e frequente, teste de novo. Guarde as decisões em tokens e componentes.',
 'Miniprojeto: teste o protótipo do agendamento com 5 pessoas, corrija os 3 maiores problemas e publique um estudo de caso no seu portfólio.'],
 draw:(p)=>K.cards([{b:'Protótipo',p:'só o caminho do teste'},{b:'5 pessoas',p:'e depois mais 5'},{b:'Prioridade',p:'grave e frequente'},{b:'Design system',p:'tokens e componentes'}].map(c=>({...c,hi:p===0})))}
]});
})();
