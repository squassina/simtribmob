# Simulador Tributário Imobiliário (IRPF Ganho de Capital & IBS/CBS)

Aplicação web estática (*client-side*) desenvolvida em **React + TypeScript + Vite + Tailwind CSS** para planejamento e auditoria tributária de carteiras imobiliárias em Pessoa Física, contemplando:

- **IRPF sobre Ganho de Capital:** Cálculo da tabela progressiva (Lei nº 8.981/1995), fatores de redução `FR1` e `FR2` (Lei nº 11.196/2005, art. 40) com alternância entre **Hipótese Conservadora (Pré-2005)** e **Hipótese Alternativa (Simulação GCAP)**, recomposição documental de custos históricos (IN SRF nº 84/2001) e isenção por reinvestimento residencial em 180 dias (art. 39).
- **Reforma Tributária (LC nº 214/2025, art. 251):** Avaliação dos gatilhos objetivos de incidência de IBS/CBS para Pessoa Física (posse < 5 anos, construções próprias e aluguéis).
- **Privacidade Total:** Inicia completamente vazio (*clean slate*), sem envio de dados patrimoniais a servidores externos (`localStorage` + exportação/importação `.json` e geração de **Dossiê Técnico Preparatório em `.md`**).

> **Não é consultoria tributária.** O simulador ajuda a organizar dados e comparar cenários. Ele não substitui o programa GCAP da Receita Federal nem o parecer de um contador ou advogado. Confira a lei em vigor antes de decidir.

---

## Testes

```bash
npm test
```

Os testes cobrem `src/utils/taxEngine.ts`: a tabela progressiva em cada limite de faixa, os meses e fatores `FR1` e `FR2`, os cinco cenários de um imóvel, a isenção do art. 39 e os gatilhos de IBS/CBS. Os valores esperados foram calculados a partir das alíquotas e fórmulas citadas acima. Nenhum profissional da área tributária revisou os casos.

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
