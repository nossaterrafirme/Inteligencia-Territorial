import React from 'react';
import { PlatformProvider, usePlatform } from './context/PlatformContext.tsx';
import { Layout } from './components/Layout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ExploreMapPage } from './pages/ExploreMapPage.tsx';
import { LandIntelligencePage } from './pages/LandIntelligencePage.tsx';
import { MonitoringPage } from './pages/MonitoringPage.tsx';
import { ConservationPage } from './pages/ConservationPage.tsx';
import { ReportsPage } from './pages/ReportsPage.tsx';
import { MethodologyHubPage } from './pages/MethodologyHubPage.tsx';
import { AboutPage, AdminPage, SourcesPage } from './pages/SourcesAndAdminPage.tsx';

const RouteView: React.FC = () => {
  const { route } = usePlatform();

  switch (route) {
    case '/':
      return <HomePage />;
    case '/explorar':
      return <ExploreMapPage />;
    case '/fundiaria':
      return <LandIntelligencePage />;
    case '/monitoramento':
      return <MonitoringPage />;
    case '/conservacao':
      return <ConservationPage />;
    case '/relatorios':
      return <ReportsPage />;
    case '/metodologia':
    case '/metodologia/fundiaria':
    case '/metodologia/ambiental':
    case '/metodologia/geoespacial':
    case '/metodologia/indicadores':
    case '/metodologia/inteligencia-artificial':
    case '/glossario':
    case '/historico-de-versoes':
      return <MethodologyHubPage />;
    case '/fontes':
      return <SourcesPage />;
    case '/sobre':
      return <AboutPage />;
    case '/admin':
      return <AdminPage />;
    default:
      return <HomePage />;
  }
};

export default function App() {
  return (
    <PlatformProvider>
      <Layout>
        <RouteView />
      </Layout>
    </PlatformProvider>
  );
}
