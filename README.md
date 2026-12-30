<p align="center">
  <a href="https://odouglasaraujo.github.io/checklist-design-system-ai/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/imagens/abertura-escuro.png">
      <img src=".github/imagens/abertura-claro.png" width="860" alt="Página inicial do checklist: O checklist de design system para a era da IA.">
    </picture>
  </a>
</p>

<h1 align="center">Checklist de design system AI native</h1>

<p align="center">
  <b>O que não está escrito, o agente inventa.</b><br>
  64 itens para construir um design system que pessoas e agentes de IA conseguem usar, conferir e manter.
</p>

<p align="center">
  <a href="https://odouglasaraujo.github.io/checklist-design-system-ai/"><b>Abrir o checklist</b></a> ·
  <a href="CONTRIBUTING.md">Contribuir</a> ·
  <a href="https://github.com/odouglasaraujo/checklist-design-system-ai/discussions">Conversar</a> ·
  <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="https://github.com/odouglasaraujo/checklist-design-system-ai/actions/workflows/publicar.yml"><img src="https://github.com/odouglasaraujo/checklist-design-system-ai/actions/workflows/publicar.yml/badge.svg" alt="Situação dos testes e da publicação"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/código-MIT-111111" alt="Código com licença MIT"></a>
  <a href="LICENSE-CONTEUDO.md"><img src="https://img.shields.io/badge/conteúdo-CC_BY_4.0-111111" alt="Conteúdo com licença CC BY 4.0"></a>
</p>

## O que você encontra

| | |
|---|---|
| **8 áreas** | Intenção, fundamentos, componentes, padrões, contexto, verificação, governança e evolução |
| **3 níveis** | Base, Escala e Autonomia. Um prepara o outro |
| **Aula em cada seção** | Uma explicação curta e o mesmo pedido com e sem contexto |
| **62 referências reais** | Páginas públicas de design systems, com o que observar em cada uma |
| **Auditoria com agente** | Copie o pedido, rode no seu projeto e confirme o que ele encontrou |
| **Sem conta e sem coleta** | O progresso fica no navegador de quem usa |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/imagens/area-escuro.png">
  <img src=".github/imagens/area-claro.png" alt="Área Contexto, com a aula, o exemplo com e sem contexto e os itens para marcar">
</picture>

## Como usar

**No navegador:** [abra o checklist](https://odouglasaraujo.github.io/checklist-design-system-ai/), comece pela Base e marque o que o seu sistema já tem.

**Com o seu agente:** o mesmo conteúdo sai em texto.

| Arquivo | Para quê |
|---|---|
| [`checklist.md`](https://odouglasaraujo.github.io/checklist-design-system-ai/checklist.md) | Ler todos os itens em markdown |
| [`checklist.json`](https://odouglasaraujo.github.io/checklist-design-system-ai/checklist.json) | Usar os itens em outra ferramenta |
| [`auditoria.md`](https://odouglasaraujo.github.io/checklist-design-system-ai/auditoria.md) | Pedir ao agente uma avaliação do seu projeto, só em leitura |
| [`llms.txt`](https://odouglasaraujo.github.io/checklist-design-system-ai/llms.txt) | Mostrar ao agente onde está cada parte |

**No seu computador:** precisa do [Node](https://nodejs.org) 22 ou mais novo. Montar o site não instala nada.

```bash
git clone https://github.com/odouglasaraujo/checklist-design-system-ai.git
cd checklist-design-system-ai
node montar.mjs
```

Depois abra `site/index.html`.

## Como contribuir

Você não precisa programar. Escolha por onde começar:

| Quero | Caminho |
|---|---|
| Indicar uma página que mostra bem um item | [Sugerir referência](https://github.com/odouglasaraujo/checklist-design-system-ai/issues/new?template=referencia.yml) |
| Melhorar, trocar ou questionar um item | [Propor mudança](https://github.com/odouglasaraujo/checklist-design-system-ai/issues/new?template=item.yml) |
| Avisar que algo está quebrado ou errado | [Relatar problema](https://github.com/odouglasaraujo/checklist-design-system-ai/issues/new?template=problema.yml) |
| Tirar dúvida ou contar como você usou | [Conversar](https://github.com/odouglasaraujo/checklist-design-system-ai/discussions) |
| Escolher uma tarefa pronta para começar | [Boas primeiras contribuições](https://github.com/odouglasaraujo/checklist-design-system-ai/contribute) |

O [guia de contribuição](CONTRIBUTING.md) explica os critérios e o passo a passo.

## Como funciona por dentro

O conteúdo é escrito uma vez. O mesmo texto vira página para pessoas e arquivo para agentes.

```mermaid
flowchart LR
  A["conteudo.mjs<br>ensino.mjs<br>exemplos.json"] --> B["montar.mjs"]
  C["app/"] --> B
  B --> D["index.html<br>para pessoas"]
  B --> E["md, json e llms.txt<br>para agentes"]
```

| Arquivo | O que tem |
|---|---|
| `conteudo.mjs` | Áreas, níveis e os 64 itens |
| `ensino.mjs` | Aulas, lições, vocabulário e exemplos fictícios |
| `exemplos.json` | Referências reais, com link e o que observar |
| `app/` | Aparência, ícones e comportamento |
| `config.mjs` | Endereço, autoria, contato e doação |
| `montar.mjs` | Gera o site e os arquivos de texto |
| `testes/` | Conteúdo, teclado, contraste, celular e leitura sem JavaScript |

## Fazer a sua versão

Pode copiar, traduzir e adaptar, inclusive no trabalho. Troque o autor e o e-mail em `config.mjs`, mantenha o crédito e diga o que mudou. Para hospedar fora do GitHub, rode `node montar.mjs --publicar` e envie o conteúdo da pasta `publicar/`.

## Limites

O checklist organiza decisões e não certifica nada. Em privacidade, segurança e exigência legal, a palavra final é da área responsável na sua empresa. Cada referência mostra um ponto bem resolvido e não vale como aprovação do sistema inteiro.

## Licença e crédito

Código em [MIT](LICENSE). Conteúdo em [CC BY 4.0](LICENSE-CONTEUDO.md).

A ideia nasceu do [Design System Checklist](https://www.designsystemchecklist.com/pt), que ajudou muita gente a começar. Os itens e textos daqui foram escritos do zero.

Criado por [Douglas Araújo](https://www.linkedin.com/in/douglasp-araujo/). É a primeira de uma série de ferramentas abertas para a comunidade de design.
