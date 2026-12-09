/* Aula Dados 5 — IA para dados
   Caso único: usar IA para analisar o banco do Salão Aurora (dados fictícios), sem perder o controle dos números. */
(function(){
const {K}=Aula;
const AT=[[1,'2026-11-03',1,'Corte',120],[2,'2026-11-05',2,'Escova',60],[3,'2026-11-10',3,'Hidratação',90],[4,'2026-11-12',1,'Escova',60],[5,'2026-11-18',2,'Corte',120],[6,'2026-11-21',3,'Coloração',350],[7,'2026-11-25',1,'Hidratação',90],[8,'2026-11-28',2,'Corte',120]];
const V=AT.map(r=>r[4]),TOT=V.reduce((a,b)=>a+b,0);
const schema=`Banco SQLite do Salão Aurora.

clientes(id INTEGER PRIMARY KEY, nome TEXT)
atendimentos(id INTEGER PRIMARY KEY, data TEXT 'AAAA-MM-DD',
             cliente_id INTEGER -> clientes.id,
             servico TEXT, valor INTEGER)

Escreva uma consulta SQL para: quantas clientes diferentes
vieram em novembro de 2026? Responda só com o SQL.`;
const con=(sql,head,rows,o={})=>`<div class="con${o.tight?' tight':''}">${K.term(K.sql(sql),{tag:o.tag||'console SQL · simulação'})}${rows?`<div class="${o.n?'new':''}" style="display:grid;justify-items:center;gap:4px">${K.table(head,rows,{num:o.num||[]})}</div>`:''}</div>`;
const sk=`from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression

X = df[['visitas_ano', 'ticket_medio', 'dias_desde_ultima']]
y = df['voltou_60d']          # 1 = voltou em até 60 dias

X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2,
                                          random_state=42)
modelo = LogisticRegression().fit(X_tr, y_tr)
print(modelo.score(X_te, y_te))   # acurácia no teste`;

Aula.def({id:'dados5',line:'dados',title:'IA para dados',
sources:[
 {t:'Kaggle Learn: Intro to Machine Learning',u:'https://www.kaggle.com/learn'},
 {t:'scikit-learn: tutoriais',u:'https://scikit-learn.org/stable/tutorial/'},
 {t:'scikit-learn: train_test_split',u:'https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.train_test_split.html'},
 {t:'Microsoft Learn: Copilot no Power BI',u:'https://learn.microsoft.com/pt-br/power-bi/create-reports/copilot-introduction'},
 {t:'OWASP Top 10 para aplicações com LLM',u:'https://genai.owasp.org/llm-top-10/'},
 {t:'DeepLearning.AI: cursos curtos',u:'https://www.deeplearning.ai/short-courses/'}],
screens:[
{kick:'Para começar',t:'Perguntar em português, receber SQL',steps:[
 'A dona do salão pergunta: “quantas clientes diferentes vieram em novembro?”. Você pede ao modelo a consulta.',
 'Ele devolve SQL que roda. Só que a resposta, 8, está errada.',
 'Foram 8 atendimentos, mas só 3 clientes diferentes. A consulta conta linhas, não pessoas. Nesta aula: usar IA nos dados sem cair nisso.'],
 draw:(p)=>p===0?K.chat([{r:'u',who:'Você',h:'Escreva o SQL: quantas clientes diferentes vieram em novembro?'}]):con("SELECT COUNT(cliente_id) AS clientes\nFROM atendimentos\nWHERE data LIKE '2026-11-%';",['clientes'],[[p===2?'<span class="mark">8</span>':'8']],{n:p===1,num:[0]})},
{kick:'A virada',t:'A IA escreve; você confere',steps:[
 'Modelos aceleram muito o trabalho com dados: escrevem consultas, explicam código e sugerem análises.',
 'Mas o resultado é seu. O fluxo seguro tem sempre uma etapa de conferência antes de o número virar decisão.'],
 draw:(p)=>K.flow([{b:'Pedir',s:'com contexto'},{b:'Gerar',s:'SQL ou pandas'},{b:'Conferir',s:'lógica e números',hi:p===1,n:p===1},{b:'Usar',s:'no relatório'}])},
{kick:'Gerar código',t:'Dê o esquema no prompt',steps:[
 'O modelo não conhece o seu banco. Passe as tabelas, as colunas, os tipos e o banco usado (SQLite, PostgreSQL…).',
 'Com o esquema na janela, a consulta usa os nomes certos e a sintaxe do seu banco. É a aula de prompts aplicada a dados.'],
 draw:(p)=>K.term(K.esc(schema).replace(/(clientes\(|atendimentos\()/g,p===0?'<span class="mark">$1</span>':'$1'),{tag:'prompt'})},
{kick:'Gerar código',t:'Agora sim: clientes diferentes',steps:[
 'Com a pergunta clara e o esquema, vem COUNT(DISTINCT cliente_id): conta cada cliente uma vez só.',
 'Resultado: 3. Ana, Bia e Carla.'],
 draw:(p)=>con("SELECT COUNT(DISTINCT cliente_id) AS clientes\nFROM atendimentos\nWHERE data BETWEEN '2026-11-01' AND '2026-11-30';",['clientes'],p>=1?[['<span class="markok">3</span>']]:null,{n:1,num:[0]})},
{kick:'Revisar código',t:'Peça para explicar e procurar erros',steps:[
 'Cole a consulta e peça: “explique linha a linha e diga se ela responde à pergunta”.',
 'A revisão aponta o erro da primeira consulta. Pedir revisão de uma consulta que você não escreveu é um ótimo hábito.'],
 draw:(p)=>K.chat([{r:'u',who:'Você',h:'Esta consulta responde “quantas clientes diferentes vieram em novembro”?<br><code>SELECT COUNT(cliente_id) FROM atendimentos WHERE …</code>'},...(p>=1?[{r:'a',who:'Modelo',h:'Não. COUNT(cliente_id) conta atendimentos, então uma cliente que veio 3 vezes conta 3. Use <span class="markok">COUNT(DISTINCT cliente_id)</span>.',n:1}]:[])])},
{kick:'Análise',t:'Analisar um arquivo com IA',steps:[
 'Você anexa o atendimentos.csv e pede hipóteses: o que chama atenção nestes dados?',
 'Boas ferramentas rodam código para calcular, em vez de estimar no texto. Veja se a resposta mostra o cálculo.',
 'Use as hipóteses como ponto de partida. A conferência é com a sua própria consulta ou planilha.'],
 draw:(p)=>K.chat([{r:'u',who:'Você',h:'📎 atendimentos.csv<br>O que chama atenção nestes dados de novembro?'},...(p>=1?[{r:'a',who:'Modelo',h:`Calculei com código: média de ${K.brl(K.mean(V))} e mediana de ${K.brl(K.median(V))}. Uma coloração de R$ 350 puxa a média para cima. Corte é o serviço que mais fatura (R$ 360).`,n:p===1}]:[])])},
{kick:'Cuidado',t:'Onde a IA erra com números',steps:[
 'Quando o modelo soma “de cabeça”, no texto, ele está prevendo tokens. Um total pode sair errado e com toda a confiança.',
 'Peça que ele calcule com código, ou confira você mesmo. Aqui, a soma real é ' + K.brl(TOT) + '.'],
 draw:(p)=>K.split(K.pane('Somado no texto','<p style="margin:0;font-size:18px">Faturamento de novembro: <span class="mark">R$ 1.050</span></p>',{tag:'simulação',hi:p===0}),K.pane('Calculado com código',`<div class="term code" style="padding:14px">${K.py('sum([120, 60, 90, 60, 120, 350, 90, 120])')}\n<span class="s">${TOT}</span></div>`,{tag:'simulação',hi:p===1,dim:p===0,n:p===1}))},
{kick:'Power BI',t:'Copilot no Power BI',steps:[
 'O Copilot do Power BI pode sugerir medidas DAX, resumir uma página do relatório e responder perguntas em linguagem natural.',
 'A disponibilidade depende do plano e da licença da sua organização. E a regra continua: confira a medida antes de publicar.'],
 draw:(p)=>K.cards([{ic:K.icon('bolt'),b:'Gerar DAX',p:'“crie uma medida de ticket médio”'},{ic:K.icon('file'),b:'Resumir página',p:'texto com os destaques do relatório'},{ic:K.icon('chat'),b:'Perguntas',p:'“qual serviço mais faturou?”'}].map(c=>({...c,hi:p===1})))},
{kick:'Text-to-SQL',t:'Um assistente que consulta o banco',steps:[
 'Juntando a aula de Engenharia de IA com SQL: a pessoa pergunta em português e o sistema responde com dados reais.',
 'O modelo recebe o esquema e gera o SQL. O seu código valida antes de rodar.',
 'A resposta mostra o número e a consulta usada, para quem quiser conferir.'],
 draw:(p)=>K.flow([{b:'Pergunta',s:'em português'},{b:'Modelo + esquema',s:'gera SQL',hi:p===1},{b:'Validação',s:'seu código',hi:p===1},{b:'Banco',s:'executa'},{b:'Resposta',s:'número + SQL',hi:p===2}])},
{kick:'Text-to-SQL',t:'Travas de segurança',steps:[
 'O banco é acessado por um usuário que <b>só pode ler</b>. Mesmo uma consulta maliciosa não consegue apagar nada.',
 'O código aceita só SELECT, coloca LIMIT e corta consultas demoradas. E guarda um registro de cada pergunta.'],
 draw:(p)=>K.cards([{ic:K.icon('lock'),b:'Usuário só leitura',p:'sem DELETE, UPDATE ou DROP',hi:p===0},{ic:K.icon('check'),b:'Só SELECT',p:'o resto é recusado',hi:p===1},{ic:K.icon('bolt'),b:'LIMIT e tempo',p:'nada de consulta infinita',hi:p===1},{ic:K.icon('eye'),b:'Registro',p:'pergunta, SQL e resultado',hi:p===1}])},
{kick:'Machine learning',t:'Prever em vez de descrever',steps:[
 'Até aqui, você descreveu o passado. <b>Machine learning</b> aprende padrões nos dados para prever casos novos.',
 '<b>Regressão</b> prevê um número: quanto uma cliente deve gastar no próximo mês.',
 '<b>Classificação</b> prevê uma categoria: a cliente volta em até 60 dias, sim ou não?'],
 draw:(p)=>K.split(K.pane('Regressão',K.ul(['saída: um número','ex.: gasto previsto R$ 180']),{hi:p===1,dim:p===2}),K.pane('Classificação',K.ul(['saída: uma categoria','ex.: volta em 60 dias? sim']),{hi:p===2,dim:p===1}))},
{kick:'Machine learning',t:'Treino e teste',steps:[
 'Separe os dados: a maior parte para treinar, e um pedaço que o modelo nunca vê, para testar. 80% e 20% é comum.',
 'A nota que importa é a do teste. Ela estima como o modelo vai se sair com clientes novas.'],
 draw:(p)=>K.col(`<div style="display:grid;grid-template-columns:4fr 1fr;width:min(640px,100%);height:56px;border-radius:14px;overflow:hidden;border:2px solid var(--rule)"><div style="background:var(--s);display:grid;place-items:center;font-weight:600;color:var(--c)">treino · 80%</div><div class="${p===1?'new':''}" style="background:${p===1?'var(--c)':'var(--bg)'};color:${p===1?'#fff':'var(--mut)'};display:grid;place-items:center;font-weight:600">teste · 20%</div></div>`,`<p class="cap">${p===1?'o modelo é avaliado só aqui':'o teste fica guardado'}</p>`)},
{kick:'Machine learning',t:'scikit-learn em poucas linhas',steps:[
 'X são as colunas usadas para prever. y é o que você quer prever.',
 'train_test_split separa treino e teste. fit treina. score mede a acurácia no teste.'],
 draw:(p)=>K.cell(sk,p>=1?'0.78':null,{otag:'saída · valor ilustrativo',stack:1,tight:1,n:1})},
{kick:'Machine learning',t:'Decorar não é aprender',steps:[
 'Um modelo complexo demais pode acertar 100% no treino e ir mal no teste. Ele decorou os exemplos.',
 'Isso é <b>overfitting</b>. A distância entre as duas notas é o sinal de alerta.'],
 draw:(p)=>K.bars([{l:'treino',v:1},{l:'teste',v:0.6}],{max:1,fmt:v=>Math.round(v*100)+'%'})+`<p class="cap">valores ilustrativos</p>`},
{kick:'Machine learning',t:'Quando a acurácia engana',steps:[
 'Se 90% das clientes voltam, um “modelo” que sempre responde “volta” acerta 90% e não serve para nada.',
 'Compare sempre com esse chute simples. E olhe também quantas das que não voltaram o modelo encontrou.'],
 draw:(p)=>K.split(K.pane('Sempre “volta”','<div class="big" style="font-size:44px">90%</div><p class="cap">acurácia, sem aprender nada</p>',{hi:p===0}),K.pane('O que importa',K.ul(['acha as clientes que não voltariam?','é melhor que o chute simples?']),{hi:p===1,dim:p===0,n:p===1}))},
{kick:'Conferência',t:'Checklist antes de usar um número',steps:[
 'Quatro conferências rápidas pegam a maioria dos erros, venham da IA ou de você.'],
 draw:(p)=>K.cards([{ic:K.icon('check'),b:'Total confere?',p:'refaça com uma consulta sua'},{ic:K.icon('eye'),b:'Olhe linhas de exemplo',p:'o filtro pegou o que devia?'},{ic:K.icon('bolt'),b:'Ordem de grandeza',p:'faz sentido para o negócio?'},{ic:K.icon('file'),b:'Compare com antes',p:'mês anterior, mesma métrica'}])},
{kick:'Prática 1 de 4',t:'O prompt para SQL',quiz:{q:'Qual pedido tem mais chance de gerar a consulta certa?',
 opts:[{t:'“Me dá o SQL do faturamento por serviço.”',fb:'O modelo não sabe os nomes das tabelas e colunas, nem qual banco você usa. Vai chutar.'},
 {t:'O esquema das tabelas, o banco usado e a pergunta exata, pedindo só o SQL.',ok:1,fb:'Com o esquema na janela, o modelo usa os nomes reais e a sintaxe certa.'},
 {t:'“Seja um especialista em SQL” e a pergunta.',fb:'O papel ajuda pouco sem o esquema. Faltam os fatos do seu banco.'}]}},
{kick:'Prática 2 de 4',t:'Revise a consulta',quiz:{q:'Pergunta: “quantas clientes diferentes fizeram corte?”. A IA gerou SELECT COUNT(cliente_id) FROM atendimentos WHERE servico = \'Corte\'. Resultado: 3. Está certo?',
 opts:[{t:'Sim, 3 clientes.',fb:'Os 3 cortes foram da Ana (1) e da Bia (2). Contando cada cliente uma vez, são 2.'},
 {t:'Não: conta atendimentos. Com COUNT(DISTINCT cliente_id) o resultado é 2.',ok:1,fb:'A Bia fez dois cortes. DISTINCT conta cada cliente uma vez só: Ana e Bia.'},
 {t:'Não: deveria usar SUM(cliente_id).',fb:'Somar números de identificação não tem significado.'}]}},
{kick:'Prática 3 de 4',t:'O total no texto',quiz:{q:'A IA escreveu no meio da análise: “o faturamento do trimestre foi de R$ 28.430”. O que fazer antes de usar esse número?',
 opts:[{t:'Usar, pois a IA leu o arquivo.',fb:'Ler o arquivo não garante que a soma foi feita com código. Pode ser uma estimativa em texto.'},
 {t:'Recalcular com uma consulta ou fórmula sua e comparar.',ok:1,fb:'Totais que vão virar decisão precisam de conferência. Um SUM resolve em segundos.'},
 {t:'Perguntar de novo e usar se vier igual.',fb:'O mesmo erro pode se repetir. Conferir com cálculo é o que dá certeza.'}]}},
{kick:'Prática 4 de 4',t:'Por que separar teste?',quiz:{q:'Por que avaliar o modelo em dados que ele não viu no treino?',
 opts:[{t:'Para o treino ficar mais rápido.',fb:'Separar dados não tem a ver com velocidade. Tem a ver com medir de forma honesta.'},
 {t:'Porque a nota no treino pode ser alta só porque o modelo decorou os exemplos.',ok:1,fb:'Só dados novos mostram se ele aprendeu um padrão que vale para clientes que ainda não viu.'},
 {t:'Porque o scikit-learn exige.',fb:'A biblioteca não exige. É uma boa prática de avaliação.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'IA acelera cada etapa da análise. A conferência continua sendo sua.',
 'Miniprojeto: um assistente que responde em português perguntas sobre o seu banco SQL e mostra a consulta que usou.'],
 draw:(p)=>K.cards([{b:'Esquema no prompt',p:'nomes e banco certos'},{b:'Revisar e conferir',p:'DISTINCT, totais, amostras'},{b:'Text-to-SQL seguro',p:'só leitura, só SELECT'},{b:'ML com teste separado',p:'compare com o chute simples'}].map(c=>({...c,hi:p===0})))}
]});
})();
