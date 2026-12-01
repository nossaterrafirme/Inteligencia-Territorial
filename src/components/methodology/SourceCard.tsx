import React, { useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import type { DataSourceRecord } from '../../../shared/types.ts';
import { MethodologyLink } from './MethodologyLink.tsx';

interface SourceCardProps {
  source: DataSourceRecord;
  onProbe?: (id: string) => Promise<void>;
}

const STATUS_TONE: Record<DataSourceRecord['operationalStatus'], string> = {
  'Operacional e verificada': 'text-[#143D2B]',
  'Download disponível': 'text-[#2B5B44]',
  'Acesso público ainda não testado': 'text-[#525B56]',
  'Dependente de credenciais': 'text-[#B45309]',
  'Dependente de autorização institucional': 'text-[#B45309]',
  'Dependente de contratação': 'text-[#B45309]',
  Indisponível: 'text-[#B91C1C]',
  Planejada: 'text-[#525B56]',
};

export const SourceCard: React.FC<SourceCardProps> = ({ source, onProbe }) => {
  const [probing, setProbing] = useState(false);

  const handleProbe = async () => {
    if (!onProbe) return;
    setProbing(true);
    try {
      await onProbe(source.id);
    } finally {
      setProbing(false);
    }
  };

  return (
    <article className="border border-[#D6D3C9] bg-white p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#525B56] mb-1">
            <span className="font-mono-tabular">{source.id}</span>
            <span aria-hidden="true">·</span>
            <span>{source.institution}</span>
            <span aria-hidden="true">·</span>
            <span>{source.accessMethod}</span>
          </div>
          <h3 className="text-base font-semibold text-[#1A1F1C] leading-snug">{source.officialName}</h3>
        </div>
        <div className="text-right shrink-0">
          <div className={`text-xs font-semibold ${STATUS_TONE[source.operationalStatus]}`}>
            {source.operationalStatus}
          </div>
          <div className="text-[11px] text-[#525B56] font-mono-tabular mt-0.5">{source.version}</div>
        </div>
      </div>

      <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-xs pt-2 border-t border-[#E4E2DA]">
        <div>
          <dt className="text-[#525B56] font-medium">Endpoint real / referência técnica</dt>
          <dd className="font-mono-tabular text-[11px] text-[#1A1F1C] break-all mt-0.5">{source.realEndpoint}</dd>
        </div>
        <div>
          <dt className="text-[#525B56] font-medium">Cobertura e resolução</dt>
          <dd className="text-[#1A1F1C] mt-0.5">
            {source.coverage} · {source.spatialResolution}
          </dd>
        </div>
        <div>
          <dt className="text-[#525B56] font-medium">Temporalidade e atualização</dt>
          <dd className="text-[#1A1F1C] mt-0.5">
            {source.referencePeriod} · {source.updateFrequency}
          </dd>
        </div>
        <div>
          <dt className="text-[#525B56] font-medium">Licença e redistribuição</dt>
          <dd className="text-[#1A1F1C] mt-0.5">
            {source.license} · Uso comercial: {source.commercialUseAllowed}
          </dd>
        </div>
        <div className="md:col-span-2">
          <dt className="text-[#525B56] font-medium">Requisitos de acesso e autenticação</dt>
          <dd className="text-[#1A1F1C] mt-0.5">
            {source.authRequired ? 'Autenticação necessária' : 'Sem autenticação'} — {source.authRequirementsNote}
          </dd>
        </div>
        <div className="md:col-span-2">
          <dt className="text-[#525B56] font-medium">Limitações metodológicas</dt>
          <dd className="text-[#2C332F] mt-0.5 leading-relaxed">{source.limitations}</dd>
        </div>
      </dl>

      <div className="pt-3 border-t border-[#E4E2DA] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <a
            href={source.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#143D2B] font-medium hover:underline"
          >
            <span>Portal oficial</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
          <MethodologyLink methodologyId={source.methodologyId} label={`Metodologia ${source.methodologyId}`} />
        </div>

        <div className="flex items-center gap-3">
          {source.lastSuccessfulSync && (
            <span className="text-[11px] text-[#525B56] font-mono-tabular">
              Última verificação: {new Date(source.lastSuccessfulSync).toLocaleString('pt-BR')}
            </span>
          )}
          {source.probeUrl && onProbe && (
            <button
              type="button"
              onClick={handleProbe}
              disabled={probing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D6D3C9] bg-[#F7F6F2] hover:bg-[#ECEAE4] text-[#1A1F1C] font-medium transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${probing ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{probing ? 'Verificando...' : 'Testar conexão'}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
