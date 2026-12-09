/* Aula Eng 05 — Ferramentas e agentes (aprofundamento da aula IA 4)
   Caso único: o agente dos 50 salões escolhe a ferramenta errada e passa argumentos ruins. */
(function(){
const {K}=Aula;
const bad=`{"name": "busca",
 "description": "busca coisas",
 "input_schema": {"type": "object",
   "properties": {"q": {"type": "string"}}}}`;
const good=`{"name": "ver_horarios_livres",
 "description": "Lista horários livres de um salão numa data.
   Use antes de propor ou remarcar. Não cria nem altera nada.",
 "input_schema": {
   "type": "object",
   "properties": {
     "salao_id": {"type": "integer",
                  "description": "Ex.: 12"},
     "data": {"type": "string",
              "description": "AAAA-MM-DD, hoje ou depois"}},
   "required": ["salao_id", "data"]}}`;

Aula.def({id:'eng6',line:'eng',title:'Ferramentas e agentes',
sources:[
 {t:'Anthropic: Building effective agents',u:'https://www.anthropic.com/engineering/building-effective-agents'},
 {t:'Model Context Protocol',u:'https://modelcontextprotocol.io/'},
 {t:'Agent2Agent Protocol',u:'https://a2a-protocol.org/'},
 {t:'Microsoft: AI Agents for Beginners (tem versão em português)',u:'https://github.com/microsoft/ai-agents-for-beginners'},
 {t:'Agent Engineer, de Addy Osmani',u:'https://addyosmani.com/agents/'},
 {t:'roadmap-engenharia-ia, de Felipe Bossolani',u:'https://github.com/felipebossolani/roadmap-engenharia-ia'}],
screens:[
{kick:'Para começar',t:'A ferramenta errada',steps:[
 'A cliente pede para remarcar. O agente chama “busca” com o texto inteiro da mensagem e recebe 200 linhas sem sentido.',
 'O modelo não é o culpado. A ferramenta tinha nome vago, descrição de três palavras e um parâmetro genérico.',
 'Para o modelo, a descrição da ferramenta é a única documentação que existe.'],
 draw:(p)=>p===0?K.table(['volta','ferramenta','argumento'],[['1','busca','“oi quero remarcar meu horário de sábado…”'],['2','busca','“remarcar”']]):K.term(K.py(bad),{tag:'ferramenta mal descrita'}).replace('class="term"','class="term code"')},
{kick:'Ferramentas',t:'Escreva para um colega novo',steps:[
 'Nome específico. Descrição que diz o que faz, quando usar e o que não faz. Parâmetros com tipo, formato e exemplo.',
 'O mesmo teste do colega novo da aula de prompts: se ele teria dúvida, o modelo também tem.'],
 draw:(p)=>`<div class="tight" style="width:min(780px,100%)">${K.term(K.py(good),{tag:'ferramenta bem descrita'}).replace('class="term"','class="term code"')}</div>`},
{kick:'Ferramentas',t:'O que a ferramenta devolve',steps:[
 'Devolva só o necessário, em formato legível: 3 horários, não a agenda inteira do mês.',
 'Erros devem ensinar. “Erro 400” não ajuda; “data no passado, use uma data a partir de hoje no formato AAAA-MM-DD” deixa o modelo corrigir sozinho.'],
 draw:(p)=>K.split(K.pane('Ruim',`<p style="margin:0;font-family:ui-monospace,monospace">${p===0?'[{...}, {...}, … 200 itens]':'Erro 400'}</p>`,{}),K.pane('Bom',`<p style="margin:0;font-family:ui-monospace,monospace">${p===0?'19/12: 10h, 14h30, 16h':'data no passado: use AAAA-MM-DD a partir de hoje'}</p>`,{hi:1,n:1}))},
{kick:'Workflows',t:'Workflow com pequenos agentes dentro',steps:[
 'Em produção, o mais comum é um esqueleto fixo em código com etapas de modelo, e um agente só onde os passos variam.',
 'Exemplo: classificar a mensagem é um passo fixo. Remarcar, que pode exigir várias consultas, é um agente pequeno com 3 ferramentas.'],
 draw:(p)=>K.flow([{b:'Classificar',s:'passo fixo'},{b:'Remarcar',s:'agente com 3 ferramentas',hi:p===1},{b:'Confirmar',s:'passo fixo'},{b:'Registrar',s:'passo fixo'}])},
{kick:'Memória',t:'Tipos de memória',steps:[
 '<b>Semântica</b>: fatos. “Ana prefere atendimento pela manhã.”',
 '<b>Episódica</b>: o que aconteceu. “Em 12/11 a Ana remarcou por causa de chuva.”',
 '<b>Procedimental</b>: como fazer. “Neste salão, remarcação exige 24 h de antecedência.”'],
 draw:(p)=>K.cards([{b:'Semântica',p:'fatos sobre o mundo e as pessoas',hi:p===0},{b:'Episódica',p:'eventos passados',hi:p===1},{b:'Procedimental',p:'regras e jeitos de fazer',hi:p===2}])},
{kick:'Memória',t:'O que guardar, e por quanto tempo',steps:[
 'Guarde o que muda decisões futuras. Não guarde cada mensagem.',
 'Dados pessoais exigem cuidado: guarde o mínimo, com prazo para apagar, e respeite a LGPD.'],
 draw:(p)=>K.cards([{b:'Guardar',p:'preferências e decisões explícitas',hi:p===0},{b:'Não guardar',p:'conversa inteira, dados sensíveis sem motivo',hi:p===1},{b:'Expirar',p:'prazo para apagar',hi:p===1}])},
{kick:'MCP',t:'As peças do MCP',steps:[
 'O <b>host</b> é o app de IA. Dentro dele, um <b>cliente MCP</b> conversa com cada <b>servidor MCP</b>.',
 'Servidores podem rodar na sua máquina, ligados pela entrada e saída do processo (stdio), ou remotos, por HTTP.',
 'Servidores remotos usam autorização (OAuth) para saber quem está acessando e o que pode fazer.'],
 draw:(p)=>K.flow([{b:'Host',s:'app de IA'},{b:'Cliente MCP',hi:p===0},{b:p===1?'stdio · HTTP':'protocolo',s:p===2?'+ OAuth':'',hi:p>=1},{b:'Servidor MCP',s:'agenda dos salões',hi:p===0}])},
{kick:'A2A',t:'Agente conversando com agente',steps:[
 'O MCP liga um agente a ferramentas e dados. O <b>A2A</b> (Agent2Agent) liga um agente a outro agente, de outro sistema.',
 'Cada agente publica um <b>Agent Card</b>: o que sabe fazer e como ser chamado. O outro agente envia tarefas e acompanha o andamento.',
 'Exemplo: o agente do salão pede a um agente de pagamentos de outra empresa para gerar a cobrança do sinal.'],
 draw:(p)=>K.flow([{b:'Agente do salão'},{b:'A2A',s:'tarefa + andamento',hi:p>=1},{b:'Agente de pagamentos',s:'outra empresa',hi:p===2,n:p===2},{b:'MCP',s:'ferramentas próprias',dim:p<1}])},
{kick:'Controle',t:'Humano no loop, em três formas',steps:[
 '<b>Aprovar antes</b>: o agente propõe e espera um sim. Para cobrar, cancelar ou enviar em massa.',
 '<b>Revisar depois</b>: a ação acontece e alguém confere uma amostra. Para ações fáceis de desfazer.',
 '<b>Escalar</b>: quando o agente está inseguro ou a cliente está irritada, passa para uma pessoa. Para isso, o estado precisa ficar salvo e retomável.'],
 draw:(p)=>K.cards([{ic:K.icon('check'),b:'Aprovar antes',p:'ações irreversíveis',hi:p===0},{ic:K.icon('eye'),b:'Revisar depois',p:'amostras, ações reversíveis',hi:p===1},{ic:K.icon('user'),b:'Escalar',p:'incerteza ou conflito',hi:p===2}])},
{kick:'Controle',t:'Limites e orçamento',steps:[
 'Todo agente precisa de tetos: número de voltas, tempo total e custo por tarefa.',
 'E de um botão de desligar: se algo sair do controle às 3 da manhã, dá para parar todos os agentes sem mexer em código.'],
 draw:(p)=>K.cards([{b:'Voltas',p:'máx. 10 por tarefa'},{b:'Tempo',p:'máx. 2 minutos'},{b:'Custo',p:'máx. por tarefa'},{b:'Desligar',p:'um interruptor geral',hi:p===1,n:p===1}])},
{kick:'Controle',t:'Enxergar o que o agente fez',steps:[
 'Registre cada volta: o que o modelo recebeu, qual ferramenta pediu, com quais argumentos e o que voltou.',
 'Esse registro, o <b>trace</b>, é como você descobre por que o agente fez algo estranho. Mais sobre isso na aula de avaliação.'],
 draw:(p)=>K.table(['volta','ferramenta','argumentos','tempo'],[['1','buscar_agendamento','cliente=Ana','0,4 s'],['2','ver_horarios_livres','salao 12, 19/12','0,3 s'],['3','remarcar','id 87 → 19/12 10h','0,5 s']],{hiRows:p===1?[1]:[]})},
{kick:'Prática 1 de 4',t:'Melhore a ferramenta',quiz:{q:'O agente chama a ferramenta “agenda” com datas em formatos variados. O que resolve melhor?',
 opts:[{t:'Pedir no prompt de sistema para usar sempre o mesmo formato.',fb:'Ajuda pouco. A informação precisa estar onde o modelo olha ao montar a chamada: na ferramenta.'},
 {t:'Descrever o parâmetro com formato e exemplo, e devolver erro explicativo quando vier errado.',ok:1,fb:'A descrição orienta a chamada e o erro ensina a corrigir na volta seguinte.'},
 {t:'Aceitar qualquer formato e adivinhar.',fb:'Adivinhar data é como agendar no dia errado.'}]}},
{kick:'Prática 2 de 4',t:'MCP ou A2A?',quiz:{q:'Seu agente precisa delegar uma tarefa a um agente de outra empresa, que tem suas próprias ferramentas. Qual protocolo combina?',
 opts:[{t:'MCP',fb:'MCP conecta um agente a ferramentas e dados. Aqui você fala com outro agente.'},
 {t:'A2A',ok:1,fb:'A2A é feito para agentes conversarem entre si, com Agent Card e acompanhamento de tarefas.'},
 {t:'HTTP sem protocolo nenhum.',fb:'Funcionaria com muito código próprio. A2A padroniza isso.'}]}},
{kick:'Prática 3 de 4',t:'Que tipo de memória?',quiz:{q:'“Neste salão, cancelamentos com menos de 24 h cobram sinal.” Que tipo de memória é essa?',
 opts:[{t:'Episódica',fb:'Episódica é algo que aconteceu numa data.'},
 {t:'Procedimental',ok:1,fb:'É uma regra de como agir. Memória procedimental.'},
 {t:'Semântica',fb:'Semântica é fato sobre alguém ou algo. Aqui é uma regra de procedimento.'}]}},
{kick:'Prática 4 de 4',t:'Aprovar antes ou depois?',quiz:{q:'O agente vai cobrar o sinal de R$ 50 no cartão da cliente. Qual forma de humano no loop?',
 opts:[{t:'Revisar depois, por amostragem.',fb:'Cobrança é difícil de desfazer e mexe com dinheiro da cliente.'},
 {t:'Aprovar antes.',ok:1,fb:'Ações financeiras e irreversíveis pedem um sim de uma pessoa antes.'},
 {t:'Nenhuma, o agente é confiável.',fb:'Confiável hoje não protege de uma prompt injection amanhã.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Ferramentas bem descritas valem mais que um prompt longo.',
 'Exercício: reescreva as descrições das ferramentas do seu projeto como se fossem para um colega no primeiro dia.'],
 draw:(p)=>K.cards([{b:'Ferramenta = documentação',p:'nome, quando usar, formato'},{b:'Erros que ensinam',p:'o modelo se corrige'},{b:'MCP e A2A',p:'ferramentas e outros agentes'},{b:'Limites e trace',p:'tetos, desligar, registro'}].map(c=>({...c,hi:p===0})))}
]});
})();
