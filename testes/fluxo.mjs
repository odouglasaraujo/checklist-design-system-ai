// Teste do site gerado, aberto direto do arquivo. Uso: npm test
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { itens, areas } from '../conteudo.mjs';

const raiz = new URL(`../${process.env.PASTA || 'site'}/`, import.meta.url), URL0 = process.env.ENDERECO || new URL('index.html', raiz).href;
const fotos = process.env.FOTOS; if (fotos) mkdirSync(fotos, { recursive: true });
const ler = (n) => readFileSync(new URL(n, raiz), 'utf8');
const nav = await chromium.launch();
let feitos = 0;
const fila = [], teste = (nome, fn, op) => fila.push(() => rodar(nome, fn, op));
const rodar = async (nome, fn, op = {}) => {
  const ctx = await nav.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', ...op });
  const p = await ctx.newPage(), erros = [];
  p.on('pageerror', (e) => erros.push(e.message));
  p.on('console', (m) => { if (/Content Security Policy/i.test(m.text())) erros.push(m.text()); });
  await p.goto(URL0);
  try { await fn(p, ctx); assert.deepEqual(erros, []); feitos++; console.log('ok   ' + nome); }
  catch (e) { process.exitCode = 1; console.log('FALHA ' + nome + '\n' + e.message); }
  await ctx.close();
};
const ir = async (p, h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(60); };
const foto = (p, n, tudo = false) => fotos && p.screenshot({ path: `${fotos}/${n}.png`, fullPage: tudo });
const importar = async (p, t) => { await p.fill('#x-colar', typeof t === 'string' ? t : JSON.stringify(t)); await p.click('[data-importar]'); };

teste('os mesmos 64 itens em todos os formatos', async (p) => {
  assert.equal(itens.length, 64);
  assert.equal(await p.locator('.item').count(), 64); assert.equal(await p.locator('.marca').count(), 64);
  for (const x of itens) { assert(ler('checklist.md').includes(`\`${x.id}\``)); assert(ler('auditoria.md').includes(`- ${x.id}: `)); }
  assert.equal(JSON.parse(ler('checklist.json')).areas.flatMap((a) => a.itens).length, 64);
  assert.equal(await p.locator('.marca[data-e="agora"]').count(), 1);
});

teste('cada seção ensina e mostra referência real', async (p) => {
  const refs = Object.values(JSON.parse(readFileSync(new URL('../exemplos.json', import.meta.url), 'utf8'))), md = ler('checklist.md');
  assert.equal(await p.locator('.cena').count(), 8); assert.equal(await p.locator('.licao').count(), 24); assert.equal(await p.locator('.refs li').count(), refs.length);
  assert.equal(await p.locator('.grupo:not(:has(.refs))').count(), 0); assert(refs.every((r) => md.includes(r.url)));
  assert.equal(await p.locator('.tela--areas textarea').count(), 0);
  await ir(p, 'escala'); assert.equal(await p.locator('.licao:visible').count(), 8); assert.equal(await p.locator('.aula:visible').count(), 0);
  await ir(p, 'intencao'); await foto(p, 'secao', true);
});

teste('abertura: diz o que é, ocupa a largura toda e acompanha o menu', async (p) => {
  assert.match(await p.locator('h1').innerText(), /checklist de design system.*IA/s);
  for (const width of [390, 1440, 2560]) {
    await p.setViewportSize({ width, height: 900 }); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(80);
    const m = await p.evaluate(() => { const q = (s) => document.querySelector(s), r = q('.hero').getBoundingClientRect(), a = q('.parede .agora').getBoundingClientRect(); return { x: r.x, w: r.width, igual: getComputedStyle(q('.topo')).backgroundColor === getComputedStyle(q('.hero')).backgroundColor, visivel: a.right > 60 && a.left < innerWidth - 60 }; });
    assert.deepEqual(m, { x: 0, w: width, igual: true, visivel: true });
  }
  const claro = () => p.evaluate(() => getComputedStyle(document.querySelector('.hero')).backgroundColor);
  assert.equal(await claro(), 'rgb(244, 243, 239)'); await p.click('[data-tema-botao]'); assert.equal(await claro(), 'rgb(20, 20, 19)');
});

