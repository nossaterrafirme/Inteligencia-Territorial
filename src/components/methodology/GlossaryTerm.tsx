import React, { useState } from 'react';
import { GLOSSARY_TERMS } from '../../../shared/methodology.ts';
import { usePlatform } from '../../context/PlatformContext.tsx';

interface GlossaryTermProps {
  termId: string;
  children?: React.ReactNode;
}

export const GlossaryTerm: React.FC<GlossaryTermProps> = ({ termId, children }) => {
  const [show, setShow] = useState(false);
  const { navigate } = usePlatform();
  const entry = GLOSSARY_TERMS.find((t) => t.id === termId);

  if (!entry) return <span>{children ?? termId}</span>;

  return (
    <span className="relative inline-block">
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        className="underline decoration-dotted decoration-[#2B5B44] underline-offset-4 hover:text-[#143D2B] font-medium transition-colors"
      >
        {children ?? entry.term}
      </button>
      {show && (
        <span className="absolute left-0 top-full mt-1.5 z-40 block w-72 bg-white border border-[#D6D3C9] p-3 text-xs text-[#1A1F1C] shadow-sm">
          <span className="block font-semibold text-[#143D2B] mb-1">{entry.term}</span>
          <span className="block text-[#525B56] leading-relaxed">{entry.definition}</span>
          <span className="mt-2 pt-1.5 border-t border-[#E4E2DA] flex items-center justify-between text-[11px]">
            <button
              type="button"
              onClick={() => {
                setShow(false);
                navigate('/glossario', entry.id);
              }}
              className="text-[#143D2B] font-medium hover:underline"
            >
              Abrir no glossário →
            </button>
            <button type="button" onClick={() => setShow(false)} className="text-[#525B56]">
              Fechar
            </button>
          </span>
        </span>
      )}
    </span>
  );
};
