import React from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Building,
  Calendar,
  FileCheck2,
  Sparkles,
} from 'lucide-react';
import { PropertyItem, PropertyTaxCalculation } from '../types/tax';
import {
  formatBRL,
  formatDateBR,
  formatFactor,
  getArt39Label,
  getConfidenceLabel,
  getPropertyTypeLabel,
} from '../utils/formatters';

interface PropertyListProps {
  calculations: PropertyTaxCalculation[];
  onAddClick: () => void;
  onEditClick: (property: PropertyItem) => void;
  onDeleteClick: (id: string) => void;
}

export const PropertyList: React.FC<PropertyListProps> = ({
  calculations,
  onAddClick,
  onEditClick,
  onDeleteClick,
}) => {
  if (calculations.length === 0) {
    return (
      <div className="bg-white rounded-2xl border-2 border-dashed border-slate-300 p-10 text-center max-w-2xl mx-auto my-8">
        <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center mx-auto mb-4 shadow-sm">
          <Building className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">
          Nenhum imóvel cadastrado na simulação
        </h2>
        <p className="text-sm text-slate-600 mt-2 max-w-lg mx-auto leading-relaxed">
          Comece adicionando os imóveis da carteira (ex.: Casa, Apartamento, Studio ou Sítio de lazer) para calcular automaticamente o Ganho de Capital (FR1/FR2, recomposição de custos e Art. 39) e auditar o enquadramento no IBS/CBS (LC nº 214/2025).
        </p>
        <div className="mt-6">
          <button
            type="button"
            onClick={onAddClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            Adicionar Primeiro Imóvel
          </button>
        </div>
        <p className="text-[11px] text-slate-400 mt-4">
          Os dados ficam armazenados apenas no navegador da sua máquina (localStorage).
        </p>
      </div>
    );
  }

  return (
    <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Inventário Imobiliário ({calculations.length}{' '}
            {calculations.length === 1 ? 'imóvel' : 'imóveis'})
          </h2>
          <p className="text-xs text-slate-500">
            Clique em editar para ajustar custos históricos, benfeitorias, corretagem ou reinvestimento (Art. 39).
          </p>
        </div>
        <button
          type="button"
          onClick={onAddClick}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white shadow-sm transition-colors self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          Adicionar Imóvel
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Imóvel / Tipo</th>
              <th className="py-3 px-4">Datas (Compra → Venda)</th>
              <th className="py-3 px-4 text-right">Custo Original</th>
              <th className="py-3 px-4 text-right">Custo Recomposto</th>
              <th className="py-3 px-4 text-right">Venda Estimada</th>
              <th className="py-3 px-4 text-center">Fator FR1/FR2</th>
              <th className="py-3 px-4 text-right">IR Base vs. Otimizado</th>
              <th className="py-3 px-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {calculations.map((c) => {
              const p = c.property;
              return (
                <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900">{p.name}</div>
                    <div className="flex items-center gap-2 flex-wrap mt-1">
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {getPropertyTypeLabel(p.propertyType)}
                      </span>
                      {p.cityState && (
                        <span className="text-xs text-slate-500">{p.cityState}</span>
                      )}
                      {p.selfBuilt && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                          Construção Própria
                        </span>
                      )}
                    </div>
                    {p.art39Mode !== 'NONE' && (
                      <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                        <Sparkles className="w-3 h-3" />
                        {getArt39Label(p.art39Mode)}
                      </div>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatDateBR(p.acquisitionDate)}</span>
                    </div>
                    <div className="text-slate-400 mt-0.5 pl-5">
                      → {formatDateBR(p.estimatedSaleDate)}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-right tabular-nums text-slate-700 whitespace-nowrap">
                    {formatBRL(p.originalAcquisitionCost)}
                  </td>

                  <td className="py-3.5 px-4 text-right tabular-nums whitespace-nowrap">
                    <div className="font-medium text-slate-900">
                      {formatBRL(c.totalFiscalCost)}
                    </div>
                    <div className="flex items-center justify-end gap-1 text-[11px] text-slate-400 mt-0.5">
                      <FileCheck2 className="w-3 h-3" />
                      <span>{getConfidenceLabel(p.costConfidence).split(' ')[0]}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-right tabular-nums whitespace-nowrap">
                    <div className="font-semibold text-slate-900">
                      {formatBRL(p.estimatedSaleValue)}
                    </div>
                    {p.salesBrokerageCost > 0 && (
                      <div className="text-[11px] text-slate-500">
                        Corret.: -{formatBRL(p.salesBrokerageCost)}
                      </div>
                    )}
                  </td>

                  <td className="py-3.5 px-4 text-center tabular-nums whitespace-nowrap">
                    <span className="inline-block font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-800">
                      {formatFactor(c.combinedFactor)}
                    </span>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      m1:{c.m1} | m2:{c.m2}
                      {c.art18Reduction > 0 && ` | −${Math.round(c.art18Reduction * 100)}%`}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-right tabular-nums whitespace-nowrap">
                    <div className="text-xs text-slate-400 line-through">
                      {formatBRL(c.irC1)}
                    </div>
                    <div className="font-bold text-emerald-700">
                      {formatBRL(c.irC5)}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditClick(p)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                        title="Editar imóvel"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteClick(p.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Excluir imóvel"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
