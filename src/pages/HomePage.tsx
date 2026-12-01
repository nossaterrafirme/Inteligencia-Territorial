import React from 'react';
import { ArrowRight, BookOpen, Compass, Download, Layers, Scale } from 'lucide-react';
import { METHODOLOGY_VERSION } from '../../shared/methodology.ts';
import { usePlatform } from '../context/PlatformContext.tsx';
import { downloadMinutaTecnicaPdf } from '../utils/pdfExport.ts';

export const HomePage: React.FC = () => {
  const { navigate, health, sources } = usePlatform();

  const operationalSources = sources.filter((s) => s.operationalStatus === 'Operacional e verificada');
  const totalSources = health?.dynamicMetrics.totalCatalogedSources ?? sources.length;
  const operationalCount = health?.dynamicMetrics.operationalSourcesCount ?? operationalSources.length;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 lg:py-16 space-y-16">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch border-b border-[#D6D3C9] pb-14">
        <div className="lg:col-span-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#525B56]">
              <span>Unkarya</span>
              <span aria-hidden="true">·</span>
              <span>Amazônia Legal Brasileira</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">Minuta técnica v{METHODOLOGY_VERSION.version}</span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#1A1F1C] leading-[1.12] max-w-3xl [text-wrap:balance]">
              Compreender o território para transformar sua conservação.
            </h1>

            <p className="text-base sm:text-lg text-[#2C332F] leading-relaxed max-w-2xl">
              Explore as relações entre áreas protegidas, pressões ambientais, estrutura fundiária e transformações territoriais na Amazônia Legal brasileira.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/explorar')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#143D2B] text-[#F7F6F2] hover:bg-[#1E523B] transition-colors whitespace-nowrap"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Explorar o mapa</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/explorar', 'analise-protegida')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-white border border-[#143D2B] text-[#143D2B] hover:bg-[#ECEAE4] transition-colors whitespace-nowrap"
            >
              <span>Analisar uma área protegida</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/fundiaria')}
              className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium bg-white border border-[#D6D3C9] text-[#1A1F1C] hover:border-[#143D2B] transition-colors whitespace-nowrap"
            >
              <Scale className="w-4 h-4 text-[#143D2B]" aria-hidden="true" />
              <span>Consultar a situação fundiária</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/metodologia')}
              className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-[#143D2B] hover:underline whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Conhecer a metodologia</span>
            </button>
          </div>
        </div>

        {/* Institutional Scope & Real Operational State Box */}
        <aside className="lg:col-span-4 bg-white border border-[#D6D3C9] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="text-xs font-semibold text-[#143D2B]">Estado real da infraestrutura (v{METHODOLOGY_VERSION.version})</div>
            <p className="text-xs text-[#525B56] leading-relaxed">
              Contadores calculados dinamicamente a partir das fontes efetivamente verificadas no servidor, sem estimativas artificiais.
            </p>
            <dl className="divide-y divide-[#E4E2DA] border-t border-b border-[#E4E2DA] text-xs">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-[#525B56]">Fontes catalogadas</dt>
                <dd className="font-mono-tabular font-semibold text-[#1A1F1C]">{totalSources}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-[#525B56]">Fontes operacionais verificadas</dt>
                <dd className="font-mono-tabular font-semibold text-[#143D2B]">{operationalCount}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-[#525B56]">Parcelas importadas na sessão</dt>
                <dd className="font-mono-tabular font-semibold text-[#1A1F1C]">
                  {health?.dynamicMetrics.importedParcelsCount ?? 0}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-[#525B56]">Análises determinísticas executadas</dt>
                <dd className="font-mono-tabular font-semibold text-[#1A1F1C]">
                  {health?.dynamicMetrics.executedAnalysesCount ?? 0}
                </dd>
              </div>
            </dl>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="text-xs text-[#525B56]">
              Status científico: <span className="text-[#1A1F1C] font-medium">Minuta técnica em desenvolvimento</span>
            </div>
            <button
              type="button"
              onClick={downloadMinutaTecnicaPdf}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold border border-[#D6D3C9] bg-[#F7F6F2] hover:bg-[#ECEAE4] text-[#1A1F1C] transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#143D2B]" aria-hidden="true" />
              <span>Baixar Minuta Técnica (PDF)</span>
            </button>
          </div>
        </aside>
      </section>

      {/* Analytical Dimensions & Recorte Territorial */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-2">
          <div className="text-xs font-mono-tabular text-[#525B56]">01 · Propósito e recorte</div>
          <h2 className="font-editorial text-2xl font-semibold text-[#1A1F1C]">
            Amazônia Legal com rigor conceitual
          </h2>
          <p className="text-sm text-[#2C332F] leading-relaxed">
            A plataforma adota os limites político-administrativos oficiais do IBGE (AC, AM, AP, MT, PA, RO, RR, TO e oeste do MA), distinguindo expressamente Amazônia Legal de Bioma Amazônia, Bacia Amazônica e Pan-Amazônia.
          </p>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-mono-tabular text-[#525B56]">02 · Entorno e pressões</div>
          <h2 className="font-editorial text-2xl font-semibold text-[#1A1F1C]">
            Análise determinística de faixas
          </h2>
          <p className="text-sm text-[#2C332F] leading-relaxed">
            Avalia o interior de Terras Indígenas e Unidades de Conservação e compara com faixas geodésicas de entorno (0–1, 1–5, 5–10, 10–25 e 25–50 km), separando buffers analíticos de Zonas de Amortecimento legais e focos de calor de área queimada.
          </p>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-mono-tabular text-[#525B56]">03 · Governança fundiária</div>
          <h2 className="font-editorial text-2xl font-semibold text-[#1A1F1C]">
            Classificação em 6 dimensões
          </h2>
          <p className="text-sm text-[#2C332F] leading-relaxed">
            Separa domínio jurídico, destinação territorial, CAR autodeclarado (Lei nº 12.651/2012, art. 29, § 2º), certificação SIGEF/SNCI e evidência registral (ONR/CNM), evitando conclusões binárias ou automatizadas sobre legitimidade de domínio.
          </p>
        </div>
      </section>

      {/* Operational Sources Transparency Strip */}
      <section className="bg-white border border-[#D6D3C9] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E2DA] pb-4">
          <div>
            <div className="text-xs font-mono-tabular text-[#143D2B]">Transparência de integração</div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1A1F1C] mt-1">
              Fontes oficiais conectadas e requisitos externos
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/fontes')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#143D2B] hover:underline whitespace-nowrap"
          >
            <span>Ver catálogo completo ({totalSources} fontes)</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sources.slice(0, 6).map((src) => (
            <div key={src.id} className="border-t border-[#E4E2DA] pt-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#525B56]">
                <span className="font-mono-tabular">{src.institution.split('—')[0].trim()}</span>
                <span
                  className={`font-semibold ${
                    src.operationalStatus === 'Operacional e verificada'
                      ? 'text-[#143D2B]'
                      : src.operationalStatus === 'Indisponível'
                        ? 'text-[#B91C1C]'
                        : 'text-[#B45309]'
                  }`}
                >
                  {src.operationalStatus}
                </span>
              </div>
              <div className="text-sm font-semibold text-[#1A1F1C]">{src.officialName}</div>
              <p className="text-xs text-[#525B56] line-clamp-2">{src.limitations}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Editorial Minuta Callout */}
      <section className="border border-[#D6D3C9] bg-[#ECEAE4] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-mono-tabular text-[#143D2B]">Publicação institucional integral</div>
          <h2 className="font-editorial text-2xl font-semibold text-[#1A1F1C]">
            Inteligência territorial na Amazônia Legal: fundamentos, metodologia e arquitetura de análise socioambiental e fundiária
          </h2>
          <p className="text-sm text-[#2C332F]">
            Consulte os 12 capítulos da minuta técnica institucional diretamente no site, incluindo marco jurídico, fórmulas geodésicas, soberania de dados indígenas e glossário controlado.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/metodologia')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#143D2B] text-[#F7F6F2] hover:bg-[#1E523B] transition-colors whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ler minuta integral</span>
          </button>
          <button
            type="button"
            onClick={downloadMinutaTecnicaPdf}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-white border border-[#D6D3C9] text-[#1A1F1C] hover:border-[#143D2B] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download PDF</span>
          </button>
        </div>
      </section>
    </div>
  );
};
