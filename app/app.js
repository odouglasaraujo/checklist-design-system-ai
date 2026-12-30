const d = JSON.parse(document.getElementById('x-dados').textContent);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const itens = d.areas.flatMap((a) => a.itens), porId = new Map(itens.map((x) => [x.id, x]));
const areaDe = new Map(d.areas.map((a) => [a.id, a])), nivelDe = new Map(d.niveis.map((n) => [n.id, n]));
const CHAVE = 'checklist-ds-ai', plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

// Estado: marcas são da pessoa, sugestões são do agente. Uma nunca vira a outra sozinha.
let marcas = {}, sugestoes = {}, salvou = true, leitor = 'pessoa';
function carregar() {
  marcas = {}; sugestoes = {};
  try {
    const j = JSON.parse(localStorage.getItem(CHAVE) || '{}');
    for (const x of itens) {
      if (['feito', 'na'].includes(j.marcas?.[x.id])) marcas[x.id] = j.marcas[x.id];
      if (typeof j.sugestoes?.[x.id]?.estado === 'string') sugestoes[x.id] = j.sugestoes[x.id];
    }
  } catch { /* sem armazenamento ou dado corrompido: começa vazio */ }
}
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify({ versao: d.versao, marcas, sugestoes })); }
  catch { if (salvou) avisar('Este navegador não deixou salvar. Baixe o resultado antes de fechar.'); salvou = false; }
  desenhar();
}
function marcar(id, m) { if (m) marcas[id] = m; else delete marcas[id]; if (m) delete sugestoes[id]; }

const contar = (lista) => { const v = lista.filter((x) => marcas[x.id] !== 'na'); return { feitos: v.filter((x) => marcas[x.id] === 'feito').length, total: v.length }; };
const proximo = () => d.niveis.flatMap((n) => itens.filter((x) => x.nivel === n.id)).find((x) => !marcas[x.id]);
const comecou = () => Object.keys(marcas).length > 0;

function conclusao() {
  const falta = d.niveis.map((n) => { const c = contar(itens.filter((x) => x.nivel === n.id)); return c.total - c.feitos; });
  const p = proximo();
  if (!comecou()) return [`${itens.length} itens em aberto. A Base vem primeiro.`, 'Cada marca é um item. As linhas são áreas, e os níveis avançam da esquerda para a direita.'];
  if (!p) return ['Tudo pronto. Agora o trabalho é manter assim.', 'Repita a auditoria quando mudar o sistema, as instruções ou o modelo.'];
  const passo = `Próximo passo: ${p.titulo.toLowerCase()}, em ${areaDe.get(p.area).nome}.`;
  if (falta[0]) return [`${falta[0] === 1 ? 'Falta 1 item' : `Faltam ${falta[0]} itens`} de Base. Até lá, o agente ainda adivinha.`, passo];
  if (falta[1]) return [`A Base está pronta. ${falta[1] === 1 ? 'Falta 1 item' : `Faltam ${falta[1]} itens`} para escalar.`, passo];
  return [`O sistema escala. ${falta[2] === 1 ? 'Falta 1 item' : `Faltam ${falta[2]} itens`} para dar autonomia.`, passo];
}

const ESTADO = { pronto: 'Pronto', parcial: 'Parcial', ausente: 'Ausente', sem_acesso: 'Sem acesso', nao_se_aplica: 'Não se aplica' };
const VARIOS = { pronto: 'prontos', parcial: 'parciais', ausente: 'ausentes', sem_acesso: 'sem acesso', nao_se_aplica: 'que não se aplicam' };
const el = (tag, classe, texto) => { const n = document.createElement(tag); if (classe) n.className = classe; if (texto != null) n.textContent = texto; return n; };
const botao = (texto, fn, classe = 'bt') => { const b = el('button', classe, texto); b.type = 'button'; b.addEventListener('click', fn); return b; };
const semProva = (s) => s.estado === 'pronto' && !s.prova;

