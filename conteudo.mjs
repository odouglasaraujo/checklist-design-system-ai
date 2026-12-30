// Fonte única do checklist. Mudou aqui: `npm run montar`.
// Cada área tem 3 itens de Base, 3 de Escala e 2 de Autonomia, nessa ordem.
export const versao = '1.3';
export const chamada = 'O checklist de design system para a era da IA.';
export const premissa = 'O que não está escrito, o agente inventa.';

export const niveis = [
  { id: 'base', nome: 'Base', frase: 'Um agente consegue ler o sistema sem adivinhar.' },
  { id: 'escala', nome: 'Escala', frase: 'Vários times e agentes chegam ao mesmo resultado.' },
  { id: 'autonomia', nome: 'Autonomia', frase: 'O agente propõe e mantém, com limite e supervisão.' },
];

export const quem = { P: 'Pessoa decide', J: 'Agente prepara, pessoa decide', A: 'Agente executa, pessoa confere' };

const fontes = {
  dtcg: ['Design Tokens: formato 2025.10', 'https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/'],
  resolver: ['Design Tokens: temas e contextos', 'https://www.w3.org/community/reports/design-tokens/CG-FINAL-resolver-20251028/'],
  material: ['Material Design: tokens', 'https://m3.material.io/foundations/design-tokens/overview'],
  agents: ['AGENTS.md', 'https://agents.md'],
  mcp: ['Especificação do MCP', 'https://modelcontextprotocol.io/specification/latest'],
  llms: ['llms.txt', 'https://llmstxt.org'],
  cloudscape: ['Cloudscape: arquivos para LLM', 'https://cloudscape.design/gen-ai/ai-tools/llms-txt-files/'],
  carbon: ['Carbon MCP', 'https://carbondesignsystem.com/developing/carbon-mcp/overview/'],
  figma: ['Figma: design systems e MCP', 'https://www.figma.com/blog/design-systems-ai-mcp/'],
  storybook: ['Storybook MCP', 'https://storybook.js.org/blog/storybook-mcp-for-react/'],
  guia: ['Storybook: guia para design systems e IA', 'https://storybook.js.org/tutorials/ai-ready-design-systems/'],
  dsds: ['DSDS: formato aberto de documentação, em rascunho', 'https://designsystemdocspec.org/'],
  viraui: ['ViraUI: documentação dentro do pacote', 'https://cdn.jsdelivr.net/npm/@viraui/react@2026.21.0/dist/specs/PROTOCOL.md'],
  cem: ['Custom Elements Manifest', 'https://custom-elements-manifest.open-wc.org/'],
  apg: ['WAI-ARIA: padrões de componentes', 'https://www.w3.org/WAI/ARIA/apg/'],
  wcag: ['WCAG 2.2', 'https://www.w3.org/TR/WCAG22/'],
  adr: ['Registros de decisão (ADR)', 'https://adr.github.io'],
  sanity: ['Sanity: avaliação com agentes', 'https://sanity.io/engineering/design-system-evals'],
  atlassian: ['Atlassian: contexto em arquivo e sob demanda', 'https://www.atlassian.com/blog/how-we-build/atlassians-design-md-is-here-what-we-learned-testing-portable-design-context-in-practice'],
  smashing: ['Smashing: documentação pronta para IA', 'https://smashingmagazine.com/2026/12/how-make-design-system-documentation-ai-ready/'],
  bill: ['BILL: um sistema para pessoas e agentes', 'https://www.bill.com/engineering/how-we-made-our-design-system-bilingual'],
  headway: ['Headway: cinco níveis', 'https://www.headway.io/blog/the-5-levels-of-an-ai-ready-design-system'],
  owasp: ['OWASP: riscos em aplicações com LLM', 'https://genai.owasp.org/llm-top-10/'],
};
const f = (...ids) => ids.map((id) => ({ nome: fontes[id][0], url: fontes[id][1] }));
const i = (id, quem, titulo, texto, semIsso, pronto, prova) => ({ id, quem, titulo, texto, semIsso, pronto, prova });

