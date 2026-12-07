// Montagem das páginas HTML. Sem dependências externas.

import { site, afiliados, categorias } from '../config.mjs';

export function esc(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function moeda(valor) {
  const partes = Number(valor).toFixed(2).split('.');
  partes[0] = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return 'R$ ' + partes[0] + ',' + partes[1];
}

export function slugificar(texto) {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Caminho interno com a subpasta de publicação (quando houver).
export function caminho(interno) {
  return site.base + interno;
}

// URL absoluta para canonical, sitemap e Open Graph.
export function absoluto(interno) {
  return site.url + site.base + interno;
}

function linkAmazon(termo) {
  const base = 'https://www.amazon.com.br/s?k=' + encodeURIComponent(termo);
  return afiliados.amazonTag ? base + '&tag=' + encodeURIComponent(afiliados.amazonTag) : base;
}

function linkModelo(modelo, termo) {
  return modelo.replace('{termo}', encodeURIComponent(termo));
}

export function cabecalho() {
  const links = Object.entries(categorias)
    .map(([chave, c]) => `<a href="${caminho('/categoria/' + chave + '/')}">${esc(c.nome)}</a>`)
    .join('');
  return `
<header class="topo">
  <div class="container topo-inner">
    <a class="marca" href="${caminho('/')}">${esc(site.nome)}</a>
    <nav class="menu">${links}<a href="${caminho('/sobre/')}">Sobre</a></nav>
  </div>
</header>`;
}

export function rodape() {
  return `
<footer class="rodape">
  <div class="container">
    <p class="aviso-afiliado">${esc(afiliados.aviso)}</p>
    ${afiliados.avisoAmazon ? `<p class="aviso-afiliado">${esc(afiliados.avisoAmazon)}</p>` : ''}
    <nav class="menu-rodape">
      <a href="${caminho('/sobre/')}">Sobre</a>
      <a href="${caminho('/contato/')}">Contato</a>
      <a href="${caminho('/privacidade/')}">Privacidade</a>
      <a href="${caminho('/termos/')}">Termos de uso</a>
      <a href="${caminho('/aviso-afiliados/')}">Aviso de afiliados</a>
    </nav>
    <p class="direitos">© ${new Date().getFullYear()} ${esc(site.nome)}. As calculadoras fornecem estimativas e não substituem a conferência das taxas no painel de cada plataforma.</p>
  </div>
</footer>`;
}

export function pagina({ titulo, descricao, canonical, corpo, scripts = [], dados = null, jsonLd = [] }) {
  const ld = jsonLd
    .filter(Boolean)
    .map((bloco) => `<script type="application/ld+json">${JSON.stringify(bloco)}</script>`)
    .join('\n');
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${esc(canonical)}">
<link rel="icon" href="${caminho('/assets/favicon.svg')}" type="image/svg+xml">
${site.googleVerificacao ? `<meta name="google-site-verification" content="${esc(site.googleVerificacao)}">` : ''}
${site.adsenseId ? `<meta name="google-adsense-account" content="${esc(site.adsenseId)}">` : ''}
<link rel="stylesheet" href="${caminho('/assets/style.css')}">
${ld}
</head>
<body>
${cabecalho()}
<main class="container">
${corpo}
</main>
${rodape()}
${dados ? `<script>window.DADOS = ${JSON.stringify(dados)};</script>` : ''}
${scripts.join('\n')}
</body>
</html>
`;
}

export function blocoAfiliados(produtos) {
  if (!produtos || produtos.length === 0) return '';
  const itens = produtos
    .map((p) => {
      const links = [];
      if (p.termo) {
        links.push(`<a rel="nofollow sponsored noopener" target="_blank" href="${esc(linkAmazon(p.termo))}">Amazon</a>`);
        links.push(`<a rel="nofollow sponsored noopener" target="_blank" href="${esc(linkModelo(afiliados.mlModelo, p.termo))}">Mercado Livre</a>`);
        links.push(`<a rel="nofollow sponsored noopener" target="_blank" href="${esc(linkModelo(afiliados.shopeeModelo, p.termo))}">Shopee</a>`);
      }
      if (p.url) links.push(`<a rel="nofollow sponsored noopener" target="_blank" href="${esc(p.url)}">${esc(p.rotulo || 'Acessar')}</a>`);
      return `
      <li class="produto">
        <span class="produto-nome">${esc(p.nome)}</span>
        <span class="produto-links">${links.join('')}</span>
      </li>`;
    })
    .join('');
  return `
<section class="bloco afiliados">
  <h2>Ferramentas e materiais relacionados</h2>
  <p class="nota-afiliado">${esc(afiliados.aviso)}</p>
  <ul class="produtos">${itens}</ul>
</section>`;
}

export function blocoTabela(tabela) {
  if (!tabela) return '';
  const cab = tabela.colunas.map((c) => `<th>${esc(c)}</th>`).join('');
  const linhas = tabela.linhas.map((l) => `<tr>${l.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('');
  return `
<section class="bloco">
  <h2>${esc(tabela.titulo)}</h2>
  ${tabela.nota ? `<p class="nota">${esc(tabela.nota)}</p>` : ''}
  <div class="tabela-wrap">
    <table>
      <thead><tr>${cab}</tr></thead>
      <tbody>${linhas}</tbody>
    </table>
  </div>
</section>`;
}

export function blocoFaq(faq) {
  if (!faq || faq.length === 0) return '';
  const itens = faq
    .map((f) => `<details class="faq"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`)
    .join('');
  return `
<section class="bloco">
  <h2>Perguntas frequentes</h2>
  ${itens}
</section>`;
}

export function blocoAviso(aviso, fontes) {
  if (!aviso && (!fontes || fontes.length === 0)) return '';
  const listaFontes = (fontes || []).map((f) => `<li>${esc(f)}</li>`).join('');
  return `
<section class="bloco aviso">
  ${aviso ? `<p><strong>Atenção:</strong> ${esc(aviso)}</p>` : ''}
  ${listaFontes ? `<p class="fontes">Fontes: <ul>${listaFontes}</ul></p>` : ''}
</section>`;
}

export function scriptFerramenta(ferramenta, predefinido = null) {
  const campos = JSON.stringify(ferramenta.campos);
  const calcular = 'function ' + ferramenta.calcular.toString();
  const formatar = 'function ' + ferramenta.formatar.toString();
  const pre = predefinido ? `window.PREDEFINIDO = ${JSON.stringify(predefinido)};` : '';
  return `<script>
${pre}
window.FERRAMENTA = {
  slug: ${JSON.stringify(ferramenta.slug)},
  campos: ${campos},
  calcular: ${calcular},
  formatar: ${formatar}
};
</script>
<script src="${caminho('/assets/calc.js')}"></script>`;
}

export function corpoFerramenta(ferramenta, { tituloH1, introducao, extra = '' } = {}) {
  const h1 = tituloH1 || ferramenta.titulo;
  const intro = introducao || ferramenta.resumo;
  return `
<article class="ferramenta">
  <nav class="trilha"><a href="${caminho('/')}">Início</a> › <a href="${caminho('/categoria/' + ferramenta.categoria + '/')}">${esc(categorias[ferramenta.categoria].nome)}</a> › <span>${esc(h1)}</span></nav>
  <h1>${esc(h1)}</h1>
  <p class="resumo">${esc(intro)}</p>

  <div class="painel">
    <form id="form" class="form" novalidate></form>
    <div class="resultado" id="resultado" aria-live="polite"></div>
  </div>

  ${extra}
  ${blocoAfiliados(ferramenta.produtos)}
  ${blocoTabela(ferramenta.tabela)}
  ${blocoFaq(ferramenta.faq)}
  ${blocoAviso(ferramenta.aviso, ferramenta.fontes)}
</article>`;
}

export function jsonLdFerramenta(ferramenta, canonical, tituloH1) {
  const app = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tituloH1 || ferramenta.titulo,
    url: canonical,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' }
  };
  const faq = ferramenta.faq && ferramenta.faq.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: ferramenta.faq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a }
        }))
      }
    : null;
  return [app, faq];
}

