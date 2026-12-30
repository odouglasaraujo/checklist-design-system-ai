// Gera checklist/site a partir de conteudo.mjs. Um HTML só, sem dependência, legível sem JavaScript.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import * as c from './conteudo.mjs';
import { createHash } from 'node:crypto';
import { config, pendente } from './config.mjs';
import { aulas, vocabulario, modelos } from './ensino.mjs';
import { NOME, checklistMd, pedidoAuditoria } from './formatos.mjs';

// --publicar gera a pasta final, sem os avisos de prévia. A pasta site/ é só para ver no computador.
const pacote = process.argv.includes('--publicar'), publicar = pacote || !!process.env.PUBLICAR;
const ler = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const e = (s) => String(s).replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
const exemplos = JSON.parse(ler('./exemplos.json'));
for (const a of c.areas) {
  Object.assign(a, aulas[a.id]);
  if (!a.aula || !a.cena || c.niveis.some((n) => !a.licoes[n.id])) throw new Error('Falta a aula de ' + a.id);
  for (const x of a.itens) {
    if (!(x.modelo = modelos[x.id])) throw new Error('Falta o exemplo escrito de ' + x.id);
    if (!exemplos[x.id]) continue;
    const { sistema, titulo, url, olhe } = exemplos[x.id];
    if (!/^https:\/\//.test(url) || !sistema || !titulo || !olhe) throw new Error('Referência incompleta: ' + x.id);
    x.referencia = { sistema, titulo, url, olhe };
  }
}
const d = { versao: c.versao, premissa: c.premissa, niveis: c.niveis, quem: c.quem, areas: c.areas };

const ids = [...c.itens, ...c.areas, ...c.niveis, { id: 'auditoria' }, { id: 'metodo' }, { id: 'apoiar' }, { id: 'inicio' }].map((x) => x.id);
if (new Set(ids).size !== ids.length) throw new Error('Há ids repetidos: ' + ids.filter((x, n) => ids.indexOf(x) !== n));
for (const a of c.areas) if (a.itens.length !== 8) throw new Error(`${a.id} precisa de 8 itens`);
if ((JSON.stringify(d) + JSON.stringify(vocabulario)).includes('—')) throw new Error('A marca não usa travessão');

const total = c.itens.length;
const nomeNivel = Object.fromEntries(c.niveis.map((n) => [n.id, n.nome]));
const tokens = ler('./app/tokens.css');

const simbolos = ler('./app/icones.svg').match(/<symbol[\s\S]*?<\/symbol>/g);
const usados = new Set();
const ic = (n) => { if (!simbolos.some((s) => s.includes(`id="i-${n}"`))) throw new Error('Ícone fora do conjunto: ' + n); usados.add(n); return `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`; };
const bola = (n, forte) => `<span class="bola${forte ? ' bola--forte' : ''}" aria-hidden="true">${ic(n)}</span>`;
const ICONE = { intencao: 'target', fundamentos: 'layers', componentes: 'blocks', padroes: 'branch', contexto: 'folder', verificacao: 'check', governanca: 'shield', evolucao: 'chart' };

// A abertura mostra um exemplo em andamento com os itens reais: cada linha começa por uma área, e as outras passam das bordas.
// A ordem em data-n é a ordem em que os itens são marcados; o progresso de quem usa fica no mapa.
const FRENTE = ['fundamentos', 'componentes', 'contexto', 'governanca'], FUNDO = ['intencao', 'padroes', 'verificacao', 'evolucao'];
const PRONTOS = 6, ordem = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2], [3, 0], [1, 2], [2, 1], [2, 2], [3, 1], [3, 2]];
for (let n = 3; n < 8; n++) for (let l = 0; l < 4; l++) ordem.push([l, n]);
const faixa = (id, linha) => {
  const a = c.areas.find((x) => x.id === id);
  return `${a.itens.map((x, n) => {
    const v = linha === undefined ? -1 : ordem.findIndex(([l, m]) => l === linha && m === n), estado = v < 0 || v > PRONTOS ? '' : v === PRONTOS ? 'agora' : 'feito';
    return `<a href="#${x.id}" tabindex="-1"${v < 0 ? '' : ` data-n="${v}"`}${estado && ` class="${estado}"`}><i>${ic('check')}</i>${e(x.titulo)}</a>`;
  }).join('')}`;
};
const parede = `<div class="parede" aria-hidden="true" data-prontos="${PRONTOS}">
      ${FRENTE.map((id, l) => `<div class="linha"><div class="linha__antes">${faixa(FUNDO[l])}</div>${faixa(id, l)}${faixa(FUNDO[(l + 1) % 4])}</div>`).join('\n      ')}
    </div>`;