export const areas = [
  { id: 'intencao', nome: 'Intenção', chamada: 'O motivo antes da regra',
    texto: 'Uma pessoa pergunta por que a regra existe. O agente segue com o que tem. Esta área registra o que o sistema defende, para quem e o que ele recusa.',
    fontes: f('adr', 'smashing', 'guia'), itens: [
    i('proposito', 'P', 'Propósito em uma página', 'O resultado de negócio que o sistema sustenta, os produtos que ele atende e as pessoas que usam esses produtos.', 'O agente otimiza para a média da internet, que não conhece o seu negócio.', 'Existe uma página com objetivo, produtos atendidos e público, lida no início de qualquer tarefa.', 'proposito.md'),
    i('principios', 'P', 'Princípios que decidem empate', 'Cada princípio diz o que vence quando duas coisas boas competem: clareza ou densidade, velocidade ou segurança.', '"Simples e elegante" cabe em qualquer resposta, então não orienta nenhuma.', 'Cada princípio traz um exemplo real de escolha e o que foi deixado de lado.', 'principios.md'),
    i('limites', 'P', 'O que o sistema recusa', 'A lista do que está fora: usos proibidos, padrões abandonados e casos em que o time deve criar uma solução local.', 'Tudo que não está proibido parece permitido.', 'Há uma lista de recusas, cada uma com motivo e alternativa.', 'fora-de-escopo.md'),
    i('decisoes', 'J', 'Registro de decisões', 'Contexto, alternativas, escolha e consequência de cada decisão que mudou o sistema.', 'O time reabre discussões encerradas, e ninguém lembra por que a outra opção caiu.', 'As decisões dos últimos seis meses estão registradas, com data, dono e situação. O histórico completo fica fora do contexto padrão do agente.', 'decisoes/*.md'),
    i('forca', 'P', 'Força de cada regra', 'Deve, não deve, convém e evite têm significado definido. Toda regra usa uma dessas palavras, e a obrigatória diz como será conferida.', 'Se toda regra é "recomendada", o agente trata todas como opcionais.', 'As palavras de obrigação estão definidas em um só lugar, e toda regra obrigatória diz se quem confere é máquina ou pessoa.', 'regras.md'),
    i('vocabulario', 'J', 'Vocabulário único', 'Um nome para cada conceito, igual no design, no código, na documentação e no negócio, com sinônimos mapeados.', 'Modal, dialog e popup viram três componentes em vez de um.', 'Há um glossário com termo oficial, sinônimos aceitos e termos aposentados.', 'glossario.json'),
    i('precedencia', 'P', 'Quem vence no conflito', 'A ordem entre marca, acessibilidade, plataforma, produto e pedido da pessoa quando duas regras se contradizem.', 'O agente escolhe um lado em silêncio, e ninguém descobre que havia conflito.', 'A ordem está escrita e inclui quando o agente deve parar e perguntar.', 'precedencia.md'),
    i('motivo-junto', 'J', 'Motivo ao lado da regra', 'Cada regra importante traz o motivo em uma linha, a ligação para a decisão que a criou e a condição que a derrubaria.', 'Ninguém sabe quais regras ainda valem, e o agente mantém todas para sempre.', 'As regras obrigatórias têm motivo em uma linha, ligação para a decisão e data de revisão.', 'regras.json · campo motivo'),
  ] },
  { id: 'fundamentos', nome: 'Fundamentos', chamada: 'Valores que carregam significado',
    texto: 'Um agente lê o nome do token antes de ver a cor. Se o nome diz a função, ele acerta o uso. Se diz a aparência, ele chuta.',
    fontes: f('dtcg', 'resolver', 'material'), itens: [
    i('formato-tokens', 'A', 'Tokens em formato aberto', 'Cor, tipo, espaço, raio, sombra e movimento em JSON, no formato do Design Tokens Community Group.', 'Cada ferramenta interpreta seus valores de um jeito, e o agente copia o número solto.', 'Um arquivo de tokens válido, com tipo declarado, alimenta design e código.', 'tokens.json · $type e $value'),
    i('camadas', 'P', 'Nome por função', 'Duas camadas: valores brutos e tokens com função, como texto de apoio ou fundo de erro. O produto consome só a segunda.', 'Azul 500 vira cor de link, de borda e de gráfico no mesmo projeto.', 'Componentes e produtos usam somente tokens de função.', 'tokens/funcao.json'),
    i('descricao-token', 'J', 'Descrição em cada token', 'Quando usar, quando evitar e com que par ele funciona, dentro do próprio token.', 'Entre dois tokens parecidos, o agente escolhe pela ordem alfabética.', 'Todo token de função tem descrição com uso e limite.', 'tokens.json · $description'),
    i('pares', 'A', 'Pares de contraste aprovados', 'Quais textos podem ficar sobre quais fundos, com a razão medida em cada tema.', 'O agente usa dois tokens corretos numa combinação ilegível.', 'A tabela de pares é gerada dos tokens e cumpre WCAG AA.', 'contraste.json'),
    i('contextos', 'J', 'Temas como contexto declarado', 'Claro, escuro, marca, densidade e contraste alto como variações do mesmo token, com ordem de resolução definida.', 'O tema escuro vira uma segunda paleta, inventada tela a tela.', 'Trocar o contexto muda os valores sem mudar o nome de nenhum token.', '*.resolver.json'),
    i('escalas', 'P', 'Escalas com regra de escolha', 'Espaço, tipo e raio têm poucos degraus e um critério que diz qual usar em cada relação.', 'Os valores são do sistema e o ritmo da página é aleatório.', 'Cada degrau tem uma relação de uso: dentro do grupo, entre grupos, entre seções.', 'escalas.md'),
    i('ciclo-token', 'J', 'Token que se aposenta sozinho', 'Token antigo aponta o substituto no próprio arquivo, com prazo de saída.', 'O agente aprende com o código antigo e espalha o que você quer remover.', 'Todo token aposentado indica o substituto, e um agente abre a troca.', 'tokens.json · $deprecated'),
    i('sincronia', 'A', 'Design e código na mesma versão', 'Uma rotina compara variáveis do design com tokens do código e relata cada diferença.', 'O agente lê duas verdades e escolhe a que encontrou primeiro.', 'A comparação roda sozinha, e a diferença vira tarefa com dono.', 'relatorio-sincronia.json'),
  ] },
  { id: 'componentes', nome: 'Componentes', chamada: 'Contrato antes de aparência',
    texto: 'O agente precisa saber o que o componente aceita, o que ele proíbe e o que ele já resolve. Isso cabe num contrato que máquina lê e pessoa entende.',
    fontes: f('guia', 'cem', 'apg', 'storybook', 'cloudscape'), itens: [
    i('api', 'A', 'Propriedades geradas do código', 'Nome, tipo, valores aceitos e padrão de cada propriedade, extraídos do código e publicados como texto.', 'O agente inventa uma propriedade plausível, e o erro só aparece ao rodar.', 'A API de todos os componentes sai do código, sem edição à mão.', 'componentes/*.json'),
    i('quando', 'P', 'Quando usar e quando trocar', 'O problema que o componente resolve e qual outro escolher quando o caso muda.', 'O agente escolhe pelo nome, e todo aviso vira modal.', 'Cada componente cita pelo menos uma alternativa e o critério de troca.', 'botao.md · quando usar'),
    i('estados', 'J', 'Estados completos', 'Foco, carregando, vazio, erro, desabilitado e conteúdo longo existem e estão documentados.', 'O agente entrega o caminho feliz e improvisa o resto.', 'Cada componente tem a lista de estados, com um exemplo que roda.', 'botao.stories'),
    i('combinacoes', 'J', 'Combinações inválidas', 'O que não pode ser usado junto, declarado no tipo quando possível e no texto quando não.', 'Cada propriedade está certa, e a soma delas não faz sentido.', 'As combinações proibidas falham no tipo ou na conferência.', 'tipos e regras de lint'),
    i('teclado', 'J', 'Comportamento acessível por escrito', 'Teclas, ordem de foco, nome acessível e anúncios, ditos um a um, com a divisão entre o que o componente cuida e o que o time cuida.', '"Acessível por teclado" não diz ao agente qual tecla fecha o quê.', 'Cada componente interativo tem tabela de teclas e lista de responsabilidades.', 'botao.md · teclado'),
    i('par-design-codigo', 'J', 'Mesmo componente no design e no código', 'Nome, variantes e propriedades iguais nos dois lados, com a ligação entre eles registrada.', 'O agente lê o arquivo de design e recria do zero um componente que já existe.', 'Os componentes mais usados têm ligação direta entre design e código.', 'mapa-design-codigo.json'),
    i('partes', 'P', 'Partes e encaixes declarados', 'O que cada espaço interno aceita, o que é fixo e até onde dá para personalizar.', 'O agente sobrescreve estilo para resolver o que um encaixe já resolvia.', 'Cada componente composto lista partes, conteúdo aceito e limites.', 'cartao.json · partes'),
    i('falta', 'P', 'Saída para o que não existe', 'O que o agente faz quando nenhum componente serve: procura, relata o que procurou, propõe e espera.', 'A lacuna vira um componente paralelo que ninguém aprovou.', 'Há um caminho escrito para lacuna, e o agente para antes de criar.', 'lacunas.md'),
  ] },
  { id: 'padroes', nome: 'Padrões', chamada: 'Da peça à experiência',
    texto: 'Componente certo no lugar errado ainda é experiência ruim. Padrões ensinam ao agente como as peças resolvem a tarefa de uma pessoa.',
    fontes: f('guia', 'wcag', 'sanity', 'cloudscape'), itens: [
    i('tarefas', 'P', 'Padrões por tarefa', 'Buscar, preencher, confirmar, recuperar de erro: cada tarefa frequente tem uma solução de referência.', 'Dez pedidos parecidos geram dez fluxos diferentes.', 'As cinco tarefas mais frequentes do produto têm padrão documentado.', 'padroes/*.md'),
    i('trechos', 'J', 'Exemplos prontos para copiar', 'Trechos completos que rodam, com o motivo da composição, o caso em que servem e um nome que diz o que ensinam.', 'O agente aprende composição com o que encontrar no repositório, inclusive o que envelheceu.', 'Cada padrão tem um exemplo testado, e dá para saber o que ele ensina só pelo nome.', 'exemplos/*'),
    i('certo-errado', 'J', 'Contraexemplos explicados', 'O erro comum, o motivo de ser erro e a versão corrigida.', 'O agente repete o engano porque só conhece o acerto.', 'Cada padrão traz ao menos um contraexemplo com a correção.', 'padroes/*.md · evite'),
    i('voz', 'P', 'Voz com exemplos', 'Como o produto fala em erro, sucesso, espera e pedido de dado, com o certo e o errado lado a lado.', 'O texto sai correto e com a cara de qualquer outro produto.', 'Há exemplos aprovados para cada momento, e termos proibidos listados.', 'voz.md'),
    i('hierarquia', 'P', 'Regras de hierarquia', 'Quantas ações principais por página, o que vem primeiro, quando agrupar e quando separar.', 'Tudo ganha destaque, e a pessoa não sabe por onde começar.', 'As regras de composição podem ser conferidas por quem não participou do projeto.', 'composicao.md'),
    i('extremos', 'J', 'Conteúdo de verdade nos extremos', 'Nome longo, lista vazia, valor alto, outro idioma e conexão lenta fazem parte do padrão.', 'A tela funciona com o texto de exemplo e quebra com o primeiro cliente.', 'Os exemplos usam dados fictícios que cobrem os extremos.', 'dados-exemplo.json'),
    i('ia-interface', 'P', 'Padrões para produto com IA', 'Como mostrar que houve IA, de onde veio a resposta, o grau de certeza, como corrigir e como desfazer.', 'Cada time inventa a própria forma de pedir confiança.', 'Há padrão para origem, incerteza, espera, correção e desfazer.', 'padroes/ia.md'),
    i('geracao', 'J', 'Limites para interface gerada', 'Quais partes o agente pode montar na hora e quais precisam vir prontas e aprovadas.', 'Um fluxo sensível muda de forma a cada visita.', 'Há uma lista do que pode ser gerado em uso, com componentes permitidos.', 'geracao.json'),
  ] },
  { id: 'contexto', nome: 'Contexto', chamada: 'A informação certa, na hora do pedido',
    texto: 'Documentar é metade. A outra metade é fazer a parte certa chegar ao agente quando ele precisa, sem encher a janela com o resto.',
    fontes: f('agents', 'mcp', 'llms', 'dsds', 'viraui', 'carbon', 'atlassian', 'figma'), itens: [
    i('instrucoes', 'J', 'Porta de entrada para agentes', 'Um arquivo curto na raiz diz o que é o projeto, o que ler, o que rodar e o que nunca fazer.', 'Cada pessoa explica o sistema do seu jeito, a cada conversa.', 'O arquivo existe, cabe em uma leitura e aponta para o resto.', 'AGENTS.md'),
    i('texto-puro', 'A', 'Documentação em texto', 'Toda página pode ser lida sem abrir navegador, sem JavaScript e sem depender de imagem.', 'A regra está num vídeo, numa imagem ou numa aba que o agente não abre.', 'Cada página tem versão em markdown, gerada da mesma fonte que a página para pessoas.', '/componentes/botao.md'),
    i('indice', 'A', 'Índice do sistema', 'Uma lista única de componentes, padrões e tokens, com uma linha sobre cada um, o endereço e as peças de que ele depende.', 'O agente usa os três componentes que achou e ignora os outros quarenta.', 'O índice é gerado a cada versão, cobre todas as páginas e mostra o que uma mudança afeta.', 'llms.txt'),
    i('sob-demanda', 'J', 'Consulta sob demanda', 'O agente busca o componente ou a regra de que precisa, em vez de receber o manual inteiro.', 'O contexto enche de coisa irrelevante, custa mais e a regra importante se perde.', 'Um agente lista, busca e abre um item por vez, e cada página trata de um assunto só.', 'servidor MCP ou CLI'),
    i('receitas', 'J', 'Receitas para tarefas repetidas', 'Criar uma página, migrar um componente, revisar acessibilidade: instruções por tarefa, com ordem e critério de saída.', 'O resultado depende de quem escreveu o pedido.', 'As tarefas mais comuns têm receita versionada e testada.', 'skills/*/SKILL.md'),
    i('versao-contexto', 'A', 'Contexto com versão', 'Toda resposta informa a versão do sistema e a data. O contexto sai na mesma publicação do código, de preferência dentro do próprio pacote.', 'O agente segue a documentação nova com o pacote antigo instalado.', 'A versão lida pelo agente é conferida com a versão instalada.', 'cabeçalho com versão e data'),
    i('por-papel', 'P', 'Contexto por tarefa', 'Quem cria, quem revisa e quem migra recebe recortes diferentes do sistema.', 'O agente revisor usa as mesmas suposições do agente que criou.', 'Cada tarefa tem lista do que carregar e do que deixar fora.', 'contexto/*.json'),
    i('memoria', 'J', 'Correção vira regra', 'O que uma pessoa corrige volta ao sistema como regra, exemplo ou teste, depois de aprovado.', 'Você corrige a mesma coisa toda semana.', 'Existe um caminho da correção até a regra, com aprovação e data.', 'correcoes.md'),
  ] },
  { id: 'verificacao', nome: 'Verificação', chamada: 'Prova antes de confiança',
    texto: 'O agente diz que terminou com a mesma segurança quando acerta e quando erra. A conferência precisa vir do sistema.',
    fontes: f('guia', 'sanity', 'storybook', 'wcag', 'smashing'), itens: [
    i('lint', 'A', 'Regra que falha sozinha', 'Valor solto, componente paralelo e importação errada são barrados por conferência automática.', 'A regra depende de alguém lembrar dela na revisão.', 'As regras obrigatórias que dá para medir falham antes da entrega.', 'regras de lint'),
    i('acesso-auto', 'J', 'Acessibilidade em duas etapas', 'Teste automático em cada mudança e verificação humana com teclado e leitor de tela nos fluxos principais.', 'O teste automático passa, e a pessoa não consegue concluir a tarefa.', 'As duas etapas têm registro, com data e responsável.', 'relatorio-acessibilidade.md'),
    i('comando', 'A', 'Um comando para conferir', 'O agente roda uma linha e recebe o que está errado, onde e como corrigir.', 'Ele termina sem saber que quebrou algo.', 'Um único comando roda tudo e devolve erro com arquivo, linha e sugestão.', 'npm run conferir'),
    i('visual', 'A', 'Comparação visual', 'Imagens de referência por componente, tema e largura mostram o que mudou.', 'O código passa em tudo e o layout sai do lugar.', 'Toda mudança em componente gera comparação, e uma pessoa aprova.', 'capturas de referência'),
    i('avaliacoes', 'J', 'Avaliação com agentes', 'Um conjunto fixo de pedidos reais, repetido várias vezes, mede se o agente usa o sistema.', 'Uma demonstração boa vira prova, e a variação fica escondida.', 'Há pelo menos dez pedidos, cada um repetido, com critério de acerto escrito.', 'avaliacoes/*.json'),
    i('perguntas', 'A', 'Teste da documentação', 'Perguntas com uma resposta certa, feitas ao agente só com a documentação em mãos.', 'A página parece completa para quem já sabe a resposta.', 'O agente acerta propriedade, token, tecla e alternativa sem abrir o código.', 'perguntas.json'),
    i('regressao', 'A', 'Medição a cada versão', 'A avaliação roda quando muda o sistema, a instrução ou o modelo.', 'O modelo é trocado e a qualidade cai sem ninguém ligar as duas coisas.', 'Os resultados têm histórico e um limite que impede a publicação.', 'historico-avaliacoes.json'),
    i('autocorrecao', 'A', 'Correção com limite', 'O agente lê o erro, corrige só o que a própria mudança quebrou e confere de novo, com número máximo de tentativas.', 'Ele insiste, muda o que não devia e gasta sem avançar.', 'Existe limite de tentativas. Ao atingir, o agente chama uma pessoa e relata o que já estava quebrado.', 'limites.json'),
  ] },
  { id: 'governanca', nome: 'Governança', chamada: 'Autonomia tem dono',
    texto: 'Dar mais liberdade a um agente é uma decisão de risco. Ela precisa de alguém que responda, de limite escrito e de caminho de volta.',
    fontes: f('mcp', 'owasp', 'bill'), itens: [
    i('dono', 'P', 'Responsável por cada parte', 'Tokens, componentes, padrões, contexto e avaliações têm uma pessoa ou time que decide.', 'O agente abre a mudança e ninguém sabe quem aprova.', 'Toda parte do sistema tem dono localizável por pessoa e por agente.', 'donos.md'),
    i('permissoes', 'P', 'Leitura separada de escrita', 'O agente começa podendo consultar. Alterar, publicar e apagar pedem permissão própria.', 'Uma consulta simples tem poder de mudar o sistema.', 'As ferramentas de leitura e escrita são separadas, e a escrita pede aprovação.', 'permissoes.json'),
    i('dados', 'P', 'Dados fora do contexto', 'Segredo, dado pessoal e informação de cliente não entram em exemplo, instrução ou captura.', 'Um dado real vai parar num pedido, num registro ou num modelo externo.', 'Há regra escrita, dados fictícios nos exemplos e busca automática por segredos.', 'politica-de-dados.md'),
    i('niveis-autonomia', 'P', 'Níveis de autonomia', 'O que o agente faz sozinho, o que propõe e o que nunca faz, conforme o impacto da mudança.', 'Corrigir um texto e mudar um token global recebem o mesmo tratamento.', 'Cada tipo de mudança tem nível de autonomia e aprovador definidos.', 'autonomia.md'),
    i('contribuicao', 'P', 'Contribuição de agentes', 'O que uma proposta feita por agente precisa trazer: motivo, busca feita, testes e impacto.', 'O volume de propostas cresce mais rápido que a capacidade de revisar.', 'Há modelo de proposta e limite de volume por período.', 'contribuir.md'),
    i('origem', 'A', 'Origem rastreável', 'Dá para saber o que foi feito por agente, com qual instrução, versão do sistema e aprovação.', 'O problema aparece e ninguém consegue reconstruir como ele nasceu.', 'Cada mudança registra autoria, versão do contexto e quem aprovou.', 'registro de mudanças'),
    i('instrucao-maliciosa', 'J', 'Defesa contra instrução escondida', 'Texto vindo de site, arquivo ou comentário é tratado como dado. Servidores e receitas externas passam por revisão.', 'Um comentário qualquer passa a mandar no agente que mantém o sistema.', 'As fontes confiáveis estão listadas, e o cenário já foi testado.', 'fontes-confiaveis.json'),
    i('volta', 'P', 'Caminho de volta', 'Como interromper o agente, desfazer a mudança e avisar quem foi afetado.', 'A mesma velocidade que ajuda a criar espalha o erro.', 'A reversão foi ensaiada, e alguém fora do time consegue acionar.', 'reversao.md'),
  ] },
  { id: 'evolucao', nome: 'Evolução', chamada: 'O sistema aprende com o uso',
    texto: 'Um sistema que ninguém usa está completo e parado. Esta área liga adoção, custo e resultado para decidir o próximo investimento.',
    fontes: f('headway', 'atlassian', 'smashing'), itens: [
    i('primeiro-uso', 'J', 'Primeira entrega em um dia', 'Uma pessoa nova, com seu agente, sai do zero a uma página dentro do sistema sem pedir ajuda.', 'Quem não consegue começar cria por fora.', 'O roteiro foi testado com alguém que nunca usou o sistema.', 'comece-aqui.md'),
    i('mudancas', 'A', 'Registro de mudanças legível', 'O que mudou, quem é afetado e o que fazer, em texto que pessoa e agente seguem.', 'O agente atualiza a versão e deixa o uso antigo no lugar.', 'Toda versão lista mudanças que quebram, com o passo de correção.', 'CHANGELOG.md'),
    i('canal', 'P', 'Canal único de retorno', 'Dúvida, erro e lacuna chegam ao mesmo lugar, venham de pessoa ou de agente.', 'A falta de um componente só aparece quando já existem cinco versões dele.', 'Há um canal com prazo de resposta e classificação por tipo.', 'modelo de pedido'),
    i('adocao', 'A', 'Adoção medida no produto', 'Quanto da interface em uso vem do sistema, por time e por tipo de componente.', 'O número de componentes publicados cresce e o produto continua igual.', 'A medida sai do código em uso e tem histórico.', 'adocao.json'),
    i('desvio', 'A', 'Desvio com causa', 'Cada fuga do sistema é classificada: falta componente, falta contexto ou foi escolha.', 'Toda exceção parece indisciplina, inclusive a que revela uma lacuna.', 'Os desvios mais frequentes têm causa e decisão registradas.', 'desvios.json'),
    i('custo', 'J', 'Custo e retrabalho', 'Tempo, tokens gastos e número de correções até a entrega aprovada.', 'A geração parece rápida porque a conta do conserto fica em outro lugar.', 'O time acompanha correções por entrega e custo por tarefa aprovada.', 'painel de custo'),
    i('migracao', 'A', 'Migração feita por agente', 'Mudanças que quebram vêm com receita executável, teste e entrega em partes pequenas.', 'A versão nova existe há um ano e metade do produto usa a antiga.', 'Uma migração real foi concluída por agente e aprovada por pessoa.', 'migracoes/*'),
    i('resultado', 'P', 'Ligação com o negócio', 'O que o sistema mudou em prazo, qualidade, acessibilidade ou risco, em linguagem de quem investe.', 'Na hora de cortar custo, o sistema parece despesa.', 'Há um relato por trimestre com resultado, limite da medida e próxima aposta.', 'relato-trimestral.md'),
  ] },
];

export const itens = areas.flatMap((a) => a.itens.map((x, n) => Object.assign(x, { area: a.id, nivel: n < 3 ? 'base' : n < 6 ? 'escala' : 'autonomia' })));
