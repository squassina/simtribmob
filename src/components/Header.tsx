import React, { useRef } from 'react';
import {
  Building2,
  Download,
  FileJson,
  Upload,
  Trash2,
  ShieldCheck,
} from 'lucide-react';

interface HeaderProps {
  hasProperties: boolean;
  onExportMarkdown: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onClearAll: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  hasProperties,
  onExportMarkdown,
  onExportJson,
  onImportJson,
  onClearAll,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJson(file);
      e.target.value = '';
    }
  };

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                  Simulador Tributário Imobiliário
                </h1>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  100% Local • Privacidade Patrimonial
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                IRPF Ganho de Capital (Lei 11.196/2005) &amp; Reforma Tributária IBS/CBS (LC 214/2025)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              title="Importar carteira salva em arquivo JSON"
            >
              <Upload className="w-3.5 h-3.5" />
              Importar JSON
            </button>

            {hasProperties && (
              <>
                <button
                  type="button"
                  onClick={onExportJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                  title="Salvar backup local em JSON"
                >
                  <FileJson className="w-3.5 h-3.5" />
                  Backup JSON
                </button>

                <button
                  type="button"
                  onClick={onExportMarkdown}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-colors"
                  title="Exportar Dossiê Técnico Preparatório em Markdown"
                >
                  <Download className="w-3.5 h-3.5" />
                  Exportar Dossiê (.md)
                </button>

                <button
                  type="button"
                  onClick={onClearAll}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-950/60 hover:bg-rose-900/70 text-rose-300 border border-rose-800/60 transition-colors"
                  title="Limpar todos os imóveis cadastrados"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Limpar
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
