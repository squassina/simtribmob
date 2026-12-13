import React from 'react';

const MATRIX_ITEMS = [
  {
    topic: 'Ganho Bruto dos Imóveis (Venda − Aquisição Original)',
    level: 'Alta',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    note: 'Aritmética direta baseada nos valores declarados e estimados de mercado.',
  },
  {
    topic: 'Datas de Aquisição e Tempo de Posse',
    level: 'Alta',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    note: 'Sujeito apenas à conferência das datas exatas nas matrículas e escrituras públicas.',
  },
  {
    topic: 'Isenção por Reinvestimento Residencial (Art. 39, Lei 11.196/2005)',
    level: 'Alta',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    note: 'Regra objetiva (180 dias para aquisição residencial), observada a trava de 1 uso a cada 5 anos.',
  },
  {
    topic: 'Afastamento de IBS / CBS (Art. 251, LC 214/2025)',
    level: 'Média-Alta',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
    note: 'Forte respaldo nos prazos de posse (> 5 anos) e uso próprio; validar data do Habite-se de eventual obra própria.',
  },
  {
    topic: 'Aplicabilidade do FR2 para Imóveis Adquiridos Pós-31/12/2005',
    level: 'Média',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    note: 'Hipótese conservadora adotada (sem FR2 pós-2005) exige conferência direta no programa oficial GCAP.',
  },
  {
    topic: 'Cenários 3 e 5 (Recomposição de Custos e Benfeitorias)',
    level: 'Média',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    note: 'Dependem integralmente da comprovação documental (NFs, recibos, contratos, ART/RRT) e retificação das DIRPFs.',
  },
];

export const ReliabilityMatrix: React.FC = () => {
  return (
    <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200">
        <h2 className="text-base font-bold text-slate-900">
          Matriz de Confiabilidade das Premissas
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Separação entre parâmetros aritméticos consolidados e hipóteses que dependem de lastro documental ou validação no GCAP.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Tema / Premissa</th>
              <th className="py-3 px-4 w-36">Confiabilidade</th>
              <th className="py-3 px-4">Fundamento Técnico e Condicionantes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {MATRIX_ITEMS.map((item, idx) => (
              <tr key={idx} className="hover:bg-slate-50/70">
                <td className="py-3 px-4 font-semibold text-slate-900">{item.topic}</td>
                <td className="py-3 px-4">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded font-semibold border ${item.badgeClass}`}
                  >
                    {item.level}
                  </span>
                </td>
                <td className="py-3 px-4 text-slate-600">{item.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
