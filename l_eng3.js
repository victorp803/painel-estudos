/* Aula Eng 02 — Prompt e contexto (aprofundamento da aula IA 2)
   Caso único: o atendente de 50 salões começa a ignorar regras porque o contexto ficou grande demais. */
(function(){
const {K}=Aula;
const schema=`{
  "type": "object",
  "properties": {
    "intencao": {"type": "string",
                 "enum": ["agendar", "remarcar", "preco", "outro"]},
    "servico":  {"type": "string",
                 "enum": ["Corte", "Escova", "Hidratação", "Coloração"]},
    "data":     {"type": "string", "description": "AAAA-MM-DD"}
  },
  "required": ["intencao"]
}`;
const pyd=`from pydantic import BaseModel, ValidationError
from typing import Literal, Optional

class Pedido(BaseModel):
    intencao: Literal["agendar", "remarcar", "preco", "outro"]
    servico: Optional[str] = None
    data: Optional[str] = None

try:
    pedido = Pedido.model_validate_json(texto_do_modelo)
except ValidationError as erro:
    ...  # pedir de novo, mostrando o erro ao modelo`;
const CAND=[['Corte',0.46,1],['corte',0.18,0],['Escova',0.12,1],['Oi',0.09,0],['Hidratação',0.08,1],['cabelo',0.07,0]];
function masked(on){const ok=CAND.filter(c=>!on||c[2]);const s=ok.reduce((a,c)=>a+c[1],0);return CAND.map(c=>({l:c[0],v:on&&!c[2]?0:c[1]/(on?s:1)}))}
const CTX=[['Prompt de sistema',4],['Ferramentas',6],['Exemplos',3],['Histórico',12],['Documentos',14],['Resultados de ferramentas',8]];

Aula.def({id:'eng3',line:'eng',title:'Prompt e contexto',
sources:[
 {t:'Anthropic: Effective context engineering for AI agents',u:'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents'},
 {t:'Anthropic: engenharia de prompt',u:'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview'},
 {t:'OpenAI: Structured Outputs',u:'https://developers.openai.com/api/docs/guides/structured-outputs'},
 {t:'Outlines: decodificação restrita',u:'https://github.com/dottxt-ai/outlines'},
 {t:'JSON Schema',u:'https://json-schema.org/'},
 {t:'Pydantic',u:'https://docs.pydantic.dev/'}],
screens:[
{kick:'Para começar',t:'A regra que sumiu',steps:[
 'O atendente agora carrega regras gerais, regras de cada salão, histórico, documentos e dez ferramentas. Cada chamada leva uns 40 mil tokens.',
 'Uma regra clara, “nunca ofereça desconto”, está lá. Mesmo assim, o atendente ofereceu 10% para uma cliente.',
 'O prompt não piorou. O que piorou foi o <b>contexto</b>: coisa demais competindo pela atenção do modelo.'],
 draw:(p)=>p<1?K.bars(CTX.map(([l,v])=>({l,v})),{fmt:v=>v+' mil',top:false,lw:'190px',lwm:'120px'})+`<p class="cap">tokens por chamada · ilustrativo</p>`:K.chat([{r:'u',who:'Cliente',h:'Se eu fizer corte e escova, tem desconto?'},{r:'a',who:'Atendente',h:'<span class="mark">Claro! Te dou 10% no pacote.</span>',n:p===1}])},
{kick:'A virada',t:'Da frase certa ao contexto certo',steps:[
 '<b>Engenharia de prompt</b>: como escrever as instruções.',
 '<b>Engenharia de contexto</b>: decidir, a cada chamada, o que entra na janela. Instruções, ferramentas, histórico, documentos, resultados.',
 'Num sistema com muitas voltas, a segunda pesa mais que a primeira.'],
 draw:(p)=>K.split(K.pane('Prompt',K.ul(['clareza, exemplos, tags','escrito uma vez']),{hi:p===0}),K.pane('Contexto',K.ul(['o que entra em cada chamada','muda a cada volta do sistema']),{hi:p>=1,dim:p===0,n:p===1}))},
{kick:'Contexto',t:'Um recurso que acaba',steps:[
 'Cada token a mais disputa a atenção do modelo com os outros. Em janelas cheias, a qualidade cai antes do limite técnico.',
 'O objetivo: o <b>menor conjunto de tokens de alto sinal</b> que leve à resposta certa.'],
 draw:(p)=>p===0?K.flow([{b:'Mais tokens',s:'tudo na janela'},{b:'Atenção diluída',hi:1},{b:'Regras esquecidas',hi:1}]):K.flow([{b:'Só o necessário',s:'alto sinal',n:1},{b:'Atenção concentrada',hi:1,n:1},{b:'Regras seguidas',hi:1,n:1}])},
{kick:'Contexto',t:'O prompt de sistema na altura certa',steps:[
 'Muito específico: uma lista enorme de “se acontecer X, faça Y”. Quebra no primeiro caso não previsto.',
 'Muito vago: “seja um bom atendente”. Não guia nada.',
 'Na medida: princípios claros, organizados em seções, com poucos exemplos bem escolhidos.'],
 draw:(p)=>K.cards([{b:'Específico demais',p:'50 regras “se… então…”',hi:p===0},{b:'Vago demais',p:'“seja um bom atendente”',hi:p===1},{b:'Na medida',p:'princípios + seções + exemplos',hi:p===2}])},
{kick:'Contexto',t:'Ferramentas enxutas',steps:[
 'Cada ferramenta ocupa contexto com nome, descrição e parâmetros.',
 'Ferramentas que se sobrepõem confundem. Se você ficaria em dúvida sobre qual usar, o modelo também fica.'],
 draw:(p)=>K.split(K.pane('Antes: 10 ferramentas',K.ul(['buscar_cliente','procurar_cliente_por_nome','listar_clientes','…']),{hi:p===1}),K.pane('Depois: 4 ferramentas',K.ul(['buscar_cliente(nome ou telefone)','ver_horarios','remarcar','enviar_mensagem']),{hi:p===1,n:p===1}))},
{kick:'Contexto',t:'Carregar só quando precisar',steps:[
 'Em vez de colocar os documentos de todos os 50 salões no prompt, guarde só referências: o id do salão, o nome do documento.',
 'O modelo busca o detalhe por uma ferramenta quando a conversa pede. Isso é recuperação <b>na hora certa</b>.'],
 draw:(p)=>K.flow([{b:'Janela',s:'salão 12 · docs: precos, regras'},{b:'Ferramenta',s:'ler_doc("precos")',hi:p===1,dim:p<1,n:p===1},{b:'Só o que importa',s:'entra na janela',dim:p<1,n:p===1}])},
{kick:'Contexto',t:'Tarefas longas',steps:[
 '<b>Compactar</b>: quando a janela enche, resumir o histórico e seguir com o resumo.',
 '<b>Notas</b>: o agente escreve o que decidiu num arquivo ou banco e consulta depois, fora da janela.',
 '<b>Subagentes</b>: uma tarefa pesada roda num agente com janela limpa e devolve só o resumo.'],
 draw:(p)=>K.cards([{b:'Compactar',p:'histórico vira resumo',hi:p===0},{b:'Notas',p:'memória fora da janela',hi:p===1},{b:'Subagentes',p:'janela limpa, resposta curta',hi:p===2}])},
{kick:'Mecanismo',t:'Aprender dentro do contexto',steps:[
 'Modelos aprendem padrões novos só com exemplos no prompt, sem mudar os pesos. Isso é <b>aprendizado em contexto</b>.',
 'Com três mensagens classificadas como exemplo, o modelo passa a classificar as próximas do mesmo jeito.',
 'Vale enquanto os exemplos estão na janela. Saiu da janela, acabou o efeito.'],
 draw:(p)=>K.table(['mensagem','intenção'],[['Quero marcar escova sexta','agendar'],['Quanto é a hidratação?','preco'],['Preciso mudar meu horário','remarcar'],['Tem horário amanhã de manhã?',p>=1?'<b>agendar</b>':'?']],{hiRows:[3]})},
{kick:'Estrutura',t:'Saída que o código consegue ler',steps:[
 'O atendente precisa transformar a mensagem em dados: intenção, serviço e data. Texto livre não serve para o código.',
 'Um <b>JSON Schema</b> descreve o formato: campos, tipos, valores permitidos (enum) e o que é obrigatório.'],
 draw:(p)=>p===0?K.chat([{r:'u',who:'Cliente',h:'quero marcar corte sábado dia 19'},{r:'a',who:'Saída esperada',h:'{"intencao": "agendar", "servico": "Corte", "data": "2026-12-19"}'}]):`<div class="tight" style="width:min(720px,100%)">${K.term(K.py(schema),{tag:'schema'}).replace('class="term"','class="term code"')}</div>`},
{kick:'Estrutura',t:'Validar sempre',steps:[
 'Mesmo pedindo JSON, a resposta pode vir com campo faltando, valor fora da lista ou texto antes do JSON.',
 'Valide com uma biblioteca como o <b>Pydantic</b>. Se falhar, peça de novo mostrando o erro ao modelo.'],
 draw:(p)=>K.cell(pyd,null,{stack:1,tight:1})},
{kick:'Estrutura',t:'Decodificação restrita',steps:[
 'Dá para ir além de pedir e validar: impedir que tokens inválidos sejam escolhidos.',
 'Depois de {"servico": ", só os tokens que mantêm o JSON válido segundo o schema ficam no sorteio. “corte” minúsculo, “Oi” e “cabelo” saem.',
 'Isso é <b>decodificação restrita</b>. Provedores oferecem como “structured outputs”; em modelos próprios, bibliotecas como Outlines fazem isso.'],
 draw:(p)=>K.col(K.chips(['{"servico": "','?'],{ghost:[1]}),K.bars(masked(p>=1),{max:p>=1?1:0.5,top:false}),`<p class="cap">${p>=1?'tokens fora do enum recebem chance zero':'chances sem restrição'} · ilustrativo</p>`)},
{kick:'Estrutura',t:'Qual caminho usar',steps:[
 'Pedir JSON no prompt e validar: funciona em qualquer modelo, mas pode falhar e exigir nova tentativa.',
 'Structured outputs do provedor: o formato vem garantido pelo schema. Prefira quando estiver disponível.',
 'Modelo próprio, rodando no seu servidor: decodificação restrita com uma biblioteca.'],
 draw:(p)=>K.cards([{b:'Prompt + validação',p:'qualquer modelo; pode falhar',hi:p===0},{b:'Structured outputs',p:'formato garantido pelo provedor',hi:p===1},{b:'Restrita local',p:'Outlines e afins',hi:p===2}])},
{kick:'Prática 1 de 4',t:'A regra esquecida',quiz:{q:'O atendente ignora uma regra que está no prompt de sistema. O contexto tem 40 mil tokens. Primeira coisa a tentar?',
 opts:[{t:'Escrever a regra em maiúsculas e repetir três vezes.',fb:'Pode até ajudar um pouco, mas não ataca a causa: excesso de tokens disputando atenção.'},
 {t:'Enxugar o contexto: menos ferramentas, documentos só quando precisar, histórico resumido.',ok:1,fb:'Menos ruído, mais atenção para o que importa. É o princípio do menor conjunto de tokens de alto sinal.'},
 {t:'Trocar por um modelo com janela maior.',fb:'Janela maior permite colocar ainda mais coisa, mas não resolve a diluição da atenção.'}]}},
{kick:'Prática 2 de 4',t:'Ferramentas parecidas',quiz:{q:'Você tem buscar_cliente e procurar_cliente_por_nome. O que fazer?',
 opts:[{t:'Manter as duas, para o modelo ter opções.',fb:'Opções redundantes confundem a escolha e gastam contexto.'},
 {t:'Juntar numa ferramenta só, com parâmetros claros.',ok:1,fb:'Menos sobreposição, escolha mais fácil e menos tokens por chamada.'},
 {t:'Renomear uma delas.',fb:'O nome muda, a confusão de propósito continua.'}]}},
{kick:'Prática 3 de 4',t:'O campo inválido',quiz:{q:'O modelo devolveu {"intencao": "marcar", ...}, mas o schema só aceita agendar, remarcar, preco ou outro. O que acontece com validação Pydantic?',
 opts:[{t:'Passa, porque é um texto.',fb:'O tipo Literal só aceita os valores listados. “marcar” é recusado.'},
 {t:'Gera ValidationError, e você pode pedir de novo mostrando o erro.',ok:1,fb:'A validação pega o valor fora da lista. Com decodificação restrita, esse token nem seria escolhido.'},
 {t:'O Pydantic corrige para “agendar” sozinho.',fb:'O Pydantic não adivinha a intenção. Ele valida e acusa o erro.'}]}},
{kick:'Prática 4 de 4',t:'Aprendizado em contexto',quiz:{q:'Você colocou 3 exemplos de classificação no prompt. O que acontece com os pesos do modelo?',
 opts:[{t:'Mudam um pouco a cada chamada.',fb:'Na inferência os pesos ficam fixos, como na primeira aula.'},
 {t:'Não mudam: o efeito vem dos exemplos na janela e some quando eles saem.',ok:1,fb:'Aprendizado em contexto age pela atenção aos exemplos, não por treino.'},
 {t:'Mudam para sempre, para todos os usuários.',fb:'Isso seria treino ou fine-tuning, assunto de outra aula.'}]}},
{kick:'Fechamento',t:'O que você leva desta aula',steps:[
 'O que entra na janela importa tanto quanto como você escreve.',
 'Exercício: meça os tokens de cada parte do contexto do seu projeto e corte o que não muda a resposta.'],
 draw:(p)=>K.cards([{b:'Contexto é finito',p:'menos tokens, mais sinal'},{b:'Na hora certa',p:'referências + ferramentas'},{b:'Schema + validação',p:'código lê a saída'},{b:'Decodificação restrita',p:'formato garantido'}].map(c=>({...c,hi:p===0})))}
]});
})();
