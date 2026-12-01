import React from 'react';
import { Download, FileText } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext.tsx';
import {
  downloadAnalysisCsv,
  downloadAnalysisGeoJson,
  downloadAnalysisReportPdf,
} from '../utils/pdfExport.ts';
import { AnalysisProvenance } from '../components/methodology/AnalysisProvenance.tsx';
import { DataStatus } from '../components/methodology/DataStatus.tsx';

export const ReportsPage: React.FC = () => {
  const { latestAnalysisRun, navigate } = usePlatform();

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      <section className="border-b border-[#D6D3C9] pb-6 space-y-2 max-w-3xl">
        <div className="text-xs font-mono-tabular text-[#143D2B]">Exportação Rastreável · PDF / CSV / GeoJSON</div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1A1F1C]">
          Relatórios Técnicos Territoriais
        </h1>
        <p className="text-sm text-[#2C332F] leading-relaxed">
          Os relatórios preservam integralmente a versão metodológica, o sistema de referência espacial, os identificadores das fontes e as lacunas de dados, sem simular análises inexistentes.
        </p>
      </section>

      {!latestAnalysisRun ? (
        <div className="bg-white border border-[#D6D3C9] p-8 space-y-3 max-w-2xl text-sm">
          <div className="flex items-center gap-2 font-semibold text-[#1A1F1C]">
            <FileText className="w-4 h-4 text-[#143D2B]" aria-hidden="true" />
            <span>Nenhuma análise territorial ativa para compor relatório</span>
          </div>
          <p className="text-xs text-[#525B56] leading-relaxed">
            Para gerar um relatório auditável em PDF, CSV ou GeoJSON, selecione uma Terra Indígena, Unidade de Conservação, município do IBGE ou polígono personalizado no mapa e execute a análise determinística de entorno.
          </p>
          <button
            type="button"
            onClick={() => navigate('/explorar')}
            className="px-4 py-2 bg-[#143D2B] text-white text-xs font-semibold hover:bg-[#1E523B]"
          >
            Ir para Explorar território →
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="bg-white border border-[#D6D3C9] p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono-tabular text-[#525B56]">{latestAnalysisRun.runId}</div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1A1F1C]">
                {latestAnalysisRun.territoryName}
              </h2>
              <div className="text-xs text-[#525B56] mt-0.5">
                {latestAnalysisRun.territoryKind} · {latestAnalysisRun.crsCalculation}
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => downloadAnalysisReportPdf(latestAnalysisRun)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#143D2B] text-white text-xs font-semibold hover:bg-[#1E523B]"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Exportar PDF</span>
              </button>
              <button
                type="button"
                onClick={() => downloadAnalysisCsv(latestAnalysisRun)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#D6D3C9] hover:border-[#143D2B] text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Exportar CSV</span>
              </button>
              <button
                type="button"
                onClick={() => downloadAnalysisGeoJson(latestAnalysisRun)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#D6D3C9] hover:border-[#143D2B] text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Exportar GeoJSON</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 bg-white border border-[#D6D3C9] p-6 space-y-6 text-xs">
              <h3 className="font-editorial text-lg font-semibold text-[#1A1F1C]">
                Tabela Consolidada por Faixas de Entorno
              </h3>
              <div className="overflow-x-auto border border-[#E4E2DA]">
                <table className="w-full text-left">
                  <thead className="bg-[#F7F6F2] border-b border-[#D6D3C9] text-[#525B56]">
                    <tr>
                      <th className="py-2.5 px-3">Faixa</th>
                      <th className="py-2.5 px-3 text-right">Área (ha)</th>
                      <th className="py-2.5 px-3 text-right">Focos INPE</th>
                      <th className="py-2.5 px-3 text-right">PRODES (ha)</th>
                      <th className="py-2.5 px-3">Vegetação / Mineração</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E2DA]">
                    {latestAnalysisRun.bands.map((b) => (
                      <tr key={b.bandId}>
                        <td className="py-2.5 px-3 font-medium text-[#1A1F1C]">{b.label}</td>
                        <td className="py-2.5 px-3 text-right font-mono-tabular">
                          {b.areaHa.toLocaleString('pt-BR')}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-tabular">
                          {b.fireHotspotsCount ?? <DataStatus status={b.fireDataStatus} />}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-tabular">
                          {b.prodesDeforestationHa !== null
                            ? b.prodesDeforestationHa.toLocaleString('pt-BR')
                            : <DataStatus status={b.prodesDataStatus} />}
                        </td>
                        <td className="py-2.5 px-3">
                          <DataStatus status={b.miningStatus} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-[#1A1F1C]">Lacunas e Recomendações Técnicas</h4>
                <ul className="list-disc pl-4 space-y-1 text-[#525B56]">
                  {latestAnalysisRun.limitations.map((l, idx) => (
                    <li key={idx}>{l}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-4">
              <AnalysisProvenance run={latestAnalysisRun} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
