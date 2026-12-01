import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { METHODOLOGY_DEFINITIONS } from '../../../shared/methodology.ts';
import { usePlatform } from '../../context/PlatformContext.tsx';

interface InfoTooltipProps {
  methodologyId: string;
  shortText?: string;
  label?: string;
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({ methodologyId, shortText, label }) => {
  const [open, setOpen] = useState(false);
  const { languageMode, openMethodologyDrawer } = usePlatform();
  const def = METHODOLOGY_DEFINITIONS[methodologyId];

  const text =
    shortText ??
    (def ? (languageMode === 'introdutoria' ? def.introText : def.techText) : 'Explicação metodológica.');

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={label ?? `Explicação metodológica ${methodologyId}`}
        className="inline-flex items-center gap-1 text-xs text-[#525B56] hover:text-[#143D2B] focus-visible:outline-2 focus-visible:outline-[#143D2B] rounded px-1 py-0.5 transition-colors"
      >
        <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {label && <span className="underline decoration-[#D6D3C9] underline-offset-2">{label}</span>}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={`Nota metodológica ${methodologyId}`}
          className="absolute left-0 top-full mt-1.5 z-40 w-80 max-w-[85vw] bg-white border border-[#D6D3C9] p-3.5 text-xs text-[#1A1F1C] shadow-sm"
        >
          <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#E4E2DA]">
            <span className="font-mono-tabular text-[11px] font-semibold text-[#143D2B]">{methodologyId}</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[#525B56] hover:text-[#1A1F1C] text-[11px]"
            >
              Fechar
            </button>
          </div>
          <p className="leading-relaxed text-[#2C332F]">{text}</p>
          <div className="mt-2.5 pt-2 border-t border-[#E4E2DA] flex items-center justify-between">
            <span className="text-[11px] text-[#525B56]">
              Linguagem: {languageMode === 'introdutoria' ? 'Introdutória' : 'Técnica'}
            </span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openMethodologyDrawer(methodologyId);
              }}
              className="text-[11px] font-semibold text-[#143D2B] hover:underline"
            >
              Ver critérios e limitações →
            </button>
          </div>
        </div>
      )}
    </span>
  );
};
