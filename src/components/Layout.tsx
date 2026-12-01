import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { usePlatform, type AppRoute } from '../context/PlatformContext.tsx';
import { METHODOLOGY_VERSION } from '../../shared/methodology.ts';
import { AssistantPanel } from './AssistantPanel.tsx';
import { MethodologyDrawer } from './methodology/MethodologyDrawer.tsx';

const PRIMARY_NAV: { label: string; route: AppRoute; matchPrefix?: string }[] = [
  { label: 'Explorar', route: '/explorar' },
  { label: 'Monitoramento', route: '/monitoramento' },
  { label: 'Fundiária', route: '/fundiaria' },
  { label: 'Conservação', route: '/conservacao' },
  { label: 'Metodologia', route: '/metodologia', matchPrefix: '/metodologia' },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { route, navigate, setAssistantOpen } = usePlatform();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isMapView = route === '/explorar';

  const isNavActive = (item: (typeof PRIMARY_NAV)[number]) => {
    if (item.matchPrefix) return route.startsWith(item.matchPrefix);
    return route === item.route;
  };

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#F7F6F2] text-[#1A1F1C] ${
        isMapView ? 'lg:h-screen lg:overflow-hidden' : ''
      }`}
    >
      <header className="sticky top-0 z-30 shrink-0 bg-white border-b border-[#D6D3C9]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="font-editorial text-base sm:text-lg font-semibold tracking-tight text-[#143D2B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#143D2B]"
          >
            Unkarya | Inteligência Territorial
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#525B56]" aria-label="Navegação principal">
            {PRIMARY_NAV.map((item) => {
              const active = isNavActive(item);
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => navigate(item.route)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#143D2B] ${
                    active
                      ? 'border-[#143D2B] text-[#143D2B] font-semibold'
                      : 'border-transparent hover:text-[#1A1F1C] hover:border-[#D6D3C9]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA button + mobile menu toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="px-4 py-2 text-xs font-semibold bg-[#143D2B] text-[#F7F6F2] hover:bg-[#1E523B] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#143D2B]"
            >
              Assistente IA
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Abrir menu de navegação"
              className="lg:hidden p-2 text-[#1A1F1C] border border-[#D6D3C9]"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-[#E4E2DA] px-4 py-3 space-y-2">
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {PRIMARY_NAV.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => {
                    navigate(item.route);
                    setMobileMenuOpen(false);
                  }}
                  className={`text-sm font-medium whitespace-nowrap ${
                    isNavActive(item) ? 'text-[#143D2B] underline underline-offset-4' : 'text-[#525B56]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="pt-2 border-t border-[#E4E2DA] flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#525B56]">
              <button type="button" onClick={() => { navigate('/fontes'); setMobileMenuOpen(false); }}>Fontes de dados</button>
              <button type="button" onClick={() => { navigate('/relatorios'); setMobileMenuOpen(false); }}>Relatórios</button>
              <button type="button" onClick={() => { navigate('/glossario'); setMobileMenuOpen(false); }}>Glossário</button>
              <button type="button" onClick={() => { navigate('/sobre'); setMobileMenuOpen(false); }}>Sobre</button>
              <button type="button" onClick={() => { navigate('/admin'); setMobileMenuOpen(false); }}>Administração</button>
            </div>
          </div>
        )}
      </header>

      <main className={isMapView ? 'flex-1 flex flex-col min-h-0 lg:overflow-hidden' : 'flex-1'}>{children}</main>

      {!isMapView && (
        <footer className="border-t border-[#D6D3C9] bg-white mt-16">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row md:items-center justify-between gap-6 text-xs text-[#525B56]">
            <div className="space-y-1">
              <div className="font-semibold text-[#1A1F1C]">
                Unkarya | Inteligência Territorial · Amazônia Legal Brasileira
              </div>
              <div>
                Infraestrutura científica independente · Minuta técnica v{METHODOLOGY_VERSION.version} ({METHODOLOGY_VERSION.publishedAt})
              </div>
            </div>
            <nav className="flex flex-wrap items-center gap-x-5 gap-y-2" aria-label="Links institucionais">
              <button type="button" onClick={() => navigate('/fontes')} className="hover:text-[#143D2B] hover:underline whitespace-nowrap">
                Fontes de dados
              </button>
              <button type="button" onClick={() => navigate('/relatorios')} className="hover:text-[#143D2B] hover:underline whitespace-nowrap">
                Relatórios
              </button>
              <button type="button" onClick={() => navigate('/glossario')} className="hover:text-[#143D2B] hover:underline whitespace-nowrap">
                Glossário
              </button>
              <button type="button" onClick={() => navigate('/historico-de-versoes')} className="hover:text-[#143D2B] hover:underline whitespace-nowrap">
                Histórico metodológico
              </button>
              <button type="button" onClick={() => navigate('/sobre')} className="hover:text-[#143D2B] hover:underline whitespace-nowrap">
                Sobre a plataforma
              </button>
              <button type="button" onClick={() => navigate('/admin')} className="hover:text-[#143D2B] hover:underline whitespace-nowrap">
                Administração
              </button>
            </nav>
          </div>
        </footer>
      )}

      <MethodologyDrawer />
      <AssistantPanel />
    </div>
  );
};
