/* Aula Dados 3 — Python para dados
   Caso único: analisar o arquivo atendimentos.csv do Salão Aurora (dados fictícios) com Python e pandas.
   Saídas mostradas são calculadas a partir dos mesmos dados. */
(function(){
const {K}=Aula;
const AT=[[1,'2026-11-03',1,'Corte',120],[2,'2026-11-05',2,'Escova',60],[3,'2026-11-10',3,'Hidratação',90],[4,'2026-11-12',1,'Escova',60],[5,'2026-11-18',2,'Corte',120],[6,'2026-11-21',3,'Coloração',350],[7,'2026-11-25',1,'Hidratação',90],[8,'2026-11-28',2,'Corte',120]];
const V=AT.map(r=>r[4]);
const py=s=>K.esc(s).replace(/(#[^\n]*)|(&#39;.*?&#39;|&quot;.*?&quot;)|\b(import|as|for|in|def|return|if|print|True|False|None)\b/g,(m,c,st,kw)=>c?`<span class="c">${c}</span>`:st?`<span class="s">${st}</span>`:`<span class="k">${kw}</span>`);
const cell=(code,out,o={})=>`<div class="con${o.tight?' tight':''}">${K.term(py(code),{tag:o.tag||'notebook · simulação'}).replace('class="term"','class="term code"')}${out!=null?`<div class="term out${o.n?' new':''}">${K.sim('saída')}${K.esc(out)}</div>`:''}</div>`;
const pad=(s,n)=>String(s).padEnd(n),lp=(s,n)=>String(s).padStart(n);
const head=n=>'   id        data  cliente_id     servico  valor\n'+AT.slice(0,n).map((r,i)=>lp(i,1)+lp(r[0],4)+lp(r[1],12)+lp(r[2],12)+lp(r[3],12)+lp(r[4],7)).join('\n');
const grp=(()=>{const g={};AT.forEach(r=>g[r[3]]=(g[r[3]]||0)+r[4]);return Object.entries(g).sort((a,b)=>b[1]-a[1])})();

Aula.def({id:'dados3',line:'dados',title:'Python para dados',
sources:[
 {t:'Tutorial oficial do Python (português)',u:'https://docs.python.org/pt-br/3/tutorial/'},
 {t:'pandas: 10 minutes to pandas',u:'https://pandas.pydata.org/docs/user_guide/10min.html'},
 {t:'pandas: documentação de groupby',u:'https://pandas.pydata.org/docs/user_guide/groupby.html'},
 {t:'Kaggle Learn: Python e Pandas',u:'https://www.kaggle.com/learn'},
 {t:'Google Colab',u:'https://colab.research.google.com'}],
screens:[
{kick:'Para começar',t:'A mesma pergunta, toda semana',steps:[
 'Toda segunda, a dona do Salão Aurora quer o faturamento por serviço. Na planilha, são os mesmos cliques de sempre.',
 'Em Python, você escreve os passos uma vez e roda de novo com o arquivo novo.',
 'Mesmo resultado da aula de SQL, agora num programa que você guarda e reaproveita.'],
 draw:(p)=>p===0?K.cards([{ic:K.icon('file'),b:'Toda semana, à mão',p:'abrir, filtrar, agrupar, somar, copiar'}]):cell("import pandas as pd\n\ndf = pd.read_csv('atendimentos.csv')\ndf.groupby('servico')['valor'].sum()",p>=2?'servico\n'+grp.map(([s,v])=>pad(s,13)+lp(v,4)).join('\n')+'\nName: valor, dtype: int64':null,{n:1})},
{kick:'A virada',t:'Um programa é uma receita',steps:[
 'Python lê o código de cima para baixo e executa cada linha em ordem.',
 'Você vai aprender os ingredientes da receita e, depois, a biblioteca que faz o trabalho pesado com tabelas: o <b>pandas</b>.'],
 draw:(p)=>K.flow([{b:'Ler o arquivo',s:'1ª linha'},{b:'Agrupar',s:'2ª linha'},{b:'Somar',s:'3ª linha'},{b:'Resultado',s:'igual toda vez',hi:p===1,n:p===1}])},
{kick:'Ambiente',t:'Onde escrever e rodar',steps:[
 'Para começar sem instalar nada, use o <b>Google Colab</b>: notebooks de Python no navegador.',
 'Um <b>notebook</b> mistura células de código, a saída de cada uma e anotações. Ótimo para analisar dados passo a passo.',
 'Quando o código virar um programa de verdade, o <b>VS Code</b> com Python instalado é o caminho.'],
 draw:(p)=>K.cards([{ic:K.icon('globe'),b:'Google Colab',p:'no navegador, nada para instalar',hi:p===0},{ic:K.icon('file'),b:'Jupyter',p:'notebooks no seu computador',hi:p===1},{ic:K.icon('box'),b:'VS Code',p:'para scripts e projetos',hi:p===2}])},
{kick:'Base',t:'Variáveis e tipos',steps:[
 'Uma <b>variável</b> é um nome que guarda um valor. O sinal = significa “guarde isto aqui”.',
 'Cada valor tem um tipo: <b>int</b> (inteiro), <b>float</b> (decimal), <b>str</b> (texto) e <b>bool</b> (verdadeiro ou falso).',
 'A função type() mostra o tipo. Igual na aula de fundamentos: texto não soma.'],
 draw:(p)=>cell("servico = 'Corte'      # str\nvalor = 120            # int\ndesconto = 0.1         # float\npago = True            # bool\n\nprint(valor * (1 - desconto))"+(p>=2?"\nprint(type(servico))":""),p>=1?'108.0'+(p>=2?"\n<class 'str'>":''):null,{n:1})},
{kick:'Base',t:'Listas: vários valores em ordem',steps:[
 'Uma <b>lista</b> guarda vários valores, entre colchetes.',
 'A posição começa em zero: valores[0] é o primeiro. len() conta os itens e sum() soma.'],
 draw:(p)=>cell("valores = [120, 60, 90, 60, 120, 350, 90, 120]\n\nprint(valores[0])\nprint(len(valores), sum(valores))",p>=1?'120\n8 1010':null,{n:1})},
{kick:'Base',t:'Dicionários: nome e valor',steps:[
 'Um <b>dicionário</b> guarda pares de chave e valor, entre chaves. É o jeito Python de descrever um registro.',
 'Repare: é o mesmo formato do JSON que você viu na aula de fundamentos.'],
 draw:(p)=>cell("atendimento = {\n    'servico': 'Corte',\n    'valor': 120,\n    'pago': True,\n}\nprint(atendimento['valor'])",p>=0?'120':null,{n:p===0})},
{kick:'Base',t:'Laços e condições',steps:[
 '<b>for</b> repete um bloco para cada item da lista. O recuo, com 4 espaços, marca o que está dentro do laço.',
 '<b>if</b> decide se um bloco roda. Aqui, só somamos atendimentos de R$ 100 ou mais.'],
 draw:(p)=>cell("total = 0\nfor v in valores:\n    if v >= 100:\n        total = total + v\nprint(total)",p>=1?String(V.filter(v=>v>=100).reduce((a,b)=>a+b,0)):null,{n:1})},
{kick:'Base',t:'Funções: dar nome a um passo',steps:[
 'Com <b>def</b> você cria uma função: um bloco com nome, que recebe entradas e devolve um resultado com <b>return</b>.',
 'Escreveu uma vez, usa quantas quiser. É assim que o relatório de segunda vira um comando só.'],
 draw:(p)=>cell("def ticket_medio(valores):\n    return sum(valores) / len(valores)\n\nprint(ticket_medio(valores))",p>=1?String(K.mean(V)):null,{n:1})},
{kick:'pandas',t:'DataFrame: uma tabela dentro do Python',steps:[
 '<b>pandas</b> é a biblioteca de tabelas do Python. A tabela se chama <b>DataFrame</b>.',
 'read_csv lê o arquivo. head() mostra as primeiras linhas. A coluna da esquerda, sem nome, é o índice que o pandas cria.'],
 draw:(p)=>cell("import pandas as pd\n\ndf = pd.read_csv('atendimentos.csv')\ndf.head(3)",p>=1?head(3):null,{n:1})},
{kick:'pandas',t:'Selecionar e filtrar',steps:[
 'df[\'valor\'] pega uma coluna. Com uma lista de nomes, várias.',
 'Para filtrar linhas, escreva a condição entre colchetes: df[df[\'valor\'] >= 100]. É o WHERE do pandas.'],
 draw:(p)=>p===0?cell("df[['servico', 'valor']].head(3)",'      servico  valor\n'+AT.slice(0,3).map((r,i)=>i+lp(r[3],12)+lp(r[4],7)).join('\n'),{n:1})
  :cell("caros = df[df['valor'] >= 100]\ncaros[['data', 'servico', 'valor']]",'         data    servico  valor\n'+AT.map((r,i)=>[i,r]).filter(([i,r])=>r[4]>=100).map(([i,r])=>i+lp(r[1],12)+lp(r[3],11)+lp(r[4],7)).join('\n'),{n:1})},
{kick:'pandas',t:'Ordenar e agrupar',steps:[
 'sort_values ordena. ascending=False faz do maior para o menor.',
 '<b>groupby</b> faz o mesmo que o GROUP BY do SQL: separa em grupos e aplica uma conta em cada um.',
 'agg calcula várias contas de uma vez: quantidade e soma por serviço.'],
 draw:(p)=>p===0?cell("df.sort_values('valor', ascending=False).head(3)",'   id        data  cliente_id     servico  valor\n'+[...AT.map((r,i)=>[i,r])].sort((a,b)=>b[1][4]-a[1][4]||a[0]-b[0]).slice(0,3).map(([i,r])=>i+lp(r[0],4)+lp(r[1],12)+lp(r[2],12)+lp(r[3],12)+lp(r[4],7)).join('\n'),{n:1,tight:1})
  :p===1?cell("df.groupby('servico')['valor'].sum().sort_values(ascending=False)",'servico\n'+grp.map(([s,v])=>pad(s,13)+lp(v,4)).join('\n')+'\nName: valor, dtype: int64',{n:1})
  :cell("df.groupby('servico')['valor'].agg(['count', 'sum'])",'            count  sum\nservico\n'+[...grp].sort((a,b)=>a[0].localeCompare(b[0])).map(([s,v])=>pad(s,12)+lp(AT.filter(r=>r[3]===s).length,5)+lp(v,5)).join('\n'),{n:1})},
{kick:'pandas',t:'Juntar duas tabelas',steps:[
 '<b>merge</b> é o JOIN do pandas. on diz a coluna em comum; how diz o tipo de junção.',
 'how=\'left\' mantém todas as linhas da tabela da esquerda, como o LEFT JOIN.'],
 draw:(p)=>cell("clientes = pd.read_csv('clientes.csv')   # colunas: cliente_id, nome\ncompleto = df.merge(clientes, on='cliente_id', how='left')\ncompleto[['nome', 'servico', 'valor']].head(3)",'    nome     servico  valor\n0    Ana       Corte    120\n1    Bia      Escova     60\n2  Carla  Hidratação     90',{n:p===0,tight:1})},
{kick:'Limpeza',t:'Dados reais vêm sujos',steps:[
 'Arquivo novo de dezembro: uma linha repetida, um valor em branco e datas lidas como texto.',
 'isna().sum() conta os vazios por coluna. drop_duplicates() remove linhas repetidas.',
 'pd.to_datetime converte texto em data. Agora dá para filtrar por semana ou contar dias.'],
 draw:(p)=>p===0?K.table(['id','data','servico','valor'],[['9','2026-12-02','Corte','120'],['9','2026-12-02','Corte','120'],['10','2026-12-03','Escova','<span class="mark">vazio</span>'],['11','2026-12-05','Corte','120']],{hiRows:[1]})
  :p===1?cell("dez = pd.read_csv('dezembro.csv')\nprint(dez.isna().sum())\ndez = dez.drop_duplicates()",'id         0\ndata       0\nservico    0\nvalor      1\ndtype: int64',{n:1})
  :cell("dez['data'] = pd.to_datetime(dez['data'])\nprint(dez['data'].dtype)",'datetime64[ns]',{n:1})},
{kick:'Limpeza',t:'O que fazer com o valor vazio?',steps:[
 'Não existe regra única. Você pode apagar a linha, preencher com um valor ou investigar a origem.',
 'A melhor opção quase sempre é perguntar quem gerou o dado. Preencher com a média esconde um problema real.'],
 draw:(p)=>K.cards([{b:'dropna()',p:'apaga as linhas com vazio'},{b:'fillna(valor)',p:'preenche com um valor escolhido'},{b:'Investigar',p:'descobrir por que ficou vazio',hi:p===1,n:p===1}])},
{kick:'Visualização',t:'Do número ao gráfico',steps:[
 'Uma linha de código desenha o gráfico a partir do agrupamento. O pandas usa o matplotlib por baixo.',
 'Seaborn e Plotly são alternativas: o primeiro com visual mais caprichado, o segundo com gráficos interativos.'],
 draw:(p)=>K.col(cell("(df.groupby('servico')['valor'].sum()\n   .sort_values()\n   .plot(kind='barh', title='Faturamento por serviço'))",null),K.bars(grp.map(([l,v])=>({l,v})),{fmt:v=>'R$ '+v}),p>=1?`<p class="cap new">gráfico redesenhado para a aula · simulação</p>`:'')},
{kick:'Integração',t:'Python conversando com o banco',steps:[
 'O pandas lê o resultado de uma consulta SQL direto para um DataFrame.',
 'Assim você junta o melhor dos dois: SQL busca os dados, Python limpa, calcula e desenha.'],
 draw:(p)=>cell("import sqlite3\n\ncon = sqlite3.connect('salao.db')\nsql = 'SELECT servico, SUM(valor) AS total FROM atendimentos GROUP BY servico'\npd.read_sql(sql, con)",p>=0?'      servico  total\n'+[...grp].sort((a,b)=>a[0].localeCompare(b[0])).map(([s,v],i)=>i+lp(s,12)+lp(v,7)).join('\n'):null,{n:p===0,tight:1})},
{kick:'Prática 1 de 4',t:'Qual é a saída?',quiz:{q:'valores = [120, 60, 90]. O que print(valores[1]) mostra?',
 opts:[{t:'120',fb:'120 está na posição 0. Em Python, a contagem começa do zero.'},
 {t:'60',ok:1,fb:'Posição 0 é 120, posição 1 é 60. A contagem começa do zero.'},
 {t:'90',fb:'90 está na posição 2, a última desta lista.'}]}},
{kick:'Prática 2 de 4',t:'Filtrar no pandas',quiz:{q:'Qual linha traz só os atendimentos de Corte?',
 opts:[{t:"df['servico'] == 'Corte'",fb:'Isso devolve uma coluna de True e False, não as linhas. Falta usar essa condição dentro de df[ ].'},
 {t:"df[df['servico'] == 'Corte']",ok:1,fb:'A condição gera True/False por linha, e df[ ] mantém só as linhas True.'},
 {t:"df.groupby('Corte')",fb:"groupby agrupa por uma coluna. 'Corte' é um valor, não uma coluna."}]}},
{kick:'Prática 3 de 4',t:'O GROUP BY do pandas',quiz:{q:'Você quer a quantidade de atendimentos por cliente. Qual comando?',
 opts:[{t:"df.groupby('cliente_id')['id'].count()",ok:1,fb:'Agrupa por cliente e conta as linhas de cada grupo: Ana 3, Bia 3, Carla 2.'},
 {t:"df['cliente_id'].sum()",fb:'Isso soma os números de cliente, o que não tem significado nenhum.'},
 {t:"df.sort_values('cliente_id')",fb:'Ordena as linhas, mas não conta nada.'}]}},
{kick:'Prática 4 de 4',t:'O valor vazio',quiz:{q:'O arquivo de dezembro tem um atendimento sem valor. Qual é o primeiro passo mais seguro?',
 opts:[{t:'Preencher com a média e seguir.',fb:'Pode distorcer o faturamento e esconder um erro de cadastro que vai se repetir.'},
 {t:'Contar quantos vazios existem e investigar a origem.',ok:1,fb:'Primeiro entenda o tamanho e a causa do problema. Depois decida entre apagar, preencher ou corrigir na fonte.'},
 {t:'Ignorar, o pandas resolve sozinho.',fb:'O pandas pula vazios em algumas contas, mas isso muda os totais sem você perceber.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Com isto você já automatiza o relatório de segunda e qualquer análise parecida.',
 'Miniprojeto: notebook de análise exploratória de um dataset do Kaggle, com 5 gráficos e conclusões escritas.'],
 draw:(p)=>K.cards([{b:'Variáveis, listas, dicionários',p:'os ingredientes'},{b:'for, if, def',p:'repetir, decidir, reaproveitar'},{b:'pandas',p:'ler, filtrar, agrupar, juntar'},{b:'Limpar antes de calcular',p:'vazios, duplicados, tipos'}].map(c=>({...c,hi:p===0})))}
]});
})();
