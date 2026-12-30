import { PortfolioSettings, PortfolioSimulationResult } from '../types/tax';
import {
  formatBRL,
  formatDateBR,
  formatFactor,
  formatPercent,
  getArt39Label,
  getConfidenceLabel,
  getPropertyTypeLabel,
  getRiskBadgeConfig,
} from './formatters';

export function generateMarkdownDossier(
  result: PortfolioSimulationResult,
  settings: PortfolioSettings
): string {
  const c1 = result.scenarios[0];
  const c2 = result.scenarios[1];
  const c3 = result.scenarios[2];
  const c4 = result.scenarios[3];
  const c5 = result.scenarios[4];

  const today = new Date().toLocaleDateString('pt-BR');
  const riskLabel = getRiskBadgeConfig(result.ibsCbs.consolidatedRisk).label;

  const lines: string[] = [
    '# DOSSIÊ TÉCNICO PREPARATÓRIO PARA REVISÃO TRIBUTÁRIA',
    '## Planejamento Patrimonial e Imobiliário — IRPF (Ganho de Capital) e Reforma Tributária (IBS/CBS)',
    '',
    `> **Nota de Natureza Técnica:** Documento gerado automaticamente em ${today} para fins de organização de dados e simulação preparatória. Não substitui parecer jurídico ou laudo contábil formal assinado por profissional habilitado nem a apuração oficial no programa GCAP da Receita Federal.`,
    '',
    '---',
    '',
    '## 1. CONCLUSÕES EXECUTIVAS',
    '',
    `1. **Maior Risco Tributário:** Apuração correta do IRPF sobre o Ganho de Capital (cenário base sem planejamento estimado em **${formatBRL(c1.totalIR)}**).`,
    `2. **Maior Oportunidade Legal:** Utilização da isenção por reinvestimento residencial prevista no art. 39 da Lei nº 11.196/2005 (economia isolada estimada no Cenário 4 de **${formatBRL(c4.savingsVsBase)}** frente ao Cenário Base).`,
    `3. **Maior Potencial de Redução de Base:** Recomposição documental dos custos históricos de aquisição, benfeitorias/construção e corretagem na venda (elevando o custo fiscal consolidado de **${formatBRL(result.totalAcquisitionOriginal)}** para **${formatBRL(result.totalReconstitutedCost)}**).`,
    `4. **Risco Preliminar de IBS/CBS (LC nº 214/2025, art. 251):** Classificado como **${riskLabel}** com base nas datas e destinações informadas.`,
    `5. **Ponto de Validação Imediata:** Conferência direta no GCAP da hipótese adotada para os fatores ` +
      '`FR1/FR2`' +
      ` (${settings.frHypothesis === 'CONSERVATIVE_PRE_2005' ? 'Hipótese Conservadora: fatores restritos a imóveis adquiridos até 31/12/2005' : 'Hipótese Alternativa: aplicação de FR2 também a imóveis pós-2005'}).`,
    '',
    '---',
    '',
    '## 2. QUADRO COMPARATIVO DOS 5 CENÁRIOS TRIBUTÁRIOS',
    '',
    '| Cenário | Descrição Técnica | Ganho Apurado | Base Tributável | IRPF Estimado | Economia vs. Base | Redução (%) |',
    '| :--- | :--- | ---: | ---: | ---: | ---: | ---: |',
    ...result.scenarios.map(
      (s) =>
        `| **${s.code}** | ${s.title} | ${formatBRL(s.totalGrossOrNetGain)} | ${formatBRL(s.totalTaxableBase)} | **${formatBRL(s.totalIR)}** | ${formatBRL(s.savingsVsBase)} | ${formatPercent(s.reductionPercent)} |`
    ),
    '',
    '---',
    '',
    '## 3. INVENTÁRIO PATRIMONIAL E PREMISSAS INFORMADAS',
    '',
    '| Imóvel | Tipo | Aquisição | Venda Simulada | Aquisição Original | Custo Recomposto | Venda Bruta | Corretagem Venda | Status Documental |',
    '| :--- | :--- | :---: | :---: | ---: | ---: | ---: | ---: | :--- |',
    ...result.calculations.map(
      (c) =>
        `| ${c.property.name} (${c.property.cityState || 'UF n/i'}) | ${getPropertyTypeLabel(c.property.propertyType)} | ${formatDateBR(c.property.acquisitionDate)} | ${formatDateBR(c.property.estimatedSaleDate)} | ${formatBRL(c.property.originalAcquisitionCost)} | ${formatBRL(c.totalFiscalCost)} | ${formatBRL(c.property.estimatedSaleValue)} | ${formatBRL(c.property.salesBrokerageCost)} | ${getConfidenceLabel(c.property.costConfidence)} |`
    ),
    '',
    '---',
    '',
    '## 4. MEMÓRIA DE CÁLCULO DETALHADA POR IMÓVEL',
    '',
    ...result.calculations.flatMap((c) => [
      `### ${c.property.name} (${getPropertyTypeLabel(c.property.propertyType)})`,
      `- **Ganho Bruto (Cenário 1):** ${formatBRL(c.property.estimatedSaleValue)} - ${formatBRL(c.property.originalAcquisitionCost)} = **${formatBRL(c.grossGain)}** (IR: ${formatBRL(c.irC1)})`,
      ...(c.art18Reduction > 0
        ? [`- **Redução de imóvel comprado até 1988 (Lei 7.713/1988, art. 18):** ${Math.round(c.art18Reduction * 100)}% do ganho, já incluída no Fator Combinado`]
        : []),
      `- **Fatores de Redução (Lei 11.196/2005, art. 40):** m1 = ${c.m1} meses (FR1 = ${formatFactor(c.fr1)}) | m2 = ${c.m2} meses (FR2 = ${formatFactor(c.fr2)}) | Fator Combinado = **${formatFactor(c.combinedFactor)}**`,
      `- **Base Tributável Cenário 2 (FR1/FR2 sem custos extras):** ${formatBRL(c.baseC2)} (IR: ${formatBRL(c.irC2)})`,
      `- **Custo Fiscal Recomposto:** ${formatBRL(c.property.originalAcquisitionCost)} (original) + ${formatBRL(c.property.acquisitionExpenses)} (ITBI/cartório) + ${formatBRL(c.property.documentedImprovements)} (benfeitorias/obra) = **${formatBRL(c.totalFiscalCost)}**`,
      `- **Venda Líquida (após corretagem de ${formatBRL(c.property.salesBrokerageCost)}):** ${formatBRL(c.netSaleValue)} | **Ganho Líquido Recomposto:** ${formatBRL(c.reconstitutedGain)}`,
      `- **Base Tributável Cenário 3 (Custos + Corretagem + FR1/FR2):** ${formatBRL(c.baseC3)} (IR: ${formatBRL(c.irC3)})`,
      `- **Regime Art. 39 (Lei 11.196/2005):** ${getArt39Label(c.property.art39Mode)} (Isenção aplicada: ${formatPercent(c.art39ExemptRatio * 100)})`,
      `- **Base Tributável Cenário 5 (Otimizado Combinado):** **${formatBRL(c.baseC5)}** (IR Final: **${formatBRL(c.irC5)}**)`,
      '',
    ]),
    '---',
    '',
    '## 5. ANÁLISE PRELIMINAR DE IBS/CBS (LC Nº 214/2025, ART. 251)',
    '',
    `- **Risco Consolidado da Operação:** **${riskLabel}**`,
    `- **Imóveis com posse inferior a 5 anos:** ${result.ibsCbs.shortTermResaleCount} no ano com mais vendas (gatilho objetivo dispara acima de 3 no mesmo ano)`,
    `- **Imóveis construídos pelo proprietário alienados em menos de 5 anos:** ${result.ibsCbs.shortTermSelfBuiltCount} no ano com mais vendas (gatilho objetivo dispara acima de 1 no mesmo ano)`,
    ...result.ibsCbs.years
      .filter((y) => y.taxedPropertyIds.length > 0)
      .map(
        (y) =>
          `- **IBS/CBS em ${y.year}:** ${y.taxedPropertyIds.length} venda(s) alcançada(s). Estimativa: ${y.estimatedTax === null ? 'alíquota ainda não definida' : formatBRL(y.estimatedTax)}, sem correção do custo pelo IPCA, redutor social ou créditos.`
      ),
    '',
    ...result.ibsCbs.assessments.flatMap((a) => [
      `### ${a.property.name} — Risco ${getRiskBadgeConfig(a.riskLevel).label}`,
      ...a.reasons.map((r) => `- ${r}`),
      '',
    ]),
    '---',
    '',
    '## 6. QUESTÕES PRIORITÁRIAS PARA VALIDAÇÃO PROFISSIONAL',
    '',
    '### Para o Contador (Apuração GCAP e DIRPF)',
    '1. Validar no programa oficial GCAP da Receita Federal a contagem exata de meses (`m1` e `m2`) e a aplicabilidade do `FR2` para imóveis adquiridos após 31/12/2005.',
    '2. Conferir a documentação suporte (notas fiscais, contratos, comprovantes bancários, ART/RRT) das benfeitorias e construções antes de retificar as DIRPFs anteriores.',
    '3. Validar o enquadramento formal da isenção do art. 39 da Lei nº 11.196/2005 e o controle da trava quinquenal (1 uso a cada 5 anos).',
    '',
    '### Para o Advogado Tributarista (LC nº 214/2025 e Estruturação)',
    '1. Emitir parecer formal confirmando o afastamento da incidência de IBS/CBS nos termos do art. 251 da LC nº 214/2025.',
    '2. Confirmar as datas registrais de aquisição e averbação de construção (Habite-se) na matrícula dos imóveis.',
    '3. Avaliar a conveniência de alienação direta na Pessoa Física em detrimento de integralização em Holding Patrimonial.',
  ];

  return lines.join('\n');
}
