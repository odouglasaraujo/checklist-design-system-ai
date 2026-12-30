# Como contribuir

Que bom ter você aqui. Este checklist melhora quando quem trabalha com design system conta o que funciona e o que falta. Você não precisa programar.

## Escolha um caminho

| Quero | Faça assim |
|---|---|
| Indicar uma referência | [Preencha este formulário](https://github.com/odouglasaraujo/checklist-design-system-ai/issues/new?template=referencia.yml) |
| Mudar ou propor um item | [Preencha este formulário](https://github.com/odouglasaraujo/checklist-design-system-ai/issues/new?template=item.yml) |
| Relatar um problema | [Preencha este formulário](https://github.com/odouglasaraujo/checklist-design-system-ai/issues/new?template=problema.yml) |
| Corrigir um texto curto | Abra o arquivo aqui no GitHub e clique no lápis |
| Mudar código ou aparência | Siga o passo a passo no fim desta página |
| Só conversar | [Abra uma conversa](https://github.com/odouglasaraujo/checklist-design-system-ai/discussions) |

Primeira vez em um projeto aberto? Procure a etiqueta [boa primeira contribuição](https://github.com/odouglasaraujo/checklist-design-system-ai/contribute). Para mudança grande, abra uma issue antes: assim você não trabalha em algo que pode não entrar.

## O que faz uma boa referência

1. É uma página pública, que abre sem login.
2. Mostra o critério em uso, em um produto ou projeto real.
3. Vem com o que observar, em até duas frases.
4. Se cobre só parte do critério, diz isso.

Artigo de opinião e página de venda ficam de fora. Se a referência é sua ou da sua empresa, conte: não impede, só precisa ser dito.

## O que faz um bom item

- Diz uma coisa só, e dá para responder "está pronto" ou "não está".
- Explica o que acontece sem ele.
- Vale para mais de uma empresa e mais de uma ferramenta.

O checklist fica em 64 itens. Um item novo entra no lugar de outro mais fraco, então diga qual.

## Como escrevemos

- Português direto, com frase curta. Termo técnico vem com explicação.
- Sem travessão. Sem promessa que não dá para provar.
- Número só com fonte e tamanho da amostra.
- Nunca inclua senha, dado pessoal, informação de cliente ou material interno de empresa.

## As palavras que usamos

Um nome para cada coisa, no texto e no código.

| Use | Para | Evite |
|---|---|---|
| **item** | Cada uma das 64 linhas do checklist | regra, tarefa, ponto |
| **área** | Um dos 8 grupos de itens | seção, categoria, módulo |
| **nível** | Base, Escala ou Autonomia | fase, etapa, maturidade |
| **pronto quando** | O critério que fecha um item | requisito, aceite |
| **prova** | O arquivo que mostra que está pronto | evidência, link |
| **referência** | A página pública que mostra um item | exemplo, inspiração |
| **exemplo** | O caso do Folha, um clube de livros fictício | referência, modelo |

## O que cada contribuição precisa

**Referência nova ou trocada**

1. Página pública, aberta e lida por você.
2. O campo `referencia` do item em `conteudo/areas/`, com `sistema`, `titulo`, `url` e `olhe`.
3. Em `olhe`, o que observar na página, inclusive o que falta nela.
4. `npm run links` sem página perdida.

**Item novo ou reescrito**

1. Uma issue antes, para combinar o motivo e qual item sai.
2. Todos os campos de [`area.schema.json`](esquema/area.schema.json).
3. O mesmo `id`, se o item continua sendo o mesmo.
4. `npm run validar` sem erro.

**Código ou aparência**

1. Cores, fontes e tempos de `app/tokens.css`.
2. Uso por teclado, nos dois temas e em tela pequena.
3. Um teste em `testes/fluxo.mjs`, se o comportamento mudou.
4. Imagem dos dois temas na proposta.

As pastas `site/` e `publicar/` são geradas. Não edite nelas.

Por segurança, o `.gitignore` deixa de fora todo arquivo novo na raiz. Se o seu precisa entrar, inclua o nome na lista do começo do `.gitignore`.

## Passo a passo para mudar código

Precisa do [Node](https://nodejs.org) 22 ou mais novo.

1. Faça um fork e clone o seu.
2. Instale o que os testes usam:

   ```bash
   npm ci
   npm run navegador
   ```

3. Crie um ramo, mude e veja o resultado:

   ```bash
   npm run montar
   ```

   Abra `site/index.html`.

4. Rode os testes. Eles conferem conteúdo, teclado, contraste, celular e leitura sem JavaScript:

   ```bash
   npm test
   ```

5. Abra um pull request contando o que mudou e por quê. O título diz o efeito da mudança, como "Troca a referência de Nome por função". Se mudou a aparência, inclua uma imagem.

## Se você usou IA

Pode usar. Diga que usou, confira o resultado e abra cada link antes de enviar. Quem assina a proposta responde por ela.

## Depois de enviar

Rode `npm test` antes de enviar, porque a conferência automática do GitHub pode demorar. Toda proposta é lida por uma pessoa, que pode aceitar, pedir ajuste ou recusar com o motivo. Este projeto é mantido no tempo livre, então a resposta pode demorar.

## Licença

Ao contribuir, você concorda em publicar o código com licença [MIT](LICENSE) e o texto com licença [CC BY 4.0](LICENSE-CONTEUDO.md).

A participação segue o [código de conduta](CODE_OF_CONDUCT.md).
