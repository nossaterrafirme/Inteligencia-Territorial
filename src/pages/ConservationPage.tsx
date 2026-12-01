import React from 'react';
import { ShieldCheck, Sprout } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext.tsx';
import { EvidencePanel } from '../components/methodology/EvidencePanel.tsx';
import { InfoTooltip } from '../components/methodology/InfoTooltip.tsx';

export const ConservationPage: React.FC = () => {
  const { latestAnalysisRun, importedParcels, navigate } = usePlatform();

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      <section className="border-b border-[#D6D3C9] pb-6 space-y-3 max-w-4xl">
        <div className="text-xs font-mono-tabular text-[#143D2B]">CONS-OPP-001 · Conectividade e Governança</div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1A1F1C]">
          Oportunidades Legítimas de Conservação e Restauração
        </h1>
        <p className="text-sm text-[#2C332F] leading-relaxed">
          Prioridade ecológica e viabilidade fundiária são avaliadas em camadas independentes. Terras públicas, territórios indígenas, áreas coletivas ou polígonos com conflito dominial jamais são classificados como imóveis disponíveis para aquisição privada.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-7 bg-white border border-[#D6D3C9] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-semibold text-[#1A1F1C]">
              Matriz de Estratégias por Regime Territorial
            </h2>
            <InfoTooltip methodologyId="CONS-OPP-001" />
          </div>

          <div className="divide-y divide-[#E4E2DA] border-t border-b border-[#E4E2DA] text-xs">
            <div className="py-3.5 space-y-1">
              <div className="font-semibold text-[#143D2B]">1. Terras Indígenas e Territórios Tradicionais</div>
              <p className="text-[#2C332F]">
                Estratégia exclusiva: cooperação institucional respeitando autodeterminação, consulta livre, prévia e informada (Convenção nº 169 da OIT) e proteção de bordas externas. Incompatível com mercado privado de terras.
              </p>
            </div>
            <div className="py-3.5 space-y-1">
              <div className="font-semibold text-[#143D2B]">2. Unidades de Conservação Públicas e Florestas Públicas (CNFP)</div>
              <p className="text-[#2C332F]">
                Estratégia aplicável: apoio à gestão pública, regularização fundiária de ocupações internas previstas em lei, restauração de zonas de amortecimento e destinação socioambiental de florestas públicas não destinadas.
              </p>
            </div>
            <div className="py-3.5 space-y-1">
              <div className="font-semibold text-[#143D2B]">3. Imóveis Privados com Evidência Registral Verificada</div>
              <p className="text-[#2C332F]">
                Estratégia elegível após diligência completa: criação de RPPNs, Pagamentos por Serviços Ambientais (PSA), conservação voluntária, proteção de nascentes e recomposição de passivos de APP/Reserva Legal. Não presume disponibilidade comercial.
              </p>
            </div>
          </div>

          {latestAnalysisRun ? (
            <div className="bg-[#F7F6F2] border border-[#D6D3C9] p-4 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-semibold text-[#143D2B]">
                <Sprout className="w-4 h-4" aria-hidden="true" />
                <span>Diagnóstico de borda para {latestAnalysisRun.territoryName}</span>
              </div>
              <p className="text-[#2C332F]">
                Faixas imediatas de 0–1 km e 1–5 km calculadas na execução <span className="font-mono-tabular">{latestAnalysisRun.runId}</span> indicam onde ações de redução de efeito de borda e corredores florestais exigem priorização, condicionadas à verificação fundiária no módulo Fundiária e à disponibilidade das camadas de vegetação nativa (MapBiomas GEE).
              </p>
            </div>
          ) : (
            <div className="bg-[#F7F6F2] border border-[#E4E2DA] p-4 text-xs text-[#525B56]">
              Execute uma análise de entorno no mapa para avaliar pressões de borda (0–1 km e 1–5 km) em uma área protegida específica.{' '}
              <button type="button" onClick={() => navigate('/explorar')} className="text-[#143D2B] font-semibold underline">
                Ir para o mapa →
              </button>
            </div>
          )}
        </section>

        <aside className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#D6D3C9] p-6 space-y-3 text-xs">
            <div className="flex items-center gap-2 font-semibold text-[#143D2B]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Preparação de interface: Evergreen Protocol e Rede de Reservas</span>
            </div>
            <p className="text-[#2C332F] leading-relaxed">
              Esta primeira versão concentra-se integralmente na confiabilidade científica, geoespacial e registral. Interfaces futuras com o Evergreen Protocol e a Rede de Reservas da Unkarya consumirão apenas áreas que superarem todas as etapas de diligência ambiental, arqueológica e dominial ({importedParcels.length} parcelas em sessão atual).
            </p>
          </div>

          <EvidencePanel methodologyId="CONS-OPP-001" defaultOpen />
        </aside>
      </div>
    </div>
  );
};
