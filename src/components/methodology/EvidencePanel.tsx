import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { METHODOLOGY_DEFINITIONS } from '../../../shared/methodology.ts';
import { usePlatform } from '../../context/PlatformContext.tsx';
import { ConfidenceIndicator } from './ConfidenceIndicator.tsx';
import { LegalReference } from './LegalReference.tsx';
import { MethodologyLink } from './MethodologyLink.tsx';

interface EvidencePanelProps {
  methodologyId: string;
  title?: string;
  children?: React.ReactNode;
  defaultOpen?: boolean;
}

export const EvidencePanel: React.FC<EvidencePanelProps> = ({
  methodologyId,
  title,
  children,
  defaultOpen = false,
}) => {
  const [expanded, setExpanded] = useState(defaultOpen);
  const { languageMode, openMethodologyDrawer } = usePlatform();
  const def = METHODOLOGY_DEFINITIONS[methodologyId];

  return (
    <section className="border border-[#D6D3C9] bg-white">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[#F7F6F2] transition-colors"
      >
        <div>
          <div className="text-[11px] font-mono-tabular text-[#525B56]">{methodologyId}</div>
          <div className="text-sm font-semibold text-[#1A1F1C]">{title ?? def?.title ?? methodologyId}</div>
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-[#525B56] shrink-0" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-4 h-4 text-[#525B56] shrink-0" aria-hidden="true" />
        )}
      </button>

      {expanded && (
        <div className="px-4 pb-4 pt-2 border-t border-[#E4E2DA] space-y-3 text-xs">
          {def && (
            <>
              <p className="text-[#2C332F] leading-relaxed">
                {languageMode === 'introdutoria' ? def.introText : def.techText}
              </p>
              <ConfidenceIndicator confidence={def.confidence} />
              <div className="grid grid-cols-1 gap-2 bg-[#F7F6F2] p-3 border border-[#E4E2DA]">
                <div>
                  <div className="font-semibold text-[#143D2B] mb-1">O que pode ser concluído</div>
                  <ul className="list-disc pl-4 space-y-1 text-[#2C332F]">
                    {def.whatCanConclude.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="pt-2 border-t border-[#E4E2DA]">
                  <div className="font-semibold text-[#9A3412] mb-1">O que NÃO pode ser concluído</div>
                  <ul className="list-disc pl-4 space-y-1 text-[#2C332F]">
                    {def.whatCannotConclude.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              {def.legalReferences.length > 0 && (
                <LegalReference referenceId={def.legalReferences[0]} compact />
              )}
            </>
          )}
          {children}
          {def && (
            <div className="pt-2 border-t border-[#E4E2DA] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => openMethodologyDrawer(def.id)}
                className="text-xs font-medium text-[#1A1F1C] underline hover:text-[#143D2B]"
              >
                Abrir guia completo de interpretação
              </button>
              <MethodologyLink methodologyId={def.id} />
            </div>
          )}
        </div>
      )}
    </section>
  );
};
