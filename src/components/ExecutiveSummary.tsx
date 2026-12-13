import React from 'react';
import {
  TrendingDown,
  Scale,
  ShieldAlert,
  Calculator,
  AlertTriangle,
} from 'lucide-react';
import { PortfolioSettings, PortfolioSimulationResult } from '../types/tax';
import { formatBRL, formatPercent, getRiskBadgeConfig } from '../utils/formatters';

interface ExecutiveSummaryProps {
  result: PortfolioSimulationResult;
  settings: PortfolioSettings;
  onChangeHypothesis: (mode: PortfolioSettings['frHypothesis']) => void;
}

export const ExecutiveSummary: React.FC<ExecutiveSummaryProps> = ({
  result,
  settings,
  onChangeHypothesis,
}) => {
  const c1 = result.scenarios[0];
  const c2 = result.scenarios[1];
  const c5 = result.scenarios[4];
  const riskBadge = getRiskBadgeConfig(result.ibsCbs.consolidatedRisk);

  return (
    <section className="space-y-4">
      {/* Barra de Controle de Hipotese Metodologica FR1/FR2 */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 shrink-0 mt-0.5">
            <Scale className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Premissa Metodológica • Lei nº 11.196/2005 (Art. 40)
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                Sujeita à validação no GCAP
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Alterne a regra de aplicação dos fatores <code className="font-mono text-slate-800">FR1/FR2</code> para imóveis adquiridos após 31/12/2005 e audite a diferença tributária em tempo real.
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200 self-start lg:self-center shrink-0">
          <button
            type="button"
            onClick={() => onChangeHypothesis('CONSERVATIVE_PRE_2005')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              settings.frHypothesis === 'CONSERVATIVE_PRE_2005'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Hipótese Conservadora (Pré-2005)
          </button>
          <button
            type="button"
            onClick={() => onChangeHypothesis('ALTERNATIVE_GCAP_ALL')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              settings.frHypothesis === 'ALTERNATIVE_GCAP_ALL'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Hipótese Alternativa (FR2 Pós-2005)
          </button>
        </div>
      </div>

      {/* Alerta se houver conflito na regra dos 5 anos do Art. 39 */}
      {result.art39FiveYearConflict && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 flex items-start gap-3 text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <strong className="font-semibold">Atenção — Trava Quinquenal do Art. 39 (Lei 11.196/2005, § 2º):</strong> Você selecionou o benefício de reinvestimento residencial em <strong>{result.art39SelectedCount} imóveis</strong>. A legislação permite usufruir dessa isenção apenas <strong>1 vez a cada 5 anos</strong>. Mantenha o benefício ativo apenas no imóvel de maior ganho tributável.
          </div>
        </div>
      )}

      {/* 4 KPIs Executivos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              IRPF Base (Sem Redutores)
            </span>
            <Calculator className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {formatBRL(c1.totalIR)}
          </div>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Ganho Bruto: {formatBRL(c1.totalGrossOrNetGain)}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              IRPF com FR1 / FR2
            </span>
            <Scale className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {formatBRL(c2.totalIR)}
          </div>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Economia legal: {formatBRL(c2.savingsVsBase)} ({formatPercent(c2.reductionPercent)})
          </p>
        </div>

        <div className="bg-white rounded-xl border border-emerald-200 bg-gradient-to-br from-white to-emerald-50/40 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
              IRPF Otimizado (Cenário 5)
            </span>
            <TrendingDown className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">
            {formatBRL(c5.totalIR)}
          </div>
          <p className="mt-1 text-xs font-medium text-emerald-700 tabular-nums">
            Economia total: {formatBRL(c5.savingsVsBase)} (-{formatPercent(c5.reductionPercent)})
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Risco IBS/CBS (Art. 251)
            </span>
            <ShieldAlert className="w-4 h-4 text-slate-500" />
          </div>
          <div className="mt-2.5">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-md text-sm font-semibold border ${riskBadge.bg} ${riskBadge.text} ${riskBadge.border}`}
            >
              {riskBadge.label}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {result.ibsCbs.shortTermResaleCount} posse &lt; 5a • {result.ibsCbs.shortTermSelfBuiltCount} obra própria &lt; 5a
          </p>
        </div>
      </div>
    </section>
  );
};
