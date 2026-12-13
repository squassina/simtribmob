import React from 'react';
import { ShieldCheck, AlertCircle, CheckCircle2, HelpCircle } from 'lucide-react';
import { PortfolioIbsCbsSummary, PortfolioSettings } from '../types/tax';
import { formatDateBR, getPropertyTypeLabel, getRiskBadgeConfig } from '../utils/formatters';

interface IbsCbsAnalyzerProps {
  ibsCbs: PortfolioIbsCbsSummary;
  settings: PortfolioSettings;
  onUpdateSettings: (partial: Partial<PortfolioSettings>) => void;
}

export const IbsCbsAnalyzer: React.FC<IbsCbsAnalyzerProps> = ({
  ibsCbs,
  settings,
  onUpdateSettings,
}) => {
  const consolidatedBadge = getRiskBadgeConfig(ibsCbs.consolidatedRisk);

  return (
    <section className="space-y-5">
      {/* Guia Rapido das 3 Travas da LC 214/2025 */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Auditoria de Enquadramento IBS / CBS — LC nº 214/2025 (Art. 251)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Avaliação dos gatilhos objetivos para Pessoa Física (2026: ano-teste • 2027+: cobrança efetiva).
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border self-start ${consolidatedBadge.bg} ${consolidatedBadge.text} ${consolidatedBadge.border}`}
          >
            <ShieldCheck className="w-4 h-4" />
            Risco Consolidado: {consolidatedBadge.label}
          </span>
        </div>

        {/* 3 Travas Objetivas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs font-bold text-slate-900">
              Trava 1: Prazo de 5 Anos (Revendas)
            </div>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Imóveis mantidos por <strong>5 anos ou mais</strong> ficam fora da contagem. O gatilho só dispara se vender <strong>mais de 3 imóveis</strong> adquiridos há menos de 5 anos no ano anterior.
            </p>
            <div className="mt-2.5 text-xs font-semibold text-slate-800">
              Na carteira atual: {ibsCbs.shortTermResaleCount} de 3 permitidos
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs font-bold text-slate-900">
              Trava 2: Construção Própria (1 em 5 Anos)
            </div>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              A Pessoa Física pode vender até <strong>1 imóvel construído por ela mesma</strong> dentro do prazo de 5 anos sem virar contribuinte habitual (desde que não haja atividade empresarial).
            </p>
            <div className="mt-2.5 text-xs font-semibold text-slate-800">
              Na carteira atual: {ibsCbs.shortTermSelfBuiltCount} de 1 permitido
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-xs font-bold text-slate-900">
              Trava 3: Receita de Aluguéis (Opcional)
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Gatilho dispara se possuir <strong>&gt; 3 imóveis locados</strong> e receita anual <strong>&gt; R$ 240.000,00</strong>.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500">
                  Qtd. Imóveis Locados
                </label>
                <input
                  type="number"
                  min={0}
                  value={settings.rentedPropertiesCount || ''}
                  onChange={(e) =>
                    onUpdateSettings({
                      rentedPropertiesCount: Math.max(0, parseInt(e.target.value || '0', 10)),
                    })
                  }
                  placeholder="Ex: 0"
                  className="w-full mt-0.5 rounded border border-slate-300 px-2 py-1 text-xs bg-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-500">
                  Receita Anual (R$)
                </label>
                <input
                  type="number"
                  min={0}
                  value={settings.annualRentalIncome || ''}
                  onChange={(e) =>
                    onUpdateSettings({
                      annualRentalIncome: Math.max(0, parseFloat(e.target.value || '0')),
                    })
                  }
                  placeholder="Ex: 0"
                  className="w-full mt-0.5 rounded border border-slate-300 px-2 py-1 text-xs bg-white tabular-nums"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Alertas */}
        {ibsCbs.alerts.length > 0 && (
          <div className="space-y-2">
            {ibsCbs.alerts.map((alert, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900"
              >
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{alert}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tese Individualizada por Imovel */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">
            Fundamentação Individualizada por Imóvel (Art. 251 da LC nº 214/2025)
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {ibsCbs.assessments.map((a) => {
            const badge = getRiskBadgeConfig(a.riskLevel);
            return (
              <div key={a.property.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-slate-900">{a.property.name}</span>
                    <span className="text-xs text-slate-500">
                      • {getPropertyTypeLabel(a.property.propertyType)} • Aquisição:{' '}
                      {formatDateBR(a.property.acquisitionDate)}
                    </span>
                  </div>
                  <ul className="space-y-1">
                    {a.reasons.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border shrink-0 self-start ${badge.bg} ${badge.text} ${badge.border}`}
                >
                  Risco {badge.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Nota Juridica Defensavel */}
      <div className="bg-slate-900 text-slate-300 rounded-xl p-4 text-xs flex items-start gap-3">
        <HelpCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-white">Enquadramento Jurídico:</strong> A mera venda de múltiplos imóveis mantidos por período superior a 5 anos tende a afastar o enquadramento objetivo previsto no art. 251 da LC nº 214/2025, devendo o caso concreto ser analisado em conjunto com a ausência de habitualidade empresarial, incorporação ou loteamento.
        </p>
      </div>
    </section>
  );
};
