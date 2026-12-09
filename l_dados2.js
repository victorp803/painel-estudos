/* Aula Dados 2 — SQL
   Caso único: o banco do Salão Aurora (dados fictícios), com as tabelas clientes e atendimentos.
   Todo resultado mostrado é calculado aqui, a partir dos mesmos dados. */
(function(){
const {K}=Aula;
const CLI=[{id:1,nome:'Ana'},{id:2,nome:'Bia'},{id:3,nome:'Carla'},{id:4,nome:'Duda'}];
const AT=[[1,'2026-11-03',1,'Corte',120],[2,'2026-11-05',2,'Escova',60],[3,'2026-11-10',3,'Hidratação',90],[4,'2026-11-12',1,'Escova',60],[5,'2026-11-18',2,'Corte',120],[6,'2026-11-21',3,'Coloração',350],[7,'2026-11-25',1,'Hidratação',90],[8,'2026-11-28',2,'Corte',120]].map(([id,data,cliente_id,servico,valor])=>({id,data,cliente_id,servico,valor}));
const nome=id=>CLI.find(c=>c.id===id).nome;
const br=v=>Number.isInteger(v)?String(v):v.toFixed(2);
/* console: consulta + resultado */
function con(sql,head,rows,o={}){return `<div class="con${o.tight?' tight':''}">${K.term(K.sql(sql),{tag:o.tag||'console SQL · simulação'})}${rows?`<div class="${o.n?'new':''}" style="width:100%;display:grid;justify-items:center;gap:4px">${K.table(head,rows,{hiRows:o.hi||[],num:o.num||[]})}<span class="cap">${rows.length} linha${rows.length===1?'':'s'}</span></div>`:''}</div>`}
const byCli=()=>CLI.map(c=>({nome:c.nome,id:c.id,total:AT.filter(a=>a.cliente_id===c.id).reduce((s,a)=>s+a.valor,0)})).filter(x=>x.total>0);
const grp=()=>{const g={};AT.forEach(a=>{g[a.servico]=g[a.servico]||{n:0,t:0};g[a.servico].n++;g[a.servico].t+=a.valor});return Object.entries(g).map(([s,v])=>[s,v.n,v.t]).sort((a,b)=>b[2]-a[2])};
const top=byCli().sort((a,b)=>b.total-a.total);
const avgTot=K.mean(byCli().map(x=>x.total));
const leftRows=()=>{const r=[];CLI.forEach(c=>{const m=AT.filter(a=>a.cliente_id===c.id);if(m.length)m.forEach(a=>r.push([c.nome,a.servico,a.valor]));else r.push([c.nome,'NULL','NULL'])});return r};
const innerRows=()=>AT.map(a=>[nome(a.cliente_id),a.servico,a.valor]);

Aula.def({id:'dados2',line:'dados',title:'SQL',
sources:[
 {t:'SQLBolt: exercícios de SQL no navegador',u:'https://sqlbolt.com'},
 {t:'Mode: SQL Tutorial',u:'https://mode.com/sql-tutorial'},
 {t:'SQLZoo',u:'https://sqlzoo.net'},
 {t:'PostgreSQL: documentação de window functions',u:'https://www.postgresql.org/docs/current/tutorial-window.html'},
 {t:'SQLite: funções de data e hora',u:'https://www.sqlite.org/lang_datefunc.html'}],
screens:[
{kick:'Para começar',t:'Quem mais gastou em novembro?',steps:[
 'A dona do Salão Aurora quer saber quais clientes mais gastaram no mês. Na planilha, isso é filtro, soma e ordenação, à mão.',
 'Em SQL, a pergunta inteira cabe em poucas linhas.',
 'E a resposta sai igual com 8 atendimentos ou com 80 mil.'],
 draw:(p)=>p===0?K.cards([{ic:K.icon('file'),b:'Na planilha',p:'filtrar novembro, agrupar por cliente, somar, ordenar'}]):con("SELECT c.nome, SUM(a.valor) AS total\nFROM atendimentos a\nJOIN clientes c ON c.id = a.cliente_id\nGROUP BY c.nome\nORDER BY total DESC;",['nome','total'],p>=2?top.map(x=>[x.nome,x.total]):null,{n:1,num:[1],hi:[0]})},
{kick:'A virada',t:'Você descreve o resultado, o banco acha o caminho',steps:[
 'SQL é <b>declarativo</b>: você diz o que quer receber, não os passos para buscar.',
 'O banco de dados lê a consulta, decide como buscar e devolve sempre uma tabela.'],
 draw:(p)=>K.flow([{b:'Pergunta',s:'quem mais gastou?'},{b:'Consulta SQL',s:'o que você quer',hi:p===0},{b:'Banco de dados',s:'decide como buscar',hi:p===1,dim:p<1,n:p===1},{b:'Tabela',s:'o resultado',dim:p<1,n:p===1}])},
{kick:'Vocabulário',t:'O banco do salão',steps:[
 'Duas tabelas, como na aula anterior: <b>clientes</b> e <b>atendimentos</b>.',
 '<b>cliente_id</b> em atendimentos aponta para <b>id</b> em clientes. Repare: a Duda está cadastrada, mas não teve atendimento.'],
 draw:(p)=>`<div class="tight" style="width:100%">`+K.split(K.pane('clientes',K.table(['id','nome'],CLI.map(c=>[c.id,c.nome]),{num:[0],hiRows:p===1?[3]:[]}),{tag:'tabela'}),K.pane('atendimentos',K.table(['id','data','cliente_id','servico','valor'],AT.map(a=>[a.id,a.data.slice(5).split('-').reverse().join('/'),a.cliente_id,a.servico,a.valor]),{num:[0,2,4]}),{tag:'tabela'}))+'</div>'},
{kick:'Consulta',t:'SELECT e FROM: quais colunas, de qual tabela',steps:[
 '<b>FROM</b> diz de qual tabela ler. <b>SELECT</b> diz quais colunas trazer.',
 'SELECT * traz todas as colunas. No dia a dia, prefira listar só as que você vai usar.'],
 draw:(p)=>con(p===0?"SELECT servico, valor\nFROM atendimentos;":"SELECT *\nFROM atendimentos;",p===0?['servico','valor']:['id','data','cliente_id','servico','valor'],(p===0?AT.map(a=>[a.servico,a.valor]):AT.map(a=>[a.id,a.data,a.cliente_id,a.servico,a.valor])).slice(0,4),{n:1,num:p===0?[1]:[0,2,4],tight:p===1})},
{kick:'Consulta',t:'WHERE: só as linhas que interessam',steps:[
 '<b>WHERE</b> filtra linhas com uma condição. Aqui: atendimentos de R$ 100 ou mais.',
 'Dá para combinar condições com AND e OR. Texto vai entre aspas simples.'],
 draw:(p)=>p===0?con("SELECT data, servico, valor\nFROM atendimentos\nWHERE valor >= 100;",['data','servico','valor'],AT.filter(a=>a.valor>=100).map(a=>[a.data,a.servico,a.valor]),{n:1,num:[2]})
  :con("SELECT data, servico, valor\nFROM atendimentos\nWHERE servico = 'Corte' AND data >= '2026-11-15';",['data','servico','valor'],AT.filter(a=>a.servico==='Corte'&&a.data>='2026-11-15').map(a=>[a.data,a.servico,a.valor]),{n:1,num:[2]})},
{kick:'Consulta',t:'ORDER BY e LIMIT: ordenar e cortar',steps:[
 '<b>ORDER BY valor DESC</b> ordena do maior para o menor. Sem DESC, a ordem é crescente.',
 '<b>LIMIT 3</b> fica só com as 3 primeiras linhas: o “top 3”.'],
 draw:(p)=>{const s=[...AT].sort((a,b)=>b.valor-a.valor||a.id-b.id);return con("SELECT data, servico, valor\nFROM atendimentos\nORDER BY valor DESC"+(p>=1?"\nLIMIT 3;":";"),['data','servico','valor'],(p>=1?s.slice(0,3):s.slice(0,6)).map(a=>[a.data,a.servico,a.valor]),{n:1,num:[2],tight:p===0})}},
{kick:'O mecanismo',t:'A ordem em que o banco executa',steps:[
 'Você escreve começando pelo SELECT, mas o banco executa em outra ordem.',
 'Primeiro escolhe a tabela, filtra, agrupa, filtra os grupos, e só então monta as colunas, ordena e corta.',
 'Isso explica erros comuns. Por exemplo: um apelido criado no SELECT ainda não existe dentro do WHERE.'],
 draw:(p)=>K.flow(['FROM','WHERE','GROUP BY','HAVING','SELECT','ORDER BY','LIMIT'].map((b,i)=>({b,s:String(i+1)+'º',hi:p===2?b==='WHERE'||b==='SELECT':p===1,dim:p===0&&i>0,n:p===1})))},
{kick:'Agregação',t:'Contar, somar e tirar a média',steps:[
 'Funções de agregação resumem muitas linhas em uma: COUNT conta, SUM soma, AVG tira a média.',
 `Os mesmos números da aula anterior: 8 atendimentos, R$ ${AT.reduce((s,a)=>s+a.valor,0)} e média de ${K.brl(K.mean(AT.map(a=>a.valor)))}.`],
 draw:(p)=>con("SELECT COUNT(*) AS atendimentos,\n       SUM(valor) AS faturamento,\n       AVG(valor) AS ticket_medio\nFROM atendimentos;",['atendimentos','faturamento','ticket_medio'],p>=1?[[AT.length,AT.reduce((s,a)=>s+a.valor,0),br(K.mean(AT.map(a=>a.valor)))]]:null,{n:1,num:[0,1,2]})},
{kick:'Agregação',t:'GROUP BY: um resumo por grupo',steps:[
 '<b>GROUP BY servico</b> separa os atendimentos em grupos, um por serviço.',
 'As funções de agregação rodam dentro de cada grupo. Sai uma linha por serviço.',
 'Regra de ouro: toda coluna no SELECT precisa estar no GROUP BY ou dentro de uma agregação.'],
 draw:(p)=>con("SELECT servico, COUNT(*) AS qtd, SUM(valor) AS total\nFROM atendimentos\nGROUP BY servico\nORDER BY total DESC;",['servico','qtd','total'],p>=1?grp():null,{n:p===1,num:[1,2]})},
{kick:'Agregação',t:'HAVING: filtrar os grupos',steps:[
 'Quer só os serviços que somaram mais de R$ 200? O filtro é sobre o grupo, então vai no <b>HAVING</b>.',
 '<b>WHERE</b> filtra linhas antes de agrupar. <b>HAVING</b> filtra grupos depois de agrupar.'],
 draw:(p)=>con("SELECT servico, SUM(valor) AS total\nFROM atendimentos\nGROUP BY servico\nHAVING SUM(valor) > 200;",['servico','total'],grp().filter(g=>g[2]>200).map(g=>[g[0],g[2]]),{n:p===0,num:[1]})},
{kick:'Junção',t:'JOIN: trazer o nome da cliente',steps:[
 'Atendimentos só tem o número da cliente. Para mostrar o nome, junte com a tabela clientes.',
 '<b>ON c.id = a.cliente_id</b> diz como as linhas se casam. As letras a e c são apelidos curtos para as tabelas.'],
 draw:(p)=>con("SELECT c.nome, a.servico, a.valor\nFROM atendimentos a\nJOIN clientes c ON c.id = a.cliente_id;",['nome','servico','valor'],innerRows().slice(0,5),{n:p===0,num:[2]})},
{kick:'Junção',t:'INNER JOIN ou LEFT JOIN?',init:{j:'inner',seen:{inner:1}},need:st=>Object.keys(st.seen).length>=2,
 steps:[st=>Object.keys(st.seen).length<2?'Agora partindo de clientes. Troque o tipo de junção e veja quem aparece.':st.j==='left'?'O <b>LEFT JOIN</b> mantém todas as clientes. Sem atendimento, a Duda aparece com <b>NULL</b>: o valor vazio do SQL.':'O <b>INNER JOIN</b> só mantém clientes com atendimento. A Duda some.',
  'Pergunta “quem não voltou?” pede LEFT JOIN: só ele mostra quem ficou sem par.'],
 on:(a,v,st)=>{if(a==='j'){st.j=v;st.seen[v]=1}},
 draw:(p,st)=>{const r=st.j==='left'?leftRows():leftRows().filter(x=>x[1]!=='NULL');return `<div class="col tight">${K.seg('j',[['inner','INNER JOIN'],['left','LEFT JOIN']],st.j)}${con(`SELECT c.nome, a.servico, a.valor\nFROM clientes c\n${st.j==='left'?'LEFT JOIN':'INNER JOIN'} atendimentos a ON a.cliente_id = c.id;`,['nome','servico','valor'],r,{num:[2],hi:st.j==='left'?[r.length-1]:[]})}</div>`}},
{kick:'Ferramentas',t:'CASE WHEN: criar categorias',steps:[
 '<b>CASE WHEN</b> funciona como um “se, então” dentro da consulta.',
 'Aqui, cada atendimento ganha uma faixa: premium a partir de R$ 150, padrão abaixo disso.'],
 draw:(p)=>con("SELECT servico, valor,\n  CASE WHEN valor >= 150 THEN 'premium'\n       ELSE 'padrão' END AS faixa\nFROM atendimentos;",['servico','valor','faixa'],p>=1?AT.slice(2,7).map(a=>[a.servico,a.valor,a.valor>=150?'premium':'padrão']):null,{n:1,num:[1],hi:[3]})},
{kick:'Ferramentas',t:'Datas: cada banco tem o seu jeito',steps:[
 'Guarde datas no formato ano-mês-dia. Assim, comparar como texto também ordena certo.',
 'Para extrair o mês ou a semana, as funções mudam de banco para banco. Consulte a documentação do seu.'],
 draw:(p)=>p===0?con("SELECT data, servico\nFROM atendimentos\nWHERE data BETWEEN '2026-11-10' AND '2026-11-20';",['data','servico'],AT.filter(a=>a.data>='2026-11-10'&&a.data<='2026-11-20').map(a=>[a.data,a.servico]),{n:1})
  :K.split(K.pane('SQLite',`<div class="term" style="padding:14px">${K.sql("strftime('%m', data)")}</div>`,{tag:'mês'}),K.pane('PostgreSQL',`<div class="term" style="padding:14px">${K.sql("EXTRACT(MONTH FROM data)")}</div>`,{tag:'mês',n:1}))},
{kick:'Organização',t:'CTE: consultas em etapas',steps:[
 'Pergunta: quais clientes gastaram acima da média das clientes? São duas etapas.',
 `Etapa 1, no <b>WITH</b>: o total de cada cliente. Ana ${byCli()[0].total}, Bia ${byCli()[1].total}, Carla ${byCli()[2].total}.`,
 `Etapa 2: comparar com a média desses totais, ${K.brl(avgTot)}. Só a Carla passa. O WITH cria uma tabela temporária com nome, e a consulta fica legível.`],
 draw:(p)=>con("WITH gasto AS (\n  SELECT cliente_id, SUM(valor) AS total\n  FROM atendimentos\n  GROUP BY cliente_id\n)\nSELECT cliente_id, total\nFROM gasto\nWHERE total > (SELECT AVG(total) FROM gasto);",['cliente_id','total'],p===0?null:p===1?byCli().map(x=>[x.id,x.total]):byCli().filter(x=>x.total>avgTot).map(x=>[x.id,x.total]),{n:1,num:[0,1],tight:1})},
{kick:'Intermediário',t:'Window functions: calcular sem perder as linhas',steps:[
 'GROUP BY junta linhas. Uma <b>window function</b> calcula olhando para outras linhas, mas mantém cada uma.',
 '<b>ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY data)</b> numera as visitas de cada cliente: 1ª, 2ª, 3ª.',
 'SUM(valor) OVER (ORDER BY data) dá o faturamento acumulado. LAG traz o valor da linha anterior.'],
 draw:(p)=>{const rows=[...AT].sort((a,b)=>a.data<b.data?-1:1);let acc=0;const cnt={};const out=rows.map(a=>{acc+=a.valor;cnt[a.cliente_id]=(cnt[a.cliente_id]||0)+1;return [a.data.slice(5).split('-').reverse().join('/'),a.cliente_id,a.valor,cnt[a.cliente_id],acc]});
  return con(p<2?"SELECT data, cliente_id, valor,\n  ROW_NUMBER() OVER (PARTITION BY cliente_id\n                     ORDER BY data) AS visita\nFROM atendimentos;":"SELECT data, cliente_id, valor,\n  SUM(valor) OVER (ORDER BY data) AS acumulado\nFROM atendimentos;",p<2?['data','cliente_id','valor','visita']:['data','cliente_id','valor','acumulado'],p===0?null:out.map(r=>p<2?r.slice(0,4):[r[0],r[1],r[2],r[4]]),{n:1,num:[1,2,3],tight:1,hi:p===1?[0,3,6]:[]})}},
{kick:'Organização',t:'Modelagem e índices',steps:[
 'Boa modelagem: cada fato guardado num lugar só, ligado por chaves. Foi o que vimos com clientes e atendimentos.',
 'Um <b>índice</b> é como o índice remissivo de um livro: o banco acha as linhas sem ler a tabela inteira. Acelera a leitura e deixa a escrita um pouco mais lenta.'],
 draw:(p)=>K.col(K.cards([{ic:K.icon('db'),b:'Um fato, um lugar',p:'nome da cliente só em clientes',hi:p===0},{ic:K.icon('bolt'),b:'Índice',p:'busca rápida por uma coluna',hi:p===1,n:p===1}]),p>=1?K.term(K.sql("CREATE INDEX idx_atend_cliente\nON atendimentos (cliente_id);"),{tag:'exemplo'}):'')},
{kick:'Prática 1 de 4',t:'WHERE ou HAVING?',quiz:{q:'Você quer só as clientes cujo total gasto passou de R$ 280. Onde vai o filtro SUM(valor) > 280?',
 opts:[{t:'No WHERE.',fb:'O WHERE roda antes de agrupar, quando a soma por cliente ainda não existe. O banco recusa.'},
 {t:'No HAVING, depois do GROUP BY cliente_id.',ok:1,fb:'O filtro é sobre o total de cada grupo, que só existe depois do GROUP BY. Resultado: Bia (300) e Carla (440).'},
 {t:'No ORDER BY.',fb:'ORDER BY só ordena. Não remove nenhuma linha.'}]}},
{kick:'Prática 2 de 4',t:'Conte as linhas',quiz:{q:'Quantas linhas retorna “clientes c LEFT JOIN atendimentos a ON a.cliente_id = c.id”? (Ana tem 3 atendimentos, Bia 3, Carla 2 e Duda nenhum.)',
 opts:[{t:'8',fb:'8 é o número de atendimentos. O LEFT JOIN acrescenta a Duda, mesmo sem atendimento.'},
 {t:'9',ok:1,fb:'3 + 3 + 2 linhas com par, mais 1 linha da Duda com NULL. O LEFT JOIN nunca descarta a tabela da esquerda.'},
 {t:'4',fb:'4 é o número de clientes. Cada atendimento gera uma linha própria na junção.'},
 {t:'12',fb:'Não há combinação de todos com todos. Só se juntam as linhas em que cliente_id bate com id.'}]}},
{kick:'Prática 3 de 4',t:'Conserte a consulta',quiz:{q:'“SELECT servico, SUM(valor) FROM atendimentos;” dá erro ou resultado estranho. O que falta?',
 opts:[{t:'GROUP BY servico.',ok:1,fb:'servico está no SELECT sem estar agrupado nem agregado. Com GROUP BY servico, sai uma soma por serviço.'},
 {t:'ORDER BY valor.',fb:'Ordenar não resolve: o problema é misturar uma coluna comum com uma agregação sem dizer como agrupar.'},
 {t:'WHERE valor > 0.',fb:'O filtro não muda o problema. Falta dizer em quais grupos somar.'}]}},
{kick:'Prática 4 de 4',t:'Escolha a ferramenta',quiz:{q:'Você quer listar cada atendimento e, ao lado, dizer se é a 1ª, 2ª ou 3ª visita daquela cliente. O que usar?',
 opts:[{t:'GROUP BY cliente_id.',fb:'GROUP BY junta as linhas de cada cliente em uma só. Você perderia os atendimentos individuais.'},
 {t:'ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY data).',ok:1,fb:'A window function numera dentro de cada cliente, em ordem de data, sem juntar as linhas.'},
 {t:'COUNT(*) no SELECT, sem mais nada.',fb:'Sem GROUP BY nem OVER, COUNT(*) devolve uma única linha com o total da tabela.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Com estes blocos você responde quase qualquer pergunta de negócio sobre um banco relacional.',
 'Miniprojeto: crie um banco SQLite ou PostgreSQL de vendas fictícias e responda 10 perguntas de negócio em SQL.'],
 draw:(p)=>K.cards([{b:'SELECT · FROM · WHERE',p:'quais colunas, de onde, quais linhas'},{b:'GROUP BY · HAVING',p:'resumo por grupo e filtro de grupo'},{b:'JOIN',p:'INNER casa pares, LEFT mantém todos da esquerda'},{b:'WITH e OVER',p:'consultas em etapas e cálculos por linha'}].map(c=>({...c,hi:p===0})))}
]});
})();
