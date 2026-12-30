import { describe, expect, it } from 'vitest';
import type { PortfolioSettings, PropertyItem } from '../types/tax';
import {
  calculateProgressiveIR,
  calculatePropertyTax,
  computeArt18Reduction,
  computeReductionFactors,
  evaluatePortfolioIbsCbs,
  simulatePortfolio,
} from './taxEngine';

const settings: PortfolioSettings = {
  frHypothesis: 'CONSERVATIVE_PRE_2005',
  annualRentalIncome: 0,
  rentedPropertiesCount: 0,
};

function property(overrides: Partial<PropertyItem> = {}): PropertyItem {
  return {
    id: 'p1',
    name: 'Imóvel fictício',
    cityState: 'São Paulo/SP',
    propertyType: 'RESIDENTIAL',
    acquisitionDate: '2010-01-15',
    estimatedSaleDate: '2026-06-15',
    originalAcquisitionCost: 400_000,
    estimatedSaleValue: 1_000_000,
    acquisitionExpenses: 20_000,
    documentedImprovements: 80_000,
    salesBrokerageCost: 60_000,
    costConfidence: 'COMPROVADO',
    costNotes: '',
    selfBuilt: false,
    personalUseOrLeisure: false,
    commercialActivity: false,
    art39Mode: 'NONE',
    art39ReinvestedAmount: 0,
    ...overrides,
  };
}

describe('tabela progressiva (Lei 8.981/1995, art. 21)', () => {
  it.each([
    [-1, 0],
    [0, 0],
    [100_000, 15_000],
    [5_000_000, 750_000],
    [6_000_000, 925_000],
    [10_000_000, 1_625_000],
    [20_000_000, 3_625_000],
    [30_000_000, 5_625_000],
    [40_000_000, 7_875_000],
  ])('ganho de %d paga %d', (gain, tax) => {
    expect(calculateProgressiveIR(gain)).toBe(tax);
  });
});

describe('fatores de redução (Lei 11.196/2005, art. 40)', () => {
  it('conta FR1 até novembro de 2005 e FR2 a partir de dezembro de 2005', () => {
    // jan/2005 a nov/2005 = 11 meses; dez/2005 a nov/2006 = 12 meses
    const f = computeReductionFactors('2005-01-10', '2006-11-20', 'CONSERVATIVE_PRE_2005');
    expect([f.m1, f.m2]).toEqual([11, 12]);
    expect(f.combinedFactor).toBeCloseTo(1 / (1.006 ** 11 * 1.0035 ** 12), 12);
  });

  it('conta FR1 só a partir de janeiro de 1996 para compras anteriores (par. 2)', () => {
    for (const date of ['1980-01-10', '1995-12-31', '1996-01-01']) {
      expect(computeReductionFactors(date, '2027-06-15', 'CONSERVATIVE_PRE_2005').m1).toBe(119);
    }
    expect(computeReductionFactors('1996-02-01', '2027-06-15', 'CONSERVATIVE_PRE_2005').m1).toBe(118);
  });

  it('não aplica FR1 a imóvel comprado em dezembro de 2005', () => {
    const f = computeReductionFactors('2005-12-31', '2005-12-31', 'CONSERVATIVE_PRE_2005');
    expect([f.m1, f.m2, f.fr1]).toEqual([0, 1, 1]);
  });

  it('só reduz compras depois de 2005 na hipótese alternativa', () => {
    expect(computeReductionFactors('2010-01-01', '2010-12-01', 'CONSERVATIVE_PRE_2005').combinedFactor).toBe(1);
    const f = computeReductionFactors('2010-01-01', '2010-12-01', 'ALTERNATIVE_GCAP_ALL');
    expect(f.m2).toBe(12);
    expect(f.combinedFactor).toBeCloseTo(1 / 1.0035 ** 12, 12);
  });

  it('não reduz com datas vazias ou venda antes da compra', () => {
    expect(computeReductionFactors('', '2026-01-01', 'ALTERNATIVE_GCAP_ALL').combinedFactor).toBe(1);
    expect(computeReductionFactors('2026-02-01', '2026-01-01', 'ALTERNATIVE_GCAP_ALL').combinedFactor).toBe(1);
  });
});

