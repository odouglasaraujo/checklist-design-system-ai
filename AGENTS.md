# Instruções para agentes

Checklist de design system para pessoas e agentes de IA. São 64 itens em 8 áreas, publicados como página para pessoas e como texto para agentes.

## Só quer usar o checklist?

Você não precisa deste código. Leia direto:

- [`llms.txt`](https://checklist-design-system-ai.vercel.app/llms.txt): índice curto.
- [`checklist.json`](https://checklist-design-system-ai.vercel.app/checklist.json): todos os itens. Os campos estão em [`checklist.schema.json`](https://checklist-design-system-ai.vercel.app/checklist.schema.json).
- [`auditoria.md`](https://checklist-design-system-ai.vercel.app/auditoria.md): como avaliar um projeto, só em leitura, e o formato da resposta.

## Onde está cada coisa

| Pasta | O que tem |
|---|---|
| `conteudo/areas/` | Um arquivo por área: aula, exemplos, itens e referências |
| `conteudo/checklist.json` | Versão, níveis, ordem das áreas, fontes e vocabulário |
| `esquema/` | O formato de cada arquivo, em JSON Schema |
| `app/` | Aparência, ícones e comportamento da página |
| `scripts/` | Leitura do conteúdo, geração do site e conferência de links |
| `testes/` | Regras do conteúdo e uso da página no navegador |

`site/` e `publicar/` são geradas. Não edite nelas.

## Comandos

```bash
npm ci              # instala o que os testes usam
npm run navegador   # baixa o navegador dos testes, uma vez
npm run validar     # confere só o conteúdo, em segundos
npm run montar      # gera site/index.html
npm test            # confere tudo. Precisa passar antes de entregar
npm run links       # abre cada referência. Use ao mudar uma
```

## Regras

- **Deve** manter 64 itens: 3 de Base, 3 de Escala e 2 de Autonomia por área, nessa ordem.
- **Não deve** mudar o `id` de um item publicado. O progresso de quem usa depende dele.
- **Não deve** inventar referência. Abra a página, leia e descreva em `olhe` o que ela mostra. Sem uma boa, deixe o campo de fora.
- **Não deve** incluir número sem fonte, segredo, dado pessoal ou informação de cliente.
- **Deve** usar cor, fonte e tempo de `app/tokens.css`, sem valor solto.
- **Deve** funcionar por teclado, nos dois temas e com leitura sem JavaScript.
- **Convém** escrever frase curta, em português do Brasil. Travessão não passa nos testes.

Se duas regras se contradizem, ou se a mudança troca o sentido de um item, pare e pergunte.

## Ao terminar

Diga o que mudou, por quê, o que você conferiu e o que ficou em dúvida. Informe que houve uso de IA. O formato está no [guia de contribuição](CONTRIBUTING.md).
