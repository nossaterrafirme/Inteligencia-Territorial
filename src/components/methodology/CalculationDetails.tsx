import React from 'react';
import { Calculator } from 'lucide-react';
import { METHODOLOGY_DEFINITIONS } from '../../../shared/methodology.ts';

interface CalculationDetailsProps {
  methodologyId: string;
  crs?: string;
  parameters?: Record<string, string | number>;
}

export const CalculationDetails: React.FC<CalculationDetailsProps> = ({ methodologyId, crs, parameters }) => {
  const def = METHODOLOGY_DEFINITIONS[methodologyId];
  if (!def) return null;

  return (
    <div className="border border-[#D6D3C9] bg-white p-3.5 text-xs space-y-2">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E4E2DA]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#1A1F1C]">
          <Calculator className="w-3.5 h-3.5 text-[#143D2B]" aria-hidden="true" />
          <span>Detalhes de cálculo</span>
        </span>
        <span className="font-mono-tabular text-[11px] text-[#525B56]">{def.id}</span>
      </div>
      <p className="text-[#2C332F] leading-relaxed">{def.howCalculated}</p>
      {def.formula && (
        <div className="bg-[#F7F6F2] border border-[#E4E2DA] px-2.5 py-2 font-mono-tabular text-[11px] text-[#143D2B] overflow-x-auto">
          {def.formula}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px] text-[#525B56]">
        <div>
          <span className="font-medium text-[#1A1F1C]">CRS / Elipsoide:</span>{' '}
          {crs ?? 'SIRGAS 2000 / WGS84 geodésico'}
        </div>
        {def.unit && (
          <div>
            <span className="font-medium text-[#1A1F1C]">Unidade:</span> {def.unit}
          </div>
        )}
      </div>
      {parameters && Object.keys(parameters).length > 0 && (
        <div className="pt-1.5 border-t border-[#E4E2DA] flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#525B56]">
          {Object.entries(parameters).map(([k, v]) => (
            <span key={k}>
              <span className="text-[#1A1F1C] font-medium">{k}:</span>{' '}
              <span className="font-mono-tabular">{String(v)}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
