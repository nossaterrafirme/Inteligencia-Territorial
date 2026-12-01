import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AnalysisRun,
  DataSourceRecord,
  LandParcel,
  LanguageMode,
  ProtectedArea,
  UserRole,
} from '../../shared/types.ts';
import { INITIAL_DATA_SOURCES } from '../../shared/dataSources.ts';

export type AppRoute =
  | '/'
  | '/explorar'
  | '/monitoramento'
  | '/fundiaria'
  | '/conservacao'
  | '/metodologia'
  | '/metodologia/fundiaria'
  | '/metodologia/ambiental'
  | '/metodologia/geoespacial'
  | '/metodologia/indicadores'
  | '/metodologia/inteligencia-artificial'
  | '/fontes'
  | '/glossario'
  | '/historico-de-versoes'
  | '/relatorios'
  | '/sobre'
  | '/admin';

interface PlatformHealth {
  zeroConfigOperational?: boolean;
  assistantMode?: 'gemini-4-hydrogen' | 'deterministico-local';
  geminiConfigured: boolean;
  dynamicMetrics: {
    totalCatalogedSources: number;
    operationalSourcesCount: number;
    importedParcelsCount: number;
    executedAnalysesCount: number;
    monitoredTerritoriesCount: number;
  };
}

interface PlatformContextValue {
  route: AppRoute;
  navigate: (next: AppRoute, hash?: string) => void;
  languageMode: LanguageMode;
  setLanguageMode: (mode: LanguageMode) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  activeMethodologyId: string | null;
  openMethodologyDrawer: (id: string) => void;
  closeMethodologyDrawer: () => void;
  selectedProtectedArea: ProtectedArea | null;
  setSelectedProtectedArea: (pa: ProtectedArea | null) => void;
  latestAnalysisRun: AnalysisRun | null;
  setLatestAnalysisRun: (run: AnalysisRun | null) => void;
  sources: DataSourceRecord[];
  refreshSources: () => Promise<void>;
  probeSource: (id: string) => Promise<void>;
  importedParcels: LandParcel[];
  refreshParcels: () => Promise<void>;
  health: PlatformHealth | null;
  refreshHealth: () => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

const VALID_ROUTES = new Set<string>([
  '/',
  '/explorar',
  '/monitoramento',
  '/fundiaria',
  '/conservacao',
  '/metodologia',
  '/metodologia/fundiaria',
  '/metodologia/ambiental',
  '/metodologia/geoespacial',
  '/metodologia/indicadores',
  '/metodologia/inteligencia-artificial',
  '/fontes',
  '/glossario',
  '/historico-de-versoes',
  '/relatorios',
  '/sobre',
  '/admin',
]);

function normalizePath(pathname: string): AppRoute {
  return (VALID_ROUTES.has(pathname) ? pathname : '/') as AppRoute;
}

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<AppRoute>(() => normalizePath(window.location.pathname));
  const [languageMode, setLanguageMode] = useState<LanguageMode>('introdutoria');
  const [userRole, setUserRole] = useState<UserRole>('analista');
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [activeMethodologyId, setActiveMethodologyId] = useState<string | null>(null);
  const [selectedProtectedArea, setSelectedProtectedArea] = useState<ProtectedArea | null>(null);
  const [latestAnalysisRun, setLatestAnalysisRun] = useState<AnalysisRun | null>(null);
  const [sources, setSources] = useState<DataSourceRecord[]>(INITIAL_DATA_SOURCES);
  const [importedParcels, setImportedParcels] = useState<LandParcel[]>([]);
  const [health, setHealth] = useState<PlatformHealth | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((next: AppRoute, hash?: string) => {
    const url = hash ? `${next}#${hash}` : next;
    window.history.pushState({}, '', url);
    setRoute(next);
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const refreshHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = await res.json();
        setHealth(data);
      }
    } catch {
      // Keep previous health state
    }
  }, []);

  const refreshSources = useCallback(async () => {
    try {
      const res = await fetch('/api/sources');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.sources)) setSources(data.sources);
      }
    } catch {
      // Keep fallback
    }
  }, []);

  const probeSource = useCallback(
    async (id: string) => {
      const res = await fetch(`/api/sources/${encodeURIComponent(id)}/probe`, {
        method: 'POST',
        headers: { 'x-unkarya-role': userRole },
      });
      if (res.ok) {
        await refreshSources();
        await refreshHealth();
      }
    },
    [userRole, refreshSources, refreshHealth]
  );

  const refreshParcels = useCallback(async () => {
    try {
      const res = await fetch('/api/land/parcels');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.parcels)) setImportedParcels(data.parcels);
      }
    } catch {
      // Ignore transient
    }
  }, []);

  useEffect(() => {
    void refreshHealth();
    void refreshSources();
    void refreshParcels();
  }, [refreshHealth, refreshSources, refreshParcels]);

  const openMethodologyDrawer = useCallback((id: string) => {
    setActiveMethodologyId(id);
  }, []);

  const closeMethodologyDrawer = useCallback(() => {
    setActiveMethodologyId(null);
  }, []);

  return (
    <PlatformContext.Provider
      value={{
        route,
        navigate,
        languageMode,
        setLanguageMode,
        userRole,
        setUserRole,
        assistantOpen,
        setAssistantOpen,
        activeMethodologyId,
        openMethodologyDrawer,
        closeMethodologyDrawer,
        selectedProtectedArea,
        setSelectedProtectedArea,
        latestAnalysisRun,
        setLatestAnalysisRun,
        sources,
        refreshSources,
        probeSource,
        importedParcels,
        refreshParcels,
        health,
        refreshHealth,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
};

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used inside PlatformProvider');
  return ctx;
}
