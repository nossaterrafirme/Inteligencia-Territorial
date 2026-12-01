import React from 'react';
import { AlertCircle, CheckCircle2, Clock, HelpCircle, MinusCircle, XCircle } from 'lucide-react';
import type { DataAvailabilityState } from '../../../shared/types.ts';

interface DataStatusProps {
  status: DataAvailabilityState;
  detail?: string;
}

const STATUS_CONFIG: Record<
  DataAvailabilityState,
  { colorClass: string; icon: React.ReactNode; label: string }
> = {
  Disponível: {
    colorClass: 'text-[#143D2B]',
    icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    label: 'Disponível',
  },
  'Nenhuma ocorrência identificada': {
    colorClass: 'text-[#525B56]',
    icon: <MinusCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    label: 'Nenhuma ocorrência identificada',
  },
  'Fonte indisponível': {
    colorClass: 'text-[#B91C1C]',
    icon: <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    label: 'Fonte indisponível',
  },
  'Área fora da cobertura': {
    colorClass: 'text-[#B45309]',
    icon: <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    label: 'Área fora da cobertura',
  },
  'Informação desatualizada': {
    colorClass: 'text-[#B45309]',
    icon: <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    label: 'Informação desatualizada',
  },
  'Análise não executada': {
    colorClass: 'text-[#525B56]',
    icon: <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    label: 'Análise não executada',
  },
  'Dados insuficientes': {
    colorClass: 'text-[#B45309]',
    icon: <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    label: 'Dados insuficientes',
  },
};

export const DataStatus: React.FC<DataStatusProps> = ({ status, detail }) => {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG['Dados insuficientes'];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${cfg.colorClass}`} title={detail}>
      {cfg.icon}
      <span>{cfg.label}</span>
    </span>
  );
};
