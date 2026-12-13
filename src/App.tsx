import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  FileSpreadsheet,
  ShieldCheck,
  ClipboardCheck,
} from 'lucide-react';
import { PortfolioSettings, PropertyItem } from './types/tax';
import { simulatePortfolio } from './utils/taxEngine';
import { generateMarkdownDossier } from './utils/dossierExporter';
import { Header } from './components/Header';
import { ExecutiveSummary } from './components/ExecutiveSummary';
import { PropertyList } from './components/PropertyList';
import { PropertyModal } from './components/PropertyModal';
import { ScenariosComparison } from './components/ScenariosComparison';
import { CalculationMemory } from './components/CalculationMemory';
import { IbsCbsAnalyzer } from './components/IbsCbsAnalyzer';
import { ReliabilityMatrix } from './components/ReliabilityMatrix';
import { LegalChecklist } from './components/LegalChecklist';

const STORAGE_KEY_PROPERTIES = 'simulador_tributario_imoveis_v1';
const STORAGE_KEY_SETTINGS = 'simulador_tributario_settings_v1';

const DEFAULT_SETTINGS: PortfolioSettings = {
  frHypothesis: 'CONSERVATIVE_PRE_2005',
  annualRentalIncome: 0,
  rentedPropertiesCount: 0,
};

type ActiveTab = 'OVERVIEW' | 'MEMORY' | 'IBS_CBS' | 'CHECKLIST';

export default function App() {
  // Inicia sempre vazio (sem dados de exemplo pre-carregados)
  const [properties, setProperties] = useState<PropertyItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PROPERTIES);
      return saved ? (JSON.parse(saved) as PropertyItem[]) : [];
    } catch {
      return [];
    }
  });

  const [settings, setSettings] = useState<PortfolioSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('OVERVIEW');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<PropertyItem | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROPERTIES, JSON.stringify(properties));
    } catch {
      // Ignora erro de quota
    }
  }, [properties]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch {
      // Ignora erro de quota
    }
  }, [settings]);

  const simulation = useMemo(
    () => simulatePortfolio(properties, settings),
    [properties, settings]
  );

  const handleSaveProperty = (item: PropertyItem) => {
    setProperties((prev) => {
      const exists = prev.some((p) => p.id === item.id);
      if (exists) {
        return prev.map((p) => (p.id === item.id ? item : p));
      }
      return [...prev, item];
    });
    setIsModalOpen(false);
    setEditingProperty(null);
  };

  const handleDeleteProperty = (id: string) => {
    setProperties((prev) => prev.filter((p) => p.id !== id));
  };

  const handleClearAll = () => {
    if (window.confirm('Deseja remover todos os imóveis cadastrados na simulação?')) {
      setProperties([]);
      setSettings(DEFAULT_SETTINGS);
    }
  };

  const handleExportMarkdown = () => {
    const md = generateMarkdownDossier(simulation, settings);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dossie-tributario-imobiliario.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const payload = JSON.stringify({ properties, settings }, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'carteira-imobiliaria-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        if (Array.isArray(parsed.properties)) {
          setProperties(parsed.properties);
        }
        if (parsed.settings) {
          setSettings({ ...DEFAULT_SETTINGS, ...parsed.settings });
        }
      } catch {
        alert('Arquivo JSON inválido. Verifique o formato do backup.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header
        hasProperties={properties.length > 0}
        onExportMarkdown={handleExportMarkdown}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onClearAll={handleClearAll}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {properties.length === 0 ? (
          <PropertyList
            calculations={[]}
            onAddClick={() => {
              setEditingProperty(null);
              setIsModalOpen(true);
            }}
            onEditClick={() => {}}
            onDeleteClick={() => {}}
          />
        ) : (
          <>
            <ExecutiveSummary
              result={simulation}
              settings={settings}
              onChangeHypothesis={(frHypothesis) =>
                setSettings((prev) => ({ ...prev, frHypothesis }))
              }
            />

            {/* Navegacao por Abas */}
            <div className="border-b border-slate-200 flex items-center gap-1 overflow-x-auto no-print">
              <button
                type="button"
                onClick={() => setActiveTab('OVERVIEW')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'OVERVIEW'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Visão Consolidada &amp; Cenários
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('MEMORY')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'MEMORY'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4" />
                Memória de Cálculo
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('IBS_CBS')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'IBS_CBS'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                Auditoria IBS / CBS (LC 214/2025)
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('CHECKLIST')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'CHECKLIST'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <ClipboardCheck className="w-4 h-4" />
                Confiabilidade &amp; Roteiro Profissional
              </button>
            </div>

            {activeTab === 'OVERVIEW' && (
              <div className="space-y-6">
                <PropertyList
                  calculations={simulation.calculations}
                  onAddClick={() => {
                    setEditingProperty(null);
                    setIsModalOpen(true);
                  }}
                  onEditClick={(item) => {
                    setEditingProperty(item);
                    setIsModalOpen(true);
                  }}
                  onDeleteClick={handleDeleteProperty}
                />
                <ScenariosComparison result={simulation} />
              </div>
            )}

            {activeTab === 'MEMORY' && <CalculationMemory result={simulation} />}

            {activeTab === 'IBS_CBS' && (
              <IbsCbsAnalyzer
                ibsCbs={simulation.ibsCbs}
                settings={settings}
                onUpdateSettings={(partial) =>
                  setSettings((prev) => ({ ...prev, ...partial }))
                }
              />
            )}

            {activeTab === 'CHECKLIST' && (
              <div className="space-y-6">
                <ReliabilityMatrix />
                <LegalChecklist />
              </div>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 px-4 text-center text-[11px] text-slate-500">
        Ferramenta preparatória de simulação tributária imobiliária. Os cálculos estimativos não substituem a apuração oficial no programa GCAP da Receita Federal nem parecer jurídico ou contábil formal.
      </footer>

      <PropertyModal
        isOpen={isModalOpen}
        editingProperty={editingProperty}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProperty(null);
        }}
        onSave={handleSaveProperty}
      />
    </div>
  );
}
