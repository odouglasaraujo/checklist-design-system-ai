// Lê a pasta conteudo/, confere e entrega no formato que o site, os testes e os arquivos para agentes usam.
import { readFileSync, readdirSync } from 'node:fs';

const pasta = new URL('../conteudo/', import.meta.url);
const ler = (n) => { try { return JSON.parse(readFileSync(new URL(n, pasta), 'utf8')); } catch (erro) { throw new Error(`conteudo/${n}: ${erro.message}`); } };
const CONDUCAO = { pessoa: 'P', 'agente-prepara': 'J', 'agente-executa': 'A' };
const DISTRIBUICAO = { base: 3, escala: 3, autonomia: 2 };

export function preparar(base, lidas) {
  const falha = (onde, motivo) => { throw new Error(`${onde}: ${motivo}`); };
  const quem = Object.fromEntries(Object.entries(CONDUCAO).map(([nome, letra]) => [letra, base.conducao[nome]]));
  const areas = base.areas.map((id) => {
    const a = lidas[id], onde = `conteudo/areas/${id}.json`;
    if (!a) falha(onde, 'o arquivo não existe');
    if (a.id !== id) falha(onde, `o id "${a.id}" precisa ser igual ao nome do arquivo`);
    if (a.itens.map((x) => x.nivel).join() !== Object.entries(DISTRIBUICAO).flatMap(([n, q]) => Array(q).fill(n)).join()) falha(onde, 'são 8 itens, nesta ordem: 3 de base, 3 de escala e 2 de autonomia');
    return {
      id, nome: a.nome, chamada: a.chamada, texto: a.texto,
      fontes: a.fontes.map((f) => base.fontes[f] || falha(onde, `a fonte "${f}" não está em conteudo/checklist.json`)),
      itens: a.itens.map((x) => ({
        id: x.id, quem: CONDUCAO[x.conducao] || falha(onde, `condução desconhecida em "${x.id}"`), titulo: x.titulo, texto: x.texto, semIsso: x.semIsso, pronto: x.pronto, prova: x.prova,
        area: id, nivel: x.nivel, modelo: x.exemplo, ...(x.referencia && { referencia: x.referencia }),
      })),
      aula: a.aula,
      cena: { pedido: a.cena.pedido, sem: [a.cena.semContexto.encontra, a.cena.semContexto.faz], com: [a.cena.comContexto.encontra, a.cena.comContexto.faz] },
      licoes: Object.fromEntries(base.niveis.map((n) => [n.id, [a.licoes[n.id].titulo, a.licoes[n.id].texto]])),
    };
  });
  const sobra = Object.keys(lidas).filter((id) => !base.areas.includes(id));
  if (sobra.length) falha('conteudo/checklist.json', `falta citar em "areas": ${sobra.join(', ')}`);
  const itens = areas.flatMap((a) => a.itens), ids = [...itens, ...areas, ...base.niveis].map((x) => x.id), repetido = ids.find((x, n) => ids.indexOf(x) !== n);
  if (repetido) falha('conteudo/', `o id "${repetido}" aparece duas vezes`);
  if (JSON.stringify([base, lidas]).includes('—')) falha('conteudo/', 'os textos não usam travessão');
  return { areas, itens, quem };
}

export const origem = { base: ler('checklist.json'), areas: Object.fromEntries(readdirSync(new URL('areas/', pasta)).filter((n) => n.endsWith('.json')).map((n) => [n.slice(0, -5), ler(`areas/${n}`)])) };
export const { versao, chamada, premissa, niveis } = origem.base;
export const vocabulario = origem.base.vocabulario.map((x) => [x.termo, x.significado]);
export const { areas, itens, quem } = preparar(origem.base, origem.areas);
