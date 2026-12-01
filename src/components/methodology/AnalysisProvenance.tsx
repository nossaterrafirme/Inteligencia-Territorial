import React from 'react';
import type { AnalysisRun } from '../../../shared/types.ts';

interface AnalysisProvenanceProps {
  run: AnalysisRun;
}

export const AnalysisProvenance: React.FC<AnalysisProvenanceProps> = ({ run }) => {
  return (
    <div className="border border-[#D6D3C9] bg-[#F7F6F2] p-3 text-xs space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#D6D3C9]">
        <span className="font-semibold text-[#1A1F1C]">Proveniência da análise</span>
        <span className="font-mono-tabular text-[11px] text-[#143D2B]">{run.runId}</span>
      </div>
      <div className="grid grid-cols-1 gap-1 text-[11px] text-[#525B56]">
        <div>
          <span className="text-[#1A1F1C] font-medium">Executada em:</span>{' '}
          <span className="font-mono-tabular">{new Date(run.createdAt).toLocaleString('pt-BR')}</span>
        </div>
        <div>
          <span className="text-[#1A1F1C] font-medium">Versão metodológica:</span>{' '}
          <span className="font-mono-tabular">v{run.methodologyVersion}</span>
        </div>
        <div>
          <span className="text-[#1A1F1C] font-medium">Referência espacial:</span> {run.crsCalculation}
        </div>
      </div>
      <div className="pt-1.5 border-t border-[#E4E2DA]">
        <div className="text-[11px] font-medium text-[#1A1F1C] mb-1">Fontes consultadas nesta execução:</div>
        <ul className="space-y-1 text-[11px] text-[#525B56]">
          {run.sourceVersions.map((s) => (
            <li key={s.sourceId}>
              <span>{s.name}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono-tabular">{s.referencePeriod}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
