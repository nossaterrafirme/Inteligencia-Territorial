import React from 'react';
import { BookOpen } from 'lucide-react';
import { METHODOLOGY_DEFINITIONS } from '../../../shared/methodology.ts';
import { usePlatform, type AppRoute } from '../../context/PlatformContext.tsx';

interface MethodologyLinkProps {
  methodologyId: string;
  label?: string;
}

export const MethodologyLink: React.FC<MethodologyLinkProps> = ({ methodologyId, label }) => {
  const { navigate } = usePlatform();
  const def = METHODOLOGY_DEFINITIONS[methodologyId];
  const chapterHash = def?.chapterRef ?? 'cap-1';

  let targetRoute: AppRoute = '/metodologia';
  if (methodologyId.startsWith('FUND-')) targetRoute = '/metodologia/fundiaria';
  else if (methodologyId.startsWith('ENV-')) targetRoute = '/metodologia/ambiental';
  else if (methodologyId.startsWith('GEO-') || methodologyId.startsWith('HYD-')) targetRoute = '/metodologia/geoespacial';
  else if (methodologyId.startsWith('IND-') || methodologyId.startsWith('CONS-')) targetRoute = '/metodologia/indicadores';

  return (
    <button
      type="button"
      onClick={() => navigate(targetRoute, chapterHash)}
      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#143D2B] hover:underline focus-visible:outline-2 focus-visible:outline-[#143D2B]"
    >
      <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label ?? `Fundamentação integral (${methodologyId})`}</span>
    </button>
  );
};
