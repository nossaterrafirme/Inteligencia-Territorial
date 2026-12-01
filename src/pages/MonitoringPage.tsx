import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { TerritorialAlert } from '../../shared/types.ts';
import { usePlatform } from '../context/PlatformContext.tsx';

interface MonitoringSummary {
  monitoredTerritories: { id: string; name: string; kind: string; bbox: number[]; addedAt: string }[];
  alerts: TerritorialAlert[];
  analysisRuns: {
    runId: string;
    createdAt: string;
    territoryName: string;
    territoryKind: string;
    completenessPct: number;
  }[];
}

export const MonitoringPage: React.FC = () => {
  const { navigate } = usePlatform();
  const [summary, setSummary] = useState<MonitoringSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSummary = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/monitoring/summary');
      if (res.ok) setSummary(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSummary();
  }, []);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      <section className="border-b border-[#D6D3C9] pb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-mono-tabular text-[#143D2B]">ENV-FIRE-001 · ENV-DEGRADATION-001</div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1A1F1C]">
            Monitoramento Ambiental e Acompanhamento Continuado
          </h1>
          <p className="text-sm text-[#2C332F] leading-relaxed">
            A frequência de detecção acompanha exclusivamente os ciclos oficiais das fontes conectadas (diário para focos de calor INPE; anual para PRODES; alertas DETER sujeitos à disponibilidade do servidor oficial).
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadSummary()}
          className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#D6D3C9] bg-white text-xs font-semibold hover:border-[#143D2B]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Atualizar painel</span>
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-7 bg-white border border-[#D6D3C9] p-6 space-y-4">
          <h2 className="font-editorial text-xl font-semibold text-[#1A1F1C]">
            Ocorrências recentes em territórios acompanhados
          </h2>

          {!summary || summary.alerts.length === 0 ? (
            <div className="bg-[#F7F6F2] border border-[#E4E2DA] p-4 text-xs text-[#525B56] space-y-2">
              <p>Nenhum território adicionado ao acompanhamento continuado ainda.</p>
              <button
                type="button"
                onClick={() => navigate('/explorar')}
                className="text-[#143D2B] font-semibold underline"
              >
                Selecionar uma área protegida no mapa para acompanhar →
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E4E2DA] text-xs">
              {summary.alerts.map((a) => (
                <li key={a.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#9A3412]">{a.territoryName}</span>
                    <span className="font-mono-tabular text-[11px] text-[#525B56]">
                      {new Date(a.detectedAt).toLocaleString('pt-BR')}
                    </span>
                  </div>
                  <p className="text-[#2C332F]">{a.summary}</p>
                  <div className="text-[11px] text-[#525B56]">
                    Fonte: <span className="font-mono-tabular">{a.sourceId}</span> · Requer verificação documental e de imagem.
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-[#D6D3C9] p-6 space-y-4">
          <h2 className="font-editorial text-xl font-semibold text-[#1A1F1C]">
            Execuções analíticas recentes
          </h2>
          {!summary || summary.analysisRuns.length === 0 ? (
            <p className="text-xs text-[#525B56]">
              Nenhuma análise de entorno executada nesta sessão até o momento.
            </p>
          ) : (
            <ul className="divide-y divide-[#E4E2DA] text-xs">
              {summary.analysisRuns.map((r) => (
                <li key={r.runId} className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-[#1A1F1C]">{r.territoryName}</div>
                    <div className="text-[11px] text-[#525B56] font-mono-tabular">
                      {r.runId} · {new Date(r.createdAt).toLocaleTimeString('pt-BR')}
                    </div>
                  </div>
                  <span className="font-mono-tabular text-[#143D2B] font-semibold">
                    {r.completenessPct}% completude
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
