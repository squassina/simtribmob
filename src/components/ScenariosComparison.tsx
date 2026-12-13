import React from 'react';
import { PortfolioSimulationResult } from '../types/tax';
import { formatBRL, formatPercent } from '../utils/formatters';

interface ScenariosComparisonProps {
  result: PortfolioSimulationResult;
}

export const ScenariosComparison: React.FC<ScenariosComparisonProps> = ({ result }) => {
  const maxIR = Math.max(...result.scenarios.map((s) => s.totalIR), 1);

  return (
    <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200">
        <h2 className="text-base font-bold text-slate-900">
          Quadro Comparativo dos 5 Cenários Tributários (IRPF Ganho de Capital)
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Conciliação aritmética auditada entre o pior caso (sem planejamento) e a combinação integral das teses legais.
        </p>
      </div>

      {/* Barras Visuais Horizontais */}
      <div className="p-5 border-b border-slate-100 space-y-3 bg-slate-50/50">
        {result.scenarios.map((s) => {
          const widthPct = Math.max(2, Math.round((s.totalIR / maxIR) * 100));
          const isOptimal = s.id === 'C5';
          const isBase = s.id === 'C1';
          return (
            <div key={s.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">
                  {s.code} — {s.title}
                </span>
                <div className="tabular-nums flex items-center gap-3">
                  {!isBase && (
                    <span className="text-emerald-700 font-medium">
                      Economia: {formatBRL(s.savingsVsBase)} (-{formatPercent(s.reductionPercent)})
                    </span>
                  )}
                  <span
                    className={`font-bold ${isOptimal ? 'text-emerald-700' : 'text-slate-900'}`}
                  >
                    {formatBRL(s.totalIR)}
                  </span>
                </div>
              </div>
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isOptimal
                      ? 'bg-emerald-600'
                      : isBase
                        ? 'bg-slate-600'
                        : 'bg-blue-600'
                  }`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabela Analitica */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Cenário</th>
              <th className="py-3 px-4">Premissa Aplicada</th>
              <th className="py-3 px-4 text-right">Ganho Apurado</th>
              <th className="py-3 px-4 text-right">Base Tributável</th>
              <th className="py-3 px-4 text-right">IRPF Estimado</th>
              <th className="py-3 px-4 text-right">Economia vs. Base</th>
              <th className="py-3 px-4 text-right">Redução</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {result.scenarios.map((s) => {
              const isOptimal = s.id === 'C5';
              return (
                <tr
                  key={s.id}
                  className={
                    isOptimal
                      ? 'bg-emerald-50/50 font-medium'
                      : 'hover:bg-slate-50/70 transition-colors'
                  }
                >
                  <td className="py-3 px-4 whitespace-nowrap font-bold text-slate-900">
                    {s.code}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">{s.title}</div>
                    <div className="text-xs text-slate-500">{s.subtitle}</div>
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums text-slate-700 whitespace-nowrap">
                    {formatBRL(s.totalGrossOrNetGain)}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums text-slate-800 whitespace-nowrap">
                    {formatBRL(s.totalTaxableBase)}
                  </td>
                  <td
                    className={`py-3 px-4 text-right tabular-nums font-bold whitespace-nowrap ${
                      isOptimal ? 'text-emerald-700' : 'text-slate-900'
                    }`}
                  >
                    {formatBRL(s.totalIR)}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums text-emerald-700 font-medium whitespace-nowrap">
                    {formatBRL(s.savingsVsBase)}
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums whitespace-nowrap">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${
                        s.reductionPercent > 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {formatPercent(s.reductionPercent)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
