// Confere conteudo/ contra os esquemas e prova que cada regra recusa o erro que promete recusar.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import Ajv from 'ajv/dist/2020.js';
import { origem, preparar } from '../scripts/conteudo.mjs';

const ler = (n) => JSON.parse(readFileSync(new URL(`../${n}`, import.meta.url), 'utf8'));
const ajv = new Ajv({ allErrors: true, strict: true });
const [area, base, publicado] = ['area', 'base', 'checklist'].map((n) => ajv.compile(ler(`esquema/${n}.schema.json`)));
const conferir = (onde, valida, dado) => { if (!valida(dado)) throw new Error(`${onde}\n${valida.errors.map((e) => `  ${e.instancePath || '/'} ${e.message}${e.params.additionalProperty ? `: ${e.params.additionalProperty}` : ''}`).join('\n')}`); };

conferir('conteudo/checklist.json', base, origem.base);
for (const [id, a] of Object.entries(origem.areas)) conferir(`conteudo/areas/${id}.json`, area, a);
if (existsSync(new URL('../site/checklist.json', import.meta.url))) conferir('site/checklist.json', publicado, ler('site/checklist.json'));

// Cada caso estraga uma cópia do conteúdo real
const primeira = origem.base.areas[0], copia = () => structuredClone(origem);
const recusa = {
  'item sem critério de pronto': [(o) => { delete o.areas[primeira].itens[0].pronto; }],
  'campo desconhecido': [(o) => { o.areas[primeira].itens[0].nota = 'x'; }],
  'referência sem https': [(o) => { o.areas[primeira].itens[0].referencia.url = 'http://exemplo.com'; }],
  'condução inventada': [(o) => { o.areas[primeira].itens[0].conducao = 'robo'; }],
  'id com espaço': [(o) => { o.areas[primeira].itens[0].id = 'Meu item'; }],
  'id repetido': [(o) => { o.areas[primeira].itens[1].id = o.areas[primeira].itens[0].id; }, /aparece duas vezes/],
  'nível fora de ordem': [(o) => { o.areas[primeira].itens.reverse(); }, /3 de base/],
  'fonte que não existe': [(o) => { o.areas[primeira].fontes = ['nenhuma']; }, /não está em/],
  'área fora da lista': [(o) => { o.areas.outra = o.areas[primeira]; }, /falta citar/],
  'travessão no texto': [(o) => { o.areas[primeira].texto += ' —'; }, /travessão/],
};
for (const [nome, [estragar, motivo]] of Object.entries(recusa)) {
  const o = copia(); estragar(o);
  if (motivo) assert.throws(() => preparar(o.base, o.areas), motivo, nome);
  else assert.equal(area(o.areas[primeira]), false, nome);
}
console.log(`conteúdo válido: ${origem.base.areas.length} áreas, ${Object.keys(recusa).length} erros comuns recusados`);
