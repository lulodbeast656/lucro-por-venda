// Configuração central do site. Troque aqui antes de publicar.

export const site = {
  nome: 'Lucro por Venda',
  slogan: 'Calculadoras para quem vende em marketplace',
  // URL final do site (sem barra no fim). Usada em canonical, sitemap e links.
  url: process.env.SITE_URL || 'https://lucro-por-venda.pages.dev',
  // Subpasta quando publicado em repositório de projeto do GitHub Pages.
  base: process.env.SITE_BASE || '',
  email: 'contato@lucroporvenda.com.br',
  // Token do Google Search Console (método "tag HTML").
  googleVerificacao: process.env.GOOGLE_VERIFICACAO || '',
  // ID de editor do Google AdSense (formato ca-pub-0000000000000000).
  adsenseId: process.env.ADSENSE_ID || '',
  ano: 2026,
  // Data em que as tabelas de taxas foram conferidas. Atualize quando revisar.
  taxasConferidasEm: '06/12/2026'
};

export const afiliados = {
  amazonTag: 'lulodbeast656-20',
  mlModelo: 'https://lista.mercadolivre.com.br/{termo}',
  shopeeModelo: 'https://shopee.com.br/search?keyword={termo}',
  aviso:
    'Esta página contém links de parceria. Se você contratar ou comprar por eles, podemos receber uma comissão, sem custo extra para você.',
  // Declaração exigida pelo Acordo Operacional do Programa de Associados Amazon.
  avisoAmazon: 'Como associado da Amazon, ganho comissões de compras qualificadas.'
};

export const categorias = {
  precificacao: {
    nome: 'Precificação',
    descricao: 'Preço de venda, margem, markup e ponto de equilíbrio.'
  },
  marketplaces: {
    nome: 'Marketplaces',
    descricao: 'Quanto sobra de cada venda no Mercado Livre e na Shopee.'
  },
  operacao: {
    nome: 'Operação',
    descricao: 'Cubagem, peso taxado e custos de envio.'
  }
};
