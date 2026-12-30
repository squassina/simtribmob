# Simulador Tributário Imobiliário (IRPF Ganho de Capital & IBS/CBS)

Aplicação web estática (*client-side*) desenvolvida em **React + TypeScript + Vite + Tailwind CSS** para planejamento e auditoria tributária de carteiras imobiliárias em Pessoa Física, contemplando:

- **IRPF sobre Ganho de Capital:** Cálculo da tabela progressiva (Lei nº 8.981/1995), fatores de redução `FR1` e `FR2` (Lei nº 11.196/2005, art. 40), com `FR1` contado a partir de janeiro de 1996 para compras anteriores (§ 2º), e a redução de 5% a 100% para compras até 1988 ([Lei nº 7.713/1988, art. 18](https://www.planalto.gov.br/ccivil_03/leis/l7713.htm)), com alternância entre **Hipótese Conservadora (Pré-2005)** e **Hipótese Alternativa (Simulação GCAP)**, recomposição documental de custos históricos (IN SRF nº 84/2001) e isenção por reinvestimento residencial em 180 dias (art. 39).
- **Reforma Tributária (LC nº 214/2025, art. 251):** Avaliação dos gatilhos objetivos de incidência de IBS/CBS para Pessoa Física (posse < 5 anos, construções próprias e aluguéis).
- **Privacidade Total:** Inicia completamente vazio (*clean slate*), sem envio de dados patrimoniais a servidores externos (`localStorage` + exportação/importação `.json` e geração de **Dossiê Técnico Preparatório em `.md`**).

> **Não é consultoria tributária.** O simulador ajuda a organizar dados e comparar cenários. Ele não substitui o programa GCAP da Receita Federal nem o parecer de um contador ou advogado. Confira a lei em vigor antes de decidir.

---

## IBS e CBS em 2027

Conferido em 30/12/2026.

- **Início:** a cobrança efetiva começa em 01/03/2027, por decisão do STF de 21/12/2026 que ainda depende de referendo do plenário ([fonte](https://mistrelloassessoria.com.br/insights/vender-imovel-em-2027-muda-o-imposto-na-venda/)).
- **Quem paga:** a pessoa física que passa dos limites do [art. 251 da LC 214/2025](https://www.admdireito.com.br/legislacao/art/lec_00002142025-251) no ano anterior, ou nas vendas que excedem o limite no próprio ano. O simulador conta as vendas por ano.
- **Alíquota estimada na venda:** 5,25%. É a CBS de 10,4% ([referência de 10,5%](https://www12.senado.leg.br/noticias/materias/2026/12/09/senado-fixa-em-10-5-a-aliquota-de-referencia-da-cbs-novo-tributo-para-2027) menos 0,1 ponto) mais o IBS de 0,1%, com redução de 50%.
- **Base estimada:** venda menos custo de aquisição. Ficam de fora a correção pelo IPCA, o valor de referência, o redutor social e os créditos, que podem diminuir o valor.
- **2028 em diante:** o simulador mostra quais vendas a regra alcança, mas não estima o valor, porque a alíquota ainda não foi definida.

O imposto de renda sobre o ganho de capital não muda em 2027.

---

## Testes

```bash
npm test
```

Os testes cobrem `src/utils/taxEngine.ts`: a tabela progressiva em cada limite de faixa, os meses e fatores `FR1` e `FR2`, as compras antes de 1996 e de 1989, os cinco cenários de um imóvel, a isenção do art. 39 e os gatilhos e a estimativa de IBS/CBS por ano. Os valores esperados foram calculados a partir das alíquotas e fórmulas citadas acima. Nenhum profissional da área tributária revisou os casos.

---

## Como Executar Localmente com Docker (Recomendado)

### Modo Desenvolvimento (Hot-Reload na porta `5173`)
```bash
docker compose up app-dev
```
Acesse: `http://localhost:5173`

### Modo Preview de Produção (Nginx Alpine na porta `8080`)
```bash
docker compose --profile preview up --build app-preview
```
Acesse: `http://localhost:8080`

---

## Como Executar Localmente sem Docker (Node.js 22+)

```bash
npm ci
npm run dev
```

---

## Deploy Automatizado no GitHub Pages

1. Crie um repositório no GitHub e envie os arquivos deste projeto para a branch `master`.
2. No GitHub, acesse **Settings → Pages → Build and deployment → Source** e selecione **GitHub Actions**.
3. O workflow `.github/workflows/deploy.yml` fará o build estático automaticamente com o `base` configurado para o repositório e publicará a aplicação.