teste('abertura: as linhas seguem a rolagem nos dois sentidos e param', async (p) => {
  const ler = () => p.evaluate(() => ({ x: [...document.querySelectorAll('.linha')].map((l) => new DOMMatrix(getComputedStyle(l).transform).m41), n: document.querySelectorAll('.linha .feito').length }));
  const parar = async () => { let a = '', b = JSON.stringify(await ler()); while (a !== b) { a = b; await p.waitForTimeout(250); b = JSON.stringify(await ler()); } return JSON.parse(b); };
  await p.waitForTimeout(1500); const ini = await parar(); assert.deepEqual(ini, { x: [0, 0, 0, 0], n: 6 });
  await p.evaluate(() => scrollTo(0, 400)); const desce = await parar(); assert(desce.x.every((x) => x < -100)); assert.equal(new Set(desce.x).size, 4); assert(desce.n > 6);
  await p.evaluate(() => scrollTo(0, 150)); const sobe = await parar(); assert(sobe.x.every((x, i) => x > desce.x[i] && x < 0));
  await p.evaluate(() => scrollTo(0, 0)); assert.deepEqual(await parar(), ini);
  await p.emulateMedia({ reducedMotion: 'reduce' }); await p.evaluate(() => scrollTo(0, 400)); await p.waitForTimeout(150); assert.deepEqual((await ler()).x, [0, 0, 0, 0]);
}, { reducedMotion: 'no-preference' });

teste('apoiar: link copiado e nenhum botão sem destino', async (p) => {
  await ir(p, 'apoiar'); await p.click('[data-copiar-link]'); await p.waitForTimeout(80);
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), await p.evaluate(() => document.querySelector('link[rel=canonical]')?.href || location.href.split('#')[0]));
  for (const h of await p.locator('[data-tela="apoiar"] a').evaluateAll((l) => l.map((a) => a.getAttribute('href')))) assert.match(h, /^https:\/\//);
  if (process.env.PUBLICAR || process.env.PASTA) assert.equal(await p.locator('.falta').count(), 0);
}, { permissions: ['clipboard-read', 'clipboard-write'] });

