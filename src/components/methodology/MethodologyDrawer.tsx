import React from 'react';
import { X } from 'lucide-react';
import { METHODOLOGY_DEFINITIONS, METHODOLOGY_VERSION } from '../../../shared/methodology.ts';
import { usePlatform } from '../../context/PlatformContext.tsx';
import { CalculationDetails } from './CalculationDetails.tsx';
import { ConfidenceIndicator } from './ConfidenceIndicator.tsx';
import { LegalReference } from './LegalReference.tsx';
import { MethodologyLink } from './MethodologyLink.tsx';

export const MethodologyDrawer: React.FC = () => {
  const { activeMethodologyId, closeMethodologyDrawer, languageMode, setLanguageMode } = usePlatform();
  if (!activeMethodologyId) return null;

  const def = METHODOLOGY_DEFINITIONS[activeMethodologyId];
  if (!def) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35" role="dialog" aria-modal="true" aria-label={def.title}>
      <div className="w-full max-w-xl bg-[#F7F6F2] h-full overflow-y-auto border-l border-[#D6D3C9] flex flex-col">
        <div className="sticky top-0 z-10 bg-white border-b border-[#D6D3C9] px-6 py-4 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#525B56]">
              <span className="font-mono-tabular font-semibold text-[#143D2B]">{def.id}</span>
              <span aria-hidden="true">·</span>
              <span>{def.stage}</span>
              <span aria-hidden="true">·</span>
              <span>v{METHODOLOGY_VERSION.version}</span>
            </div>
            <h2 className="text-xl font-semibold text-[#1A1F1C] mt-1">{def.title}</h2>
          </div>
          <button
            type="button"
            onClick={closeMethodologyDrawer}
            aria-label="Fechar painel metodológico"
            className="p-2 text-[#525B56] hover:text-[#1A1F1C] border border-transparent hover:border-[#D6D3C9]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 flex-1">
          <div className="flex items-center justify-between gap-3 bg-white border border-[#D6D3C9] px-3.5 py-2.5">
            <span className="text-xs font-medium text-[#525B56]">Registro de linguagem</span>
            <div className="flex items-center gap-1 bg-[#ECEAE4] p-1">
              <button
                type="button"
                onClick={() => setLanguageMode('introdutoria')}
                className={`px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  languageMode === 'introdutoria' ? 'bg-white text-[#143D2B]' : 'text-[#525B56] hover:text-[#1A1F1C]'
                }`}
              >
                Introdutória
              </button>
              <button
                type="button"
                onClick={() => setLanguageMode('tecnica')}
                className={`px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  languageMode === 'tecnica' ? 'bg-white text-[#143D2B]' : 'text-[#525B56] hover:text-[#1A1F1C]'
                }`}
              >
                Técnica
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#D6D3C9] p-4 space-y-2 text-sm text-[#1A1F1C]">
            <div className="text-xs font-semibold text-[#143D2B]">Síntese interpretativa</div>
            <p className="leading-relaxed">
              {languageMode === 'introdutoria' ? def.introText : def.techText}
            </p>
            <div className="pt-2 border-t border-[#E4E2DA]">
              <ConfidenceIndicator confidence={def.confidence} />
            </div>
          </div>

          <dl className="bg-white border border-[#D6D3C9] divide-y divide-[#E4E2DA] text-xs">
            <div className="p-3.5">
              <dt className="font-semibold text-[#1A1F1C]">1. O que estou vendo?</dt>
              <dd className="mt-1 text-[#2C332F] leading-relaxed">{def.whatIsVisible}</dd>
            </div>
            <div className="p-3.5">
              <dt className="font-semibold text-[#1A1F1C]">2. O que significa?</dt>
              <dd className="mt-1 text-[#2C332F] leading-relaxed">{def.whatItMeans}</dd>
            </div>
            <div className="p-3.5">
              <dt className="font-semibold text-[#1A1F1C]">3. De onde vem?</dt>
              <dd className="mt-1 text-[#2C332F] leading-relaxed">{def.whereItComesFrom}</dd>
            </div>
            <div className="p-3.5">
              <dt className="font-semibold text-[#1A1F1C]">4. Quando foi produzido?</dt>
              <dd className="mt-1 text-[#2C332F] leading-relaxed">
                Metodologia publicada em {METHODOLOGY_VERSION.publishedAt}; dados externos exibem timestamp individual de sincronização em cada painel.
              </dd>
            </div>
            <div className="p-3.5">
              <dt className="font-semibold text-[#1A1F1C]">5. Como foi calculado?</dt>
              <dd className="mt-2">
                <CalculationDetails methodologyId={def.id} />
              </dd>
            </div>
            <div className="p-3.5">
              <dt className="font-semibold text-[#143D2B]">6. O que posso concluir?</dt>
              <dd className="mt-1">
                <ul className="list-disc pl-4 space-y-1 text-[#2C332F]">
                  {def.whatCanConclude.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div className="p-3.5">
              <dt className="font-semibold text-[#9A3412]">7. O que NÃO posso concluir?</dt>
              <dd className="mt-1">
                <ul className="list-disc pl-4 space-y-1 text-[#2C332F]">
                  {def.whatCannotConclude.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div className="p-3.5">
              <dt className="font-semibold text-[#1A1F1C]">8. Onde encontro a metodologia completa?</dt>
              <dd className="mt-2" onClick={closeMethodologyDrawer}>
                <MethodologyLink methodologyId={def.id} label="Ler capítulo integral na Minuta Técnica →" />
              </dd>
            </div>
          </dl>

          {def.legalReferences.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-[#1A1F1C]">Fundamentação normativa aplicável</h3>
              {def.legalReferences.map((refId) => (
                <LegalReference key={refId} referenceId={refId} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
