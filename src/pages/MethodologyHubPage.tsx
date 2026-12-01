import React, { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import {
  GLOSSARY_TERMS,
  LEGAL_REFERENCES,
  METHODOLOGY_DEFINITIONS,
  METHODOLOGY_VERSION,
  MINUTA_CHAPTERS,
} from '../../shared/methodology.ts';
import { usePlatform, type AppRoute } from '../context/PlatformContext.tsx';
import { downloadMinutaTecnicaPdf } from '../utils/pdfExport.ts';
import { LegalReference } from '../components/methodology/LegalReference.tsx';

const METHODOLOGY_SUBROUTES: { label: string; route: AppRoute; filterChapters?: number[] }[] = [
  { label: 'Minuta integral (12 capítulos)', route: '/metodologia' },
  { label: 'Fundiária e registral', route: '/metodologia/fundiaria', filterChapters: [3, 7] },
  { label: 'Monitoramento ambiental', route: '/metodologia/ambiental', filterChapters: [6] },
  { label: 'Geoespacial e hidrografia', route: '/metodologia/geoespacial', filterChapters: [5, 9] },
  { label: 'Indicadores e conservação', route: '/metodologia/indicadores', filterChapters: [8] },
  { label: 'Inteligência artificial', route: '/metodologia/inteligencia-artificial', filterChapters: [10, 11] },
];

export const MethodologyHubPage: React.FC = () => {
  const { route, navigate } = usePlatform();
  const [glossaryFilter, setGlossaryFilter] = useState('');

  const activeSub = METHODOLOGY_SUBROUTES.find((s) => s.route === route);
  const visibleChapters = useMemo(() => {
    if (activeSub?.filterChapters) {
      return MINUTA_CHAPTERS.filter((c) => activeSub.filterChapters!.includes(c.number));
    }
    return MINUTA_CHAPTERS;
  }, [activeSub]);

  // Glossary Route
  if (route === '/glossario') {
    const filtered = GLOSSARY_TERMS.filter(
      (g) =>
        g.term.toLowerCase().includes(glossaryFilter.toLowerCase()) ||
        g.definition.toLowerCase().includes(glossaryFilter.toLowerCase())
    );
    return (
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 py-12 space-y-8">
        <header className="border-b border-[#D6D3C9] pb-6 space-y-3">
          <div className="text-xs font-mono-tabular text-[#143D2B]">
            Glossário Técnico Controlado · v{METHODOLOGY_VERSION.version}
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1A1F1C]">
            Conceitos Jurídicos, Fundiários e Geoespaciais
          </h1>
          <div className="relative max-w-md pt-2">
            <Search className="w-4 h-4 text-[#525B56] absolute left-3 top-5" aria-hidden="true" />
            <input
              type="text"
              value={glossaryFilter}
              onChange={(e) => setGlossaryFilter(e.target.value)}
              placeholder="Filtrar termo ou conceito..."
              className="w-full border border-[#D6D3C9] bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-[#143D2B]"
            />
          </div>
        </header>

        <dl className="bg-white border border-[#D6D3C9] divide-y divide-[#E4E2DA]">
          {filtered.map((item) => (
            <div key={item.id} id={item.id} className="p-6 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <dt className="font-editorial text-xl font-semibold text-[#1A1F1C]">{item.term}</dt>
                <span className="text-xs text-[#525B56]">
                  {item.category}
                  {item.legalOrMethodRef ? ` · ${item.legalOrMethodRef}` : ''}
                </span>
              </div>
              <dd className="text-sm text-[#2C332F] leading-relaxed max-w-3xl">{item.definition}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  }

  // Changelog Route
  if (route === '/historico-de-versoes') {
    return (
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-12 space-y-8">
        <header className="border-b border-[#D6D3C9] pb-6 space-y-2">
          <div className="text-xs font-mono-tabular text-[#143D2B]">Governança Metodológica</div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1A1F1C]">
            Histórico de Versões e Estado de Implementação
          </h1>
        </header>

        <article className="bg-white border border-[#D6D3C9] p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E4E2DA]">
            <h2 className="font-editorial text-2xl font-semibold text-[#1A1F1C]">
              Versão {METHODOLOGY_VERSION.version}
            </h2>
            <span className="font-mono-tabular text-xs text-[#525B56]">{METHODOLOGY_VERSION.publishedAt}</span>
          </div>
          <p className="text-sm text-[#2C332F] leading-relaxed">
            <strong>Status:</strong> {METHODOLOGY_VERSION.status}. Esta edição distingue expressamente módulos operacionais verificados, hipóteses experimentais e integrações pendentes de credenciais ou convênio institucional.
          </p>
          <div className="overflow-x-auto border border-[#E4E2DA]">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F7F6F2] border-b border-[#D6D3C9] text-[#525B56]">
                <tr>
                  <th className="py-2.5 px-3">Identificador</th>
                  <th className="py-2.5 px-3">Regra / Módulo</th>
                  <th className="py-2.5 px-3">Estágio real</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DA]">
                {Object.values(METHODOLOGY_DEFINITIONS).map((def) => (
                  <tr key={def.id}>
                    <td className="py-2.5 px-3 font-mono-tabular text-[#143D2B] font-semibold">{def.id}</td>
                    <td className="py-2.5 px-3 text-[#1A1F1C]">{def.title}</td>
                    <td className="py-2.5 px-3 font-medium text-[#525B56]">{def.stage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </div>
    );
  }

  // Editorial Technical Note (Minuta Técnica)
  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Sub-navigation & Metadata Header */}
      <div className="bg-white border border-[#D6D3C9] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E4E2DA]">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#525B56]">
            <span>Autoria institucional: Unkarya</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">v{METHODOLOGY_VERSION.version}</span>
            <span aria-hidden="true">·</span>
            <span>Publicação: {METHODOLOGY_VERSION.publishedAt}</span>
            <span aria-hidden="true">·</span>
            <span>Revisão: {METHODOLOGY_VERSION.revisedAt}</span>
          </div>
          <button
            type="button"
            onClick={downloadMinutaTecnicaPdf}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#143D2B] text-white text-xs font-semibold hover:bg-[#1E523B]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Baixar documento completo (PDF)</span>
          </button>
        </div>

        <div className="space-y-3 max-w-4xl">
          <div className="text-xs font-semibold text-[#9A3412]">{METHODOLOGY_VERSION.status}</div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1A1F1C] leading-tight">
            Inteligência territorial na Amazônia Legal: fundamentos, metodologia e arquitetura de análise socioambiental e fundiária
          </h1>
          <div className="bg-[#F7F6F2] border border-[#E4E2DA] p-3.5 text-xs text-[#2C332F]">
            <span className="font-semibold text-[#1A1F1C]">Forma sugerida de citação: </span>
            {METHODOLOGY_VERSION.citationSuggested}
          </div>
        </div>

        <nav className="flex flex-wrap gap-2 pt-2 border-t border-[#E4E2DA]" aria-label="Seções metodológicas">
          {METHODOLOGY_SUBROUTES.map((sub) => (
            <button
              key={sub.route}
              type="button"
              onClick={() => navigate(sub.route)}
              className={`px-3 py-1.5 text-xs font-medium border transition-colors ${
                route === sub.route
                  ? 'bg-[#143D2B] text-white border-[#143D2B]'
                  : 'bg-[#F7F6F2] text-[#1A1F1C] border-[#D6D3C9] hover:border-[#143D2B]'
              }`}
            >
              {sub.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Editorial Reading Canvas: Sticky TOC + Scientific Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-20 bg-white border border-[#D6D3C9] p-5 space-y-4">
          <div className="text-xs font-semibold text-[#143D2B] pb-2 border-b border-[#E4E2DA]">
            Sumário navegável
          </div>
          <ol className="space-y-2 text-xs">
            {MINUTA_CHAPTERS.map((ch) => (
              <li key={ch.id}>
                <button
                  type="button"
                  onClick={() => navigate('/metodologia', ch.id)}
                  className="text-left text-[#2C332F] hover:text-[#143D2B] hover:underline leading-snug"
                >
                  <span className="font-mono-tabular text-[#525B56] mr-1.5">
                    {String(ch.number).padStart(2, '0')}.
                  </span>
                  {ch.title}
                </button>
              </li>
            ))}
          </ol>
          <div className="pt-3 border-t border-[#E4E2DA] space-y-1.5 text-xs">
            <button
              type="button"
              onClick={() => navigate('/fontes')}
              className="block text-[#143D2B] font-medium hover:underline"
            >
              Catálogo de fontes de dados →
            </button>
            <button
              type="button"
              onClick={() => navigate('/glossario')}
              className="block text-[#143D2B] font-medium hover:underline"
            >
              Glossário técnico →
            </button>
            <button
              type="button"
              onClick={() => navigate('/historico-de-versoes')}
              className="block text-[#143D2B] font-medium hover:underline"
            >
              Histórico e status de validação →
            </button>
          </div>
        </aside>

        <div className="lg:col-span-9 bg-white border border-[#D6D3C9] p-6 sm:p-10 space-y-12">
          {visibleChapters.map((ch) => (
            <article key={ch.id} id={ch.id} className="space-y-5 pb-10 border-b border-[#E4E2DA] last:border-b-0">
              <header className="space-y-2">
                <div className="text-xs font-mono-tabular text-[#525B56]">
                  Capítulo {ch.number} · {ch.implementationNote}
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1A1F1C]">
                  {ch.title}
                </h2>
                <p className="font-editorial italic text-base text-[#525B56]">{ch.subtitle}</p>
              </header>

              <div className="space-y-6 max-w-[68ch] prose-scientific">
                {ch.sections.map((sec) => (
                  <section key={sec.heading} className="space-y-3">
                    <h3 className="font-sans text-base font-semibold text-[#143D2B]">{sec.heading}</h3>
                    {sec.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </section>
                ))}
              </div>
            </article>
          ))}

          {/* Audited Legal References Section */}
          <section id="referencias-juridicas" className="space-y-4 pt-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#1A1F1C]">
              Referências Normativas e Jurídicas Auditadas
            </h2>
            <div className="space-y-3">
              {LEGAL_REFERENCES.map((ref) => (
                <LegalReference key={ref.id} referenceId={ref.id} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