const mapa = `<div class="mapa" role="group" aria-label="Mapa dos ${total} itens">
  <div class="mapa__topo"><span></span><div class="mapa__niveis">${c.niveis.map((n) => `<a class="mapa__nivel mapa__nivel--${n.id}" href="#${n.id}"><b>${n.nome}</b><span>${n.frase}</span></a>`).join('')}</div></div>
  ${c.areas.map((a) => `<div class="mapa__linha"><a class="mapa__area" href="#${a.id}">${bola(ICONE[a.id])}<span>${a.nome}</span></a><div class="mapa__itens">${a.itens.map((x) => `<a class="marca" data-marca="${x.id}" href="#${x.id}" aria-label="${e(`${x.titulo}. ${a.nome}, ${nomeNivel[x.nivel]}`)}"></a>`).join('')}</div><span class="conta" data-conta="${a.id}">0/8</span></div>`).join('\n  ')}
</div>`;

const item = (x) => `<li class="item" id="${x.id}" data-item="${x.id}" data-nivel="${x.nivel}">
  <input class="check" type="checkbox" id="c-${x.id}" aria-describedby="t-${x.id}">
  <div class="item__corpo">
    <h4><label for="c-${x.id}">${e(x.titulo)}</label></h4>
    <p id="t-${x.id}">${e(x.texto)}</p>
    <div class="sugestao" data-sugestao hidden></div>
    <details><summary>Entender melhor</summary>
      <dl>
        <div><dt>Sem isso</dt><dd>${e(x.semIsso)}</dd></div>
        <div><dt>Exemplo fictício</dt><dd class="modelo">${e(x.modelo)}</dd></div>
        <div><dt>Pronto quando</dt><dd class="forte">${e(x.pronto)}</dd></div>
        <div><dt>Prova</dt><dd><code>${e(x.prova)}</code></dd></div>
        <div><dt>Condução</dt><dd>${c.quem[x.quem]}</dd></div>
      </dl>
      <div class="acoes so-js"><button class="bt" data-copiar-item>${ic('copy')}Copiar pedido para o agente</button><button class="bt bt--texto" data-na aria-pressed="false">Não se aplica</button></div>
    </details>
  </div>
</li>`;

const lado = (t, [acha, faz], forte) => `<div${forte ? ' class="com"' : ''}><h4>${ic(forte ? 'check' : 'x')}${t}</h4><dl><div><dt>O agente encontra</dt><dd>${e(acha)}</dd></div><div><dt>O que ele faz</dt><dd>${e(faz)}</dd></div></dl></div>`;
const referencias = (l) => (l.length ? `<div class="refs"><h4>Referências reais</h4><ul>${l.map((x) => `<li><b>${e(x.referencia.sistema)}</b><div><a href="${e(x.referencia.url)}" target="_blank" rel="noopener">${e(x.referencia.titulo)}${ic('out')}</a><p>${e(x.referencia.olhe)}</p></div></li>`).join('')}</ul></div>` : '');