function corpoSugestao(id, caixa) {
  const s = sugestoes[id], p = el('p', '', `${ESTADO[s.estado]}${semProva(s) ? ', sem prova citada' : ''}`);
  if (s.prova) p.append(' · ', el('code', '', s.prova));
  caixa.append(p);
  if (s.nota) caixa.append(el('p', 'nota', s.nota));
}
function acoesSugestao(id) {
  const s = sugestoes[id], a = el('div', 'acoes');
  if (s.estado === 'pronto') a.append(botao('Confirmar', () => { marcar(id, 'feito'); salvar(); avisar('Marcado como pronto.'); }));
  if (s.estado === 'nao_se_aplica') a.append(botao('Confirmar', () => { marcar(id, 'na'); salvar(); }));
  a.append(botao('Dispensar', () => { delete sugestoes[id]; salvar(); }, 'bt bt--texto'));
  for (const b of a.children) b.setAttribute('aria-label', `${b.textContent}: ${porId.get(id).titulo}`);
  return a;
}

function desenhar() {
  const p = proximo();
  for (const x of itens) {
    const e = marcas[x.id] || '', li = $(`[data-item="${x.id}"]`), m = $(`[data-marca="${x.id}"]`), s = sugestoes[x.id];
    const agora = x === p;
    li.dataset.e = e; li.toggleAttribute('data-agora', agora);
    $('.check', li).checked = e === 'feito';
    $('.check', li).disabled = e === 'na';
    $('[data-na]', li).setAttribute('aria-pressed', e === 'na');
    m.dataset.e = e || (agora ? 'agora' : ''); m.toggleAttribute('data-s', !!s);
    m.setAttribute('aria-label', descrever(x));
    const caixa = $('[data-sugestao]', li);
    caixa.replaceChildren(); caixa.hidden = !s;
    if (s) { corpoSugestao(x.id, caixa); caixa.firstChild.prepend('O agente encontrou: '); caixa.append(acoesSugestao(x.id)); }
  }
  for (const c of $$('[data-conta]')) {
    const [a, n] = c.dataset.conta.split(':');
    const { feitos, total } = contar(itens.filter((x) => (!a || x.area === a) && (!n || x.nivel === n)));
    c.textContent = `${feitos}/${total}`; c.setAttribute('aria-label', `${feitos} de ${total} prontos`);
  }
  const [t, apoio] = conclusao();
  $('[data-conclusao]').replaceChildren(...t.split(/(?<=\.) /).map((f) => el('span', '', f + ' '))); $('[data-apoio]').textContent = apoio;
  const ir = $('[data-proximo]');
  ir.textContent = !p ? 'Rever as áreas' : comecou() ? 'Continuar' : 'Começar pela Base';
  ir.href = `#${p ? p.id : d.areas[0].id}`;
  $('[data-saida]').hidden = !comecou() && !Object.keys(sugestoes).length;
  revisao();
}
function descrever(x) {
  const e = marcas[x.id] === 'feito' ? 'pronto' : marcas[x.id] === 'na' ? 'não se aplica' : x === proximo() ? 'próximo passo' : 'em aberto';
  return `${x.titulo}. ${areaDe.get(x.area).nome}, ${nivelDe.get(x.nivel).nome}, ${e}${sugestoes[x.id] ? ', com sugestão do agente' : ''}`;
}

function revisao() {
  const r = $('[data-revisao]'), ids = itens.filter((x) => sugestoes[x.id]).map((x) => x.id);
  if (!ids.length) { r.replaceChildren(el('p', '', 'As sugestões aparecem aqui. Nada é marcado sem a sua confirmação.')); return; }
  const de = (e) => ids.filter((id) => sugestoes[id].estado === e), prontos = de('pronto').filter((id) => !semProva(sugestoes[id]));
  const resumo = ['pronto', 'parcial', 'ausente', 'sem_acesso', 'nao_se_aplica'].filter((e) => de(e).length).map((e) => plural(de(e).length, ESTADO[e].toLowerCase(), VARIOS[e])).join(', ');
  const a = el('div', 'acoes');
  if (prontos.length) a.append(botao(`Confirmar ${plural(prontos.length, 'item com prova', 'itens com prova')}`, () => { prontos.forEach((id) => marcar(id, 'feito')); salvar(); avisar(`${plural(prontos.length, 'item marcado', 'itens marcados')}.`); }, 'bt bt--tinta'));
  a.append(botao('Dispensar todas', () => { sugestoes = {}; salvar(); avisar('Sugestões dispensadas.'); }, 'bt bt--texto'));
  const lista = el('div', 'achados');
  for (const id of ['pronto', 'parcial', 'ausente', 'sem_acesso', 'nao_se_aplica'].flatMap(de)) {
    const linha = el('div', 'achado'), txt = el('div'), l = el('a', '', porId.get(id).titulo);
    l.href = `#${id}`; txt.append(l); corpoSugestao(id, txt); linha.append(txt, acoesSugestao(id)); lista.append(linha);
  }
  r.replaceChildren(el('p', '', `${plural(ids.length, 'item para revisar', 'itens para revisar')}: ${resumo}. Abra a prova antes de confirmar.`), a, lista);
}