describe('redução de compras até 1988 (Lei 7.713/1988, art. 18)', () => {
  it.each([
    ['1950-01-01', 1],
    ['1969-12-31', 1],
    ['1970-01-01', 0.95],
    ['1980-01-01', 0.45],
    ['1988-12-31', 0.05],
    ['1989-01-01', 0],
    ['', 0],
  ])('compra em %s reduz %d', (date, reduction) => {
    expect(computeArt18Reduction(date)).toBe(reduction);
  });

  it('aplica antes dos fatores FR1 e FR2', () => {
    const c = calculatePropertyTax(
      property({
        acquisitionDate: '1980-01-10',
        estimatedSaleDate: '2027-06-15',
        originalAcquisitionCost: 100_000,
        estimatedSaleValue: 1_000_000,
      }),
      'CONSERVATIVE_PRE_2005'
    );
    // 900.000 x 55% / (1,006^119 x 1,0035^259) = 98.275,43; 15% = 14.741,31
    expect(c.baseC2).toBeCloseTo((900_000 * 0.55) / (1.006 ** 119 * 1.0035 ** 259), 1);
    expect(c.irC2).toBeCloseTo(14_741.31, 1);
  });
});

describe('cenários de um imóvel', () => {
  it('compara ganho bruto e custos comprovados', () => {
    const c = calculatePropertyTax(property(), 'CONSERVATIVE_PRE_2005');
    // Bruto: 1.000.000 - 400.000. Com custos: (1.000.000 - 60.000) - (400.000 + 20.000 + 80.000)
    expect([c.baseC1, c.irC1]).toEqual([600_000, 90_000]);
    expect([c.baseC3, c.irC3]).toEqual([440_000, 66_000]);
  });

  it('isenta na proporção reinvestida (art. 39)', () => {
    const half = calculatePropertyTax(
      property({ art39Mode: 'PARTIAL', art39ReinvestedAmount: 470_000 }),
      'CONSERVATIVE_PRE_2005'
    );
    // 470.000 é metade dos 940.000 líquidos da venda
    expect([half.baseC5, half.irC5]).toEqual([220_000, 33_000]);
    expect(calculatePropertyTax(property({ art39Mode: 'FULL' }), 'CONSERVATIVE_PRE_2005').irC5).toBe(0);
  });

  it('não gera imposto quando há prejuízo', () => {
    const c = calculatePropertyTax(property({ estimatedSaleValue: 300_000 }), 'CONSERVATIVE_PRE_2005');
    expect([c.irC1, c.irC2, c.irC3, c.irC4, c.irC5]).toEqual([0, 0, 0, 0, 0]);
  });
});

describe('gatilhos de IBS/CBS (LC 214/2025, art. 251)', () => {
  const recent = (id: string, extra: Partial<PropertyItem> = {}) =>
    property({ id, acquisitionDate: '2024-01-01', ...extra });

  it('alerta com mais de 3 imóveis de posse inferior a 5 anos', () => {
    expect(evaluatePortfolioIbsCbs(['1', '2', '3'].map((i) => recent(i)), settings).alerts).toHaveLength(0);
    const four = evaluatePortfolioIbsCbs(['1', '2', '3', '4'].map((i) => recent(i)), settings);
    expect(four.alerts).toHaveLength(1);
    expect(four.consolidatedRisk).toBe('ALTO');
  });

  it('exige mais de 3 imóveis alugados e receita acima de R$ 240 mil', () => {
    const rent = (count: number, income: number) =>
      evaluatePortfolioIbsCbs([], { ...settings, rentedPropertiesCount: count, annualRentalIncome: income })
        .rentalTriggerActive;
    expect(rent(3, 300_000)).toBe(false);
    expect(rent(4, 240_000)).toBe(false);
    expect(rent(4, 240_001)).toBe(true);
  });

  it('avisa que a estimativa por ano não inclui o gatilho de locação', () => {
    const rent = { ...settings, rentedPropertiesCount: 4, annualRentalIncome: 300_000 };
    expect(evaluatePortfolioIbsCbs([recent('1')], rent).alerts.join()).toMatch(/não considera o gatilho de locação/);
  });

  it('separa uma obra própria recente de duas', () => {
    const built = { selfBuilt: true, constructionCompletionDate: '2024-06-01' };
    expect(evaluatePortfolioIbsCbs([recent('1', built)], settings).consolidatedRisk).not.toBe('ALTO');
    expect(
      evaluatePortfolioIbsCbs([recent('1', built), recent('2', built)], settings).consolidatedRisk
    ).toBe('ALTO');
  });
});

