import React from 'react';
import { ExternalLink, Scale } from 'lucide-react';
import { LEGAL_REFERENCES } from '../../../shared/methodology.ts';

interface LegalReferenceProps {
  referenceId?: string;
  compact?: boolean;
}

export const LegalReference: React.FC<LegalReferenceProps> = ({ referenceId, compact = false }) => {
  const refs = referenceId ? LEGAL_REFERENCES.filter((r) => r.id === referenceId) : LEGAL_REFERENCES;
  if (refs.length === 0) return null;

  return (
    <div className="space-y-2.5">
      {refs.map((ref) => (
        <div key={ref.id} className="border border-[#D6D3C9] bg-[#F7F6F2] p-3 text-xs">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 font-semibold text-[#143D2B]">
              <Scale className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{ref.citation}</span>
            </div>
            <a
              href={ref.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-[#525B56] hover:text-[#143D2B] shrink-0"
            >
              <span>Texto oficial</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
          {!compact && <p className="mt-1.5 text-[#2C332F] leading-relaxed">{ref.summary}</p>}
        </div>
      ))}
    </div>
  );
};
