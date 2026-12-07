// Calculadora de custos do Mercado Livre.
// A comissão varia por categoria e tipo de anúncio; o custo fixo e o frete dependem
// da modalidade de envio e do peso. Por isso os valores são editáveis.

export default {
  slug: 'custos-mercado-livre',
  titulo: 'Calculadora de custos do Mercado Livre',
  resumo:
    'Descubra quanto o Mercado Livre retém de cada venda e quanto sobra, somando comissão, custo fixo, frete e imposto.',
  categoria: 'marketplaces',
  campos: [
    { id: 'preco', rotulo: 'Preço de venda (R$)', tipo: 'number', padrao: 89.9, min: 0.01, step: 0.5 },
    {
      id: 'tipoAnuncio',
      rotulo: 'Tipo de anúncio',
      tipo: 'select',
      padrao: 'classico',
      opcoes: [
        { valor: 'classico', rotulo: 'Clássico (10% a 14%)' },
        { valor: 'premium', rotulo: 'Premium (15% a 19%)' }
      ]
    },
    {
      id: 'comissao',
      rotulo: 'Comissão da categoria (%)',
      tipo: 'number',
      padrao: 12,
      min: 0,
      max: 30,
      step: 0.5,
      dica: 'Clássico fica entre 10% e 14%; Premium entre 15% e 19%. O valor exato aparece na criação do anúncio.'
    },
    {
      id: 'custoFixo',
      rotulo: 'Custo fixo por unidade (R$)',
      tipo: 'number',
      padrao: 0,
      min: 0,
      step: 0.5,
      dica: 'Só existe abaixo de R$ 79 e apenas no Flex ou envio próprio. Deixe zero se usar Full, Coleta ou Agência.'
    },
    {
      id: 'custoEnvio',
      rotulo: 'Custo de envio pago por você (R$)',
      tipo: 'number',
      padrao: 13.85,
      min: 0,
      step: 0.5,
      dica: 'Full, Coleta e Agência cobram frete por peso e faixa de preço. No Flex, some o custo da sua entrega.'
    },
    { id: 'custoProduto', rotulo: 'Custo do produto (R$)', tipo: 'number', padrao: 40, min: 0, step: 0.5 },
    { id: 'imposto', rotulo: 'Imposto sobre a venda (%)', tipo: 'number', padrao: 6, min: 0, max: 40, step: 0.5 }
  ],
  calcular(v) {
    const comissaoReais = (v.preco * v.comissao) / 100;
    let fixoReferencia = 0;
    if (v.preco < 19) fixoReferencia = 6.25;
    else if (v.preco < 49) fixoReferencia = 6.65;
    else if (v.preco < 79) fixoReferencia = 7.75;
    const totalRetido = comissaoReais + v.custoFixo + v.custoEnvio;
    const percentualRetido = (totalRetido / v.preco) * 100;
    const impostoReais = (v.preco * v.imposto) / 100;
    const recebe = v.preco - totalRetido;
    const lucro = recebe - v.custoProduto - impostoReais;
    const comissaoSugerida = v.tipoAnuncio === 'premium' ? '15% a 19%' : '10% a 14%';
    return { comissaoReais, fixoReferencia, totalRetido, percentualRetido, impostoReais, recebe, lucro, comissaoSugerida };
  },
  formatar(v, r, fmt) {
    return {
      destaque: { rotulo: 'Lucro líquido por venda', valor: fmt(r.lucro, 2, 'moeda') },
      linhas: [
        { rotulo: 'Comissão (' + fmt(v.comissao, 1) + '%)', valor: fmt(r.comissaoReais, 2, 'moeda') },
        { rotulo: 'Custo fixo informado', valor: fmt(v.custoFixo, 2, 'moeda') },
        { rotulo: 'Custo de envio', valor: fmt(v.custoEnvio, 2, 'moeda') },
        { rotulo: 'Total retido', valor: fmt(r.totalRetido, 2, 'moeda') + ' (' + fmt(r.percentualRetido, 1) + '%)' },
        { rotulo: 'Você recebe', valor: fmt(r.recebe, 2, 'moeda') },
        { rotulo: 'Imposto', valor: fmt(r.impostoReais, 2, 'moeda') },
        { rotulo: 'Custo do produto', valor: fmt(v.custoProduto, 2, 'moeda') },
        { rotulo: 'Custo fixo de referência para esta faixa', valor: r.fixoReferencia > 0 ? fmt(r.fixoReferencia, 2, 'moeda') + ' (Flex ou envio próprio)' : 'não existe acima de R$ 79' }
      ],
      memoria: [
        'Comissão = ' + fmt(v.preco, 2, 'moeda') + ' × ' + fmt(v.comissao, 1) + '% = ' + fmt(r.comissaoReais, 2, 'moeda'),
        'Total retido = comissão + custo fixo + envio = ' + fmt(r.totalRetido, 2, 'moeda'),
        'Você recebe = ' + fmt(v.preco, 2, 'moeda') + ' − ' + fmt(r.totalRetido, 2, 'moeda') + ' = ' + fmt(r.recebe, 2, 'moeda'),
        'Lucro = ' + fmt(r.recebe, 2, 'moeda') + ' − ' + fmt(v.custoProduto, 2, 'moeda') + ' − ' + fmt(r.impostoReais, 2, 'moeda') + ' = ' + fmt(r.lucro, 2, 'moeda')
      ]
    };
  },
  tabela: {
    titulo: 'Custo fixo de referência (Flex e envio próprio)',
    colunas: ['Preço do produto', 'Custo fixo por unidade'],
    linhas: [
      ['Abaixo de R$ 19,00', 'R$ 6,25'],
      ['R$ 19,00 a R$ 48,99', 'R$ 6,65'],
      ['R$ 49,00 a R$ 78,99', 'R$ 7,75'],
      ['A partir de R$ 79,00', 'não existe']
    ],
    nota: 'Desde 02/03/2026 o custo fixo abaixo de R$ 79 só é cobrado no Flex e na logística própria. Full, Coleta e Agência pagam o custo de envio da tabela oficial, por peso e faixa de preço, em toda venda.'
  },
  faq: [
    {
      q: 'Qual a diferença entre Clássico e Premium?',
      a: 'O Premium custa cerca de 5 pontos percentuais a mais e oferece parcelamento sem juros ao comprador, com mais exposição. O Clássico tem tarifa menor e parcelamento com juros.'
    },
    {
      q: 'Como descubro a comissão da minha categoria?',
      a: 'Ela aparece na tela de criação do anúncio e no simulador de custos da Central de Vendedores. A faixa geral é de 10% a 14% no Clássico e 15% a 19% no Premium.'
    },
    {
      q: 'Acima de R$ 79 o frete é por minha conta?',
      a: 'A partir de R$ 79 o frete grátis é obrigatório e parte dele sai do vendedor. O valor depende do peso, das dimensões e da reputação. Use o simulador oficial para o valor exato.'
    },
    {
      q: 'Por que a calculadora não traz a tabela de frete completa?',
      a: 'Porque ela muda por peso, dimensões, reputação e modalidade, e o Mercado Livre atualiza com frequência. Informar um valor fixo seria enganoso. Use o campo de custo de envio com o valor do seu anúncio.'
    }
  ],
  produtos: [
    { nome: 'Caixas para envio', termo: 'caixa papelão mercado envios' },
    { nome: 'Fita e envelope', termo: 'fita adesiva envelope envio' }
  ],
  aviso:
    'A comissão, o custo fixo e o frete variam por categoria, reputação e modalidade de envio. Valores de referência conferidos em 06/12/2026 em fontes oficiais e secundárias: confira no simulador de custos do seu anúncio.',
  fontes: [
    'Mercado Livre, ajuda "Quanto custa vender um produto?"',
    'Mercado Livre, documentação para desenvolvedores, "Custos por vender" (atualizada em 03/09/2026)'
  ]
};
