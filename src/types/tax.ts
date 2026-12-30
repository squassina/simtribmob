export type PropertyType = 'RESIDENTIAL' | 'COMMERCIAL' | 'LAND' | 'LEISURE';

export type Art39Mode = 'NONE' | 'FULL' | 'PARTIAL' | 'MORTGAGE_PAYOFF';

export type FRHypothesisMode = 'CONSERVATIVE_PRE_2005' | 'ALTERNATIVE_GCAP_ALL';

export type IbsCbsRiskLevel = 'MUITO_BAIXO' | 'BAIXO' | 'MEDIO_ATENCAO' | 'ALTO';

export type DocumentConfidence = 'COMPROVADO' | 'EM_LEVANTAMENTO' | 'ESTIMADO';

export interface PropertyItem {
  id: string;
  name: string;
  cityState: string;
  propertyType: PropertyType;
  acquisitionDate: string; // YYYY-MM-DD
  estimatedSaleDate: string; // YYYY-MM-DD
  originalAcquisitionCost: number;
  estimatedSaleValue: number;

  // Recomposicao de custos e despesas dedutiveis (IN SRF 84/2001)
  acquisitionExpenses: number; // ITBI, escritura, registro, corretagem compra
  documentedImprovements: number; // Reformas, construcao, projetos, ART/RRT
  salesBrokerageCost: number; // Corretagem paga na venda (abate do valor de alienacao)
  costConfidence: DocumentConfidence;
  costNotes: string;

  // Caracteristicas para IBS/CBS (LC 214/2025, Art. 251)
  selfBuilt: boolean;
  constructionCompletionDate?: string; // YYYY-MM-DD (Habite-se)
  personalUseOrLeisure: boolean;
  commercialActivity: boolean;

  // Beneficio Art. 39 Lei 11.196/2005 (Reinvestimento Residencial em 180 dias)
  art39Mode: Art39Mode;
  art39ReinvestedAmount: number;
}

export interface PortfolioSettings {
  frHypothesis: FRHypothesisMode;
  annualRentalIncome: number;
  rentedPropertiesCount: number;
}

export interface PropertyTaxCalculation {
  property: PropertyItem;
  grossGain: number;
  netSaleValue: number;
  totalFiscalCost: number;
  reconstitutedGain: number;

  // Fatores FR1 / FR2
  m1: number;
  m2: number;
  fr1: number;
  fr2: number;
  art18Reduction: number; // Lei 7.713/1988, art. 18 (compras ate 1988)
  combinedFactor: number;

  // Bases e IR por Cenario
  baseC1: number;
  irC1: number;

  baseC2: number;
  irC2: number;

  baseC3: number;
  irC3: number;

  art39ExemptRatio: number;
  baseC4: number;
  irC4: number;

  baseC5: number;
  irC5: number;
}

export interface ScenarioSummary {
  id: 'C1' | 'C2' | 'C3' | 'C4' | 'C5';
  code: string;
  title: string;
  subtitle: string;
  totalGrossOrNetGain: number;
  totalTaxableBase: number;
  totalIR: number;
  savingsVsBase: number;
  reductionPercent: number;
}

export interface PropertyIbsCbsAssessment {
  property: PropertyItem;
  holdingYears: number;
  yearsSinceConstruction: number | null;
  countsTowardResaleTrigger: boolean;
  countsTowardSelfBuiltTrigger: boolean;
  riskLevel: IbsCbsRiskLevel;
  reasons: string[];
}

export interface IbsCbsYearSummary {
  year: number;
  resaleCount: number; // vendas do ano com posse inferior a 5 anos
  selfBuiltCount: number; // vendas do ano de obra propria com menos de 5 anos
  taxedPropertyIds: string[]; // vendas alcancadas por IBS/CBS no ano
  estimatedTax: number | null; // null: aliquotas do ano ainda nao conhecidas
}

export interface PortfolioIbsCbsSummary {
  assessments: PropertyIbsCbsAssessment[];
  years: IbsCbsYearSummary[];
  shortTermResaleCount: number; // maior contagem em um mesmo ano; > 3 dispara
  shortTermSelfBuiltCount: number; // maior contagem em um mesmo ano; > 1 dispara
  rentalTriggerActive: boolean;
  consolidatedRisk: IbsCbsRiskLevel;
  alerts: string[];
}

export interface PortfolioSimulationResult {
  calculations: PropertyTaxCalculation[];
  scenarios: ScenarioSummary[];
  ibsCbs: PortfolioIbsCbsSummary;
  art39FiveYearConflict: boolean;
  art39SelectedCount: number;
  totalAcquisitionOriginal: number;
  totalReconstitutedCost: number;
  totalGrossSale: number;
  totalBrokerage: number;
}
