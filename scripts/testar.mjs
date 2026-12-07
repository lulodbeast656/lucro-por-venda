// Testes das calculadoras. Uso: node scripts/testar.mjs
// Verifica os resultados com valores conhecidos e confere que as funções
// continuam funcionando depois de serializadas para o navegador.

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

function reconstruir(fn) {
  return (0, eval)('(function ' + fn.toString() + ')');
}

function perto(a, b, tolerancia = 0.01) {
  return Math.abs(a - b) <= tolerancia;
}

const CASOS = [
  {
    slug: 'preco-de-venda',
    entrada: { custoProduto: 40, custoEmbalagem: 2, freteVendedor: 0, custoFixoItem: 0, comissao: 14, imposto: 6, margem: 20 },
    esperado: { preco: 70, comissaoReais: 9.8, impostoReais: 4.2, lucro: 14, margemReal: 20 }
  },
  {
    slug: 'preco-de-venda',
    entrada: { custoProduto: 40, custoEmbalagem: 2, freteVendedor: 0, custoFixoItem: 0, comissao: 60, imposto: 30, margem: 20 },
    esperado: { erro: true }
  },
  {
    slug: 'margem-markup',
    entrada: { valor: 100, tipo: 'markup', custo: 50 },
    esperado: { margem: 50, markup: 100, preco: 100, lucro: 50 }
  },
  {
    slug: 'margem-markup',
    entrada: { valor: 50, tipo: 'margem', custo: 50 },
    esperado: { margem: 50, markup: 100, preco: 100, lucro: 50 }
  },
  {
    slug: 'ponto-de-equilibrio',
    entrada: { custosFixos: 3000, margemContribuicao: 18, ticketMedio: 90, unidadesPorPedido: 1 },
    esperado: { unidades: 166.67, pedidos: 166.67, receita: 15000 }
  },
  {
    slug: 'custos-shopee',
    entrada: { preco: 89.9, conta: 'cnpj', custoProduto: 40, imposto: 6 },
    esperado: { comissaoPct: 14, taxaFixa: 16, comissaoReais: 12.586, totalTaxas: 28.586, recebe: 61.314, lucro: 15.92 }
  },
  {
    slug: 'custos-shopee',
    entrada: { preco: 39.9, conta: 'cnpj', custoProduto: 0, imposto: 0 },
    esperado: { comissaoPct: 20, taxaFixa: 4.5, totalTaxas: 12.48, recebe: 27.42 }
  },
  {
    slug: 'custos-shopee',
    entrada: { preco: 8, conta: 'cnpj', custoProduto: 0, imposto: 0 },
    esperado: { comissaoPct: 20, taxaFixa: 4, totalTaxas: 5.6, recebe: 2.4 }
  },
  {
    slug: 'custos-shopee',
    entrada: { preco: 150, conta: 'cpf450', custoProduto: 0, imposto: 0 },
    esperado: { comissaoPct: 14, taxaFixa: 20, adicionalCpf: 3, totalTaxas: 44, recebe: 106 }
  },
  {
    slug: 'custos-mercado-livre',
    entrada: { preco: 89.9, tipoAnuncio: 'classico', comissao: 12, custoFixo: 0, custoEnvio: 13.85, custoProduto: 40, imposto: 6 },
    esperado: { comissaoReais: 10.788, totalRetido: 24.638, impostoReais: 5.394, recebe: 65.262, lucro: 19.868, fixoReferencia: 0 }
  },
  {
    slug: 'custos-mercado-livre',
    entrada: { preco: 39.9, tipoAnuncio: 'classico', comissao: 14, custoFixo: 6.65, custoEnvio: 0, custoProduto: 0, imposto: 0 },
    esperado: { comissaoReais: 5.586, totalRetido: 12.236, fixoReferencia: 6.65 }
  },
  {
    slug: 'cubagem',
    entrada: { altura: 20, largura: 30, comprimento: 40, pesoReal: 3, fator: 300, quantidade: 1 },
    esperado: { volumeM3: 0.024, pesoCubado: 7.2, pesoTaxado: 7.2, cobraPorCubagem: true }
  },
  {
    slug: 'cubagem',
    entrada: { altura: 10, largura: 15, comprimento: 20, pesoReal: 3, fator: 300, quantidade: 1 },
    esperado: { volumeM3: 0.003, pesoCubado: 0.9, pesoTaxado: 3, cobraPorCubagem: false }
  }
];

let falhas = 0;

function verificar(nome, obtido, esperado, contexto) {
  for (const [chave, valor] of Object.entries(esperado)) {
    const real = obtido[chave];
    const ok = typeof valor === 'boolean' ? real === valor : perto(real, valor, Math.max(0.02, Math.abs(valor) * 0.001));
    if (!ok) {
      falhas++;
      console.log(`  FALHA ${contexto} ${nome}.${chave}: esperado ${valor}, obtido ${real}`);
    }
  }
}

const arquivos = (await readdir(path.join(raiz, 'tools'))).filter((a) => a.endsWith('.mjs'));
const ferramentas = {};
for (const arquivo of arquivos) {
  const mod = await import(pathToFileURL(path.join(raiz, 'tools', arquivo)).href);
  ferramentas[mod.default.slug] = mod.default;
}

for (const caso of CASOS) {
  const f = ferramentas[caso.slug];
  if (!f) {
    falhas++;
    console.log(`  FALHA: ferramenta ${caso.slug} não encontrada`);
    continue;
  }

  const direto = f.calcular(caso.entrada);
  verificar(caso.slug, direto, caso.esperado, '(direto)');

  const calc = reconstruir(f.calcular);
  const fmt = reconstruir(f.formatar);
  const serializado = calc(caso.entrada);
  verificar(caso.slug, serializado, caso.esperado, '(serializado)');

  const saida = fmt(caso.entrada, serializado, (n, c) => Number(n).toFixed(c === undefined ? 2 : c));
  if (!saida || !saida.destaque || !saida.destaque.valor || !Array.isArray(saida.linhas) || !saida.linhas.length) {
    falhas++;
    console.log(`  FALHA ${caso.slug}: formatar() não devolveu destaque e linhas`);
  } else if (!caso.entrada.preco || caso.entrada.preco === 89.9) {
    console.log(`  ok ${caso.slug}: ${saida.destaque.valor}`);
  }
}

try {
  const html = await readFile(path.join(raiz, 'dist', 'preco-de-venda', 'index.html'), 'utf8');
  const precisa = ['window.FERRAMENTA', '/assets/calc.js', 'id="form"', 'id="resultado"'];
  for (const termo of precisa) {
    if (!html.includes(termo)) {
      falhas++;
      console.log(`  FALHA dist/preco-de-venda/index.html não contém "${termo}"`);
    }
  }
  console.log('  ok dist/preco-de-venda/index.html');
} catch {
  console.log('  aviso: dist/ ainda não gerado — rode "npm run build"');
}

console.log(falhas === 0 ? '\nTodos os testes passaram.' : `\n${falhas} falha(s).`);
process.exit(falhas === 0 ? 0 : 1);
