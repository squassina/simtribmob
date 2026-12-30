import {
  FRHypothesisMode,
  IbsCbsRiskLevel,
  IbsCbsYearSummary,
  PortfolioIbsCbsSummary,
  PortfolioSettings,
  PortfolioSimulationResult,
  PropertyIbsCbsAssessment,
  PropertyItem,
  PropertyTaxCalculation,
  ScenarioSummary,
} from '../types/tax';

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function parseYearMonth(dateStr: string): { year: number; month: number } | null {
  if (!dateStr) return null;
  const [y, m] = dateStr.split('-').map(Number);
  if (!y || !m) return null;
  return { year: y, month: m };
}

function getMonthIndex(year: number, month: number): number {
  return year * 12 + (month - 1);
}

/**
 * Calcula tabela progressiva do Ganho de Capital (Lei 8.981/1995, art. 21, redacao Lei 13.259/2016)
 */
export function calculateProgressiveIR(taxableBase: number): number {
  if (taxableBase <= 0) return 0;
  let tax = 0;
  if (taxableBase <= 5_000_000) {
    tax = taxableBase * 0.15;
  } else if (taxableBase <= 10_000_000) {
    tax = 5_000_000 * 0.15 + (taxableBase - 5_000_000) * 0.175;
  } else if (taxableBase <= 30_000_000) {
    tax = 5_000_000 * 0.15 + 5_000_000 * 0.175 + (taxableBase - 10_000_000) * 0.2;
  } else {
    tax =
      5_000_000 * 0.15 +
      5_000_000 * 0.175 +
      20_000_000 * 0.2 +
      (taxableBase - 30_000_000) * 0.225;
  }
  return round2(tax);
}

/**
 * Reducao do ganho de imoveis comprados ate 1988 (Lei 7.713/1988, art. 18):
 * 100% ate 1969 e 5 pontos a menos por ano, ate 5% em 1988.
 */
export function computeArt18Reduction(acquisitionDate: string): number {
  const acq = parseYearMonth(acquisitionDate);
  if (!acq || acq.year > 1988) return 0;
  return Math.min(100, (1989 - acq.year) * 5) / 100;
}

/**
 * Calcula os fatores FR1 e FR2 nos termos do art. 40 da Lei 11.196/2005.
 * Para imoveis comprados ate 31/12/1995, FR1 conta a partir de janeiro de 1996 (par. 2).
 */
export function computeReductionFactors(
  acquisitionDate: string,
  saleDate: string,
  hypothesis: FRHypothesisMode
): { m1: number; m2: number; fr1: number; fr2: number; combinedFactor: number } {
  const acq = parseYearMonth(acquisitionDate);
  const sale = parseYearMonth(saleDate);

  if (!acq || !sale) {
    return { m1: 0, m2: 0, fr1: 1, fr2: 1, combinedFactor: 1 };
  }

  const acqIdx = getMonthIndex(acq.year, acq.month);
  const saleIdx = getMonthIndex(sale.year, sale.month);
  const jan1996Idx = getMonthIndex(1996, 1);
  const nov2005Idx = getMonthIndex(2005, 11);
  const dec2005Idx = getMonthIndex(2005, 12);

  if (saleIdx < acqIdx) {
    return { m1: 0, m2: 0, fr1: 1, fr2: 1, combinedFactor: 1 };
  }

  // Imovel adquirido ate 31/12/2005
  if (acqIdx <= dec2005Idx) {
    const m1 = acqIdx <= nov2005Idx ? nov2005Idx - Math.max(acqIdx, jan1996Idx) + 1 : 0;
    const m2 = saleIdx >= dec2005Idx ? saleIdx - dec2005Idx + 1 : 0;
    const fr1 = m1 > 0 ? 1 / Math.pow(1.006, m1) : 1;
    const fr2 = m2 > 0 ? 1 / Math.pow(1.0035, m2) : 1;
    return {
      m1,
      m2,
      fr1,
      fr2,
      combinedFactor: fr1 * fr2,
    };
  }

  // Imovel adquirido apos 31/12/2005
  if (hypothesis === 'CONSERVATIVE_PRE_2005') {
    return { m1: 0, m2: 0, fr1: 1, fr2: 1, combinedFactor: 1 };
  }

  // Hipotese Alternativa (Simulacao GCAP com FR2 pos-2005)
  const m2 = saleIdx - acqIdx + 1;
  const fr2 = m2 > 0 ? 1 / Math.pow(1.0035, m2) : 1;
  return {
    m1: 0,
    m2,
    fr1: 1,
    fr2,
    combinedFactor: fr2,
  };
}