const area = (a, n) => {
  const prox = c.areas[n + 1];
  return `<section class="area" data-area="${a.id}" id="${a.id}">
  <header class="area__topo">
    ${bola(ICONE[a.id], 1)}
    <h2 class="titulo" tabindex="-1">${a.nome}</h2>
    <p class="chamada">${e(a.chamada)}.</p>
    <p class="texto">${e(a.texto)}</p>
  </header>
  <div class="area__pessoa">
  <div class="aula"><p>${e(a.aula)}</p>
    <figure class="cena"><figcaption>O mesmo pedido, duas respostas: <q>${e(a.cena.pedido)}</q></figcaption><div>${lado('Sem contexto', a.cena.sem)}${lado('Com contexto', a.cena.com, 1)}</div></figure>
  </div>
  ${c.niveis.map((v) => `<div class="grupo" data-grupo="${v.id}">
    <div class="grupo__topo"><h3>${e(a.licoes[v.id][0])}</h3><p>${v.nome}</p><span class="conta" data-conta="${a.id}:${v.id}"></span></div>
    <p class="licao">${e(a.licoes[v.id][1])}</p>
    <ul>${a.itens.filter((x) => x.nivel === v.id).map(item).join('\n')}</ul>
    ${referencias(a.itens.filter((x) => x.nivel === v.id && x.referencia))}
  </div>`).join('\n')}
  </div>
  <div class="area__agente" hidden><div class="acoes"><button class="bt" data-copiar-area>${ic('copy')}Copiar markdown</button></div><pre tabindex="0"></pre></div>
  <footer class="area__pe">
    <div><h3>Para ir mais fundo</h3><ul>${a.fontes.map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener">${e(s.nome)}</a></li>`).join('')}</ul></div>
    <a class="proxima" href="#${prox ? prox.id : 'inicio'}"><span>${prox ? 'Próxima área' : 'Fim das áreas'}</span><b>${prox ? prox.nome : 'Ver o mapa'}</b></a>
  </footer>
