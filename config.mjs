// Os links da ferramenta. No GitHub Actions, repo e site saem do próprio repositório.
const [dono, nome] = (process.env.GITHUB_REPOSITORY || '').split('/');

// Endereço do site oficial. Em uma cópia do projeto, o GitHub Actions usa a página de quem copiou. Serve para a imagem aparecer ao compartilhar. Domínio próprio: use a variável SITE.
const endereco = 'https://checklist-design-system-ai.vercel.app/';

export const config = {
  repo: dono ? `https://github.com/${dono}/${nome}` : 'https://github.com/odouglasaraujo/checklist-design-system-ai',
  site: process.env.SITE || (dono && dono !== 'odouglasaraujo' ? `https://${dono.toLowerCase()}.github.io/${nome}/` : endereco),
  // Página de quem assina, por exemplo o perfil no LinkedIn
  autor: 'https://www.linkedin.com/in/douglasp-araujo/',
  // E-mail de contato. Fica público na página. Vazio, o espaço de mensagem não aparece no site publicado.
  email: 'douglasp.araujo96@gmail.com',
  // Página de doação em uma plataforma, com o nome dela. Nunca coloque aqui chave Pix, conta ou documento.
  apoio: { nome: '', url: '' },
};

for (const [n, u] of Object.entries({ repo: config.repo, site: config.site, autor: config.autor, 'apoio.url': config.apoio.url })) {
  if (u && !/^https:\/\/[^\s"<>]+$/.test(u)) throw new Error(`config.mjs: ${n} precisa ser um endereço https`);
}
if (config.email && !/^[^\s@"<>?&]+@[^\s@"<>?&]+\.[^\s@"<>?&]+$/.test(config.email)) throw new Error('config.mjs: email inválido');

if (config.site && !config.site.endsWith('/')) config.site += '/';

const faltam = new Set();
export const pendente = (n) => { if (n) faltam.add(n); return [...faltam]; };
