/* Aula Eng 00 — Fundamentos de backend
   Caso único: o atendente do Salão Aurora (aula IA 3) passa a atender 50 salões e trava numa sexta à noite. */
(function(){
const {K}=Aula;
const lat=[0.8,1.1,0.9,1.4,1.0,1.2,0.9,3.8,1.1,1.0,1.3,0.9,8.5,1.2,1.0,0.9,1.1,1.6,1.0,1.2];
const p50=K.pct(lat,.5),p95=K.pct(lat,.95);
const f=v=>v.toFixed(1).replace('.',',')+' s';
const req=`POST /mensagens HTTP/1.1
Host: api.salaoaurora.com.br
Content-Type: application/json
Authorization: Bearer ••••••

{"salao_id": 12, "cliente": "Ana", "texto": "Vocês abrem domingo?"}`;
const res=`HTTP/1.1 200 OK
Content-Type: application/json

{"resposta": "Não abrimos no domingo. Funcionamos de terça a sábado."}`;
const hl=s=>K.esc(s).replace(/^(POST|HTTP\/1\.1)/gm,'<span class="k">$1</span>').replace(/(&quot;[^&]*?&quot;)/g,'<span class="s">$1</span>');

Aula.def({id:'eng1',line:'eng',title:'Fundamentos de backend',
sources:[
 {t:'MDN: visão geral do HTTP',u:'https://developer.mozilla.org/pt-BR/docs/Web/HTTP'},
 {t:'MDN: códigos de status HTTP',u:'https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Status'},
 {t:'The System Design Primer',u:'https://github.com/donnemartin/system-design-primer'},
 {t:'Designing Data-Intensive Applications, de Martin Kleppmann',u:'https://dataintensive.net/'},
 {t:'Documentação do PostgreSQL',u:'https://www.postgresql.org/docs/'},
 {t:'roadmap-engenharia-ia, de Felipe Bossolani',u:'https://github.com/felipebossolani/roadmap-engenharia-ia'}],
screens:[
{kick:'Para começar',t:'Sexta à noite, tudo travado',steps:[
 'O atendente da aula de Engenharia de IA deu certo. Agora atende 50 salões.',
 'Sexta, 20h: as respostas levam 40 segundos, algumas nem chegam. As clientes desistem.',
 'O modelo estava funcionando. Quem travou foi o resto do sistema: o <b>backend</b>.'],
 draw:(p)=>K.flow([{b:'50 salões',s:'mensagens chegando'},{b:'Seu servidor',s:p>=1?'fila de espera, erros':'recebe e responde',hi:p>=1,n:p===1},{b:'Modelo',s:'ok',dim:p===2}])},
{kick:'A virada',t:'Feature de IA cai como qualquer outra',steps:[
 'Os motivos de sempre: tempo de espera esgotado, fila entupida, banco lento, limite de uso estourado.',
 'Antes de otimizar o prompt, a base precisa aguentar. Esta aula cobre essa base.'],
 draw:(p)=>K.cards([{b:'Timeout',p:'ninguém espera para sempre'},{b:'Fila',p:'picos de mensagens'},{b:'Banco',p:'consultas lentas'},{b:'Limites',p:'o provedor recusa o excesso'}].map(c=>({...c,hi:p===0})))},
{kick:'HTTP',t:'Pedido e resposta',steps:[
 'Na web, programas conversam por <b>HTTP</b>. Um pedido tem método, endereço, cabeçalhos e corpo.',
 'A resposta traz um código de status, cabeçalhos e corpo. Aqui, o corpo é JSON.'],
 draw:(p)=>`<div class="col tight">${K.term(hl(req),{tag:'pedido · simulação'})}${p>=1?K.term(hl(res),{tag:'resposta · simulação'}):''}</div>`},
{kick:'HTTP',t:'Códigos de status que você vai ver',steps:[
 'A família 2xx diz que deu certo. 4xx, que o pedido tem problema. 5xx, que o servidor falhou.',
 'Dois merecem atenção especial com modelos: <b>429</b>, quando você passou do limite de uso, e <b>503</b>, quando o serviço está sobrecarregado.'],
 draw:(p)=>K.table(['código','significa','o que fazer'],[['200','deu certo','seguir'],['400','pedido mal formado','corrigir o pedido'],['401','sem autorização','conferir a chave'],['429','limite de uso excedido','esperar e tentar de novo'],['500','erro no servidor','registrar e tentar de novo'],['503','serviço sobrecarregado','esperar e tentar de novo']],{hiRows:p===1?[3,5]:[]})},
{kick:'Resiliência',t:'Timeout: quanto esperar',steps:[
 'Toda chamada externa precisa de um <b>timeout</b>: o tempo máximo de espera. Sem ele, um pedido travado prende o servidor.',
 'Para modelos, respostas longas demoram. Use streaming para a cliente ver o texto chegando e um timeout que caiba no pior caso aceitável.'],
 draw:(p)=>K.flow([{b:'Pedido',s:'0 s'},{b:'Esperando',s:'resposta do modelo',hi:p===0},{b:'Timeout',s:'30 s: desiste e avisa',hi:1}])},
{kick:'Resiliência',t:'Tentar de novo, sem piorar',steps:[
 'Com 429 ou 503, vale tentar de novo. Mas se todos tentarem ao mesmo tempo, a sobrecarga continua.',
 '<b>Backoff exponencial</b>: espere 1 s, depois 2, 4, 8. Some um pequeno sorteio (jitter) para os pedidos não voltarem juntos.',
 'Só repita o que é seguro repetir. Agendar duas vezes o mesmo horário é pior que falhar: use uma chave de idempotência.'],
 draw:(p)=>p<2?K.col(K.chips(['tentativa 1','espera 1 s','tentativa 2','espera 2 s','tentativa 3','espera 4 s','tentativa 4'],{hi:p===1?[1,3,5]:[]}),`<p class="cap">${p===1?'+ jitter: alguns décimos de segundo aleatórios':'tentativas sem espera viram mais carga'}</p>`)
  :K.split(K.pane('Seguro repetir',K.ul(['consultar horários','ler o cardápio de serviços']),{}),K.pane('Cuidado ao repetir',K.ul(['criar agendamento','cobrar sinal','enviar mensagem']),{hi:1,n:1}))},
{kick:'Dados',t:'O banco de dados do atendente',steps:[
 'Conversas, agendamentos e salões ficam num banco relacional, como o PostgreSQL. É o SQL da linha Dados.',
 'Uma <b>transação</b> agrupa operações: ou todas acontecem, ou nenhuma. Remarcar libera um horário e ocupa outro, juntos.'],
 draw:(p)=>p===0?K.cards([{ic:K.icon('db'),b:'salões',p:'50 linhas'},{ic:K.icon('db'),b:'conversas',p:'milhares por dia'},{ic:K.icon('db'),b:'agendamentos',p:'com índice por salão e data'}]):K.term(K.sql("BEGIN;\nUPDATE horarios SET livre = 1 WHERE id = 87;\nUPDATE horarios SET livre = 0 WHERE id = 112;\nCOMMIT;   -- as duas ou nenhuma"),{tag:'transação'})},
{kick:'Dados',t:'Por que o banco fica lento',steps:[
 'Sem índice, o banco lê a tabela inteira a cada busca. Com milhões de mensagens, isso pesa.',
 'Outro clássico: buscar uma lista e depois fazer uma consulta para cada item. São 1 + N consultas em vez de uma com JOIN.',
 'Abrir conexão com o banco custa caro. Um <b>pool</b> mantém algumas abertas e reaproveita.'],
 draw:(p)=>K.cards([{b:'Sem índice',p:'leitura completa da tabela',hi:p===0},{b:'1 + N consultas',p:'troque por um JOIN',hi:p===1},{b:'Pool de conexões',p:'reaproveita conexões abertas',hi:p===2}])},
{kick:'Assíncrono',t:'Esperar ou receber depois',steps:[
 '<b>Síncrono</b>: quem pediu fica esperando a resposta. Simples, mas trava se o trabalho demora.',
 '<b>Assíncrono</b>: o pedido é aceito na hora e o trabalho é feito depois. A resposta chega por outro caminho.'],
 draw:(p)=>K.split(K.pane('Síncrono',K.ul(['WhatsApp manda a mensagem','seu servidor chama o modelo','… espera 8 s …','responde']),{hi:p===0}),K.pane('Assíncrono',K.ul(['WhatsApp manda a mensagem','servidor responde “recebi” na hora','um worker chama o modelo','a resposta é enviada depois']),{hi:p===1,dim:p===0,n:p===1}))},
{kick:'Assíncrono',t:'Filas: absorver o pico',steps:[
 'Uma <b>fila</b> guarda tarefas em ordem. Quem produz coloca; <b>workers</b> retiram e processam.',
 'Na sexta às 20h chegam 300 mensagens por minuto. A fila segura o pico e os workers vão dando conta.',
 'Tarefa que falha volta para a fila. Se falhar demais, vai para uma fila separada para alguém investigar.'],
 draw:(p)=>K.flow([{b:'Webhook',s:'recebe mensagens'},{b:'Fila',s:p>=1?'300 esperando':'tarefas em ordem',hi:p>=1,n:p===1},{b:'Workers',s:'4 processando'},{b:p===2?'Fila de falhas':'Modelo',s:p===2?'para investigar':'responde',hi:p===2,n:p===2}])},
{kick:'Assíncrono',t:'O webhook responde rápido',steps:[
 'O WhatsApp avisa o seu servidor de cada mensagem por um <b>webhook</b>: um pedido HTTP para um endereço seu.',
 'Responda 200 em milissegundos e coloque o trabalho na fila. Se você demorar, o serviço que chamou pode considerar falha e reenviar.'],
 draw:(p)=>K.flow([{b:'WhatsApp',s:'POST /webhook'},{b:'Seu servidor',s:'guarda na fila',hi:p===1},{b:'200 OK',s:'em milissegundos',hi:p===1,n:p===1}])},
{kick:'Desenho',t:'O sistema completo',steps:[
 'Junte as peças: entrada HTTP, fila, workers, banco, cache e o modelo.',
 'Cada peça pode crescer separada. Mais mensagens? Mais workers. Mais leitura? Índice e cache.'],
 draw:(p)=>K.col(K.flow([{b:'Clientes'},{b:'API',s:'HTTP'},{b:'Fila'},{b:'Workers',hi:p===1}]),K.flow([{b:'Banco',s:'PostgreSQL'},{b:'Cache',s:'Redis',hi:p===1},{b:'Modelo',s:'API externa'}]))},
{kick:'Desenho',t:'Limites do provedor',steps:[
 'O provedor do modelo limita pedidos e tokens por minuto. Passou disso, vem 429.',
 'Mais workers não resolvem se todos batem no mesmo limite. Controle quantas chamadas acontecem ao mesmo tempo e use a fila como amortecedor.'],
 draw:(p)=>K.bars([{l:'limite',v:100},{l:'sexta 20h',v:140}],{max:140,fmt:v=>v+'/min',top:false})+`<p class="cap">pedidos por minuto · ilustrativo</p>`},
{kick:'Desenho',t:'Cache: não calcular duas vezes',steps:[
 'Um <b>cache</b> guarda resultados prontos por um tempo, o TTL. Redis é o mais usado.',
 'Horários de funcionamento e tabela de preços mudam pouco. Guardar por 10 minutos evita milhares de consultas iguais ao banco.'],
 draw:(p)=>K.flow([{b:'Pedido',s:'preços do salão 12'},{b:'Cache',s:p===1?'achou: responde em 2 ms':'tem?',hi:1},{b:'Banco',s:'só se não tiver',dim:p===1}])},
{kick:'Operação',t:'Medir a latência do jeito certo',steps:[
 'A média esconde os lentos. Olhe percentis, como na aula de fundamentos de dados.',
 `Nestes 20 pedidos: P50 = ${f(p50)}, mas P95 = ${f(p95)}. Uma em cada 20 clientes espera bem mais.`,
 'Registre latência, erros e tamanho da fila. Crie alertas para quando o P95 ou a fila passarem de um limite.'],
 draw:(p)=>K.col(K.chips(lat.map(v=>v.toFixed(1).replace('.',',')),{hi:p>=1?[7,12]:[]}),p>=1?`<div class="flow new"><div class="card" style="text-align:center"><p>P50</p><b style="font-size:28px">${f(p50)}</b></div><div class="card hi" style="text-align:center"><p>P95</p><b style="font-size:28px">${f(p95)}</b></div></div>`:'',`<p class="cap">segundos por resposta · ilustrativo</p>`)},
{kick:'Prática 1 de 4',t:'Leia o status',quiz:{q:'A chamada ao modelo voltou com status 429. O que fazer?',
 opts:[{t:'Tentar de novo na mesma hora, em loop.',fb:'Tentar sem esperar só aumenta a carga e prolonga o 429.'},
 {t:'Esperar com backoff exponencial e tentar de novo; se persistir, reduzir a concorrência.',ok:1,fb:'429 é limite de uso. Espaçar as tentativas e controlar quantas chamadas rodam juntas resolve.'},
 {t:'Trocar a chave de API.',fb:'401 indicaria problema de chave. 429 diz que a chave funciona, mas passou do limite.'}]}},
{kick:'Prática 2 de 4',t:'O webhook',quiz:{q:'Seu webhook do WhatsApp chama o modelo e só responde quando a resposta fica pronta, em até 10 s. O que pode dar errado?',
 opts:[{t:'Nada, 10 s é rápido.',fb:'Quem chama o webhook pode ter um tempo de espera menor e considerar falha, reenviando a mesma mensagem.'},
 {t:'O serviço pode considerar falha e reenviar, gerando respostas duplicadas.',ok:1,fb:'Responda 200 na hora, coloque o trabalho na fila e trate reenvios com uma chave de idempotência.'},
 {t:'O modelo fica mais lento.',fb:'O modelo não sabe do webhook. O problema é o tempo de resposta ao WhatsApp.'}]}},
{kick:'Prática 3 de 4',t:'Repetir é seguro?',quiz:{q:'Qual destas chamadas exige mais cuidado ao tentar de novo após um timeout?',
 opts:[{t:'Consultar horários livres.',fb:'Consultar não muda nada. Repetir não causa estrago.'},
 {t:'Criar um agendamento.',ok:1,fb:'O primeiro pedido pode ter funcionado mesmo sem resposta. Sem idempotência, a cliente fica com dois horários.'},
 {t:'Ler a tabela de preços.',fb:'Leitura é segura de repetir.'}]}},
{kick:'Prática 4 de 4',t:'Média ou P95?',quiz:{q:'A média de resposta é 1,4 s, mas clientes reclamam de demora. Qual métrica investigar?',
 opts:[{t:'O P95 da latência.',ok:1,fb:'A média dilui os casos lentos. O P95 mostra a experiência dos 5% mais lentos.'},
 {t:'A média de novo, com mais dias.',fb:'Mais dias não mudam o fato de que a média esconde os extremos.'},
 {t:'O número de salões.',fb:'Ajuda a explicar a carga, mas não mede a demora que as clientes sentem.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Modelo bom em backend frágil não chega à cliente.',
 'Exercício: desenhe o sistema do seu próximo projeto com IA: entrada, fila, workers, banco, cache e o que acontece com 429.'],
 draw:(p)=>K.cards([{b:'HTTP e status',p:'429 e 503 pedem espera'},{b:'Timeout e backoff',p:'com idempotência'},{b:'Fila e workers',p:'webhook responde rápido'},{b:'P95, não média',p:'meça e alerte'}].map(c=>({...c,hi:p===0})))}
]});
})();