describe('IBS/CBS por ano a partir de 2027', () => {
  const sale = (id: string, estimatedSaleDate: string) =>
    property({ id, acquisitionDate: '2025-01-01', estimatedSaleDate });
  const years = (...items: PropertyItem[]) => evaluatePortfolioIbsCbs(items, settings).years;

  it('não soma vendas de anos diferentes', () => {
    const list = [sale('1', '2027-04-01'), sale('2', '2027-05-01'), sale('3', '2028-04-01'), sale('4', '2028-05-01')];
    const r = evaluatePortfolioIbsCbs(list, settings);
    expect(r.shortTermResaleCount).toBe(2);
    expect(r.alerts).toHaveLength(0);
  });

  it('tributa só a 4ª venda no próprio ano, em 5,25% do ganho', () => {
    const [y] = years(...['04', '05', '06', '07'].map((m) => sale(m, `2027-${m}-01`)));
    expect(y.taxedPropertyIds).toEqual(['07']);
    expect(y.estimatedTax).toBe(31_500); // (1.000.000 - 400.000) x 5,25%
  });

  it('não cobra em venda anterior a 1º de março de 2027', () => {
    const [y] = years(...['01-10', '01-20', '02-01', '02-28'].map((d) => sale(d, `2027-${d}`)));
    expect(y.resaleCount).toBe(4);
    expect(y.taxedPropertyIds).toEqual([]);
    expect(y.estimatedTax).toBe(0);
  });

  it('alcança as vendas do ano seguinte e não inventa a alíquota de 2028', () => {
    const list = ['04', '05', '06', '07'].map((m) => sale(m, `2027-${m}-01`));
    const next = years(...list, sale('next', '2028-02-01'))[1];
    expect(next.taxedPropertyIds).toEqual(['next']);
    expect(next.estimatedTax).toBeNull();
  });

  it('tira da contagem quem completa exatamente 5 anos de posse', () => {
    const at = (date: string) =>
      years(property({ acquisitionDate: '2022-03-01', estimatedSaleDate: date }))[0].resaleCount;
    expect(at('2027-02-28')).toBe(1);
    expect(at('2027-03-01')).toBe(0);
  });
});

describe('carteira', () => {
  it('soma o imposto por imóvel, sem juntar os ganhos em uma faixa só', () => {
    const big = (id: string) => property({ id, originalAcquisitionCost: 0, estimatedSaleValue: 5_000_000 });
    const r = simulatePortfolio([big('1'), big('2')], settings);
    expect(r.scenarios[0].totalIR).toBe(1_500_000);
  });

  it('avisa quando mais de um imóvel usa o art. 39', () => {
    const exempt = (id: string) => property({ id, art39Mode: 'FULL' });
    expect(simulatePortfolio([exempt('1')], settings).art39FiveYearConflict).toBe(false);
    expect(simulatePortfolio([exempt('1'), exempt('2')], settings).art39FiveYearConflict).toBe(true);
  });
});
