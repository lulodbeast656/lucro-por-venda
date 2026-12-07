# Lucro por Venda — calculadoras para quem vende em marketplace

Site estático, sem dependências, com calculadoras de precificação e custos para vendedores do Mercado Livre e da Shopee.

## O que tem aqui

| Pasta | Conteúdo |
|---|---|
| `tools/` | Uma calculadora por arquivo: campos, fórmula, tabela, FAQ e produtos |
| `lib/layout.mjs` | Montagem das páginas |
| `build.mjs` | Gera o site completo em `dist/` |
| `scripts/testar.mjs` | Testa as calculadoras com valores conhecidos |
| `scripts/servir.mjs` | Servidor local para conferir o resultado |
| `dist/` | Site pronto para publicar |

## Como rodar

```powershell
cd D:\tiktok\lucro-por-venda
node build.mjs            # gera dist/
node scripts/testar.mjs   # confere as calculadoras
node scripts/servir.mjs   # abre em http://localhost:4173
```

## Calculadoras

- **Preço de venda** — preço que garante a margem desejada, descontando comissão, imposto, frete e taxa fixa.
- **Margem e markup** — conversão entre os dois indicadores.
- **Ponto de equilíbrio** — quantas unidades vender para pagar os custos fixos.
- **Custos da Shopee** — tabela por faixa de preço vigente desde 01/10/2026.
- **Custos do Mercado Livre** — comissão, custo fixo e frete, com valores editáveis.
- **Cubagem** — peso cubado e peso taxado.

## Fontes das taxas

- Shopee: Política de Comissão para vendedores CNPJ e CPF, Centro de Educação do Vendedor (artigo 26839), atualizada em 01/10/2026.
- Mercado Livre: ajuda "Quanto custa vender um produto?" e documentação para desenvolvedores, "Custos por vender" (atualizada em 03/09/2026).

As taxas mudam com frequência. A data da última conferência fica em `config.mjs` (`site.taxasConferidasEm`) e aparece na home. **Revise as tabelas a cada trimestre.**

## Como adicionar uma calculadora

1. Copie `tools/margem-markup.mjs` para `tools/minha-ferramenta.mjs`.
2. Ajuste `slug`, `titulo`, `resumo`, `categoria`, `campos`, `calcular`, `formatar`, `tabela`, `faq`, `produtos`, `aviso` e `fontes`.
3. **Regra importante:** `calcular()` e `formatar()` são serializadas para o navegador e não podem usar nada de fora delas — só os parâmetros (`v`, `r`, `fmt`).
4. Rode `node build.mjs` e `node scripts/testar.mjs`.

## Publicação no GitHub Pages

1. Repositório **público** e vazio no GitHub.
2. **Settings → Pages → Source: GitHub Actions**.
3. Variáveis do repositório: `SITE_URL` = `https://<seuusuario>.github.io` e `SITE_BASE` = `/<nome-do-repo>`.
4. O workflow `.github/workflows/pages.yml` publica a cada push.

## Monetização

Edite `config.mjs`: `afiliados.amazonTag` e os modelos de link do Mercado Livre e da Shopee. Links de busca são fallback: troque pelos links do painel de cada programa de afiliados.

## Licença

Proprietária: todos os direitos reservados. Ninguém pode copiar, modificar, revender ou reutilizar o código, as fórmulas ou os textos sem autorização por escrito. Veja `LICENSE`.
