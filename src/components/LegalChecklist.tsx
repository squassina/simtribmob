import React, { useState } from 'react';
import { CheckSquare, Square, Briefcase, Calculator } from 'lucide-react';

interface ChecklistItem {
  id: string;
  role: 'CONTADOR' | 'ADVOGADO';
  text: string;
}

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  {
    id: 'c1',
    role: 'CONTADOR',
    text: 'Simular cada imóvel diretamente no programa oficial GCAP da Receita Federal para validar a contagem de meses (m1/m2) e a divergência do FR2 pós-2005.',
  },
  {
    id: 'c2',
    role: 'CONTADOR',
    text: 'Reunir notas fiscais, recibos, contratos, comprovantes bancários e ART/RRT de construções e reformas para recompor o custo histórico na DIRPF.',
  },
  {
    id: 'c3',
    role: 'CONTADOR',
    text: 'Conferir guias de ITBI, emolumentos de escritura/registro e recibos de corretagem (compra e venda) dedutíveis conforme IN SRF nº 84/2001.',
  },
  {
    id: 'c4',
    role: 'CONTADOR',
    text: 'Estruturar o cronograma de reinvestimento residencial (prazo fatal de 180 dias) para fruição segura da isenção do art. 39 da Lei nº 11.196/2005.',
  },
  {
    id: 'a1',
    role: 'ADVOGADO',
    text: 'Validar as datas registrais de aquisição e averbação de construção (Habite-se) nas matrículas atualizadas dos imóveis.',
  },
  {
    id: 'a2',
    role: 'ADVOGADO',
    text: 'Emitir parecer formal confirmando o não enquadramento como contribuinte regular de IBS/CBS nos termos do art. 251 da LC nº 214/2025.',
  },
  {
    id: 'a3',
    role: 'ADVOGADO',
    text: 'Confirmar a inviabilidade/desvantagem de integralização prévia em Holding Patrimonial para imóveis destinados à venda de curto prazo (perda de FR1/FR2 e Art. 39).',
  },
];

export const LegalChecklist: React.FC = () => {
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {(['CONTADOR', 'ADVOGADO'] as const).map((role) => {
        const items = DEFAULT_CHECKLIST.filter((i) => i.role === role);
        const isAccountant = role === 'CONTADOR';
        return (
          <div
            key={role}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3"
          >
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
              {isAccountant ? (
                <Calculator className="w-4 h-4 text-blue-600" />
              ) : (
                <Briefcase className="w-4 h-4 text-emerald-600" />
              )}
              <h3 className="text-sm font-bold text-slate-900">
                {isAccountant
                  ? 'Roteiro de Validação — Contador (GCAP & DIRPF)'
                  : 'Roteiro de Validação — Advogado Tributarista (LC 214/2025)'}
              </h3>
            </div>

            <div className="space-y-2">
              {items.map((item) => {
                const checked = !!checkedIds[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggle(item.id)}
                    className={`w-full text-left p-2.5 rounded-lg border transition-colors flex items-start gap-2.5 text-xs ${
                      checked
                        ? 'bg-slate-50 border-slate-200 text-slate-400 line-through'
                        : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <span className="leading-relaxed">{item.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </section>
  );
};
