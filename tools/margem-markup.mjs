// Conversor de margem e markup.

export default {
  slug: 'margem-markup',
  titulo: 'Calculadora de margem e markup',
  resumo:
    'Converta margem em markup e markup em margem, e veja quanto o produto precisa ser vendido para atingir o resultado.',
  categoria: 'precificacao',
  campos: [
    { id: 'valor', rotulo: 'Percentual (%)', tipo: 'number', padrao: 30, min: 0, max: 900, step: 0.5 },
    {
      id: 'tipo',
      rotulo: 'O que você informou?',
      tipo: 'select',
      padrao: 'markup',
      opcoes: [
        { valor: 'markup', rotulo: 'Markup (sobre o custo)' },
        { valor: 'margem', rotulo: 'Margem (sobre o preço de venda)' }
      ]
    },
    { id: 'custo', rotulo: 'Custo do produto (R$)', tipo: 'number', padrao: 50, min: 0, step: 0.5 }
  ],
  calcular(v) {
    let markup;
    let margem;
    if (v.tipo === 'markup') {
      markup = v.valor;
      margem = (v.valor / (100 + v.valor)) * 100;
    } else {
      margem = v.valor;
      markup = v.valor >= 100 ? null : (v.valor / (100 - v.valor)) * 100;
    }
    const preco = markup === null ? null : v.custo * (1 + markup / 100);
    const lucro = preco === null ? null : preco - v.custo;
    return { markup, margem, preco, lucro };
  },
  formatar(v, r, fmt) {
    if (r.markup === null) {
      return {
        destaque: { rotulo: 'Margem informada', valor: fmt(r.margem, 1) + '%' },
        linhas: [{ rotulo: 'Markup', valor: 'infinito' }],
        memoria: ['Margem de 100% significa que o preço é todo lucro: o custo precisaria ser zero.']
      };
    }
    return {
      destaque: {
        rotulo: v.tipo === 'markup' ? 'Margem equivalente' : 'Markup equivalente',
        valor: v.tipo === 'markup' ? fmt(r.margem, 2) + '%' : fmt(r.markup, 2) + '%'
      },
      linhas: [
        { rotulo: 'Markup', valor: fmt(r.markup, 2) + '%' },
        { rotulo: 'Margem', valor: fmt(r.margem, 2) + '%' },
        { rotulo: 'Preço de venda', valor: fmt(r.preco, 2, 'moeda') },
        { rotulo: 'Lucro por unidade', valor: fmt(r.lucro, 2, 'moeda') }
      ],
      memoria: [
        v.tipo === 'markup'
          ? 'Margem = markup ÷ (100 + markup) = ' + fmt(v.valor, 2) + ' ÷ ' + fmt(100 + v.valor, 2) + ' = ' + fmt(r.margem, 2) + '%'
          : 'Markup = margem ÷ (100 − margem) = ' + fmt(v.valor, 2) + ' ÷ ' + fmt(100 - v.valor, 2) + ' = ' + fmt(r.markup, 2) + '%',
        'Preço = custo × (1 + markup) = ' + fmt(v.custo, 2, 'moeda') + ' × ' + fmt(1 + r.markup / 100, 3) + ' = ' + fmt(r.preco, 2, 'moeda')
      ]
    };
  },
  tabela: {
    titulo: 'Equivalência entre markup e margem',
    colunas: ['Markup', 'Margem', 'Preço de um produto de R$ 50'],
    linhas: [
      ['50%', '33,3%', 'R$ 75,00'],
      ['100%', '50,0%', 'R$ 100,00'],
      ['150%', '60,0%', 'R$ 125,00'],
      ['200%', '66,7%', 'R$ 150,00']
    ]
  },
  faq: [
    {
      q: 'Por que markup de 100% não é margem de 100%?',
      a: 'Porque o markup é calculado sobre o custo e a margem sobre o preço de venda. Dobrar o custo de R$ 50 dá R$ 100 de preço, e o lucro de R$ 50 é metade do preço.'
    },
    {
      q: 'Qual dos dois devo usar para precificar?',
      a: 'Margem é o indicador que interessa: ela mostra quanto do preço é lucro. Use o markup apenas como atalho para chegar ao preço.'
    },
    {
      q: 'Esta calculadora considera comissão e imposto?',
      a: 'Não. Ela é só a conversão entre os dois indicadores. Para precificar com todas as taxas, use a calculadora de preço de venda.'
    }
  ],
  produtos: [
    { nome: 'Planilha de precificação', termo: 'planilha precificacao produtos' },
    { nome: 'Etiqueta de preço', termo: 'etiqueta preco adesiva' }
  ],
  aviso: 'Conversão puramente matemática. Para precificação completa, considere comissão, imposto, frete e taxa fixa.',
  fontes: ['Definições clássicas de markup e margem']
};
