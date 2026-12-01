import React, { useState } from 'react';
import { ExternalLink, FileUp, GitCompare, ShieldAlert } from 'lucide-react';
import * as turf from '@turf/turf';
import { NINE_STATES_LAND_INVENTORY } from '../../shared/dataSources.ts';
import type {
  MultidimensionalLandClassification,
  SpatialAssociation,
} from '../../shared/types.ts';
import { usePlatform } from '../context/PlatformContext.tsx';
import { parseAuthorizedVectorFile } from '../utils/geoImport.ts';
import { EvidencePanel } from '../components/methodology/EvidencePanel.tsx';
import { InfoTooltip } from '../components/methodology/InfoTooltip.tsx';
import { LegalReference } from '../components/methodology/LegalReference.tsx';

export const LandIntelligencePage: React.FC = () => {
  const { userRole, setUserRole, importedParcels, refreshParcels, refreshHealth, selectedProtectedArea } = usePlatform();

  const [importType, setImportType] = useState<'CAR' | 'SIGEF' | 'SNCI' | 'CNFP' | 'GLEBA'>('CAR');
  const [cadastralStatus, setCadastralStatus] = useState('Ativo');
  const [fetchingOfficial, setFetchingOfficial] = useState(false);
  const [parcelAId, setParcelAId] = useState('');
  const [parcelBId, setParcelBId] = useState('');
  const [matchResult, setMatchResult] = useState<{
    association: SpatialAssociation;
    classification: MultidimensionalLandClassification;
  } | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  // ONR Level B Document Form
  const [docTitle, setDocTitle] = useState('');
  const [cnm, setCnm] = useState('');
  const [matriculaNumber, setMatriculaNumber] = useState('');
  const [serventia, setServentia] = useState('');
  const [cns, setCns] = useState('');
  const [extractedSummary, setExtractedSummary] = useState('');
  const [reviewedByHuman, setReviewedByHuman] = useState(false);
  const [checklist, setChecklist] = useState({
    serventiaIdentificada: false,
    matriculaOuTranscricao: false,
    certidaoAtualizada: false,
    titularidadeRegistral: false,
    origemTitulo: false,
    cadeiaDominial: false,
    onusEAverbacoes: false,
    compatibilidadePerimetro: false,
    destinacaoPublicaVerificada: false,
    restricoesAmbientais: false,
  });
  const [savedDocMsg, setSavedDocMsg] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrMsg(null);
    setStatusMsg(null);
    try {
      const parsed = await parseAuthorizedVectorFile(file);
      const first = parsed.features[0];
      const props = (first.properties ?? {}) as Record<string, unknown>;
      const code = String(props.cod_imovel ?? props.parcela_co ?? props.codigo ?? file.name);

      const res = await fetch('/api/land/parcels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-unkarya-role': userRole },
        body: JSON.stringify({
          sourceType: importType,
          originalCode: code,
          name: String(props.nome ?? props.name ?? file.name),
          cadastralStatus: importType === 'CAR' ? cadastralStatus : undefined,
          feature: first,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setErrMsg(d.error ?? 'Erro ao registrar parcela.');
        return;
      }
      await refreshParcels();
      await refreshHealth();
      setStatusMsg(`Arquivo ${parsed.fileName} importado como ${importType} (${parsed.totalAreaHa.toLocaleString('pt-BR')} ha).`);
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Erro ao processar arquivo.');
    } finally {
      e.target.value = '';
    }
  };

  const handleLoadSyntheticTestPair = async () => {
    setErrMsg(null);
    // Explicitly labeled synthetic test geometries (not real properties) strictly for exercising FUND-MATCH-001
    const polyA = turf.polygon([[
      [-54.15, -2.05],
      [-54.15, -2.01],
      [-54.10, -2.01],
      [-54.10, -2.05],
      [-54.15, -2.05],
    ]]);
    const polyB = turf.polygon([[
      [-54.14, -2.045],
      [-54.14, -2.005],
      [-54.095, -2.005],
      [-54.095, -2.045],
      [-54.14, -2.045],
    ]]);

    const r1 = await fetch('/api/land/parcels', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-unkarya-role': userRole },
      body: JSON.stringify({
        sourceType: 'CAR',
        originalCode: 'TESTE-SINTETICO-CAR-001',
        name: 'Geometria Sintética de Teste A (NÃO é imóvel real)',
        cadastralStatus: 'Ativo (teste)',
        feature: polyA,
      }),
    });
    const r2 = await fetch('/api/land/parcels', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-unkarya-role': userRole },
      body: JSON.stringify({
        sourceType: 'SIGEF',
        originalCode: 'TESTE-SINTETICO-SIGEF-001',
        name: 'Geometria Sintética de Teste B (NÃO é imóvel real)',
        feature: polyB,
      }),
    });
    const d1 = await r1.json();
    const d2 = await r2.json();
    await refreshParcels();
    await refreshHealth();
    if (d1.parcel?.id && d2.parcel?.id) {
      setParcelAId(d1.parcel.id);
      setParcelBId(d2.parcel.id);
    }
    setStatusMsg('Par geométrico sintético de teste carregado apenas para verificação do algoritmo FUND-MATCH-001.');
  };

  const handleFetchOfficialRegion = async (
    bbox: [number, number, number, number],
    uf: string | undefined,
    label: string
  ) => {
    setFetchingOfficial(true);
    setErrMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/land/fetch-official-bbox', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-unkarya-role': userRole },
        body: JSON.stringify({ bbox, uf, label }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrMsg(data.error ?? 'Erro ao buscar imóveis oficiais.');
        return;
      }
      await refreshParcels();
      await refreshHealth();
      setStatusMsg(
        `Dados reais carregados ao vivo (${label}): ${data.counts?.car ?? 0} imóveis CAR (SICAR WFS), ${data.counts?.sigef ?? 0} parcelas SIGEF (INCRA) e ${data.counts?.cnfp ?? 0} áreas SFB/CNFP.`
      );
    } catch {
      setErrMsg('Falha de conexão ao consultar SICAR WFS / PAMGIA.');
    } finally {
      setFetchingOfficial(false);
    }
  };

  const handleRunMatch = async () => {
    if (!parcelAId || !parcelBId) {
      setErrMsg('Selecione duas parcelas distintas para executar o cruzamento cadastral.');
      return;
    }
    setErrMsg(null);
    const res = await fetch('/api/land/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parcelAId, parcelBId }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrMsg(data.error ?? 'Erro no motor de cruzamento.');
      return;
    }
    setMatchResult(data);
  };

  const handleSaveRegistryDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedDocMsg(null);
    setErrMsg(null);
    const res = await fetch('/api/land/registry-evidence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-unkarya-role': userRole },
      body: JSON.stringify({
        parcelId: parcelAId || undefined,
        cnm: cnm || undefined,
        matriculaNumber: matriculaNumber || undefined,
        serventia: serventia || undefined,
        cns: cns || undefined,
        documentTitle: docTitle,
        extractedSummary: extractedSummary || undefined,
        reviewedByHuman,
        checklist,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrMsg(data.error ?? 'Erro ao registrar evidência documental.');
      return;
    }
    setSavedDocMsg(`Evidência registral ${data.evidence.id} registrada (${reviewedByHuman ? 'revisada por humano' : 'pendente de revisão humana'}).`);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Header */}
      <section className="border-b border-[#D6D3C9] pb-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs font-mono-tabular text-[#143D2B]">
            FUND-CAR-001 · FUND-SIGEF-001 · FUND-REG-001 · FUND-CLASS-001
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#525B56]">Perfil de acesso ativo:</span>
            <select
              aria-label="Selecionar perfil de acesso"
              value={userRole}
              onChange={(e) => setUserRole(e.target.value as typeof userRole)}
              className="border border-[#D6D3C9] bg-white px-2.5 py-1 text-xs font-medium"
            >
              <option value="publico">Público (camadas agregadas)</option>
              <option value="analista">Analista (dossiês e certidões)</option>
              <option value="administrador">Administrador (fontes e auditoria)</option>
            </select>
          </div>
        </div>

        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1A1F1C]">
          Inteligência Fundiária e Diligência Registral
        </h1>
        <p className="text-sm sm:text-base text-[#2C332F] max-w-3xl leading-relaxed">
          Sistema não binário de análise territorial que distingue declaração ambiental (CAR), certificação georreferenciada (SIGEF/SNCI), destinação pública e titularidade registral em matrícula.
        </p>

        <LegalReference referenceId="lei-12651-2012" />
      </section>

      {statusMsg && <div className="border border-[#143D2B] bg-white p-3.5 text-xs text-[#143D2B]">{statusMsg}</div>}
      {errMsg && <div className="border border-[#B91C1C] bg-white p-3.5 text-xs text-[#B91C1C]">{errMsg}</div>}

      {/* 1. Importer & Heterogeneous Matcher */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-white border border-[#D6D3C9] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-semibold text-[#1A1F1C]">
              Ingestão de perímetros oficiais
            </h2>
            <InfoTooltip methodologyId="FUND-CAR-001" />
          </div>
          <p className="text-xs text-[#525B56] leading-relaxed">
            Importe arquivos vetoriais oficiais baixados do SICAR, INCRA SIGEF/SNCI ou CNFP em formato GeoJSON, KML ou KMZ.
          </p>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-[#1A1F1C] mb-1">Origem / Tipo cadastral</label>
                <select
                  value={importType}
                  onChange={(e) => setImportType(e.target.value as typeof importType)}
                  className="w-full border border-[#D6D3C9] bg-[#F7F6F2] px-2.5 py-2"
                >
                  <option value="CAR">CAR (SICAR)</option>
                  <option value="SIGEF">SIGEF (INCRA)</option>
                  <option value="SNCI">SNCI (INCRA)</option>
                  <option value="CNFP">Florestas Públicas (CNFP)</option>
                  <option value="GLEBA">Gleba Pública</option>
                </select>
              </div>
              {importType === 'CAR' && (
                <div>
                  <label className="block font-medium text-[#1A1F1C] mb-1">Situação declarada no CAR</label>
                  <select
                    value={cadastralStatus}
                    onChange={(e) => setCadastralStatus(e.target.value)}
                    className="w-full border border-[#D6D3C9] bg-[#F7F6F2] px-2.5 py-2"
                  >
                    <option value="Ativo">Ativo</option>
                    <option value="Pendente">Pendente</option>
                    <option value="Cancelado">Cancelado</option>
                    <option value="Analisado">Analisado</option>
                  </select>
                </div>
              )}
            </div>

            <label className="flex items-center justify-center gap-2 border border-dashed border-[#143D2B] bg-[#F7F6F2] py-3 px-4 cursor-pointer hover:bg-[#ECEAE4] font-semibold text-[#143D2B]">
              <FileUp className="w-4 h-4" aria-hidden="true" />
              <span>Importar arquivo oficial (.geojson, .kml, .kmz)</span>
              <input type="file" accept=".geojson,.json,.kml,.kmz" onChange={(e) => void handleFileUpload(e)} className="sr-only" />
            </label>

            <div className="pt-3 border-t border-[#E4E2DA] space-y-2">
              <div className="font-semibold text-[#143D2B]">
                Busca direta ao vivo (SICAR CAR WFS + INCRA SIGEF + SFB, sem token)
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {selectedProtectedArea && (
                  <button
                    type="button"
                    disabled={fetchingOfficial}
                    onClick={() => {
                      const b = turf.bbox(selectedProtectedArea.feature) as [number, number, number, number];
                      void handleFetchOfficialRegion(b, selectedProtectedArea.uf, selectedProtectedArea.name);
                    }}
                    className="text-left px-3 py-2 border border-[#143D2B] bg-[#F7F6F2] hover:bg-[#ECEAE4] font-medium text-[#143D2B] disabled:opacity-50"
                  >
                    Carregar CAR + SIGEF no entorno de {selectedProtectedArea.name}
                  </button>
                )}
                <button
                  type="button"
                  disabled={fetchingOfficial}
                  onClick={() => void handleFetchOfficialRegion([-61.6, -11.0, -61.3, -10.7], 'RO', 'Entorno TI Sete de Setembro (RO)')}
                  className="text-left px-3 py-2 border border-[#D6D3C9] bg-[#F7F6F2] hover:border-[#143D2B] font-medium text-[#1A1F1C] disabled:opacity-50"
                >
                  {fetchingOfficial ? 'Consultando SICAR e SIGEF ao vivo...' : 'Buscar CAR + SIGEF reais: Entorno TI Sete de Setembro (RO)'}
                </button>
                <button
                  type="button"
                  disabled={fetchingOfficial}
                  onClick={() => void handleFetchOfficialRegion([-55.8, -6.2, -55.3, -5.7], 'PA', 'Entorno Flona do Jamanxim (PA)')}
                  className="text-left px-3 py-2 border border-[#D6D3C9] bg-[#F7F6F2] hover:border-[#143D2B] font-medium text-[#1A1F1C] disabled:opacity-50"
                >
                  Buscar CAR + SIGEF reais: Entorno Flona do Jamanxim (PA)
                </button>
              </div>
              <button
                type="button"
                onClick={() => void handleLoadSyntheticTestPair()}
                className="text-[11px] text-[#525B56] underline hover:text-[#143D2B]"
              >
                Carregar par sintético de teste (apenas demonstração do algoritmo)
              </button>
            </div>
          </div>

          {/* Imported list */}
          <div className="pt-3 border-t border-[#E4E2DA] space-y-2">
            <div className="text-xs font-semibold text-[#1A1F1C]">
              Parcelas carregadas na sessão ({importedParcels.length})
            </div>
            {importedParcels.length === 0 ? (
              <p className="text-xs text-[#525B56]">Nenhuma parcela importada nesta sessão.</p>
            ) : (
              <ul className="divide-y divide-[#E4E2DA] border border-[#E4E2DA] max-h-48 overflow-y-auto text-xs">
                {importedParcels.map((p) => (
                  <li key={p.id} className="p-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-[#1A1F1C] truncate">
                        {p.sourceType} · {p.originalCode}
                      </div>
                      <div className="text-[11px] text-[#525B56] truncate">{p.name ?? p.cadastralStatus ?? 'Sem descrição'}</div>
                    </div>
                    <div className="font-mono-tabular text-[11px] text-[#143D2B] shrink-0">
                      {p.computedAreaHa.toLocaleString('pt-BR')} ha
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Motor de Cruzamento FUND-MATCH-001 & Classificação FUND-CLASS-001 */}
        <div className="lg:col-span-7 bg-white border border-[#D6D3C9] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl font-semibold text-[#1A1F1C]">
              Cruzamento CAR × SIGEF × Registro (FUND-MATCH-001)
            </h2>
            <InfoTooltip methodologyId="FUND-MATCH-001" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-medium text-[#1A1F1C] mb-1">Registro A</label>
              <select
                value={parcelAId}
                onChange={(e) => setParcelAId(e.target.value)}
                className="w-full border border-[#D6D3C9] bg-[#F7F6F2] px-2.5 py-2"
              >
                <option value="">Selecionar parcela A...</option>
                {importedParcels.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.sourceType} — {p.originalCode} ({p.computedAreaHa} ha)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-[#1A1F1C] mb-1">Registro B</label>
              <select
                value={parcelBId}
                onChange={(e) => setParcelBId(e.target.value)}
                className="w-full border border-[#D6D3C9] bg-[#F7F6F2] px-2.5 py-2"
              >
                <option value="">Selecionar parcela B...</option>
                {importedParcels.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.sourceType} — {p.originalCode} ({p.computedAreaHa} ha)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleRunMatch()}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#143D2B] text-white text-xs font-semibold hover:bg-[#1E523B]"
          >
            <GitCompare className="w-4 h-4" aria-hidden="true" />
            <span>Executar cruzamento geométrico e classificação</span>
          </button>

          {matchResult && (
            <div className="space-y-5 pt-3 border-t border-[#E4E2DA]">
              {/* Association Metrics */}
              <div className="bg-[#F7F6F2] border border-[#D6D3C9] p-4 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#1A1F1C]">
                    Tipo de associação:{' '}
                    <span className="text-[#B45309]">
                      {matchResult.association.matchBasis === 'identificador_exato'
                        ? 'Identificador exato'
                        : 'Correspondência candidata (inferência geométrica)'}
                    </span>
                  </span>
                  <span className="font-mono-tabular text-[#143D2B]">
                    IoU = {matchResult.association.iou}
                  </span>
                </div>

                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#D6D3C9]">
                  <div>
                    <dt className="text-[#525B56]">Área comum</dt>
                    <dd className="font-mono-tabular font-semibold text-[#1A1F1C]">
                      {matchResult.association.commonAreaHa.toLocaleString('pt-BR')} ha
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#525B56]">Área divergente</dt>
                    <dd className="font-mono-tabular font-semibold text-[#1A1F1C]">
                      {matchResult.association.divergentAreaHa.toLocaleString('pt-BR')} ha
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#525B56]">% A coberto por B</dt>
                    <dd className="font-mono-tabular font-semibold text-[#1A1F1C]">
                      {matchResult.association.pctACoveredByB}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#525B56]">% B coberto por A</dt>
                    <dd className="font-mono-tabular font-semibold text-[#1A1F1C]">
                      {matchResult.association.pctBCoveredByA}%
                    </dd>
                  </div>
                </dl>

                <p className="text-[#2C332F] leading-relaxed">{matchResult.association.interpretationNote}</p>
              </div>

              {/* 6-Dimension Classification */}
              <div className="border border-[#D6D3C9] p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-[#1A1F1C]">
                    Classificação Fundiária Multidimensional (6 dimensões independentes)
                  </h3>
                  <InfoTooltip methodologyId="FUND-CLASS-001" />
                </div>

                <dl className="divide-y divide-[#E4E2DA]">
                  <div className="py-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="font-medium text-[#525B56]">Dimensão A — Evidência dominial</dt>
                    <dd className="sm:col-span-2 font-semibold text-[#1A1F1C]">
                      {matchResult.classification.dimensionA_dominial}
                    </dd>
                  </div>
                  <div className="py-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="font-medium text-[#525B56]">Dimensão B — Destinação territorial</dt>
                    <dd className="sm:col-span-2 text-[#1A1F1C]">
                      {matchResult.classification.dimensionB_destinacao}
                    </dd>
                  </div>
                  <div className="py-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="font-medium text-[#525B56]">Dimensão C — Cadastro ambiental</dt>
                    <dd className="sm:col-span-2 text-[#1A1F1C]">
                      {matchResult.classification.dimensionC_cadastroAmbiental}
                    </dd>
                  </div>
                  <div className="py-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="font-medium text-[#525B56]">Dimensão D — Certificação</dt>
                    <dd className="sm:col-span-2 text-[#1A1F1C]">
                      {matchResult.classification.dimensionD_certificacao}
                    </dd>
                  </div>
                  <div className="py-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="font-medium text-[#525B56]">Dimensão E — Registro imobiliário</dt>
                    <dd className="sm:col-span-2 text-[#1A1F1C]">
                      {matchResult.classification.dimensionE_registroImobiliario}
                    </dd>
                  </div>
                  <div className="py-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="font-medium text-[#525B56]">Dimensão F — Conflitos e pendências</dt>
                    <dd className="sm:col-span-2">
                      <ul className="list-disc pl-4 space-y-1 text-[#9A3412]">
                        {matchResult.classification.dimensionF_conflitosERestricoes.map((c, idx) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                </dl>

                <div className="pt-2 border-t border-[#E4E2DA] flex items-start gap-2 text-[11px] text-[#525B56]">
                  <ShieldAlert className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{matchResult.classification.legalNote}</span>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <EvidencePanel methodologyId="FUND-CAR-001" />
            <EvidencePanel methodologyId="FUND-SIGEF-001" />
          </div>
        </div>
      </section>

      {/* 2. ONR / SIG-RI 3-Level Integration & Registry Dossier Checklist */}
      <section className="bg-white border border-[#D6D3C9] p-6 sm:p-8 space-y-6">
        <div className="border-b border-[#E4E2DA] pb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono-tabular text-[#143D2B]">FUND-REG-001 · Normas CNJ / SREI / CNM</div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1A1F1C] mt-1">
              Registro Imobiliário — ONR, SIG-RI e Dossiê de Diligência
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            <a
              href="https://mapa.onr.org.br/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#D6D3C9] hover:border-[#143D2B] text-[#143D2B] font-medium"
            >
              <span>Nível A: Mapa do Registro (ONR)</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <a
              href="https://www.ridigital.org.br/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#D6D3C9] hover:border-[#143D2B] text-[#143D2B] font-medium"
            >
              <span>RI Digital Oficial</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>

        <p className="text-xs text-[#525B56] leading-relaxed">
          A ausência de uma matrícula no mapa público do ONR não significa inexistência de registro imobiliário. O Nível C (interoperabilidade automatizada) depende de credenciamento/convênio institucional (ACT nº 32/2025). Abaixo opera o <strong>Nível B — Importação documental legítima com revisão humana obrigatória</strong> (restrito a perfis Analista/Administrador).
        </p>

        <form onSubmit={(e) => void handleSaveRegistryDoc(e)} className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          <div className="lg:col-span-6 space-y-3">
            <h3 className="font-semibold text-[#1A1F1C]">Metadados da Certidão / Matrícula (Nível B)</h3>
            <input
              type="text"
              required
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="Identificação do documento (ex.: Certidão de Inteiro Teor — Matrícula XX)"
              className="w-full border border-[#D6D3C9] bg-[#F7F6F2] px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={cnm}
                onChange={(e) => setCnm(e.target.value)}
                placeholder="Código Nacional de Matrícula (CNM)"
                className="border border-[#D6D3C9] bg-[#F7F6F2] px-3 py-2 font-mono-tabular"
              />
              <input
                type="text"
                value={matriculaNumber}
                onChange={(e) => setMatriculaNumber(e.target.value)}
                placeholder="Número da Matrícula / Transcrição"
                className="border border-[#D6D3C9] bg-[#F7F6F2] px-3 py-2 font-mono-tabular"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={serventia}
                onChange={(e) => setServentia(e.target.value)}
                placeholder="Serventia Registral (Comarca / UF)"
                className="border border-[#D6D3C9] bg-[#F7F6F2] px-3 py-2"
              />
              <input
                type="text"
                value={cns}
                onChange={(e) => setCns(e.target.value)}
                placeholder="CNS da Serventia"
                className="border border-[#D6D3C9] bg-[#F7F6F2] px-3 py-2 font-mono-tabular"
              />
            </div>
            <textarea
              rows={3}
              value={extractedSummary}
              onChange={(e) => setExtractedSummary(e.target.value)}
              placeholder="Síntese técnica verificada da cadeia dominial, ônus ou averbações (evite inserir dados pessoais desnecessários — LGPD)"
              className="w-full border border-[#D6D3C9] bg-[#F7F6F2] px-3 py-2"
            />
            <label className="flex items-start gap-2 cursor-pointer text-[#1A1F1C]">
              <input
                type="checkbox"
                checked={reviewedByHuman}
                onChange={(e) => setReviewedByHuman(e.target.checked)}
                className="accent-[#143D2B] mt-0.5"
              />
              <span>
                Confirmo revisão humana integral das informações extraídas da certidão (obrigatório antes de vincular evidência registral).
              </span>
            </label>
          </div>

          <div className="lg:col-span-6 space-y-3">
            <h3 className="font-semibold text-[#1A1F1C]">Checklist de Verificação Registral e Fundiária</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-[#F7F6F2] border border-[#D6D3C9] p-3.5">
              {(
                [
                  ['serventiaIdentificada', 'Identificação da serventia'],
                  ['matriculaOuTranscricao', 'Matrícula ou transcrição'],
                  ['certidaoAtualizada', 'Certidão atualizada'],
                  ['titularidadeRegistral', 'Titularidade registral'],
                  ['origemTitulo', 'Origem do título'],
                  ['cadeiaDominial', 'Cadeia dominial verificada'],
                  ['onusEAverbacoes', 'Ônus e averbações'],
                  ['compatibilidadePerimetro', 'Compatibilidade perímetro × SIGEF'],
                  ['destinacaoPublicaVerificada', 'Ausência de destinação pública'],
                  ['restricoesAmbientais', 'Restrições ambientais verificadas'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checklist[key]}
                    onChange={(e) => setChecklist((prev) => ({ ...prev, [key]: e.target.checked }))}
                    className="accent-[#143D2B]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-[11px] text-[#525B56]">
                Este dossiê não substitui parecer jurídico definitivo.
              </span>
              <button
                type="submit"
                className="px-4 py-2 bg-[#143D2B] text-white font-semibold hover:bg-[#1E523B]"
              >
                Registrar evidência documental (Nível B)
              </button>
            </div>
            {savedDocMsg && <div className="text-xs text-[#143D2B] font-medium">{savedDocMsg}</div>}
          </div>
        </form>
      </section>

      {/* 3. Nine States Inventory (Section 21) */}
      <section className="space-y-4">
        <div>
          <div className="text-xs font-mono-tabular text-[#143D2B]">Terras Públicas e Heterogeneidade Estadual</div>
          <h2 className="font-editorial text-2xl font-semibold text-[#1A1F1C] mt-1">
            Inventário Fundiário dos Nove Estados da Amazônia Legal
          </h2>
          <p className="text-xs text-[#525B56] mt-1">
            O CNFP não constitui inventário exaustivo de todas as terras públicas. Lacunas estaduais são preservadas sem preenchimento artificial.
          </p>
        </div>

        <div className="overflow-x-auto bg-white border border-[#D6D3C9]">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#ECEAE4] border-b border-[#D6D3C9] text-[#1A1F1C]">
              <tr>
                <th className="py-3 px-4 font-semibold">UF</th>
                <th className="py-3 px-4 font-semibold">Órgão Estadual de Terras</th>
                <th className="py-3 px-4 font-semibold">Disponibilidade CAR / SIGEF</th>
                <th className="py-3 px-4 font-semibold">Lacunas e Divergências Documentadas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E2DA]">
              {NINE_STATES_LAND_INVENTORY.map((row) => (
                <tr key={row.uf} className="align-top">
                  <td className="py-3 px-4 font-mono-tabular font-semibold text-[#143D2B] whitespace-nowrap">
                    {row.uf} · {row.stateName}
                  </td>
                  <td className="py-3 px-4 text-[#1A1F1C]">{row.stateLandInstitute}</td>
                  <td className="py-3 px-4 text-[#2C332F] space-y-1">
                    <div>{row.sicarAvailability}</div>
                    <div className="text-[#525B56]">{row.sigefCoverageNote}</div>
                  </td>
                  <td className="py-3 px-4 text-[#525B56]">{row.knownGaps}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
