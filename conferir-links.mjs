// Abre cada referência e fonte. Falha quando a página sumiu; avisa quando o site só recusou a visita automática.
import { readFileSync } from 'node:fs';
import { areas } from './conteudo.mjs';

const exemplos = JSON.parse(readFileSync(new URL('./exemplos.json', import.meta.url), 'utf8'));
const onde = new Map();
const somar = (url, nome) => onde.set(url, [...(onde.get(url) || []), nome]);
for (const [id, x] of Object.entries(exemplos)) somar(x.url, id);
for (const a of areas) for (const f of a.fontes) somar(f.url, `fontes de ${a.id}`);

const abrir = async (url) => {
  for (let vez = 0; ; vez++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (conferencia de links)' }, signal: AbortSignal.timeout(15000) });
      await r.body?.cancel();
      if (r.status < 500 || vez) return r.status;
    } catch (e) { if (vez) return e.cause?.code || e.name; }
  }
};
const fila = [...onde.keys()], total = fila.length, sumiu = [], duvida = [];
await Promise.all(Array.from({ length: 8 }, async () => {
  while (fila.length) {
    const url = fila.shift(), s = await abrir(url), linha = `${s}  ${url}  (${onde.get(url).join(', ')})`;
    if ([404, 410, 'ENOTFOUND'].includes(s)) sumiu.push(linha); else if (!(s >= 200 && s < 300)) duvida.push(linha);
  }
}));
if (duvida.length) console.log(`Abra à mão:\n${duvida.join('\n')}\n`);
if (sumiu.length) { console.log(`Página não encontrada:\n${sumiu.join('\n')}\n`); process.exitCode = 1; }
console.log(`${total} links: ${total - sumiu.length - duvida.length} abrem, ${duvida.length} em dúvida, ${sumiu.length} sumiram`);
