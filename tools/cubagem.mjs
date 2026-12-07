// Calculadora de cubagem e peso taxado.

export default {
  slug: 'cubagem',
  titulo: 'Calculadora de cubagem e peso taxado',
  resumo:
    'Calcule o peso cubado da sua caixa e descubra por qual peso a transportadora vai cobrar, comparando com o peso da balança.',
  categoria: 'operacao',
  campos: [
    { id: 'altura', rotulo: 'Altura da caixa (cm)', tipo: 'number', padrao: 20, min: 0.1, step: 1 },
    { id: 'largura', rotulo: 'Largura da caixa (cm)', tipo: 'number', padrao: 30, min: 0.1, step: 1 },
    { id: 'comprimento', rotulo: 'Comprimento da caixa (cm)', tipo: 'number', padrao: 40, min: 0.1, step: 1 },
    { id: 'pesoReal', rotulo: 'Peso real na balança (kg)', tipo: 'number', padrao: 3, min: 0, step: 0.1 },
    { id: 'fator', rotulo: 'Fator de cubagem (kg por m³)', tipo: 'number', padrao: 300, min: 1, step: 10, dica: 'Correios usa 300 kg/m³. Transportadoras costumam usar entre 200 e 333. Confira no contrato.' },
    { id: 'quantidade', rotulo: 'Quantidade de caixas', tipo: 'number', padrao: 1, min: 1, step: 1 }
  ],
  calcular(v) {
    const volumeM3 = (v.altura * v.largura * v.comprimento) / 1000000;
    const volumeTotal = volumeM3 * v.quantidade;
    const pesoCubado = volumeTotal * v.fator;
    const pesoRealTotal = v.pesoReal * v.quantidade;
    const pesoTaxado = Math.max(pesoCubado, pesoRealTotal);
    const densidade = volumeTotal > 0 ? pesoRealTotal / volumeTotal : 0;
    const cobraPorCubagem = pesoCubado > pesoRealTotal;
    return { volumeM3, volumeTotal, pesoCubado, pesoRealTotal, pesoTaxado, densidade, cobraPorCubagem };
  },
  formatar(v, r, fmt) {
    return {
      destaque: { rotulo: 'Peso taxado', valor: fmt(r.pesoTaxado, 2) + ' kg' },
      linhas: [
        { rotulo: 'Volume por caixa', valor: fmt(r.volumeM3, 4) + ' m³' },
        { rotulo: 'Volume total', valor: fmt(r.volumeTotal, 4) + ' m³' },
        { rotulo: 'Peso cubado', valor: fmt(r.pesoCubado, 2) + ' kg' },
        { rotulo: 'Peso real total', valor: fmt(r.pesoRealTotal, 2) + ' kg' },
        { rotulo: 'Cobrado por', valor: r.cobraPorCubagem ? 'cubagem (caixa grande para o peso)' : 'peso da balança' },
        { rotulo: 'Densidade da carga', valor: fmt(r.densidade, 1) + ' kg/m³' }
      ],
      memoria: [
        'Volume = ' + fmt(v.altura, 0) + ' × ' + fmt(v.largura, 0) + ' × ' + fmt(v.comprimento, 0) + ' cm ÷ 1.000.000 = ' + fmt(r.volumeM3, 4) + ' m³ por caixa',
        'Peso cubado = volume × fator = ' + fmt(r.volumeTotal, 4) + ' × ' + fmt(v.fator, 0) + ' = ' + fmt(r.pesoCubado, 2) + ' kg',
        'Peso taxado = maior entre cubado e real = ' + fmt(r.pesoTaxado, 2) + ' kg'
      ]
    };
  },
  tabela: {
    titulo: 'Como o tamanho da caixa muda o peso taxado',
    colunas: ['Caixa (cm)', 'Volume', 'Peso cubado (300 kg/m³)', 'Peso real de 3 kg'],
    linhas: [
      ['20 × 30 × 40', '0,0240 m³', '7,20 kg', '3,00 kg'],
      ['15 × 20 × 30', '0,0090 m³', '2,70 kg', '3,00 kg'],
      ['10 × 15 × 20', '0,0030 m³', '0,90 kg', '3,00 kg']
    ],
    nota: 'Quanto maior a caixa em relação ao peso, mais você paga por espaço vazio.'
  },
  faq: [
    {
      q: 'O que é peso cubado?',
      a: 'É o peso que a transportadora calcula a partir do volume da caixa, para cobrar por espaço ocupado. Se a caixa é grande e o produto é leve, o peso cubado supera o peso da balança e é ele que vale.'
    },
    {
      q: 'Qual fator de cubagem devo usar?',
      a: 'Depende da transportadora. Os Correios usam 300 kg/m³. Outras operam com fatores entre 200 e 333 kg/m³. Confira no contrato ou no painel antes de fechar o envio.'
    },
    {
      q: 'Como reduzir o peso taxado?',
      a: 'Usando a menor caixa possível e evitando espaço vazio. Uma caixa menor costuma reduzir mais o frete do que qualquer ajuste de peso.'
    },
    {
      q: 'O marketplace usa peso cubado?',
      a: 'Sim, na maioria dos casos. O Mercado Livre, por exemplo, considera o peso e as dimensões do pacote final, e pode cobrar pelo peso cúbico quando a caixa é grande para o peso.'
    }
  ],
  produtos: [
    { nome: 'Caixas de papelão', termo: 'caixa papelão varias medidas' },
    { nome: 'Envelope bolha', termo: 'envelope bolha envio' },
    { nome: 'Fita adesiva', termo: 'fita adesiva larga' }
  ],
  aviso:
    'O fator de cubagem varia por transportadora e por contrato. Confira o valor usado pela sua operação antes de usar o resultado para precificar.',
  fontes: ['Prática de transporte de cargas', 'Regras de cubagem divulgadas por transportadoras']
};
