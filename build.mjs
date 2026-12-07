// Gerador do site estático. Uso: node build.mjs
// Lê as ferramentas em tools/ e escreve tudo em dist/.

import { readdir, mkdir, writeFile, rm, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { site, categorias } from './config.mjs';
import {
  pagina,
  paginaLegal,
  corpoFerramenta,
  corpoHome,
  corpoCategoria,
  scriptFerramenta,
  jsonLdFerramenta,
  esc,
  absoluto
} from './lib/layout.mjs';

const raiz = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(raiz, 'dist');
const hoje = new Date().toISOString().slice(0, 10);

const paginas = [];

async function carregarFerramentas() {
  const pasta = path.join(raiz, 'tools');
  const arquivos = (await readdir(pasta)).filter((a) => a.endsWith('.mjs'));
  const lista = [];
  for (const arquivo of arquivos) {
    const mod = await import(pathToFileURL(path.join(pasta, arquivo)).href);
    lista.push(mod.default);
  }
  return lista.sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'));
}

async function escrever(caminhoRelativo, conteudo) {
  const destino = path.join(dist, caminhoRelativo);
  await mkdir(path.dirname(destino), { recursive: true });
  await writeFile(destino, conteudo, 'utf8');
}

function registrar(url, prioridade = '0.7') {
  paginas.push({ url, prioridade });
}

async function gerarFerramenta(ferramenta) {
  const canonical = absoluto(`/${ferramenta.slug}/`);
  const html = pagina({
    titulo: `${ferramenta.titulo} — ${site.nome}`,
    descricao: ferramenta.resumo,
    canonical,
    corpo: corpoFerramenta(ferramenta),
    scripts: [scriptFerramenta(ferramenta)],
    jsonLd: jsonLdFerramenta(ferramenta, canonical)
  });
  await escrever(path.join(ferramenta.slug, 'index.html'), html);
  registrar(canonical, '0.9');
}

async function main() {
  console.log('Gerando site em dist/ ...');
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });

  const ferramentas = await carregarFerramentas();
  for (const ferramenta of ferramentas) {
    await gerarFerramenta(ferramenta);
  }

  const home = pagina({
    titulo: `${site.nome} — ${site.slogan}`,
    descricao:
      'Calculadoras gratuitas para vendedores: preço de venda, margem, markup, ponto de equilíbrio, custos do Mercado Livre e da Shopee e cubagem.',
    canonical: absoluto('/'),
    corpo: corpoHome(ferramentas)
  });
  await escrever('index.html', home);
  registrar(absoluto('/'), '1.0');

  for (const [chave, cat] of Object.entries(categorias)) {
    const lista = ferramentas.filter((f) => f.categoria === chave);
    if (lista.length === 0) continue;
    const canonical = absoluto(`/categoria/${chave}/`);
    const html = pagina({
      titulo: `${cat.nome} — ${site.nome}`,
      descricao: cat.descricao,
      canonical,
      corpo: corpoCategoria(chave, lista)
    });
    await escrever(path.join('categoria', chave, 'index.html'), html);
    registrar(canonical, '0.8');
  }

  for (const chave of ['sobre', 'contato', 'privacidade', 'termos', 'aviso-afiliados']) {
    const canonical = absoluto(`/${chave}/`);
    await escrever(path.join(chave, 'index.html'), paginaLegal(chave, canonical));
    registrar(canonical, '0.3');
  }

  const itens = paginas
    .map(
      (p) =>
        `  <url>\n    <loc>${esc(p.url)}</loc>\n    <lastmod>${hoje}</lastmod>\n    <priority>${p.prioridade}</priority>\n  </url>`
    )
    .join('\n');
  await escrever(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${itens}\n</urlset>\n`
  );
  await escrever('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${absoluto('/sitemap.xml')}\n`);

  await cp(path.join(raiz, 'assets'), path.join(dist, 'assets'), { recursive: true });

  const publico = path.join(raiz, 'public');
  if (existsSync(publico)) {
    await cp(publico, dist, { recursive: true });
    console.log('Arquivos de public/ copiados para a raiz do site.');
  }

  console.log(`Pronto: ${paginas.length} páginas em dist/ (${ferramentas.length} ferramentas)`);
}

main().catch((erro) => {
  console.error('Falha ao gerar o site:', erro);
  process.exit(1);
});