</section>`;
};

// Link que ainda não existe: na prévia aparece como pendência; na publicação, o bloco inteiro some
const bloco = (valor, nome, html) => { if (valor) return html; pendente(nome); return publicar ? '' : html; };
const botao = (url, icone, texto) => url ? `<a class="bt" href="${e(url)}" target="_blank" rel="noopener">${ic(icone)}${texto}</a>` : `<span class="falta">${texto}: falta o link em config.mjs</span>`;

const barra = (nome, v, forte) => `<div class="barra${forte ? ' barra--forte' : ''}"><span>${nome}</span><i style="--v:${v}%"></i><b>${v}%</b></div>`;
const S = { smash: 'https://smashingmagazine.com/2026/12/how-make-design-system-documentation-ai-ready/', sanity: 'https://sanity.io/engineering/design-system-evals', atl: 'https://www.atlassian.com/blog/how-we-build/atlassians-design-md-is-here-what-we-learned-testing-portable-design-context-in-practice' };
const fora = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;

let html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<!--seguranca-->
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${NOME}</title>
<meta name="description" content="${total} itens para construir um design system que pessoas e agentes de IA conseguem usar, conferir e manter.">
<meta property="og:title" content="${NOME}">
<meta property="og:description" content="${e(c.premissa)} ${total} itens com explicação e referências reais.">
${config.site ? `<link rel="canonical" href="${e(config.site)}">
<meta property="og:url" content="${e(config.site)}">
<meta property="og:image" content="${e(new URL('compartilhar.png', config.site).href)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${e(c.chamada)}">
<meta name="twitter:card" content="summary_large_image">
` : ''}<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR">
<meta name="theme-color" content="#F4F3EF">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#111"/><rect x="6" y="9" width="12" height="5" rx="2.5" fill="#F4F3EF"/><rect x="6" y="18" width="20" height="5" rx="2.5" fill="#D8FF3C"/></svg>')}">
<link rel="alternate" type="text/markdown" href="checklist.md" title="Versão para agentes">
<link rel="alternate" type="application/json" href="checklist.json">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Instrument+Serif:ital@1&family=JetBrains+Mono:wght@400&display=swap">
<script>document.documentElement.classList.add('js');try{var t=localStorage.getItem('checklist-tema');if(t==='claro'||t==='escuro')document.documentElement.dataset.tema=t}catch(e){}</script>
<style>
${tokens}
${ler('./app/app.css')}
</style>
</head>
<body>
<!--icones-->
<a class="pular" href="#x-conteudo">Pular para o conteúdo</a>
<div class="pagina">
<header class="topo">
  <a class="nome" href="#inicio">Design System <b>AI Native</b></a>
  <nav aria-label="Principal"><a href="#intencao" data-nav="checklist">Checklist</a><a href="#auditoria" data-nav="auditoria">Auditoria</a><a href="#metodo" data-nav="metodo">Método</a><a href="#apoiar" data-nav="apoiar">Apoiar</a></nav>
  <div class="topo__fim">${config.repo ? `<a class="topo__icone" href="${e(config.repo)}" target="_blank" rel="noopener" aria-label="Código no GitHub">${ic('github')}</a>` : ''}<button class="tema so-js" data-tema-botao aria-label="Usar tema escuro"><span aria-hidden="true"></span></button></div>
</header>

<main id="x-conteudo" tabindex="-1">
<section class="tela" data-tela="inicio" id="inicio">
  <div class="hero">
    <div class="hero__texto">
      <h1 tabindex="-1">${c.chamada.replace('design system', '<span>$&</span>').replace(/para .*$/, (x) => `<span>${x.replace(/(\S+)\.$/, '<em>$1</em>.')}</span>`)}</h1>
      <div class="hero__lado">
        <p><b>${e(c.premissa)}</b> Aprenda e confira, em ${total} itens, o que o seu design system precisa ter por escrito para pessoas e agentes.</p>
        <div class="acoes"><a class="bt bt--agora" data-proximo href="#${c.itens[0].id}">Começar pela Base</a><a class="bt" href="#auditoria">${ic('sparkle')}Auditar com um agente</a></div>
      </div>
    </div>
    ${parede}
  </div>
  <div class="painel">
    <div class="painel__topo"><h2 data-conclusao><span>${total} itens em aberto. </span><span>A Base vem primeiro.</span></h2><p data-apoio>Cada marca é um item. As linhas são áreas, e os níveis avançam da esquerda para a direita.</p></div>
    ${mapa}
    <p class="leitura so-js" data-leitura aria-hidden="true"></p>
    <div class="painel__pe so-js" data-saida hidden><button class="bt" data-plano>${ic('copy')}Copiar plano</button><button class="bt" data-baixar>${ic('download')}Baixar resultado</button><button class="bt bt--texto" data-recomecar>Recomeçar</button></div>
  </div>
  <div class="dados">
    <div><h2 class="titulo">O uso da IA correu na frente da documentação.</h2>
    <p class="texto">Dar acesso ao agente foi o passo mais rápido. Escrever o que ele encontra do outro lado ficou para depois, e é ali que o design system ganha ou perde escala.</p></div>
    <figure><div class="barras">${barra('Times que usam IA', 82)}${barra('Têm servidor MCP', 48)}${barra('Documentação muito pronta para IA', 17, 1)}</div>
    <figcaption>123 profissionais ouvidos pela zeroheight, que vende ferramenta de documentação. ${fora(S.smash, 'Smashing Magazine, dezembro de 2026')}.</figcaption></figure>
  </div>
</section>

<section class="tela tela--areas" data-tela="areas">
  <aside class="lado">
    <nav aria-label="Áreas"><ul>${c.areas.map((a) => `<li><a href="#${a.id}" data-lado="${a.id}"><span>${ic(ICONE[a.id])}${a.nome}</span><span class="conta" data-conta="${a.id}">0/8</span></a></li>`).join('')}</ul></nav>
    <nav aria-label="Níveis"><ul>${c.niveis.map((n) => `<li><a href="#${n.id}" data-lado="${n.id}"><span>${n.nome}</span><span class="conta" data-conta=":${n.id}"></span></a></li>`).join('')}</ul></nav>
  </aside>
  <div class="areas">
    <div class="leitor so-js"><div class="seg" role="group" aria-label="Quem vai ler"><button aria-pressed="true" data-leitor="pessoa">${ic('users')}Pessoa</button><button aria-pressed="false" data-leitor="agente">${ic('sparkle')}Agente</button></div></div>
    <header class="nivel__topo" hidden><h2 class="titulo" tabindex="-1" data-nivel-titulo></h2><p class="chamada" data-nivel-frase></p></header>
    ${c.niveis.map((n) => `<span class="ancora" id="${n.id}"></span>`).join('')}
    ${c.areas.map(area).join('\n')}
  </div>
</section>

<section class="tela tela--texto" data-tela="auditoria" id="auditoria">
  <h2 class="display display--m" tabindex="-1">O agente confere. Você <em>confirma</em>.</h2>
  <p class="chamada">Seu agente lê o projeto, compara com os ${total} critérios e devolve o que encontrou, com arquivo e linha.</p>
  <div class="passos">
    <div class="passo"><h3>${bola('sparkle')}Peça a auditoria</h3><div><p>Abra o agente dentro do projeto do design system e cole o pedido. Ele trabalha só em leitura.</p>
      <div class="acoes so-js"><button class="bt bt--agora" data-copiar-auditoria>${ic('copy')}Copiar pedido</button></div>
      <details class="pedido"><summary>Ler o pedido antes</summary><pre tabindex="0">${e(pedidoAuditoria(d))}</pre></details></div></div>
    <div class="passo so-js"><h3>${bola('doc')}Traga a resposta</h3><div><p>Cole o JSON que o agente devolveu. Ele é lido aqui no navegador e não sai dele. Um resultado baixado antes também serve.</p>
      <label class="oculto" for="x-colar">JSON da auditoria</label><textarea id="x-colar" rows="7" spellcheck="false" placeholder='{ "tipo": "auditoria", "itens": { … } }' aria-describedby="x-erro"></textarea>
      <p class="erro" id="x-erro" role="alert"></p>
      <div class="acoes"><button class="bt" data-importar>Ler resposta</button><label class="bt bt--texto"><input class="oculto" type="file" accept=".json,.txt,.md,application/json" data-arquivo>Abrir arquivo</label></div></div></div>
    <div class="passo so-js"><h3>${bola('check')}Confirme o que é verdade</h3><div data-revisao></div></div>
  </div>
</section>

<section class="tela tela--texto" data-tela="metodo" id="metodo">
  <h2 class="display display--m" tabindex="-1">Uma régua para dois <em>leitores</em>.</h2>
  <p class="chamada">Uma pessoa pergunta quando tem dúvida. O agente preenche a lacuna e segue. Por isso cada item termina em algo que os dois conseguem conferir.</p>
  <div class="passos">
    <div class="passo"><h3>O que é design context</h3><div><p>É o que o seu time sabe e a IA não: o motivo de uma decisão, o limite dela, a pessoa que usa e o que o negócio espera. Token e componente dizem o que existe. O contexto diz por que escolher um e não outro.</p></div></div>
    <div class="passo"><h3>Níveis</h3><div><dl class="lista">${c.niveis.map((n) => `<div><dt>${n.nome}</dt><dd>${n.frase}</dd></div>`).join('')}</dl><p>A ordem é de dependência. Autonomia sobre uma Base incompleta acelera o erro.</p></div></div>
    <div class="passo"><h3>O que conta como pronto</h3><div><p>Um item está pronto quando o critério é verdadeiro e existe uma prova: arquivo, relatório ou registro. O nome do arquivo é sugestão. O que não se aplica ao seu contexto sai da conta.</p></div></div>
    <div class="passo"><h3>Referências e exemplos</h3><div><p>As referências são páginas públicas de design systems e projetos abertos, lidas em dezembro de 2026. Cada uma mostra um ponto bem resolvido, às vezes só parte do critério, e não vale como aprovação do sistema inteiro.</p><p>Os exemplos fictícios são da Folha, um clube de assinatura de livros que inventamos para ensinar.</p></div></div>
    <div class="passo"><h3>Palavras que aparecem aqui</h3><div><dl class="lista">${vocabulario.map(([t, x]) => `<div><dt>${t}</dt><dd>${x}</dd></div>`).join('')}</dl></div></div>
    <div class="passo"><h3>O que as medições mostram</h3><div>
      <p>A Sanity refez o próprio sistema pensando em agentes e repetiu o mesmo pedido 30 vezes por modelo. No Opus 4.8, as telas que compilam foram de 40% para 100%. ${fora(S.sanity, 'Ver o teste')}.</p>
      <p>A Atlassian comparou contexto em arquivo único com consulta sob demanda. Numa tela de login, o arquivo único gastou cerca de 92% mais tokens. ${fora(S.atl, 'Ver o teste')}.</p>
      <p>As duas medições vêm de quem mantém o sistema avaliado, e a Atlassian avisa que o teste dela não é conclusivo. Use como direção e meça o seu.</p></div></div>
    <div class="passo"><h3>Limites</h3><div><p>O checklist organiza decisões e não certifica nada. Em privacidade, segurança e exigência legal, a palavra final é da área responsável na sua empresa.</p></div></div>
    <div class="passo"><h3>Seus dados</h3><div><p>O progresso fica salvo neste navegador. Não há conta, servidor nem medição de uso. A mensagem do rodapé abre no seu aplicativo de e-mail, e quem envia é você. As fontes tipográficas vêm do Google Fonts.</p></div></div>
    <div class="passo"><h3>Para o seu agente</h3><div><p>O mesmo conteúdo em formatos abertos: <a href="checklist.md">checklist.md</a>, <a href="checklist.json">checklist.json</a>, <a href="auditoria.md">auditoria.md</a> e <a href="llms.txt">llms.txt</a>.</p></div></div>
    <div class="passo"><h3>De onde veio a ideia</h3><div><p>Do ${fora('https://www.designsystemchecklist.com/pt', 'Design System Checklist')}, projeto aberto que ajudou muita gente a começar. Os itens, os critérios e a estrutura daqui foram escritos do zero para sistemas usados por agentes.</p></div></div>
  </div>
</section>

<section class="tela tela--texto" data-tela="apoiar" id="apoiar">
  <h2 class="display display--m" tabindex="-1">Aberto, gratuito e feito para ser <em>melhorado</em>.</h2>
  <p class="chamada">Esta ferramenta é livre para usar, copiar e adaptar. Ela melhora quando quem usa participa.</p>
  <div class="passos">
    <div class="passo"><h3>${bola('users')}Compartilhe</h3><div><p>Mande para alguém que está abrindo o design system para agentes de IA. É o apoio que chega mais longe.</p>
      <div class="acoes so-js"><button class="bt" data-copiar-link>${ic('copy')}Copiar link</button></div></div></div>
    ${bloco(config.repo, 'repo', `<div class="passo"><h3>${bola('chat')}Contribua com o que sabe</h3><div><p>Sugira uma referência melhor, aponte um erro ou proponha um item. Não precisa programar: um formulário curto no GitHub basta.</p>
      <div class="acoes">${botao(config.repo && config.repo + '/issues/new/choose', 'chat', 'Enviar sugestão')}${config.repo ? `<a class="bt bt--texto" href="${e(config.repo)}" target="_blank" rel="noopener">Ver o código</a>` : ''}</div></div></div>`)}
    ${bloco(config.apoio.url, 'apoio.url', `<div class="passo"><h3>${bola('heart')}Faça uma doação</h3><div><p>A doação ajuda a manter as referências em dia e a criar as próximas ferramentas. Quem não doa usa tudo do mesmo jeito.</p>
      <div class="acoes">${botao(config.apoio.url, 'heart', config.apoio.nome ? `Doar pelo ${e(config.apoio.nome)}` : 'Doar')}</div></div></div>`)}
    <div class="passo"><h3>${bola('doc')}O que você pode fazer com ela</h3><div><p>Usar no trabalho, traduzir, adaptar para o seu time e publicar a sua versão. O código tem licença ${fora('https://opensource.org/license/mit', 'MIT')} e o conteúdo, ${fora('https://creativecommons.org/licenses/by/4.0/deed.pt-br', 'CC BY 4.0')}. Mantenha o crédito, o link da licença e diga se mudou algo.</p></div></div>
    <div class="passo"><h3>${bola('folder')}O acervo</h3><div><p>Esta é a primeira de uma série de ferramentas abertas para a comunidade de design.</p></div></div>
  </div>
</section>
</main>
</div>

<footer class="rodape">
  <div class="rodape__dentro">
    <div class="contato">
      <div class="contato__texto">
        <h2>O que faltou <em>escrever</em><span>?</span></h2>
        <p>Sentiu falta de um item, achou um erro ou quer conversar sobre design system e IA? Conte para mim.</p>
        <div class="acoes">${config.autor ? `<a class="bt" href="${e(config.autor)}" target="_blank" rel="noopener">${ic('linkedin')}LinkedIn</a>` : ''}${config.repo ? `<a class="bt" href="${e(config.repo)}" target="_blank" rel="noopener">${ic('github')}GitHub</a>` : ''}</div>
      </div>
      ${bloco(config.email, 'email', `<div class="carta">
        <label class="so-js" for="x-mensagem">Sua mensagem</label>
        <textarea class="so-js" id="x-mensagem" maxlength="1500" placeholder="Oi, Douglas. Senti falta de…"></textarea>
        <div class="carta__pe"><p>${config.email ? 'Abre no seu aplicativo de e-mail, com o texto pronto.' : 'Prévia: falta o e-mail em config.mjs'}</p><a class="bt bt--agora" data-enviar href="mailto:${e(config.email)}?subject=${encodeURIComponent(NOME)}">${ic('chat')}Enviar por e-mail</a></div>
      </div>`)}
    </div>
    <nav class="rodape__links" aria-label="Rodapé">
      <div><h3>Checklist</h3><ul>${c.areas.map((a) => `<li><a href="#${a.id}">${a.nome}</a></li>`).join('')}</ul></div>
      <div><h3>Ferramenta</h3><ul><li><a href="#auditoria">Auditoria</a></li><li><a href="#metodo">Método</a></li><li><a href="#apoiar">Apoiar</a></li></ul></div>
      <div><h3>Aberto</h3><ul>${config.repo ? `<li><a href="${e(config.repo)}" target="_blank" rel="noopener">Código${ic('out')}</a></li>` : ''}<li><a href="checklist.md">Markdown</a></li><li><a href="checklist.json">JSON</a></li><li><a href="llms.txt">llms.txt</a></li></ul></div>
    </nav>
  </div>
  <div class="marca-grande"><svg viewBox="0 0 1000 104" role="img" aria-label="Douglas Araújo"><text x="-7" y="102" font-size="112" textLength="1011" lengthAdjust="spacingAndGlyphs">DOUGLAS <tspan font-weight="600">ARAÚJO</tspan></text></svg></div>
  <div class="rodape__fim"><p>${e(c.premissa)}</p><p>Versão ${c.versao}. Código MIT, conteúdo CC BY 4.0.</p></div>
</footer>
<dialog id="x-dialogo" aria-labelledby="x-dialogo-t"><h2 id="x-dialogo-t">Recomeçar do zero?</h2><p>As marcas e as sugestões do agente serão apagadas deste navegador. Baixe o resultado antes se quiser guardar.</p><form method="dialog" class="acoes"><button class="bt" value="nao" autofocus>Manter</button><button class="bt bt--tinta" value="sim">Apagar e recomeçar</button></form></dialog>
<div class="aviso" role="status" aria-live="polite" data-aviso></div>
<script type="application/json" id="x-dados">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>
<script>(() => {
${ler('./formatos.mjs').replace(/^export /gm, '')}
${ler('./app/app.js')}
})();</script>
</body>
</html>
`;