teste('rodapé: LinkedIn, largura toda e mensagem levada para o e-mail', async (p) => {
  for (const l of ['.topo__icone', '.contato__texto a:nth-of-type(2)']) assert.match(await p.locator(l).getAttribute('href'), /^https:\/\/github\.com\//);
  assert.equal(await p.locator('.topo__icone').getAttribute('aria-label'), 'Código no GitHub');
  assert.match(await p.locator('.contato__texto a').first().getAttribute('href'), /^https:\/\/www\.linkedin\.com\/in\//);
  for (const width of [390, 2560]) { await p.setViewportSize({ width, height: 900 }); const r = await p.locator('.rodape').boundingBox(); assert.deepEqual([r.x, r.width], [0, width]); }
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(80); assert(await p.evaluate(() => document.querySelector('.topo').getBoundingClientRect().bottom <= document.querySelector('.rodape').getBoundingClientRect().top + 1));
  if (!await p.locator('.carta').count()) return;
  await p.fill('#x-mensagem', 'Olá & até\nlogo?'); const u = new URL(await p.locator('[data-enviar]').getAttribute('href'));
  assert.equal(u.protocol, 'mailto:'); assert.equal(u.searchParams.get('body'), 'Olá & até\r\nlogo?'); assert(u.searchParams.get('subject'));
  await p.fill('#x-mensagem', ' '); assert(!(await p.locator('[data-enviar]').getAttribute('href')).includes('body='));
});

teste('lê tudo sem JavaScript', async (p) => {
  for (const x of [itens[0], itens[40], itens[63]]) assert(await p.locator(`#${x.id} h4`).isVisible());
  assert(await p.locator('#metodo h2').isVisible()); assert.equal(await p.locator('[data-importar]').isVisible(), false);
}, { javaScriptEnabled: false });

teste('marcar, persistir, desmarcar e não se aplica', async (p) => {
  await ir(p, 'fundamentos');
  await p.locator('#camadas label').click();
  assert.equal(await p.locator('[data-lado="fundamentos"] .conta').innerText(), '1/8');
  await p.reload();
  assert(await p.locator('#c-camadas').isChecked());
  await ir(p, 'contextos'); await p.click('#contextos [data-na]');
  assert.equal(await p.locator('[data-lado="fundamentos"] .conta').innerText(), '1/7');
  await p.click('#contextos [data-na]'); await p.locator('#c-camadas').uncheck();
  assert.equal(await p.locator('[data-lado="fundamentos"] .conta').innerText(), '0/8');
});

teste('a conclusão acompanha os níveis', async (p) => {
  const semear = async (lista) => { await p.evaluate((l) => localStorage.setItem('checklist-ds-ai', JSON.stringify({ marcas: Object.fromEntries(l.map((i) => [i, 'feito'])) })), lista.map((x) => x.id)); await p.reload(); return p.locator('[data-conclusao]').innerText(); };
  assert.match(await semear(itens.slice(0, 1)), /Faltam 23 itens de Base/);
  assert.match(await semear(itens.filter((x) => x.nivel === 'base')), /A Base está pronta\.\s+Faltam 24/);
  assert.match(await semear(itens.filter((x) => x.nivel !== 'autonomia').concat(itens.filter((x) => x.nivel === 'autonomia').slice(1))), /Falta 1 item para dar autonomia/);
  assert.match(await semear(itens), /Tudo pronto/);
  assert.equal(await p.locator('.marca[data-e="agora"]').count(), 0);
});

teste('nível reúne as oito áreas; item abre com o critério', async (p) => {
  await ir(p, 'base');
  assert.equal(await p.locator('.item:visible').count(), 24); await foto(p, 'nivel');
  await ir(p, 'pares');
  assert.equal(await p.locator('.item:visible').count(), 8);
  assert(await p.locator('#pares dl').isVisible()); assert.match(await p.title(), /Pares de contraste/);
  await p.goBack(); await p.waitForTimeout(60);
  assert.equal(await p.locator('.item:visible').count(), 24);
});

teste('cada página abre do topo', async (p) => {
  await p.evaluate(() => scrollTo(0, 600));
  await p.locator('.mapa__nivel--escala').click(); await p.waitForTimeout(120); assert.equal(await p.evaluate(() => scrollY), 0);
  for (const h of ['evolucao', 'autonomia', 'metodo', 'auditoria', 'inicio']) { await p.evaluate(() => scrollTo(0, 500)); await ir(p, h); assert.equal(await p.evaluate(() => scrollY), 0, h); }
  await p.goto('about:blank'); await p.goto(URL0 + '#base'); await p.waitForTimeout(200); assert.equal(await p.evaluate(() => scrollY), 0);
});

teste('leitor agente mostra o markdown da área', async (p) => {
  await ir(p, 'contexto'); await p.click('[data-leitor="agente"]');
  const t = await p.locator('.area.ativa pre').innerText();
  assert(t.startsWith('## Contexto')); assert.equal((t.match(/- \[ \]/g) || []).length, 8); await foto(p, 'agente');
  await ir(p, 'escala'); assert.equal((await p.locator('.area.ativa pre').first().innerText()).match(/- \[ \]/g).length, 3);
});

teste('auditoria: sugere, a pessoa confirma', async (p) => {
  await ir(p, 'auditoria');
  await importar(p, 'Segue:\n```json\n' + JSON.stringify({ tipo: 'auditoria', itens: {
    proposito: { estado: 'pronto', prova: 'docs/sobre.md:12' }, principios: { estado: 'pronto', prova: '' },
    limites: { estado: 'parcial', prova: 'docs/fora.md:3', nota: 'Falta a alternativa.' }, api: { estado: 'ausente' },
    inexistente: { estado: 'pronto' }, constructor: { estado: 'pronto', prova: 'x' }, quando: { estado: 'ótimo' } } }) + '\n```');
  assert.equal(await p.locator('.achado').count(), 4);
  assert.match(await p.locator('[data-aviso]').textContent(), /4 sugestões para revisar, 3 itens ignorados/);
  assert.equal(await p.locator('.check:checked').count(), 0); await foto(p, 'auditoria', true);
  await p.getByRole('button', { name: /Confirmar 1 item com prova/ }).click(); assert.match(await p.locator('[data-revisao] > p').innerText(), /3 itens para revisar: 1 pronto, 1 parcial, 1 ausente/);
  assert.equal(await p.locator('.check:checked').count(), 1); assert(await p.locator('#c-proposito').isChecked());
  assert.equal(await p.locator('.achado').count(), 3);
  await ir(p, 'limites'); assert.match(await p.locator('#limites .sugestao').innerText(), /Parcial/); await foto(p, 'sugestao');
});

teste('importação recusa o que não serve e não executa nada', async (p) => {
  await ir(p, 'auditoria');
  for (const [t, m] of [['', /Não encontrei/], ['{ "itens": ', /Não encontrei/], ['{ "itens": { } , }', /incompleto/], ['{"a":1}', /Falta o campo/], ['{"itens":{"x":{"estado":"pronto"}}}', /nenhum item/]]) { await importar(p, t); assert.match(await p.locator('#x-erro').innerText(), m); }
  const mal = '<img src=x onerror="window.invadiu=1"><script>window.invadiu=1</script>';
  await importar(p, { itens: { proposito: { estado: 'pronto', prova: mal, nota: mal } } });
  await p.waitForTimeout(100);
  assert.equal(await p.evaluate(() => window.invadiu), undefined); assert.equal(await p.locator('.achado img, .sugestao img').count(), 0);
  assert.equal(await p.locator('#x-erro').isVisible(), false);
});

teste('plano, resultado, recomeçar e restaurar', async (p) => {
  await ir(p, 'intencao'); await p.locator('#c-proposito').check(); await ir(p, 'limites'); await p.click('#limites [data-na]'); await ir(p, 'inicio');
  await p.click('[data-plano]'); await p.waitForTimeout(80);
  const plano = await p.evaluate(() => navigator.clipboard.readText());
  assert(plano.includes('- [x] Propósito')); assert(plano.includes('## Não se aplica')); assert.equal(plano.match(/- \[ \]/g).length, 62);
  const [b] = await Promise.all([p.waitForEvent('download'), p.click('[data-baixar]')]);
  const arq = await b.path();
  await p.click('[data-recomecar]'); await p.click('dialog [value=nao]'); assert(await p.locator('#c-proposito').isChecked());
  await p.click('[data-recomecar]'); await p.click('dialog [value=sim]'); await p.waitForFunction(() => !document.querySelector('.check:checked')); assert.equal(await p.locator('.check:checked').count(), 0);
  await ir(p, 'auditoria'); await p.setInputFiles('[data-arquivo]', { name: 'r.json', mimeType: 'application/json', buffer: readFileSync(arq) });
  await p.waitForTimeout(100); assert(await p.locator('#c-proposito').isChecked());
  assert.equal(await p.locator('#limites').getAttribute('data-e'), 'na');
}, { permissions: ['clipboard-read', 'clipboard-write'] });

teste('teclado: pular, marcar com espaço, foco no título', async (p) => {
  await p.keyboard.press('Tab'); assert.equal(await p.evaluate(() => document.activeElement.className), 'pular');
  await ir(p, 'governanca'); assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Governança');
  await p.locator('#c-dono').focus(); await p.keyboard.press('Space'); assert(await p.locator('#c-dono').isChecked());
});

// Contraste de todo texto visível, em cada tela e tema
const contraste = () => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const ruins = new Set();
  for (const el of document.querySelectorAll('body *')) {
    if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || el.closest('.oculto, .pular') || ![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue;
    let f = el, fundo; while (f && !(fundo = rgb(getComputedStyle(f).backgroundColor))[3]) f = f.parentElement;
    const s = getComputedStyle(el), a = lum(rgb(s.color)), b = lum(fundo || [255, 255, 255]), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    if (k < (parseFloat(s.fontSize) >= 24 ? 3 : 4.5)) ruins.add(`${el.className || el.tagName} em ${el.parentElement.className || el.parentElement.tagName} ${k.toFixed(2)}`);
  }
  return [...ruins];
};
for (const tema of ['light', 'dark']) teste(`contraste AA no tema ${tema === 'light' ? 'claro' : 'escuro'}`, async (p) => {
  await p.evaluate(() => localStorage.setItem('checklist-ds-ai', JSON.stringify({ marcas: { proposito: 'feito', principios: 'na', limites: 'feito', 'formato-tokens': 'feito', camadas: 'feito', api: 'feito', quando: 'feito', instrucoes: 'feito', lint: 'feito' }, sugestoes: { decisoes: { estado: 'parcial', prova: 'a.md:1', nota: 'Falta data.' } } })));
  await p.reload();
  for (const h of ['inicio', 'intencao', 'decisoes', 'autonomia', 'auditoria', 'metodo', 'apoiar']) { await ir(p, h); assert.deepEqual(await p.evaluate(contraste), [], h); await foto(p, `${tema}-${h}`, ['inicio', 'metodo', 'apoiar'].includes(h)); }
}, { colorScheme: tema });

for (const w of [320, 390, 768, 1024]) teste(`${w} px sem rolagem lateral`, async (p) => {
  for (const h of ['inicio', 'fundamentos', 'camadas', 'base', 'auditoria', 'metodo', 'apoiar']) {
    await ir(p, h); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, h);
    if (w === 390 || w === 768) await foto(p, `${w}-${h}`, h === 'inicio' && w === 390);
  }
}, { viewport: { width: w, height: 844 } });

// Quatro por vez: cada teste tem o próprio contexto de navegador
await Promise.all([1, 2, 3, 4].map(async () => { while (fila.length) await fila.shift()(); }));
await nav.close();
console.log(`${feitos} testes passaram`);
