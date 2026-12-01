import React from 'react';
import type { ConfidenceCategory } from '../../../shared/types.ts';

interface ConfidenceIndicatorProps {
  confidence: ConfidenceCategory;
  justification?: string;
}

const CONFIDENCE_STYLES: Record<ConfidenceCategory, { symbol: string; tone: string }> = {
  'Evidência direta verificada': { symbol: '●', tone: 'text-[#143D2B]' },
  'Evidência indireta / requer verificação': { symbol: '◐', tone: 'text-[#B45309]' },
  'Hipótese experimental (não validada)': { symbol: '△', tone: 'text-[#9A3412]' },
  'Indisponível / dados insuficientes': { symbol: '○', tone: 'text-[#525B56]' },
};

export const ConfidenceIndicator: React.FC<ConfidenceIndicatorProps> = ({ confidence, justification }) => {
  const st = CONFIDENCE_STYLES[confidence] ?? CONFIDENCE_STYLES['Indisponível / dados insuficientes'];
  return (
    <div className="text-xs">
      <div className={`inline-flex items-center gap-1.5 font-medium ${st.tone}`}>
        <span aria-hidden="true">{st.symbol}</span>
        <span>{confidence}</span>
      </div>
      {justification && <p className="mt-0.5 text-[#525B56] leading-relaxed">{justification}</p>}
    </div>
  );
};