// Abertura: as linhas seguem a rolagem (descer leva para a esquerda, subir traz de volta) e os itens vão sendo marcados.
// Cada linha tem alcance e inércia próprios: a de cima responde primeiro, as outras chegam em cascata.
const hero = $('.hero'), prontos = Number($('.parede').dataset.prontos), calmo = matchMedia('(prefers-reduced-motion: reduce)');
const linhas = $$('.linha').map((el, n) => ({ el, x: 0, alcance: [.62, .4, .74, .5][n], inercia: [90, 130, 170, 210][n] }));
const passos = $$('.linha [data-n]').sort((x, y) => x.dataset.n - y.dataset.n);
let quadro = 0, antes = 0, passo = calmo.matches ? prontos : 0, ultimo = 0;
const marcarAte = (n) => passos.forEach((el, k) => { el.classList.toggle('feito', k < n); el.classList.toggle('agora', k === n); });
function mover(t) {
  const alto = hero.offsetHeight; if (!alto) { quadro = 0; return; }
  const dt = Math.max(0, Math.min(t - antes, 64)), y = Math.min(Math.max(scrollY, 0), alto); antes = t;
  let vivo = false;
  for (const l of linhas) {
    const falta = -y * l.alcance - l.x;
    if (Math.abs(falta) < .1) l.x += falta; else { l.x += falta * (1 - Math.exp(-dt / l.inercia)); vivo = true; }
    l.el.style.transform = `translate3d(${l.x.toFixed(2)}px, 0, 0)`;
  }
  // Um item por vez, em ritmo que dá para acompanhar, também na chegada à página
  const alvo = Math.min(prontos + Math.floor(y / alto * 16), passos.length - 1);
  if (passo !== alvo) { vivo = true; if (t - ultimo > 90) { passo += Math.sign(alvo - passo); ultimo = t; marcarAte(passo); } }
  quadro = vivo ? requestAnimationFrame(mover) : 0;
}
const acordar = () => { if (quadro || calmo.matches || !hero.offsetHeight) return; antes = performance.now(); quadro = requestAnimationFrame(mover); };
const acalmar = () => { cancelAnimationFrame(quadro); quadro = 0; if (!calmo.matches) return acordar(); linhas.forEach((l) => { l.x = 0; l.el.style.transform = ''; }); passo = prontos; marcarAte(passo); };
addEventListener('scroll', acordar, { passive: true }); addEventListener('resize', acordar); calmo.addEventListener('change', acalmar);
if (!calmo.matches) marcarAte(0);

