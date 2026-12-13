import { Art39Mode, DocumentConfidence, IbsCbsRiskLevel, PropertyType } from '../types/tax';

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatBRLCompact(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatPercent(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0) + '%';
}

export function formatFactor(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 4,
    maximumFractionDigits: 6,
  }).format(Number.isFinite(value) ? value : 1);
}

export function formatDateBR(isoDate?: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function getPropertyTypeLabel(type: PropertyType): string {
  const map: Record<PropertyType, string> = {
    RESIDENTIAL: 'Residencial',
    COMMERCIAL: 'Comercial',
    LAND: 'Terreno',
    LEISURE: 'Lazer / Sítio / Chácara',
  };
  return map[type] || type;
}

export function getArt39Label(mode: Art39Mode): string {
  const map: Record<Art39Mode, string> = {
    NONE: 'Sem reinvestimento (Tributação integral)',
    FULL: 'Reinvestimento integral (100% em até 180 dias)',
    PARTIAL: 'Reinvestimento parcial (Isenção proporcional)',
    MORTGAGE_PAYOFF: 'Quitação de financiamento residencial',
  };
  return map[mode] || mode;
}

export function getConfidenceLabel(conf: DocumentConfidence): string {
  const map: Record<DocumentConfidence, string> = {
    COMPROVADO: 'Comprovado (Escritura / NF / ART)',
    EM_LEVANTAMENTO: 'Em levantamento documental',
    ESTIMADO: 'Estimado / Não validado',
  };
  return map[conf] || conf;
}

export function getRiskBadgeConfig(risk: IbsCbsRiskLevel): {
  label: string;
  bg: string;
  text: string;
  border: string;
} {
  switch (risk) {
    case 'MUITO_BAIXO':
      return {
        label: 'Muito Baixo',
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
      };
    case 'BAIXO':
      return {
        label: 'Baixo',
        bg: 'bg-teal-50',
        text: 'text-teal-700',
        border: 'border-teal-200',
      };
    case 'MEDIO_ATENCAO':
      return {
        label: 'Médio / Atenção',
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        border: 'border-amber-200',
      };
    case 'ALTO':
      return {
        label: 'Alto (Gatilho Ativo)',
        bg: 'bg-rose-50',
        text: 'text-rose-700',
        border: 'border-rose-200',
      };
  }
}