function calculateArt39ExemptRatio(property: PropertyItem, saleDenominator: number): number {
  if (property.art39Mode === 'NONE' || saleDenominator <= 0) return 0;
  if (property.art39Mode === 'FULL') return 1;
  const ratio = property.art39ReinvestedAmount / saleDenominator;
  return Math.min(1, Math.max(0, ratio));
}

export function calculatePropertyTax(
  property: PropertyItem,
  hypothesis: FRHypothesisMode
): PropertyTaxCalculation {
  const grossGain = Math.max(0, round2(property.estimatedSaleValue - property.originalAcquisitionCost));
  const netSaleValue = Math.max(0, round2(property.estimatedSaleValue - property.salesBrokerageCost));
  const totalFiscalCost = round2(
    property.originalAcquisitionCost + property.acquisitionExpenses + property.documentedImprovements
  );
  const reconstitutedGain = Math.max(0, round2(netSaleValue - totalFiscalCost));

  const { m1, m2, fr1, fr2, combinedFactor: frFactor } = computeReductionFactors(
    property.acquisitionDate,
    property.estimatedSaleDate,
    hypothesis
  );
  const art18Reduction = computeArt18Reduction(property.acquisitionDate);
  const combinedFactor = (1 - art18Reduction) * frFactor;

  // Cenario 1: Base (sem FR1/FR2, sem custos adicionais, sem Art. 39)
  const baseC1 = grossGain;
  const irC1 = calculateProgressiveIR(baseC1);

  // Cenario 2: Com FR1/FR2 (sem recomposicao de custos)
  const baseC2 = round2(grossGain * combinedFactor);
  const irC2 = calculateProgressiveIR(baseC2);

  // Cenario 3: Reconstituicao de Custos + Corretagem + FR1/FR2
  const baseC3 = round2(reconstitutedGain * combinedFactor);
  const irC3 = calculateProgressiveIR(baseC3);

  // Cenario 4: Beneficio Art. 39 sobre Cenario 2 (sem recomposicao de custos)
  const exemptRatioC4 = calculateArt39ExemptRatio(property, property.estimatedSaleValue);
  const baseC4 = round2(baseC2 * (1 - exemptRatioC4));
  const irC4 = calculateProgressiveIR(baseC4);

  // Cenario 5: Otimizado Combinado (Cenario 3 + Art. 39 sobre venda liquida)
  const exemptRatioC5 = calculateArt39ExemptRatio(property, netSaleValue);
  const baseC5 = round2(baseC3 * (1 - exemptRatioC5));
  const irC5 = calculateProgressiveIR(baseC5);

  return {
    property,
    grossGain,
    netSaleValue,
    totalFiscalCost,
    reconstitutedGain,
    m1,
    m2,
    fr1,
    fr2,
    art18Reduction,
    combinedFactor,
    baseC1,
    irC1,
    baseC2,
    irC2,
    baseC3,
    irC3,
    art39ExemptRatio: exemptRatioC5,
    baseC4,
    irC4,
    baseC5,
    irC5,
  };
}

