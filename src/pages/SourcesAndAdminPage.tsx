import React, { useEffect, useState } from 'react';
import { RefreshCw, Shield } from 'lucide-react';
import type { AuditLogEntry, SourceOperationalStatus } from '../../shared/types.ts';
import { usePlatform } from '../context/PlatformContext.tsx';
import { SourceCard } from '../components/methodology/SourceCard.tsx';
import { downloadMinutaTecnicaPdf } from '../utils/pdfExport.ts';

export const SourcesPage: React.FC = () => {
  const { sources, probeSource } = usePlatform();
  const [statusFilter, setStatusFilter] = useState<'all' | SourceOperationalStatus>('all');
  const [probingAll, setProbingAll] = useState(false);

  const filtered =
    statusFilter === 'all' ? sources : sources.filter((s) => s.operationalStatus === statusFilter);

  const handleProbeTestable = async () => {
    setProbingAll(true);
    try {
      const testable = sources.filter((s) => Boolean(s.probeUrl));
      for (const s of testable) {
        await probeSource(s.id);
      }
    } finally {
      setProbingAll(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <header className="border-b border-[#D6D3C9] pb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-mono-tabular text-[#143D2B]">Catálogo Centralizado de Conjuntos de Dados</div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1A1F1C]">
            Fontes de Dados, Licenças e Estado Operacional
          </h1>
          <p className="text-sm text-[#2C332F] leading-relaxed">
            Registro transparente de endpoints, cobertura, periodicidade, limitações e requisitos de credenciamento ou autorização institucional.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleProbeTestable()}
          disabled={probingAll}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#143D2B] text-white text-xs font-semibold hover:bg-[#1E523B] disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${probingAll ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{probingAll ? 'Verificando endpoints...' : 'Verificar endpoints públicos'}</span>
        </button>
      </header>

      <div className="flex flex-wrap gap-2 text-xs">
        {(
          [
            'all',
            'Operacional e verificada',
            'Download disponível',
            'Dependente de credenciais',
            'Dependente de autorização institucional',
            'Acesso público ainda não testado',
            'Indisponível',
          ] as const
        ).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 border font-medium transition-colors ${
              statusFilter === st
                ? 'bg-[#143D2B] text-white border-[#143D2B]'
                : 'bg-white text-[#1A1F1C] border-[#D6D3C9] hover:border-[#143D2B]'
            }`}
          >
            {st === 'all' ? `Todas (${sources.length})` : st}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5">
        {filtered.map((src) => (
          <SourceCard key={src.id} source={src} onProbe={probeSource} />
        ))}
      </div>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  const { navigate } = usePlatform();
  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-12 space-y-8">
      <header className="border-b border-[#D6D3C9] pb-6 space-y-2">
        <div className="text-xs font-mono-tabular text-[#143D2B]">Unkarya · Amazônia Legal Brasileira</div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1A1F1C]">
          Sobre a Plataforma Unkarya | Inteligência Territorial
        </h1>
      </header>

      <div className="bg-white border border-[#D6D3C9] p-6 sm:p-8 space-y-5 text-sm text-[#2C332F] leading-relaxed">
        <p>
          A Unkarya é uma empresa brasileira com raízes amazônicas dedicada à pesquisa aplicada, tecnologia, consultoria e educação. A plataforma <strong>Unkarya | Inteligência Territorial</strong> foi concebida como infraestrutura científica e tecnológica independente para investigar pressões socioambientais, ameaças potenciais e governança fundiária em torno de Terras Indígenas e Unidades de Conservação na Amazônia Legal.
        </p>
        <p>
          A arquitetura mantém independência tecnológica integral: motor cartográfico aberto (MapLibre GL JS), cálculos geodésicos determinísticos sobre elipsoide WGS84 / SIRGAS 2000, documentação versionada em repositório, abstração de provedores de mapas e IA, e preparação incremental para futura integração com o Evergreen Protocol e a Rede de Reservas da Unkarya — sem introduzir requisitos de blockchain ou tokenização na primeira versão.
        </p>
        <div className="pt-3 border-t border-[#E4E2DA] flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate('/metodologia')}
            className="px-4 py-2 bg-[#143D2B] text-white text-xs font-semibold hover:bg-[#1E523B]"
          >
            Ler minuta técnica integral
          </button>
          <button
            type="button"
            onClick={downloadMinutaTecnicaPdf}
            className="px-4 py-2 border border-[#D6D3C9] bg-[#F7F6F2] text-xs font-semibold text-[#1A1F1C]"
          >
            Baixar minuta em PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export const AdminPage: React.FC = () => {
  const { userRole, setUserRole, sources, probeSource, health } = usePlatform();
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [logErr, setLogErr] = useState<string | null>(null);

  useEffect(() => {
    if (userRole !== 'administrador') {
      setLogs([]);
      setLogErr('Selecione o perfil Administrador para visualizar registros de auditoria.');
      return;
    }
    setLogErr(null);
    fetch('/api/audit-logs', { headers: { 'x-unkarya-role': userRole } })
      .then(async (r) => {
        if (!r.ok) {
          const d = await r.json();
          setLogErr(d.error ?? 'Acesso negado.');
          return;
        }
        const d = await r.json();
        setLogs(d.logs ?? []);
      })
      .catch(() => setLogErr('Erro ao carregar logs de auditoria.'));
  }, [userRole]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      <header className="border-b border-[#D6D3C9] pb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono-tabular text-[#143D2B]">Governança, Custos e Segurança</div>
          <h1 className="font-editorial text-3xl font-semibold text-[#1A1F1C]">
            Painel Administrativo de Integrações e Auditoria
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-[#525B56]">Perfil ativo:</span>
          <select
            value={userRole}
            onChange={(e) => setUserRole(e.target.value as typeof userRole)}
            className="border border-[#D6D3C9] bg-white px-2.5 py-1.5 font-medium"
          >
            <option value="publico">Público</option>
            <option value="analista">Analista</option>
            <option value="administrador">Administrador</option>
          </select>
        </div>
      </header>

      {/* Cost & Zero-Config Governance (Section 47) */}
      <section className="bg-white border border-[#D6D3C9] p-6 space-y-4 text-xs">
        <div className="flex items-center gap-2 font-semibold text-[#143D2B]">
          <Shield className="w-4 h-4" aria-hidden="true" />
          <span>Operação Sem Tokens Externos e Controle de Custos</span>
        </div>
        <p className="text-[#2C332F]">
          A plataforma opera integralmente sem exigir variáveis de ambiente ou tokens externos: dados oficiais (IBGE, INPE Queimadas, INPE PRODES, DETER/PAMGIA, SICAR/CAR WFS, INCRA SIGEF, ANM SIGMINE, IBAMA Embargos, SFB CNFP, IPHAN agregado), cálculos geodésicos (Turf.js) e o Assistente Territorial determinístico rodam nativamente sem custo por API.
        </p>

        <div className="overflow-x-auto border border-[#E4E2DA]">
          <table className="w-full text-left">
            <thead className="bg-[#F7F6F2] border-b border-[#D6D3C9] text-[#525B56]">
              <tr>
                <th className="py-2.5 px-3">Serviço / Módulo</th>
                <th className="py-2.5 px-3">Finalidade</th>
                <th className="py-2.5 px-3">Modelo de custo / requisito</th>
                <th className="py-2.5 px-3">Estado atual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E2DA]">
              <tr>
                <td className="py-2.5 px-3 font-medium">Núcleo Público Ao Vivo + Assistente Determinístico</td>
                <td className="py-2.5 px-3">IBGE, PRODES, Queimadas, DETER, SICAR, SIGEF, ANM, Embargos, CNFP, IPHAN e consultas metodológicas</td>
                <td className="py-2.5 px-3">Gratuito e público; zero chaves ou tokens obrigatórios</td>
                <td className="py-2.5 px-3 font-mono-tabular text-[#143D2B] font-semibold">
                  Ativo (zero-config)
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium">Gemini API (opcional)</td>
                <td className="py-2.5 px-3">Síntese conversacional adicional via function calling sobre as ferramentas determinísticas</td>
                <td className="py-2.5 px-3">Opcional; se ausente, o assistente opera pelo motor determinístico local</td>
                <td className="py-2.5 px-3 font-mono-tabular">
                  {health?.geminiConfigured ? 'Gemini ativo no servidor' : 'Modo determinístico local ativo (sem token)'}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium">Google Earth Engine (MapBiomas · opcional)</td>
                <td className="py-2.5 px-3">Séries raster históricas 30 m (cobertura, fogo, mineração)</td>
                <td className="py-2.5 px-3">Expansão opcional; exige projeto GCP caso deseje processamento raster</td>
                <td className="py-2.5 px-3 text-[#525B56] font-medium">Opcional (não exigido para operação)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium">ONR / SIG-RI Nível A, B e C</td>
                <td className="py-2.5 px-3">Encaminhamento oficial (A), importação documental (B) e API institucional opcional (C)</td>
                <td className="py-2.5 px-3">Níveis A e B sem token; Nível C apenas se houver convênio institucional</td>
                <td className="py-2.5 px-3 text-[#143D2B] font-medium">Níveis A e B operacionais sem token</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium">MapLibre GL JS + Carto / OSM</td>
                <td className="py-2.5 px-3">Renderização cartográfica vetorial/raster aberta</td>
                <td className="py-2.5 px-3">Sem chave de API de mapas</td>
                <td className="py-2.5 px-3 text-[#143D2B] font-medium">Ativo sem chave</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Integration Monitor */}
      <section className="bg-white border border-[#D6D3C9] p-6 space-y-4 text-xs">
        <h2 className="font-editorial text-xl font-semibold text-[#1A1F1C]">Monitoramento das Integrações</h2>
        <div className="overflow-x-auto border border-[#E4E2DA]">
          <table className="w-full text-left">
            <thead className="bg-[#F7F6F2] border-b border-[#D6D3C9] text-[#525B56]">
              <tr>
                <th className="py-2.5 px-3">ID</th>
                <th className="py-2.5 px-3">Fonte</th>
                <th className="py-2.5 px-3">Estado operacional</th>
                <th className="py-2.5 px-3">Última verificação</th>
                <th className="py-2.5 px-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E2DA]">
              {sources.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 px-3 font-mono-tabular">{s.id}</td>
                  <td className="py-2.5 px-3 font-medium text-[#1A1F1C]">{s.officialName}</td>
                  <td className="py-2.5 px-3">{s.operationalStatus}</td>
                  <td className="py-2.5 px-3 font-mono-tabular text-[#525B56]">
                    {s.lastSyncAttempt ? new Date(s.lastSyncAttempt).toLocaleString('pt-BR') : 'Não executada'}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {s.probeUrl ? (
                      <button
                        type="button"
                        onClick={() => void probeSource(s.id)}
                        className="px-2.5 py-1 border border-[#D6D3C9] hover:border-[#143D2B]"
                      >
                        Testar
                      </button>
                    ) : (
                      <span className="text-[#525B56]">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Audit Logs */}
      <section className="bg-white border border-[#D6D3C9] p-6 space-y-3 text-xs">
        <h2 className="font-editorial text-xl font-semibold text-[#1A1F1C]">Registros de Auditoria</h2>
        {logErr ? (
          <div className="text-[#B45309]">{logErr}</div>
        ) : logs.length === 0 ? (
          <div className="text-[#525B56]">Nenhuma ação registrada ainda na sessão.</div>
        ) : (
          <ul className="divide-y divide-[#E4E2DA]">
            {logs.map((l) => (
              <li key={l.id} className="py-2 flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-mono-tabular text-[#143D2B] font-semibold mr-2">{l.action}</span>
                  <span className="font-medium">{l.target}</span> — <span className="text-[#525B56]">{l.details}</span>
                </div>
                <span className="font-mono-tabular text-[#525B56]">
                  {l.role} · {new Date(l.timestamp).toLocaleTimeString('pt-BR')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
