import React from 'react';
import { PortfolioSimulationResult } from '../types/tax';
import { formatBRL, formatFactor, formatPercent } from '../utils/formatters';

interface CalculationMemoryProps {
  result: PortfolioSimulationResult;
}

export const CalculationMemory: React.FC<CalculationMemoryProps> = ({ result }) => {
  return (
    <section className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">
          Anexo Técnico — Memória de Cálculo Auditada por Imóvel
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Demonstração passo a passo das bases tributáveis, fatores <code className="font-mono">FR1/FR2</code> (Lei nº 11.196/2005, art. 40), recomposição de custos (IN SRF nº 84/2001) e isenção proporcional do art. 39.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {result.calculations.map((c) => {
          const p = c.property;
          return (
            <div
              key={p.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4"
            >
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{p.name}</h3>
                  <p className="text-xs text-slate-500">
                    Fator Combinado: <span className="font-mono font-semibold text-slate-800">{formatFactor(c.combinedFactor)}</span> (m1 = {c.m1}m • m2 = {c.m2}m{c.art18Reduction > 0 && ` • art. 18 da Lei 7.713: −${Math.round(c.art18Reduction * 100)}%`})
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 tabular-nums">
                  IR Otimizado: {formatBRL(c.irC5)}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-500">1. Venda Bruta − Aquisição Original (Ganho Bruto C1)</span>
                  <span className="font-semibold tabular-nums text-slate-900">
                    {formatBRL(c.grossGain)} (IR: {formatBRL(c.irC1)})
                  </span>
                </div>

                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-500">2. Base C2 (Ganho Bruto × Fator FR1/FR2)</span>
                  <span className="font-semibold tabular-nums text-slate-900">
                    {formatBRL(c.baseC2)} (IR: {formatBRL(c.irC2)})
                  </span>
                </div>

                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-500">3. Custo Fiscal Recomposto (Orig. + ITBI/Cart. + Obras)</span>
                  <span className="font-semibold tabular-nums text-slate-800">
                    {formatBRL(c.totalFiscalCost)}
                  </span>
                </div>

                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-500">4. Venda Líquida (após corretagem de {formatBRL(p.salesBrokerageCost)})</span>
                  <span className="font-semibold tabular-nums text-slate-800">
                    {formatBRL(c.netSaleValue)}
                  </span>
                </div>

                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-500">5. Ganho Líquido Recomposto (Venda Líq. − Custo Recomp.)</span>
                  <span className="font-semibold tabular-nums text-slate-900">
                    {formatBRL(c.reconstitutedGain)}
                  </span>
                </div>

                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-500">6. Base C3 (Ganho Líquido × Fator FR1/FR2)</span>
                  <span className="font-semibold tabular-nums text-slate-900">
                    {formatBRL(c.baseC3)} (IR: {formatBRL(c.irC3)})
                  </span>
                </div>

                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-500">
                    7. Isenção Art. 39 Aplicada ({formatPercent(c.art39ExemptRatio * 100)})
                  </span>
                  <span className="font-semibold tabular-nums text-emerald-700">
                    -{formatBRL(c.baseC3 - c.baseC5)} na base
                  </span>
                </div>

                <div className="flex justify-between pt-2 font-bold text-slate-900">
                  <span>8. Base Tributável Final (Cenário 5)</span>
                  <span className="tabular-nums text-emerald-700">
                    {formatBRL(c.baseC5)} (IR: {formatBRL(c.irC5)})
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
