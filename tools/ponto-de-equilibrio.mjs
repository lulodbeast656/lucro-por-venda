// Calculadora de ponto de equilíbrio.

export default {
  slug: 'ponto-de-equilibrio',
  titulo: 'Calculadora de ponto de equilíbrio',
  resumo:
    'Descubra quantas unidades você precisa vender por mês para pagar os custos fixos e a partir de quando a operação dá lucro.',
  categoria: 'precificacao',
  campos: [
    { id: 'custosFixos', rotulo: 'Custos fixos mensais (R$)', tipo: 'number', padrao: 3000, min: 0, step: 50, dica: 'Aluguel, contador, internet, sistemas, pró-labore.' },
    { id: 'margemContribuicao', rotulo: 'Margem de contribuição por unidade (R$)', tipo: 'number', padrao: 18, min: 0.01, step: 0.5, dica: 'Preço de venda menos custo do produto, comissão, imposto e frete.' },
    { id: 'ticketMedio', rotulo: 'Ticket médio por pedido (R$)', tipo: 'number', padrao: 90, min: 0, step: 1 },
    { id: 'unidadesPorPedido', rotulo: 'Unidades por pedido', tipo: 'number', padrao: 1, min: 1, step: 1 }
  ],
  calcular(v) {
    const unidades = v.custosFixos / v.margemContribuicao;
    const pedidos = unidades / v.unidadesPorPedido;
    const receita = pedidos * v.ticketMedio;
    const pedidosPorDia = pedidos / 30;
    const unidadesPorDia = unidades / 30;
    return { unidades, pedidos, receita, pedidosPorDia, unidadesPorDia };
  },
  formatar(v, r, fmt) {
    return {
      destaque: { rotulo: 'Unidades para empatar no mês', valor: fmt(Math.ceil(r.unidades), 0) + ' un.' },
      linhas: [
        { rotulo: 'Pedidos necessários', valor: fmt(Math.ceil(r.pedidos), 0) + ' pedidos' },
        { rotulo: 'Receita necessária', valor: fmt(r.receita, 2, 'moeda') },
        { rotulo: 'Pedidos por dia', valor: fmt(r.pedidosPorDia, 1) },
        { rotulo: 'Unidades por dia', valor: fmt(r.unidadesPorDia, 1) },
        { rotulo: 'Margem de contribuição', valor: fmt(v.margemContribuicao, 2, 'moeda') + ' por unidade' }
      ],
      memoria: [
        'Unidades = custos fixos ÷ margem de contribuição = ' + fmt(v.custosFixos, 2, 'moeda') + ' ÷ ' + fmt(v.margemContribuicao, 2, 'moeda') + ' = ' + fmt(r.unidades, 1) + ' un.',
        'Pedidos = unidades ÷ unidades por pedido = ' + fmt(r.unidades, 1) + ' ÷ ' + v.unidadesPorPedido + ' = ' + fmt(r.pedidos, 1),
        'Receita = pedidos × ticket médio = ' + fmt(r.pedidos, 1) + ' × ' + fmt(v.ticketMedio, 2, 'moeda') + ' = ' + fmt(r.receita, 2, 'moeda')
      ]
    };
  },
  tabela: {
    titulo: 'Como a margem de contribuição muda o ponto de equilíbrio',
    colunas: ['Custos fixos', 'Margem por unidade', 'Unidades para empatar'],
    linhas: [
      ['R$ 3.000', 'R$ 10', '300 un.'],
      ['R$ 3.000', 'R$ 18', '167 un.'],
      ['R$ 3.000', 'R$ 30', '100 un.'],
      ['R$ 6.000', 'R$ 18', '334 un.']
    ]
  },
  faq: [
    {
      q: 'O que é margem de contribuição?',
      a: 'É o que sobra de cada venda depois de pagar tudo que varia com a venda: custo do produto, embalagem, comissão, imposto e frete. É com ela que você paga os custos fixos.'
    },
    {
      q: 'Custos fixos entram na precificação?',
      a: 'Não na calculadora de preço de venda, porque eles não mudam com a quantidade vendida. Eles entram aqui: definem o mínimo que você precisa vender para não ter prejuízo.'
    },
    {
      q: 'E se eu tiver vários produtos?',
      a: 'Use a margem de contribuição média ponderada pelas vendas de cada produto. Se a mistura mudar, o ponto de equilíbrio muda junto.'
    }
  ],
  produtos: [
    { nome: 'Planilha de controle financeiro', termo: 'planilha controle financeiro empresa' },
    { nome: 'Caderno de pedidos', termo: 'caderno pedidos vendas' }
  ],
  aviso:
    'O ponto de equilíbrio é uma referência de volume, não uma previsão de vendas. Ele não considera sazonalidade nem crescimento.',
  fontes: ['Conceito clássico de ponto de equilíbrio contábil']
};
