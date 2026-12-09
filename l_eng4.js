/* Aula Eng 03 — Representações (aprofundamento de embeddings da aula IA 3)
   Caso único: a busca nos documentos dos 50 salões falha de dois jeitos opostos. */
(function(){
const {K}=Aula;
const enc=`from sentence_transformers import SentenceTransformer

modelo = SentenceTransformer("all-MiniLM-L6-v2")
trechos = ["Escova definitiva: R$ 250",
           "Pacote PX-12: corte + escova",
           "Horário: terça a sábado, 9h às 19h"]
vetores = modelo.encode(trechos, normalize_embeddings=True)
print(vetores.shape)`;
const pgv=`CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE trechos (
  id bigserial PRIMARY KEY,
  salao_id int,
  texto text,
  embedding vector(384)
);
CREATE INDEX ON trechos USING hnsw (embedding vector_cosine_ops);

-- os 5 trechos mais parecidos com a pergunta
SELECT texto FROM trechos
WHERE salao_id = 12
ORDER BY embedding <=> $1
LIMIT 5;`;
const DOCS=[['D1','Escova definitiva (progressiva): R$ 250',1,4],['D2','Pacote PX-12: corte + escova',3,1],['D3','Tabela de preços das escovas',2,2],['D4','Regras do pacote de dezembro',4,3]];
const rrf=DOCS.map(d=>({id:d[0],t:d[1],sem:d[2],kw:d[3],s:1/(60+d[2])+1/(60+d[3])})).sort((a,b)=>b.s-a.s);
const sq=v=>v.toFixed(5).replace('.',',');

Aula.def({id:'eng4',line:'eng',title:'Representações',
sources:[
 {t:'What are embeddings, de Vicki Boykis',u:'https://vickiboykis.com/what_are_embeddings/'},
 {t:'Sentence Transformers',u:'https://sbert.net/'},
 {t:'pgvector: busca vetorial no PostgreSQL',u:'https://github.com/pgvector/pgvector'},
 {t:'FAISS, da Meta',u:'https://github.com/facebookresearch/faiss'},
 {t:'Reciprocal Rank Fusion (Cormack, Clarke e Büttcher, 2009)',u:'https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf'},
 {t:'roadmap-engenharia-ia, de Felipe Bossolani',u:'https://github.com/felipebossolani/roadmap-engenharia-ia'}],
screens:[
{kick:'Para começar',t:'Duas buscas, dois erros',steps:[
 'Uma cliente pergunta “quanto sai a progressiva?”. O documento diz “escova definitiva”. A busca por palavras não acha nada.',
 'Outra pergunta pelo “pacote PX-12”. A busca por significado traz pacotes parecidos, mas não o PX-12.',
 'Cada busca falha onde a outra acerta. Esta aula explica as duas e como juntá-las.'],
 draw:(p)=>K.split(K.pane('“quanto sai a progressiva?”',`<p style="margin:0">por palavras: <span class="mark">nada encontrado</span></p>${p>=2?'<p style="margin:6px 0 0">por significado: <span class="markok">escova definitiva</span></p>':''}`,{hi:p===0}),K.pane('“pacote PX-12”',p>=1?`<p style="margin:0">por significado: <span class="mark">pacote de dezembro</span></p>${p>=2?'<p style="margin:6px 0 0">por palavras: <span class="markok">PX-12</span></p>':''}`:'<p class="cap" style="text-align:left">…</p>',{hi:p===1,n:p===1}))},
{kick:'A virada',t:'Buscar por palavras ou por significado',steps:[
 '<b>Busca léxica</b>: compara as palavras escritas. Ótima para códigos, nomes e termos exatos.',
 '<b>Busca semântica</b>: compara significados, usando embeddings. Ótima para sinônimos e perguntas escritas de outro jeito.'],
 draw:(p)=>K.split(K.pane('Léxica',K.ul(['“PX-12” acha “PX-12”','“progressiva” não acha “definitiva”']),{hi:p===0}),K.pane('Semântica',K.ul(['“progressiva” acha “definitiva”','“PX-12” vira um significado vago']),{hi:p===1,dim:p===0,n:p===1}))},
{kick:'Embeddings',t:'Gerar embeddings na prática',steps:[
 'Um modelo de embeddings transforma cada trecho num vetor de tamanho fixo. Este modelo gera 384 números por trecho.',
 'Use <b>o mesmo modelo</b> para os documentos e para as perguntas. Vetores de modelos diferentes não são comparáveis.'],
 draw:(p)=>K.cell(enc,'(3, 384)',{stack:1,tight:1})},
{kick:'Similaridade',t:'Cosseno: o ângulo entre dois vetores',steps:[
 'A <b>similaridade de cosseno</b> mede o ângulo entre dois vetores, ignorando o tamanho deles. Vai de −1 a 1.',
 'Perto de 1: mesma direção, significado parecido. Perto de 0: sem relação.'],
 draw:(p)=>{const W=360,H=220,o=[40,190],v=(a,l,c)=>{const x=o[0]+Math.cos(a)*240,y=o[1]-Math.sin(a)*170;return `<line x1="${o[0]}" y1="${o[1]}" x2="${x}" y2="${y}" stroke="${c}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="6" fill="${c}"/><text x="${x+8}" y="${y-6}" font-size="16" fill="${c}">${l}</text>`};
  return `<svg viewBox="0 0 ${W} ${H}" style="width:min(${W}px,100%);height:auto" role="img" aria-label="Vetores com ângulos diferentes">${v(0.75,'pergunta','var(--c)')}${v(0.62,'definitiva','var(--ink)')}${p>=1?v(0.08,'horário','var(--mut)'):''}<text x="80" y="${H-8}" font-size="15" fill="var(--mut)">${p>=1?'ângulo pequeno = parecido':'ângulo entre os vetores'}</text></svg>`}},
{kick:'Similaridade',t:'Cosseno, produto escalar ou distância',steps:[
 'Três medidas aparecem nas ferramentas: cosseno, produto escalar e distância euclidiana.',
 'Com vetores normalizados (tamanho 1), as três dão a mesma ordem de resultados. Normalize e use a que o seu banco suporta melhor.'],
 draw:(p)=>K.cards([{b:'Cosseno',p:'ângulo; ignora tamanho'},{b:'Produto escalar',p:'igual ao cosseno se normalizado'},{b:'Euclidiana',p:'distância; menor é mais parecido'}].map(c=>({...c,hi:p===1})))},
{kick:'Escala',t:'Comparar com todos não escala',steps:[
 'A busca exata compara a pergunta com cada vetor guardado. Com milhares de trechos, tudo bem.',
 'Com milhões, fica lento. A saída é a busca <b>aproximada</b> de vizinhos (ANN): troca um pouco de precisão por muita velocidade.'],
 draw:(p)=>K.bars([{l:'10 mil',v:1},{l:'1 milhão',v:100},{l:'+ ANN',v:2}].slice(0,p===0?1:3),{fmt:v=>'×'+v,top:false})+`<p class="cap">tempo relativo de busca · ilustrativo</p>`},
{kick:'Escala',t:'HNSW: um grafo de atalhos',steps:[
 'O índice <b>HNSW</b> liga cada vetor aos vizinhos próximos, em camadas: poucas ligações longas em cima, muitas curtas embaixo.',
 'A busca começa no topo, dá saltos longos e vai descendo até achar os vizinhos mais próximos. Visita só uma pequena parte dos vetores.',
 'O preço: às vezes um vizinho verdadeiro fica de fora. A taxa de acerto se chama <b>recall</b>, e dá para ajustar.'],
 draw:(p)=>K.flow([{b:'Camada 2',s:'saltos longos',hi:p>=1},{b:'Camada 1',s:'saltos médios',hi:p>=1,n:p===1},{b:'Camada 0',s:'vizinhos próximos',hi:p>=1,n:p===1},{b:'Resultado',s:p===2?'recall ~ 95–99%':'top 5',hi:p===2}])},
{kick:'Ferramentas',t:'Onde guardar os vetores',steps:[
 '<b>pgvector</b>: extensão do PostgreSQL. Vetores ao lado dos seus dados, com filtros SQL comuns. Ótimo ponto de partida.',
 '<b>FAISS</b>: biblioteca da Meta para busca vetorial em memória, muito rápida. Você cuida do resto.',
 'Bancos vetoriais dedicados existem para escalas grandes. Comece pelo que você já opera.'],
 draw:(p)=>K.cards([{ic:K.icon('db'),b:'pgvector',p:'PostgreSQL + vetores',hi:p===0},{ic:K.icon('bolt'),b:'FAISS',p:'biblioteca em memória',hi:p===1},{ic:K.icon('box'),b:'Bancos dedicados',p:'para escala grande',hi:p===2}])},
{kick:'Ferramentas',t:'pgvector na prática',steps:[
 'Uma coluna do tipo vector(384) guarda o embedding. Um índice HNSW acelera a busca por cosseno.',
 'O operador <b>&lt;=&gt;</b> é a distância de cosseno. Repare: dá para filtrar por salão no mesmo SQL.'],
 draw:(p)=>`<div class="tight" style="width:min(720px,100%)">${K.term(K.sql(pgv),{tag:'PostgreSQL + pgvector'}).replace('class="term"','class="term code"')}</div>`},
{kick:'Léxica',t:'BM25: a busca por palavras bem feita',steps:[
 'O <b>BM25</b> pontua um documento pelas palavras da pergunta que ele contém.',
 'Palavras raras valem mais: “PX-12” pesa muito, “de” quase nada. E repetir a palavra mil vezes não ajuda além de um ponto.'],
 draw:(p)=>K.bars([{l:'PX-12',v:3.2},{l:'pacote',v:1.1},{l:'de',v:0.05}],{fmt:v=>v.toFixed(1).replace('.',','),top:false})+`<p class="cap">peso de cada palavra · ilustrativo</p>`},
{kick:'Híbrida',t:'Juntar as duas listas',steps:[
 'Na <b>busca híbrida</b>, você roda as duas buscas e combina os resultados.',
 'O jeito mais usado é o <b>RRF</b>: cada documento soma 1 ÷ (60 + posição) em cada lista. Não precisa comparar notas de escalas diferentes.',
 `Resultado para “pacote PX-12 com progressiva”: ${rrf[0].id} sobe para o topo porque vai bem nas duas listas.`],
 draw:(p)=>K.table(['doc','semântica','léxica',p>=1?'RRF':''],(p>=1?rrf:DOCS.map(d=>({id:d[0],sem:d[2],kw:d[3]}))).map(d=>[d.id,d.sem+'º',d.kw+'º',p>=1?sq(d.s):'']),{hiRows:p===2?[0]:[],num:[1,2,3]})},
{kick:'Cuidados',t:'Detalhes que derrubam a busca',steps:[
 'Trocou o modelo de embeddings? Gere de novo os vetores de todos os documentos.',
 'Para português, confira se o modelo foi treinado com várias línguas. Modelos só de inglês entendem mal as perguntas.',
 'Teste com perguntas reais das clientes e conte quantas vezes o trecho certo aparece entre os primeiros. Esse é o recall da sua busca.'],
 draw:(p)=>K.cards([{b:'Mesmo modelo',p:'documentos e perguntas',hi:p===0},{b:'Multilíngue',p:'português de verdade',hi:p===1},{b:'Recall@5',p:'o certo aparece no top 5?',hi:p===2}])},
{kick:'Prática 1 de 4',t:'Qual busca?',quiz:{q:'A cliente procura pelo código “PX-12”. Qual busca tende a acertar?',
 opts:[{t:'Semântica.',fb:'Códigos não têm significado próprio para o modelo de embeddings. Vira algo vago, parecido com qualquer pacote.'},
 {t:'Léxica (BM25).',ok:1,fb:'Termos raros e exatos pesam muito no BM25. “PX-12” acha “PX-12”.'},
 {t:'Nenhuma das duas.',fb:'A léxica resolve bem esse caso.'}]}},
{kick:'Prática 2 de 4',t:'Troca de modelo',quiz:{q:'Você trocou o modelo de embeddings das perguntas, mas manteve os vetores antigos dos documentos. O que acontece?',
 opts:[{t:'A busca melhora, porque o modelo novo é melhor.',fb:'Vetores de modelos diferentes vivem em espaços diferentes. A comparação perde o sentido.'},
 {t:'A busca piora muito: os vetores não são comparáveis.',ok:1,fb:'Gere de novo os embeddings de todos os documentos com o mesmo modelo.'},
 {t:'Nada muda.',fb:'Muda, e para pior. O espaço de representação é próprio de cada modelo.'}]}},
{kick:'Prática 3 de 4',t:'Calcule o RRF',quiz:{q:'Com k = 60, um documento em 1º lugar numa lista e 3º na outra recebe qual pontuação RRF?',
 opts:[{t:'1/61 + 1/63',ok:1,fb:'Cada lista contribui com 1 ÷ (60 + posição). Total ≈ 0,0323.'},
 {t:'1 + 3',fb:'O RRF usa o inverso da posição somada a k, não as posições diretamente.'},
 {t:'1/(61 × 63)',fb:'As contribuições das listas se somam, não se multiplicam.'}]}},
{kick:'Prática 4 de 4',t:'Milhões de trechos',quiz:{q:'Sua base passou de 10 mil para 5 milhões de trechos e a busca ficou lenta. O que fazer?',
 opts:[{t:'Criar um índice de busca aproximada, como HNSW.',ok:1,fb:'ANN visita só uma parte dos vetores. Ajuste os parâmetros para manter um bom recall.'},
 {t:'Diminuir os vetores para 3 números.',fb:'Perderia quase todo o significado. A busca ficaria rápida e inútil.'},
 {t:'Trocar cosseno por euclidiana.',fb:'Com vetores normalizados a ordem é a mesma. O gargalo é comparar com todos.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'Significado e palavra exata são buscas diferentes. Produção pede as duas.',
 'Exercício: monte 20 perguntas reais com o trecho certo de cada uma e meça o recall@5 da busca semântica, da léxica e da híbrida.'],
 draw:(p)=>K.cards([{b:'Embeddings',p:'mesmo modelo para tudo'},{b:'Cosseno',p:'normalize os vetores'},{b:'HNSW e pgvector',p:'escala com recall ajustável'},{b:'Híbrida com RRF',p:'semântica + BM25'}].map(c=>({...c,hi:p===0})))}
]});
})();