// Rotas: os endereços são os próprios ids do documento, e por isso funcionam sem JavaScript.
const areasEl = $('.areas');
function ir(foco = true) {
  let h = decodeURIComponent(location.hash.slice(1));
  if (h === 'x-conteudo') { $('#x-conteudo').focus(); return; }
  const item = porId.get(h), nivel = nivelDe.get(h), area = areaDe.get(item ? item.area : h);
  const tela = item || nivel || area ? 'areas' : ['auditoria', 'metodo', 'apoiar'].includes(h) ? h : 'inicio';
  // Quem está na visão por nível e abre um item continua nela
  $$('[data-tela]').forEach((t) => t.classList.toggle('ativa', t.dataset.tela === tela));
  $$('[data-area]').forEach((a) => a.classList.toggle('ativa', !!nivel || a.dataset.area === area?.id));
  if (nivel) areasEl.dataset.so = nivel.id; else delete areasEl.dataset.so;
  $('.nivel__topo').hidden = !nivel;
  if (nivel) { $('[data-nivel-titulo]').textContent = nivel.nome; $('[data-nivel-frase]').textContent = nivel.frase; }
  $$('[data-lado]').forEach((a) => atual(a, a.dataset.lado === (nivel || area)?.id));
  $$('[data-nav]').forEach((a) => atual(a, a.dataset.nav === (tela === 'areas' ? 'checklist' : tela)));
  if (tela === 'inicio') setTimeout(acordar, 400);
  const nome = nivel?.nome || item?.titulo || area?.nome || { auditoria: 'Auditoria', metodo: 'Método', apoiar: 'Apoiar' }[tela];
  document.title = nome ? `${nome} · ${NOME}` : NOME;
  mostrarLeitor();
  if (item) {
    const li = $(`[data-item="${item.id}"]`);
    if (leitor === 'agente') { leitor = 'pessoa'; mostrarLeitor(); }
    $('details', li).open = true;
    li.scrollIntoView({ block: 'center' });
    if (foco) $('.check', li).focus({ preventScroll: true });
  } else {
    scrollTo(0, 0);
    const alvo = tela === 'areas' ? $(nivel ? '[data-nivel-titulo]' : `[data-area="${area.id}"] .titulo`) : $(`[data-tela="${tela}"] [tabindex="-1"]`);
    if (foco) alvo.focus({ preventScroll: true });
    const l = $('.lado [aria-current]'); if (l) { const c = $('.lado'); c.scrollLeft = l.offsetLeft - 20; }
  }
}
const atual = (a, sim) => (sim ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));

const marcaMd = (id) => (marcas[id] === 'feito' ? 'x' : ' ');
const mdDaArea = (a) => areaMd(d, a, marcaMd, areasEl.dataset.so);
function mostrarLeitor() {
  $$('[data-leitor]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.leitor === leitor));
  $$('.area.ativa').forEach((s) => {
    const ag = leitor === 'agente';
    $('.area__pessoa', s).hidden = ag; $('.area__agente', s).hidden = !ag;
    if (ag) $('pre', s).textContent = mdDaArea(areaDe.get(s.dataset.area));
  });
}

let relogio;
function avisar(t) { const a = $('[data-aviso]'); a.textContent = t; a.classList.add('on'); clearTimeout(relogio); relogio = setTimeout(() => a.classList.remove('on'), 3600); }
async function copiar(texto, ok) {
  try { await navigator.clipboard.writeText(texto); avisar(ok); return; } catch { /* arquivo local ou permissão negada: tenta o caminho antigo */ }
  const foco = document.activeElement, t = el('textarea', 'oculto'); t.value = texto; document.body.append(t); t.select();
  const deu = document.execCommand('copy'); t.remove(); foco?.focus({ preventScroll: true });
  avisar(deu ? ok : 'O navegador bloqueou a cópia. Use os arquivos da página Método.');
}
function importar(texto) {
  const erro = $('#x-erro'), campo = $('#x-colar');
  try {
    const r = lerImportacao(texto, new Set(porId.keys())), n = Object.keys(r.itens).length;
    if (r.tipo === 'resultado') Object.entries(r.itens).forEach(([id, m]) => marcar(id, m));
    else { let ja = 0; for (const [id, s] of Object.entries(r.itens)) { if (marcas[id]) ja++; else sugestoes[id] = s; } r.ja = ja; }
    erro.textContent = ''; campo.removeAttribute('aria-invalid'); campo.value = ''; salvar();
    avisar([r.tipo === 'resultado' ? `${plural(n, 'marca restaurada', 'marcas restauradas')}` : `${plural(n - r.ja, 'sugestão para revisar', 'sugestões para revisar')}`, r.ja && `${r.ja} já marcados por você`, r.ignorados && `${plural(r.ignorados, 'item ignorado', 'itens ignorados')}`].filter(Boolean).join(', ') + '.');
  } catch (e) { erro.textContent = e.message; campo.setAttribute('aria-invalid', 'true'); }
}
function baixar() {
  const saida = { tipo: 'resultado', versao: d.versao, geradoEm: new Date().toISOString(), itens: Object.fromEntries(Object.entries(marcas).map(([id, estado]) => [id, { estado }])) };
  const a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(saida, null, 2)], { type: 'application/json' }));
  a.download = 'resultado-checklist.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); avisar('Resultado baixado. Para voltar a ele, abra o arquivo em Auditoria.');
}

