// Calculadora de custos da Shopee (tabela vigente desde 01/10/2026).
// Fonte: Política de Comissão para vendedores CNPJ e CPF, Centro de Educação do Vendedor Shopee.

export default {
  slug: 'custos-shopee',
  titulo: 'Calculadora de custos da Shopee',
  resumo:
    'Descubra quanto a Shopee retém de cada venda e quanto sobra no seu bolso, com a tabela de comissão por faixa de preço vigente desde outubro de 2026.',
  categoria: 'marketplaces',
  campos: [
    { id: 'preco', rotulo: 'Preço de venda do item (R$)', tipo: 'number', padrao: 89.9, min: 0.01, step: 0.5 },
    {
      id: 'conta',
      rotulo: 'Tipo de vendedor',
      tipo: 'select',
      padrao: 'cnpj',
      opcoes: [
        { valor: 'cnpj', rotulo: 'CNPJ' },
        { valor: 'cpf', rotulo: 'CPF com até 450 pedidos em 90 dias' },
        { valor: 'cpf450', rotulo: 'CPF com mais de 450 pedidos em 90 dias' }
      ]
    },
    { id: 'custoProduto', rotulo: 'Custo do produto (R$)', tipo: 'number', padrao: 40, min: 0, step: 0.5 },
    { id: 'imposto', rotulo: 'Imposto sobre a venda (%)', tipo: 'number', padrao: 6, min: 0, max: 40, step: 0.5 }
  ],
  calcular(v) {
    let comissaoPct;
    let taxaFixa;
    let faixa;
    if (v.preco < 9) {
      comissaoPct = 20;
      taxaFixa = v.preco / 2;
      faixa = 'abaixo de R$ 9,00';
    } else if (v.preco < 80) {
      comissaoPct = 20;
      taxaFixa = 4.5;
      faixa = 'de R$ 9,00 a R$ 79,99';
    } else if (v.preco < 100) {
      comissaoPct = 14;
      taxaFixa = 16;
      faixa = 'de R$ 80,00 a R$ 99,99';
    } else if (v.preco < 200) {
      comissaoPct = 14;
      taxaFixa = 20;
      faixa = 'de R$ 100,00 a R$ 199,99';
    } else {
      comissaoPct = 14;
      taxaFixa = 26;
      faixa = 'a partir de R$ 200,00';
    }
    const adicionalCpf = v.conta === 'cpf450' ? 3 : 0;
    const comissaoReais = (v.preco * comissaoPct) / 100;
    const totalTaxas = comissaoReais + taxaFixa + adicionalCpf;
    const percentualRetido = (totalTaxas / v.preco) * 100;
    const impostoReais = (v.preco * v.imposto) / 100;
    const recebe = v.preco - totalTaxas;
    const lucro = recebe - v.custoProduto - impostoReais;
    return { comissaoPct, taxaFixa, faixa, adicionalCpf, comissaoReais, totalTaxas, percentualRetido, impostoReais, recebe, lucro };
  },
  formatar(v, r, fmt) {
    return {
      destaque: { rotulo: 'Lucro líquido por venda', valor: fmt(r.lucro, 2, 'moeda') },
      linhas: [
        { rotulo: 'Faixa da tabela', valor: r.faixa },
        { rotulo: 'Comissão (' + r.comissaoPct + '%)', valor: fmt(r.comissaoReais, 2, 'moeda') },
        { rotulo: 'Taxa fixa por item', valor: fmt(r.taxaFixa, 2, 'moeda') },
        { rotulo: 'Adicional CPF', valor: r.adicionalCpf > 0 ? fmt(r.adicionalCpf, 2, 'moeda') : 'não se aplica' },
        { rotulo: 'Total retido pela Shopee', valor: fmt(r.totalTaxas, 2, 'moeda') + ' (' + fmt(r.percentualRetido, 1) + '%)' },
        { rotulo: 'Você recebe', valor: fmt(r.recebe, 2, 'moeda') },
        { rotulo: 'Imposto', valor: fmt(r.impostoReais, 2, 'moeda') },
        { rotulo: 'Custo do produto', valor: fmt(v.custoProduto, 2, 'moeda') }
      ],
      memoria: [
        'Preço de ' + fmt(v.preco, 2, 'moeda') + ' cai na faixa ' + r.faixa + ': comissão de ' + r.comissaoPct + '% e taxa fixa de ' + fmt(r.taxaFixa, 2, 'moeda'),
        'Comissão = ' + fmt(v.preco, 2) + ' × ' + r.comissaoPct + '% = ' + fmt(r.comissaoReais, 2, 'moeda'),
        'Total retido = ' + fmt(r.comissaoReais, 2) + ' + ' + fmt(r.taxaFixa, 2) + ' + ' + fmt(r.adicionalCpf, 2) + ' = ' + fmt(r.totalTaxas, 2, 'moeda'),
        'Lucro = ' + fmt(r.recebe, 2, 'moeda') + ' − ' + fmt(v.custoProduto, 2, 'moeda') + ' − ' + fmt(r.impostoReais, 2, 'moeda') + ' = ' + fmt(r.lucro, 2, 'moeda')
      ]
    };
  },
  tabela: {
    titulo: 'Tabela de comissão da Shopee (vigente desde 01/10/2026)',
    colunas: ['Preço do item', 'Comissão', 'Taxa fixa por item'],
    linhas: [
      ['Abaixo de R$ 9,00', '20%', 'metade do preço do item'],
      ['R$ 9,00 a R$ 79,99', '20%', 'R$ 4,50'],
      ['R$ 80,00 a R$ 99,99', '14%', 'R$ 16,00'],
      ['R$ 100,00 a R$ 199,99', '14%', 'R$ 20,00'],
      ['A partir de R$ 200,00', '14%', 'R$ 26,00']
    ],
    nota: 'A comissão já inclui a taxa de transação e o programa de frete grátis. Vendedor CPF com mais de 450 pedidos em 90 dias paga R$ 3,00 a mais por item.'
  },
  faq: [
    {
      q: 'A comissão da Shopee varia por categoria?',
      a: 'Não. Desde março de 2026 o que define a comissão é a faixa de preço do item. Um produto de R$ 50 paga o mesmo percentual em qualquer categoria.'
    },
    {
      q: 'Por que vender a R$ 80,00 pode render menos que a R$ 79,99?',
      a: 'Porque na virada de faixa o percentual cai de 20% para 14%, mas a taxa fixa sobe de R$ 4,50 para R$ 16,00. Um item de R$ 79,99 deixa R$ 59,49; um de R$ 80,00 deixa R$ 52,80. Compare sempre as duas opções.'
    },
    {
      q: 'O frete grátis é cobrado à parte?',
      a: 'Não. Desde 1º de março de 2026 o programa de frete grátis é obrigatório e já está dentro da comissão.'
    },
    {
      q: 'A taxa fixa é por item ou por pedido?',
      a: 'Por item vendido. Um pedido com três unidades do mesmo produto paga três vezes a taxa fixa.'
    }
  ],
  produtos: [
    { nome: 'Caixas e envelopes para envio', termo: 'caixa envelope envio e-commerce' },
    { nome: 'Impressora de etiquetas', termo: 'impressora etiqueta termica shopee' }
  ],
  aviso:
    'Tabela conferida em 06/12/2026 na política oficial da Shopee. A plataforma muda valores com frequência: confirme no painel da sua loja antes de precificar. A calculadora não considera campanhas, cupons ou penalidades.',
  fontes: ['Shopee, Centro de Educação do Vendedor, política de comissão (artigo 26839), atualizada em 01/10/2026']
};
