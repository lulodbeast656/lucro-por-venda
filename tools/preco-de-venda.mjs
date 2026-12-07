// Calculadora de preço de venda com margem desejada.
// REGRA: calcular() e formatar() são serializadas para o navegador.
// Não use nada fora delas (imports, constantes do módulo) — só os parâmetros.

export default {
  slug: 'preco-de-venda',
  titulo: 'Calculadora de preço de venda',
  resumo:
    'Descubra por quanto vender um produto para ter a margem que você quer, já descontando comissão do marketplace, imposto, frete e custo fixo.',
  categoria: 'precificacao',
  campos: [
    { id: 'custoProduto', rotulo: 'Custo do produto (R$)', tipo: 'number', padrao: 40, min: 0, step: 0.5 },
    { id: 'custoEmbalagem', rotulo: 'Embalagem (R$)', tipo: 'number', padrao: 2, min: 0, step: 0.5 },
    { id: 'freteVendedor', rotulo: 'Frete pago por você (R$)', tipo: 'number', padrao: 0, min: 0, step: 0.5, dica: 'Some aqui o custo de envio que sai do seu bolso.' },
    { id: 'custoFixoItem', rotulo: 'Custo fixo por item (R$)', tipo: 'number', padrao: 0, min: 0, step: 0.5, dica: 'Taxa fixa por unidade cobrada pela plataforma.' },
    { id: 'comissao', rotulo: 'Comissão da plataforma (%)', tipo: 'number', padrao: 14, min: 0, max: 40, step: 0.5 },
    { id: 'imposto', rotulo: 'Imposto sobre a venda (%)', tipo: 'number', padrao: 6, min: 0, max: 40, step: 0.5, dica: 'Simples Nacional, por exemplo, costuma ficar entre 4% e 11%.' },
    { id: 'margem', rotulo: 'Margem de lucro desejada (%)', tipo: 'number', padrao: 20, min: 0, max: 80, step: 1 }
  ],
  calcular(v) {
    const custos = v.custoProduto + v.custoEmbalagem + v.freteVendedor + v.custoFixoItem;
    const denominador = 1 - (v.comissao + v.imposto + v.margem) / 100;
    if (denominador <= 0) {
      return { erro: true, custos, denominador };
    }
    const preco = custos / denominador;
    const comissaoReais = (preco * v.comissao) / 100;
    const impostoReais = (preco * v.imposto) / 100;
    const lucro = preco - comissaoReais - impostoReais - custos;
    const markup = v.custoProduto > 0 ? preco / v.custoProduto : null;
    const margemReal = (lucro / preco) * 100;
    return { erro: false, custos, denominador, preco, comissaoReais, impostoReais, lucro, markup, margemReal };
  },
  formatar(v, r, fmt) {
    if (r.erro) {
      return {
        destaque: { rotulo: 'Não é possível calcular', valor: 'Margem inviável' },
        linhas: [
          { rotulo: 'Soma de comissão + imposto + margem', valor: fmt(v.comissao + v.imposto + v.margem, 1) + '%' },
          { rotulo: 'Limite', valor: 'precisa ser menor que 100%' }
        ],
        memoria: [
          'Comissão + imposto + margem = ' + fmt(v.comissao + v.imposto + v.margem, 1) + '% do preço.',
          'Como essa soma consome todo o preço, não sobra nada para pagar o custo do produto.',
          'Reduza a margem desejada ou renegocie custos.'
        ]
      };
    }
    return {
      destaque: { rotulo: 'Preço de venda sugerido', valor: fmt(r.preco, 2, 'moeda') },
      linhas: [
        { rotulo: 'Comissão da plataforma', valor: fmt(r.comissaoReais, 2, 'moeda') },
        { rotulo: 'Imposto', valor: fmt(r.impostoReais, 2, 'moeda') },
        { rotulo: 'Custos do produto e envio', valor: fmt(r.custos, 2, 'moeda') },
        { rotulo: 'Lucro líquido por venda', valor: fmt(r.lucro, 2, 'moeda') },
        { rotulo: 'Margem real', valor: fmt(r.margemReal, 1) + '%' },
        { rotulo: 'Markup sobre o produto', valor: r.markup === null ? '—' : fmt(r.markup, 2) + '×' }
      ],
      memoria: [
        'Custos somados = ' + fmt(v.custoProduto, 2) + ' + ' + fmt(v.custoEmbalagem, 2) + ' + ' + fmt(v.freteVendedor, 2) + ' + ' + fmt(v.custoFixoItem, 2) + ' = ' + fmt(r.custos, 2, 'moeda'),
        'Percentuais que incidem sobre o preço = ' + fmt(v.comissao, 1) + '% + ' + fmt(v.imposto, 1) + '% + ' + fmt(v.margem, 1) + '% = ' + fmt(v.comissao + v.imposto + v.margem, 1) + '%',
        'Preço = custos ÷ (1 − ' + fmt((v.comissao + v.imposto + v.margem) / 100, 3) + ') = ' + fmt(r.preco, 2, 'moeda'),
        'Lucro = ' + fmt(r.preco, 2, 'moeda') + ' − ' + fmt(r.comissaoReais, 2, 'moeda') + ' − ' + fmt(r.impostoReais, 2, 'moeda') + ' − ' + fmt(r.custos, 2, 'moeda') + ' = ' + fmt(r.lucro, 2, 'moeda')
      ]
    };
  },
  tabela: {
    titulo: 'Exemplo: quanto sobra em cada preço',
    colunas: ['Preço de venda', 'Comissão 14%', 'Imposto 6%', 'Custo total', 'Lucro', 'Margem'],
    linhas: [
      ['R$ 60,00', 'R$ 8,40', 'R$ 3,60', 'R$ 42,00', 'R$ 6,00', '10,0%'],
      ['R$ 80,00', 'R$ 11,20', 'R$ 4,80', 'R$ 42,00', 'R$ 22,00', '27,5%'],
      ['R$ 100,00', 'R$ 14,00', 'R$ 6,00', 'R$ 42,00', 'R$ 38,00', '38,0%']
    ],
    nota: 'Exemplo com custo total de R$ 42,00 (produto, embalagem, frete e taxa fixa).'
  },
  faq: [
    {
      q: 'Margem e markup são a mesma coisa?',
      a: 'Não. Markup é o quanto você soma sobre o custo; margem é o quanto sobra do preço de venda. Um markup de 100% dá margem de 50%.'
    },
    {
      q: 'Devo usar a margem desejada ou o preço do concorrente?',
      a: 'Use a margem para saber o piso: se o preço que o concorrente pratica ficar abaixo dele, você vende no prejuízo. A partir daí, ajuste o que for possível.'
    },
    {
      q: 'O imposto entra mesmo?',
      a: 'Sim, e é o erro mais comum. Se você vende como MEI ou ME, o imposto incide sobre a venda, não sobre o lucro.'
    },
    {
      q: 'E o frete grátis?',
      a: 'Se o frete sai do seu bolso, some o valor no campo "Frete pago por você". Em marketplace com frete embutido na comissão, deixe zero.'
    }
  ],
  produtos: [
    { nome: 'Caixas para envio', termo: 'caixa papelão envio e-commerce' },
    { nome: 'Fita adesiva e envelope', termo: 'fita adesiva envelope bolha' },
    { nome: 'Impressora de etiquetas', termo: 'impressora etiqueta termica' }
  ],
  aviso:
    'A calculadora usa os percentuais que você informar. As taxas de cada plataforma mudam com frequência: confira no painel da sua loja.',
  fontes: ['Regras gerais de precificação', 'Tabelas públicas de comissão dos marketplaces']
};
