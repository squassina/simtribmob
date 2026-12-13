import React, { useState, useEffect } from 'react';
import { X, Save, Info } from 'lucide-react';
import {
  Art39Mode,
  DocumentConfidence,
  PropertyItem,
  PropertyType,
} from '../types/tax';

interface PropertyModalProps {
  isOpen: boolean;
  editingProperty: PropertyItem | null;
  onClose: () => void;
  onSave: (item: PropertyItem) => void;
}

interface FormState {
  name: string;
  cityState: string;
  propertyType: PropertyType;
  acquisitionDate: string;
  estimatedSaleDate: string;
  originalAcquisitionCost: string;
  estimatedSaleValue: string;
  acquisitionExpenses: string;
  documentedImprovements: string;
  salesBrokerageCost: string;
  costConfidence: DocumentConfidence;
  costNotes: string;
  selfBuilt: boolean;
  constructionCompletionDate: string;
  personalUseOrLeisure: boolean;
  commercialActivity: boolean;
  art39Mode: Art39Mode;
  art39ReinvestedAmount: string;
}

const EMPTY_FORM: FormState = {
  name: '',
  cityState: '',
  propertyType: 'RESIDENTIAL',
  acquisitionDate: '',
  estimatedSaleDate: '',
  originalAcquisitionCost: '',
  estimatedSaleValue: '',
  acquisitionExpenses: '',
  documentedImprovements: '',
  salesBrokerageCost: '',
  costConfidence: 'COMPROVADO',
  costNotes: '',
  selfBuilt: false,
  constructionCompletionDate: '',
  personalUseOrLeisure: true,
  commercialActivity: false,
  art39Mode: 'NONE',
  art39ReinvestedAmount: '',
};