function diffInYears(startDateStr: string, endDateStr: string): number {
  const start = new Date(`${startDateStr}T00:00:00`);
  const end = new Date(`${endDateStr}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const diffMs = end.getTime() - start.getTime();
  return Math.max(0, diffMs / (1000 * 60 * 60 * 24 * 365.25));
}

function isWithinFiveYears(startDateStr: string, endDateStr: string): boolean {
  const limit = new Date(`${startDateStr}T00:00:00`);
  const end = new Date(`${endDateStr}T00:00:00`);
  if (Number.isNaN(limit.getTime()) || Number.isNaN(end.getTime())) return true;
  limit.setFullYear(limit.getFullYear() + 5);
  return end < limit;
}

/** Parametros de IBS/CBS conferidos em 30/12/2026. As fontes estao no README. */
export const IBS_CBS_2027 = {
  // Decisao do STF de 21/12/2026, ainda sujeita a referendo do plenario
  chargeStart: '2027-03-01',
  // CBS: referencia de 10,5% (Resolucao do Senado 61/2026) menos 0,1 ponto (LC 214, art. 347)
  cbsRate: 0.104,
  ibsRate: 0.001,
  propertySaleReduction: 0.5,
  // O limite de aluguel e corrigido pelo IPCA todo mes (art. 251, par. 5); aqui fica o valor original
  rentalLimit: 240_000,
  rentalSameYearFactor: 1.2,
};

/**
 * Art. 251: o vendedor vira contribuinte se passou do limite no ano anterior (par. 1) ou,
 * no proprio ano, nas vendas que excedem o limite (par. 2).
 */
function evaluateYears(assessments: PropertyIbsCbsAssessment[]): IbsCbsYearSummary[] {
  const saleYear = (a: PropertyIbsCbsAssessment) => Number(a.property.estimatedSaleDate.slice(0, 4));
  const inYear = (year: number) =>
    assessments
      .filter((a) => saleYear(a) === year)
      .sort((a, b) => a.property.estimatedSaleDate.localeCompare(b.property.estimatedSaleDate));
  const resales = (list: PropertyIbsCbsAssessment[]) => list.filter((a) => a.countsTowardResaleTrigger);
  const selfBuilt = (list: PropertyIbsCbsAssessment[]) => list.filter((a) => a.countsTowardSelfBuiltTrigger);

  return [...new Set(assessments.map(saleYear))]
    .filter((year) => year > 0)
    .sort((a, b) => a - b)
    .map((year) => {
      const sales = inYear(year);
      const previous = inYear(year - 1);
      const exceededBefore = resales(previous).length > 3 || selfBuilt(previous).length > 1;
      const reached = exceededBefore
        ? sales
        : sales.filter((a) => resales(sales).slice(3).includes(a) || selfBuilt(sales).slice(1).includes(a));
      const taxed = reached.filter((a) => a.property.estimatedSaleDate >= IBS_CBS_2027.chargeStart);

      // Em 2028 a CBS ainda nao foi fixada
      const ratesKnown = year <= 2027;
      const rate = (IBS_CBS_2027.cbsRate + IBS_CBS_2027.ibsRate) * (1 - IBS_CBS_2027.propertySaleReduction);
      const base = taxed.reduce(
        (sum, a) => sum + Math.max(0, a.property.estimatedSaleValue - a.property.originalAcquisitionCost),
        0
      );
      return {
        year,
        resaleCount: resales(sales).length,
        selfBuiltCount: selfBuilt(sales).length,
        taxedPropertyIds: taxed.map((a) => a.property.id),
        estimatedTax: taxed.length === 0 ? 0 : ratesKnown ? round2(base * rate) : null,
      };
    });
}

export function evaluatePortfolioIbsCbs(
  properties: PropertyItem[],
  settings: PortfolioSettings
): PortfolioIbsCbsSummary {
  const assessments: PropertyIbsCbsAssessment[] = properties.map((p) => {
    const holdingYears = diffInYears(p.acquisitionDate, p.estimatedSaleDate);
    const yearsSinceConstruction = p.selfBuilt
      ? diffInYears(p.constructionCompletionDate || p.acquisitionDate, p.estimatedSaleDate)
      : null;

    const countsTowardResaleTrigger = isWithinFiveYears(p.acquisitionDate, p.estimatedSaleDate);
    const countsTowardSelfBuiltTrigger =
      p.selfBuilt &&
      isWithinFiveYears(p.constructionCompletionDate || p.acquisitionDate, p.estimatedSaleDate);

    const reasons: string[] = [];
    let riskLevel: IbsCbsRiskLevel = 'MUITO_BAIXO';

    if (!countsTowardResaleTrigger) {
      reasons.push(
        `Posse estimada de ${holdingYears.toFixed(1).replace('.', ',')} anos (supera o prazo mínimo de 5 anos do art. 251 da LC 214/2025, afastando o cômputo no limite de revendas).`
      );
    } else {
      reasons.push(
        `Posse estimada de ${holdingYears.toFixed(1).replace('.', ',')} anos (inferior a 5 anos: entra no limite de 3 vendas por ano).`
      );
    }

    if (p.selfBuilt) {
      if (countsTowardSelfBuiltTrigger) {
        reasons.push(
          `Imóvel construído pelo proprietário com menos de 5 anos da conclusão/aquisição (${yearsSinceConstruction?.toFixed(1).replace('.', ',')} anos): entra na trava objetiva de até 1 imóvel construído em 5 anos.`
        );
      } else {
        reasons.push(
          `Imóvel construído pelo proprietário, mas com mais de 5 anos da conclusão/aquisição: tende a afastar o gatilho objetivo.`
        );
      }
    }

    if (p.personalUseOrLeisure) {
      reasons.push('Uso próprio / lazer familiar informado, reforçando a natureza patrimonial privada.');
    }

    if (p.commercialActivity) {
      reasons.push('Atividade comercial/incorporação sinalizada: eleva o risco de enquadramento como contribuinte regular.');
    }

    if (p.commercialActivity) {
      riskLevel = 'ALTO';
    } else if (p.selfBuilt && countsTowardSelfBuiltTrigger) {
      riskLevel = 'BAIXO';
    } else if (countsTowardResaleTrigger) {
      riskLevel = 'BAIXO';
    } else {
      riskLevel = 'MUITO_BAIXO';
    }

    return {
      property: p,
      holdingYears,
      yearsSinceConstruction,
      countsTowardResaleTrigger,
      countsTowardSelfBuiltTrigger,
      riskLevel,
      reasons,
    };
  });

  const years = evaluateYears(assessments);
  const shortTermResaleCount = Math.max(0, ...years.map((y) => y.resaleCount));
  const shortTermSelfBuiltCount = Math.max(0, ...years.map((y) => y.selfBuiltCount));
  const rentalTriggerActive =
    settings.rentedPropertiesCount > 3 && settings.annualRentalIncome > IBS_CBS_2027.rentalLimit;

  const alerts: string[] = [];
  for (const y of years) {
    if (y.resaleCount > 3) {
      alerts.push(
        `Gatilho objetivo atingido em ${y.year}: ${y.resaleCount} vendas de imóveis com posse inferior a 5 anos (limite legal: 3 no ano). A regra alcança as vendas que passam do limite em ${y.year} e as vendas de ${y.year + 1}.`
      );
    }
    if (y.selfBuiltCount > 1) {
      alerts.push(
        `Gatilho de construção própria atingido em ${y.year}: ${y.selfBuiltCount} vendas de imóveis construídos pelo proprietário há menos de 5 anos (limite legal: 1 no ano). A regra alcança as vendas que passam do limite em ${y.year} e as vendas de ${y.year + 1}.`
      );
    }
  }
  if (rentalTriggerActive) {
    const sameYear =
      settings.annualRentalIncome > IBS_CBS_2027.rentalLimit * IBS_CBS_2027.rentalSameYearFactor;
    alerts.push(
      `Gatilho de locação atingido: mais de 3 imóveis locados com receita anual superior a R$ 240.000,00 (valor original, corrigido pelo IPCA). ${
        sameYear
          ? 'A receita também passa de 120% do limite, o que antecipa o enquadramento para o próprio ano.'
          : 'O enquadramento vale a partir do ano seguinte.'
      }`
    );
    if (properties.length > 0) {
      alerts.push(
        'A estimativa de IBS/CBS por ano não considera o gatilho de locação. Se ele valer para o ano da venda, a venda pode ser tributada mesmo dentro dos limites de quantidade: confirme com um profissional.'
      );
    }
  }
  if (properties.some((p) => p.commercialActivity)) {
    alerts.push('Há imóvel marcado com atividade comercial/incorporação organizada.');
  }

  let consolidatedRisk: IbsCbsRiskLevel = 'MUITO_BAIXO';
  if (alerts.length > 0) {
    consolidatedRisk = 'ALTO';
  } else if (shortTermSelfBuiltCount === 1 || shortTermResaleCount >= 2) {
    consolidatedRisk = 'BAIXO';
  } else if (assessments.some((a) => a.riskLevel === 'BAIXO')) {
    consolidatedRisk = 'BAIXO';
  }

  // Se houver exatamente 1 construcao propria recente no mesmo ano, destacar necessidade de conferencia do Habite-se
  if (shortTermSelfBuiltCount === 1 && alerts.length === 0) {
    alerts.push(
      'Ponto de atenção registral: há venda de imóvel construído pelo próprio contribuinte há menos de 5 anos. Validar a data exata do Habite-se antes de vender uma segunda obra própria no mesmo ano.'
    );
  }

  return {
    assessments,
    years,
    shortTermResaleCount,
    shortTermSelfBuiltCount,
    rentalTriggerActive,
    consolidatedRisk,
    alerts,
  };
}

export function simulatePortfolio(
  properties: PropertyItem[],
  settings: PortfolioSettings
): PortfolioSimulationResult {
  const calculations = properties.map((p) => calculatePropertyTax(p, settings.frHypothesis));

  const totalBaseC1 = round2(calculations.reduce((acc, c) => acc + c.baseC1, 0));
  const totalIRC1 = round2(calculations.reduce((acc, c) => acc + c.irC1, 0));

  const totalBaseC2 = round2(calculations.reduce((acc, c) => acc + c.baseC2, 0));
  const totalIRC2 = round2(calculations.reduce((acc, c) => acc + c.irC2, 0));

  const totalNetGain = round2(calculations.reduce((acc, c) => acc + c.reconstitutedGain, 0));
  const totalBaseC3 = round2(calculations.reduce((acc, c) => acc + c.baseC3, 0));
  const totalIRC3 = round2(calculations.reduce((acc, c) => acc + c.irC3, 0));

  const totalBaseC4 = round2(calculations.reduce((acc, c) => acc + c.baseC4, 0));
  const totalIRC4 = round2(calculations.reduce((acc, c) => acc + c.irC4, 0));

  const totalBaseC5 = round2(calculations.reduce((acc, c) => acc + c.baseC5, 0));
  const totalIRC5 = round2(calculations.reduce((acc, c) => acc + c.irC5, 0));

  const makeScenario = (
    id: ScenarioSummary['id'],
    code: string,
    title: string,
    subtitle: string,
    gain: number,
    base: number,
    ir: number
  ): ScenarioSummary => {
    const savingsVsBase = Math.max(0, round2(totalIRC1 - ir));
    const reductionPercent = totalIRC1 > 0 ? round2((savingsVsBase / totalIRC1) * 100) : 0;
    return {
      id,
      code,
      title,
      subtitle,
      totalGrossOrNetGain: gain,
      totalTaxableBase: base,
      totalIR: ir,
      savingsVsBase,
      reductionPercent,
    };
  };

  const scenarios: ScenarioSummary[] = [
    makeScenario(
      'C1',
      'Cenário 1',
      'Base (Sem Redutores)',
      'Ganho bruto sem FR1/FR2, sem custos extras e sem Art. 39',
      totalBaseC1,
      totalBaseC1,
      totalIRC1
    ),
    makeScenario(
      'C2',
      'Cenário 2',
      settings.frHypothesis === 'CONSERVATIVE_PRE_2005'
        ? 'FR1/FR2 (Hipótese Conservadora)'
        : 'FR1/FR2 (Hipótese Alternativa GCAP)',
      settings.frHypothesis === 'CONSERVATIVE_PRE_2005'
        ? 'Fatores aplicados apenas a imóveis adquiridos até 31/12/2005'
        : 'Fatores aplicados a toda a carteira conforme contagem mensal',
      totalBaseC1,
      totalBaseC2,
      totalIRC2
    ),
    makeScenario(
      'C3',
      'Cenário 3',
      'Reconstituição de Custos + Corretagem',
      'Inclui benfeitorias/obra, ITBI, registro e corretagem na venda',
      totalNetGain,
      totalBaseC3,
      totalIRC3
    ),
    makeScenario(
      'C4',
      'Cenário 4',
      'Benefício Art. 39 (Reinvestimento)',
      'Aplicação de isenção residencial (180 dias) sobre o Cenário 2',
      totalBaseC1,
      totalBaseC4,
      totalIRC4
    ),
    makeScenario(
      'C5',
      'Cenário 5',
      'Otimizado Combinado',
      'FR1/FR2 + Custos Recompostos + Corretagem + Art. 39',
      totalNetGain,
      totalBaseC5,
      totalIRC5
    ),
  ];

  const art39SelectedCount = properties.filter((p) => p.art39Mode !== 'NONE').length;
  const art39FiveYearConflict = art39SelectedCount > 1;

  return {
    calculations,
    scenarios,
    ibsCbs: evaluatePortfolioIbsCbs(properties, settings),
    art39FiveYearConflict,
    art39SelectedCount,
    totalAcquisitionOriginal: round2(
      properties.reduce((acc, p) => acc + p.originalAcquisitionCost, 0)
    ),
    totalReconstitutedCost: round2(
      calculations.reduce((acc, c) => acc + c.totalFiscalCost, 0)
    ),
    totalGrossSale: round2(properties.reduce((acc, p) => acc + p.estimatedSaleValue, 0)),
    totalBrokerage: round2(properties.reduce((acc, p) => acc + p.salesBrokerageCost, 0)),
  };
}