html = html.replace('<!--icones-->', () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${simbolos.filter((s) => usados.has(s.match(/id="i-([^"]+)/)[1])).join('')}</svg>`);
// Só roda o código desta página: a regra vai no próprio HTML e vale em qualquer servidor
const digital = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`).join(' ');
html = html.replace('<!--seguranca-->', () => `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${digital}; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">`);
const todos = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
if (new Set(todos).size !== todos.length) throw new Error('Id repetido no HTML: ' + todos.filter((x, n) => todos.indexOf(x) !== n));

const site = new URL(pacote ? './publicar/' : './site/', import.meta.url);
mkdirSync(site, { recursive: true });
const gravar = (n, t) => writeFileSync(new URL(n, site), t);
gravar('index.html', html);
if (existsSync(new URL('./app/compartilhar.png', import.meta.url))) copyFileSync(new URL('./app/compartilhar.png', import.meta.url), new URL('compartilhar.png', site));
gravar('checklist.md', checklistMd(d));
gravar('auditoria.md', pedidoAuditoria(d));
gravar('checklist.json', JSON.stringify({ nome: NOME, ...d }, null, 2) + '\n');
gravar('llms.txt', `# ${NOME}\n\n> ${c.premissa} ${total} itens em ${c.areas.length} áreas e três níveis, cada um com explicação, critério de pronto, prova e, quando existe, referência real.\n\n## Conteúdo\n\n- [Checklist completo](checklist.md): todos os itens em markdown\n- [Dados](checklist.json): a mesma lista em JSON\n- [Pedido de auditoria](auditoria.md): instruções para avaliar um projeto e o formato da resposta\n\n## Áreas\n\n${c.areas.map((a) => `- ${a.nome}: ${a.chamada.toLowerCase()}`).join('\n')}\n`);
if (pacote && !config.site) pendente('endereco');
console.log(`${pacote ? 'pasta publicar/ pronta' : 'site pronto'}: ${total} itens, ${Object.keys(exemplos).length} referências, ${(html.length / 1024).toFixed(0)} KB`);
const faltam = pendente();
if (faltam.length) console.log(`falta preencher em config.mjs: ${faltam.join(', ')}`);
if (process.env.EXIGIR && faltam.length) process.exit(1);