export function corpoHome(ferramentas) {
  const cartoes = ferramentas
    .map(
      (f) => `
    <li class="cartao">
      <a href="${caminho('/' + f.slug + '/')}">
        <h3>${esc(f.titulo)}</h3>
        <p>${esc(f.resumo)}</p>
      </a>
    </li>`
    )
    .join('');

  return `
<section class="hero">
  <h1>${esc(site.nome)}</h1>
  <p>${esc(site.slogan)}. Descubra quanto sobra de cada venda antes de anunciar, sem planilha e sem cadastro.</p>
</section>

<section class="bloco">
  <h2>Calculadoras</h2>
  <ul class="cartoes">${cartoes}</ul>
</section>

<section class="bloco aviso">
  <p><strong>Sobre as taxas:</strong> as tabelas de comissão foram conferidas em ${esc(site.taxasConferidasEm)} em fontes oficiais e secundárias. As plataformas mudam as regras com frequência: confira sempre no painel da sua loja antes de precificar.</p>
</section>`;
}

export function corpoCategoria(chave, ferramentas) {
  const cat = categorias[chave];
  const cartoes = ferramentas
    .map((f) => `<li class="cartao"><a href="${caminho('/' + f.slug + '/')}"><h3>${esc(f.titulo)}</h3><p>${esc(f.resumo)}</p></a></li>`)
    .join('');
  return `
<nav class="trilha"><a href="${caminho('/')}">Início</a> › <span>${esc(cat.nome)}</span></nav>
<h1>${esc(cat.nome)}</h1>
<p class="resumo">${esc(cat.descricao)}</p>
<ul class="cartoes">${cartoes}</ul>`;
}

