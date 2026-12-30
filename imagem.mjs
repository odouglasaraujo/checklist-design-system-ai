// Gera app/compartilhar.png, a imagem que aparece quando alguém cola o link, e as telas do README. Rode ao mudar a frase ou a aparência.
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { itens, areas, premissa } from './conteudo.mjs';

const tokens = readFileSync(new URL('./app/tokens.css', import.meta.url), 'utf8');
const marcas = areas.slice(0, 4).map((a, l) => a.itens.map((_, n) => `<i class="${l === 1 && n === 2 ? 'agora' : l * 8 + n < 10 || (l > 1 && n < 3 - l + 1) ? 'feito' : ''}"></i>`).join('')).join('');
const nav = await chromium.launch(), p = await nav.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(`<!DOCTYPE html><html lang="pt-BR"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Instrument+Serif:ital@1&display=block"><style>${tokens}
*{box-sizing:border-box;margin:0}body{display:flex;flex-direction:column;width:1200px;height:630px;padding:64px 72px;background:var(--noite);color:var(--papel);font:400 25px/1.3 'Inter Tight',sans-serif;letter-spacing:-.015em}
h1{margin:44px 0 auto;font-size:88px;font-weight:400;line-height:1.02;letter-spacing:-.045em}em{font-family:'Instrument Serif';font-size:1.1em;line-height:.8;letter-spacing:-.02em}
div{display:grid;grid-template-columns:repeat(8,1fr);gap:8px}i{height:20px;border:1.5px solid #55534F;border-radius:99px}.feito{background:var(--papel);border-color:var(--papel)}.agora{background:var(--lima);border-color:var(--lima)}
footer{display:flex;justify-content:space-between;margin-top:32px;color:var(--noite-texto)}b{font-weight:600}</style>
<p>Design System <b>AI Native</b></p><h1>O checklist de design system<br>para a era da <em>IA</em>.</h1><div>${marcas}</div><footer><span>${premissa} São ${itens.length} itens para conferir.</span><span>DOUGLAS <b>ARAÚJO</b></span></footer></html>`, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: new URL('./app/compartilhar.png', import.meta.url).pathname });
// Telas do README, tiradas do site montado
const pasta = new URL('./.github/imagens/', import.meta.url), site = new URL('./site/index.html', import.meta.url).href;
mkdirSync(pasta, { recursive: true });
for (const [tema, colorScheme] of [['claro', 'light'], ['escuro', 'dark']]) for (const [nome, rota] of [['abertura', ''], ['area', '#contexto']]) {
  const t = await nav.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.5, colorScheme, reducedMotion: 'reduce' });
  await t.goto(site + rota, { waitUntil: 'networkidle' }); await t.evaluate(() => document.fonts.ready);
  await t.screenshot({ path: new URL(`${nome}-${tema}.png`, pasta).pathname }); await t.close();
}
await nav.close();