document.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.matches('.check')) { marcar(t.closest('.item').dataset.item, t.checked ? 'feito' : ''); salvar(); }
  if (t.matches('[data-arquivo]') && t.files[0]) { t.files[0].text().then(importar); t.value = ''; }
});
// Contato: o link leva a mensagem escrita; sem JavaScript, abre um e-mail em branco
const carta = $('#x-mensagem'), enviar = $('[data-enviar]');
if (carta) {
  const base = enviar.getAttribute('href'), levar = () => { enviar.href = carta.value.trim() ? `${base}&body=${encodeURIComponent(carta.value.trim().replace(/\r?\n/g, '\r\n'))}` : base; };
  carta.addEventListener('input', levar); levar();
}
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('button, a'); if (!b) return;
  const x = porId.get(b.closest('.item')?.dataset.item), tem = (n) => b.hasAttribute(n);
  if (tem('data-na')) { marcar(x.id, marcas[x.id] === 'na' ? '' : 'na'); salvar(); }
  else if (tem('data-copiar-item')) copiar(pedidoItem(d, x), 'Pedido copiado. Cole no seu agente.');
  else if (tem('data-copiar-area')) copiar(mdDaArea(areaDe.get(b.closest('.area').dataset.area)), 'Markdown copiado.');
  else if (tem('data-copiar-auditoria')) copiar(pedidoAuditoria(d), 'Pedido copiado. Cole no seu agente.');
  else if (tem('data-plano')) copiar(planoMd(d, marcas, conclusao().join(' ')), 'Plano copiado em markdown.');
  else if (tem('data-baixar')) baixar();
  else if (tem('data-importar')) importar($('#x-colar').value);
  else if (tem('data-copiar-link')) copiar(document.querySelector('link[rel=canonical]')?.href || location.href.split('#')[0], 'Link copiado.');
  else if (tem('data-leitor')) { leitor = b.dataset.leitor; mostrarLeitor(); }
  else if (tem('data-recomecar')) { const g = $('#x-dialogo'); g.returnValue = ''; g.showModal(); }
  else if (tem('data-tema-botao')) { const n = escuro() ? 'claro' : 'escuro'; document.documentElement.dataset.tema = n; try { localStorage.setItem('checklist-tema', n); } catch { /* vale só nesta visita */ } rotuloTema(); }
  else if (b.hash && b.getAttribute('href') === location.hash) { ev.preventDefault(); ir(); }
});
$('#x-dialogo').addEventListener('close', (ev) => { if (ev.target.returnValue === 'sim') { marcas = {}; sugestoes = {}; salvar(); avisar('Checklist zerado.'); } });
const lerMarca = (ev) => {
  const m = ev.target.closest?.('.marca'), l = $('[data-leitura]'); if (!m) return;
  const x = porId.get(m.dataset.marca), [, resto] = descrever(x).split(/\. (?=[^.]*$)/);
  l.replaceChildren(el('b', '', x.titulo), ` · ${resto}`);
};
document.addEventListener('pointerover', lerMarca); document.addEventListener('focusin', lerMarca);
const escuro = () => (document.documentElement.dataset.tema || (matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro')) === 'escuro';
function rotuloTema() { $('[data-tema-botao]').setAttribute('aria-label', escuro() ? 'Usar tema claro' : 'Usar tema escuro'); $('meta[name="theme-color"]').content = escuro() ? '#141413' : '#F4F3EF'; }
addEventListener('hashchange', () => ir());
addEventListener('storage', (ev) => { if (ev.key === CHAVE || ev.key === null) { carregar(); desenhar(); mostrarLeitor(); } });

// Os ids das páginas servem à leitura sem JavaScript. Com ele, saem: senão o navegador rola até eles depois que a página já abriu.
$$('[data-tela], [data-area], .ancora').forEach((x) => x.removeAttribute('id'));
carregar(); desenhar(); rotuloTema(); ir(false);