const LEGAIS = {
  sobre: {
    titulo: 'Sobre o ' + site.nome,
    texto: `
<p>O ${esc(site.nome)} reúne calculadoras gratuitas para quem vende em marketplaces e precisa saber quanto realmente sobra de cada venda.</p>
<p>Todas as ferramentas rodam no próprio navegador: nenhum valor informado é enviado para servidores. As tabelas de comissão são conferidas periodicamente em fontes oficiais e secundárias, com a data da última conferência informada no rodapé das páginas.</p>
<p>Nosso objetivo é evitar a precificação no escuro, que é a causa mais comum de venda com prejuízo.</p>`
  },
  contato: {
    titulo: 'Contato',
    texto: `
<p>Dúvidas, correções ou sugestões: <strong>${esc(site.email)}</strong>.</p>
<p>Se encontrou uma taxa desatualizada ou um erro de cálculo, informe os valores usados para que possamos reproduzir e corrigir.</p>`
  },
  privacidade: {
    titulo: 'Política de privacidade',
    texto: `
<p>As calculadoras funcionam localmente no seu navegador. Os valores digitados não são enviados a nenhum servidor e não são armazenados.</p>
<p>Este site não usa cookies de rastreamento próprio. As páginas podem exibir conteúdo de terceiros (lojas e programas de afiliados), que possuem suas próprias políticas de privacidade.</p>
<p>Se você entrar em contato por e-mail, os dados informados serão usados apenas para responder à mensagem, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>`
  },
  termos: {
    titulo: 'Termos de uso',
    texto: `
<p>As calculadoras deste site fornecem estimativas baseadas em tabelas públicas de taxas e em regras informadas pelas plataformas. Elas não substituem a conferência no painel da sua loja, no simulador oficial de cada marketplace ou o apoio de um contador.</p>
<p>As plataformas alteram comissões, custos fixos e regras de frete sem aviso. O uso das informações é de responsabilidade do usuário.</p>
<p>Não nos responsabilizamos por prejuízo decorrente de precificação feita com base nestas estimativas.</p>
<p><strong>Direitos autorais:</strong> o código, as fórmulas, os textos e as tabelas deste site são protegidos por licença proprietária. É proibido copiar, modificar, revender ou reutilizar o conteúdo, no todo ou em parte, sem autorização por escrito do autor.</p>`
  },
  'aviso-afiliados': {
    titulo: 'Aviso de afiliados',
    texto: `
<p>Algumas páginas deste site contêm links de parceria para lojas e ferramentas. Se você contratar ou comprar por esses links, podemos receber uma comissão, sem nenhum custo adicional para você.</p>
<p>${esc(afiliados.aviso)}</p>
<p>As comissões não influenciam os cálculos: as tabelas de taxas vêm de fontes públicas e independem de marca. A escolha da ferramenta e da loja é sempre do visitante.</p>
<p>Preços, taxas e disponibilidade são definidos pelas plataformas e podem mudar sem aviso.</p>`
  }
};

export function paginaLegal(chave, canonical) {
  const item = LEGAIS[chave];
  return pagina({
    titulo: item.titulo + ' | ' + site.nome,
    descricao: item.titulo + ' — ' + site.slogan,
    canonical,
    corpo: `<article class="legal"><h1>${esc(item.titulo)}</h1>${item.texto}</article>`
  });
}