function parseCurrencyInput(raw: string): number {
  if (!raw || !raw.trim()) return 0;
  const cleaned = raw
    .replace(/R\$/gi, '')
    .replace(/\s+/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  const num = parseFloat(cleaned);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

function formatNumberToInput(val?: number): string {
  if (!val || val === 0) return '';
  return val.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export const PropertyModal: React.FC<PropertyModalProps> = ({
  isOpen,
  editingProperty,
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingProperty) {
      setForm({
        name: editingProperty.name,
        cityState: editingProperty.cityState,
        propertyType: editingProperty.propertyType,
        acquisitionDate: editingProperty.acquisitionDate,
        estimatedSaleDate: editingProperty.estimatedSaleDate,
        originalAcquisitionCost: formatNumberToInput(editingProperty.originalAcquisitionCost),
        estimatedSaleValue: formatNumberToInput(editingProperty.estimatedSaleValue),
        acquisitionExpenses: formatNumberToInput(editingProperty.acquisitionExpenses),
        documentedImprovements: formatNumberToInput(editingProperty.documentedImprovements),
        salesBrokerageCost: formatNumberToInput(editingProperty.salesBrokerageCost),
        costConfidence: editingProperty.costConfidence,
        costNotes: editingProperty.costNotes,
        selfBuilt: editingProperty.selfBuilt,
        constructionCompletionDate: editingProperty.constructionCompletionDate || '',
        personalUseOrLeisure: editingProperty.personalUseOrLeisure,
        commercialActivity: editingProperty.commercialActivity,
        art39Mode: editingProperty.art39Mode,
        art39ReinvestedAmount: formatNumberToInput(editingProperty.art39ReinvestedAmount),
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [isOpen, editingProperty]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Informe a identificação do imóvel (ex: Casa - São Paulo/SP).');
      return;
    }
    if (!form.acquisitionDate || !form.estimatedSaleDate) {
      setError('Informe as datas de aquisição e de alienação simulada.');
      return;
    }
    const origCost = parseCurrencyInput(form.originalAcquisitionCost);
    const saleVal = parseCurrencyInput(form.estimatedSaleValue);
    if (saleVal <= 0) {
      setError('Informe um valor de venda estimado maior que zero.');
      return;
    }

    const item: PropertyItem = {
      id: editingProperty ? editingProperty.id : crypto.randomUUID(),
      name: form.name.trim(),
      cityState: form.cityState.trim(),
      propertyType: form.propertyType,
      acquisitionDate: form.acquisitionDate,
      estimatedSaleDate: form.estimatedSaleDate,
      originalAcquisitionCost: origCost,
      estimatedSaleValue: saleVal,
      acquisitionExpenses: parseCurrencyInput(form.acquisitionExpenses),
      documentedImprovements: parseCurrencyInput(form.documentedImprovements),
      salesBrokerageCost: parseCurrencyInput(form.salesBrokerageCost),
      costConfidence: form.costConfidence,
      costNotes: form.costNotes.trim(),
      selfBuilt: form.selfBuilt,
      constructionCompletionDate: form.selfBuilt
        ? form.constructionCompletionDate || undefined
        : undefined,
      personalUseOrLeisure: form.personalUseOrLeisure,
      commercialActivity: form.commercialActivity,
      art39Mode: form.art39Mode,
      art39ReinvestedAmount:
        form.art39Mode === 'PARTIAL' || form.art39Mode === 'MORTGAGE_PAYOFF'
          ? parseCurrencyInput(form.art39ReinvestedAmount)
          : form.art39Mode === 'FULL'
            ? saleVal
            : 0,
    };

    onSave(item);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-white px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {editingProperty ? 'Editar Imóvel da Carteira' : 'Adicionar Imóvel à Simulação'}
            </h2>
            <p className="text-xs text-slate-500">
              Preencha os dados registrais e fiscais conforme escritura, DIRPF e comprovantes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Bloco 1: Identificacao e Datas */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1.5">
              1. Identificação, Classificação e Datas
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Identificação do Imóvel *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ex: Casa Residencial Jardins ou Sítio Recanto"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Município / UF
                </label>
                <input
                  type="text"
                  value={form.cityState}
                  onChange={(e) => setForm({ ...form, cityState: e.target.value })}
                  placeholder="Ex: São Paulo/SP ou Jarinu/SP"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Natureza / Tipo do Imóvel *
                </label>
                <select
                  value={form.propertyType}
                  onChange={(e) =>
                    setForm({ ...form, propertyType: e.target.value as PropertyType })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-slate-900 focus:outline-none"
                >
                  <option value="RESIDENTIAL">Residencial (Casa / Apto / Studio)</option>
                  <option value="LEISURE">Lazer / Sítio / Chácara (LEISURE)</option>
                  <option value="LAND">Terreno / Lote</option>
                  <option value="COMMERCIAL">Comercial / Sala / Galpão</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Data de Aquisição *
                </label>
                <input
                  type="date"
                  value={form.acquisitionDate}
                  onChange={(e) => setForm({ ...form, acquisitionDate: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
                <span className="text-[11px] text-slate-400">Ex: 01/01/1998 ou 01/01/2010</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Data de Venda Simulada *
                </label>
                <input
                  type="date"
                  value={form.estimatedSaleDate}
                  onChange={(e) => setForm({ ...form, estimatedSaleDate: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
                <span className="text-[11px] text-slate-400">Ex: 01/01/2026 ou 15/12/2026</span>
              </div>
            </div>
          </div>

          {/* Bloco 2: Valores Base e Recomposicao Documental */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1.5">
              2. Valores de Compra, Venda e Recomposição de Custos (IN SRF 84/2001)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Valor Original de Aquisição (R$) *
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={form.originalAcquisitionCost}
                  onChange={(e) =>
                    setForm({ ...form, originalAcquisitionCost: e.target.value })
                  }
                  placeholder="Ex: 200.000,00"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Valor Estimado de Venda (R$) *
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={form.estimatedSaleValue}
                  onChange={(e) => setForm({ ...form, estimatedSaleValue: e.target.value })}
                  placeholder="Ex: 1.500.000,00"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ITBI, Escritura e Registro (R$)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={form.acquisitionExpenses}
                  onChange={(e) => setForm({ ...form, acquisitionExpenses: e.target.value })}
                  placeholder="Ex: 12.000,00"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Benfeitorias / Obras / Reformas (R$)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={form.documentedImprovements}
                  onChange={(e) =>
                    setForm({ ...form, documentedImprovements: e.target.value })
                  }
                  placeholder="Ex: 800.000,00"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Corretagem na Venda (R$)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={form.salesBrokerageCost}
                  onChange={(e) => setForm({ ...form, salesBrokerageCost: e.target.value })}
                  placeholder="Ex: 90.000,00 (6%)"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Lastro Documental dos Custos
                </label>
                <select
                  value={form.costConfidence}
                  onChange={(e) =>
                    setForm({ ...form, costConfidence: e.target.value as DocumentConfidence })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-slate-900 focus:outline-none"
                >
                  <option value="COMPROVADO">Comprovado (NFs / Recibos / ART)</option>
                  <option value="EM_LEVANTAMENTO">Em levantamento documental</option>
                  <option value="ESTIMADO">Estimado / Não validado</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Observações sobre Custos e Documentação
                </label>
                <input
                  type="text"
                  value={form.costNotes}
                  onChange={(e) => setForm({ ...form, costNotes: e.target.value })}
                  placeholder="Ex: Construção civil do sítio com ART, notas de materiais e mão de obra"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Bloco 3: Reforma Tributaria IBS/CBS (LC 214/2025, Art. 251) */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1.5">
              3. Parâmetros IBS / CBS (LC nº 214/2025, Art. 251)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.selfBuilt}
                  onChange={(e) => setForm({ ...form, selfBuilt: e.target.checked })}
                  className="mt-0.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <span className="text-xs text-slate-700">
                  <strong className="block font-semibold text-slate-900">
                    Construção Própria
                  </strong>
                  Edificado pelo próprio contribuinte no terreno
                </span>
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.personalUseOrLeisure}
                  onChange={(e) =>
                    setForm({ ...form, personalUseOrLeisure: e.target.checked })
                  }
                  className="mt-0.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <span className="text-xs text-slate-700">
                  <strong className="block font-semibold text-slate-900">
                    Uso Próprio / Lazer
                  </strong>
                  Fruição familiar ou patrimônio acumulado
                </span>
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.commercialActivity}
                  onChange={(e) =>
                    setForm({ ...form, commercialActivity: e.target.checked })
                  }
                  className="mt-0.5 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <span className="text-xs text-slate-700">
                  <strong className="block font-semibold text-slate-900">
                    Atividade Comercial
                  </strong>
                  Incorporação, loteamento ou revenda habitual
                </span>
              </label>
            </div>

            {form.selfBuilt && (
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Data de Conclusão da Obra / Habite-se (Opcional)
                  </label>
                  <p className="text-[11px] text-slate-500">
                    Usada para verificar o prazo de 5 anos da construção própria no art. 251 da LC 214/2025.
                  </p>
                </div>
                <input
                  type="date"
                  value={form.constructionCompletionDate}
                  onChange={(e) =>
                    setForm({ ...form, constructionCompletionDate: e.target.value })
                  }
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm bg-white"
                />
              </div>
            )}
          </div>

          {/* Bloco 4: Beneficio Art. 39 */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-1.5">
              4. Isenção por Reinvestimento Residencial (Lei nº 11.196/2005, Art. 39)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Modalidade de Reinvestimento (180 dias)
                </label>
                <select
                  value={form.art39Mode}
                  onChange={(e) =>
                    setForm({ ...form, art39Mode: e.target.value as Art39Mode })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-slate-900 focus:outline-none"
                >
                  <option value="NONE">Sem reinvestimento (Tributação normal)</option>
                  <option value="FULL">Reinvestimento integral (100% em outro residencial)</option>
                  <option value="PARTIAL">Reinvestimento parcial (Isenção proporcional)</option>
                  <option value="MORTGAGE_PAYOFF">
                    Quitação de financiamento residencial preexistente
                  </option>
                </select>
              </div>

              {(form.art39Mode === 'PARTIAL' || form.art39Mode === 'MORTGAGE_PAYOFF') && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Valor Reinvestido / Quitado (R$)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={form.art39ReinvestedAmount}
                    onChange={(e) =>
                      setForm({ ...form, art39ReinvestedAmount: e.target.value })
                    }
                    placeholder="Ex: 1.400.000,00"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-slate-900 focus:outline-none"
                  />
                </div>
              )}
            </div>

            {form.art39Mode !== 'NONE' && (
              <div className="flex items-start gap-2 text-[11px] text-slate-600 bg-blue-50/70 border border-blue-200 rounded-lg p-2.5">
                <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  Lembrete legal: O benefício do art. 39 aplica-se exclusivamente à venda de imóvel residencial cujo produto seja aplicado na aquisição de outro imóvel residencial no Brasil em até 180 dias, observado o intervalo mínimo de 5 anos entre utilizações.
                </span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white shadow-sm transition-colors"
            >
              <Save className="w-4 h-4" />
              Salvar Imóvel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
