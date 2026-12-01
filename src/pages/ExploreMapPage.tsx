import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import * as turf from '@turf/turf';

if (typeof window !== 'undefined' && maplibreWorkerUrl) {
  maplibregl.setWorkerUrl(new URL(maplibreWorkerUrl, window.location.href).href);
}
import type { Feature, FeatureCollection, MultiPolygon, Point, Polygon } from 'geojson';
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Download,
  Eye,
  FileUp,
  Layers,
  MapPin,
  Pencil,
  Play,
  Ruler,
  Search,
} from 'lucide-react';
import { AMAZONIA_LEGAL_STATES } from '../../shared/dataSources.ts';
import { computeGeodesicAreaHa } from '../../shared/geospatialEngine.ts';
import type {
  AnalysisRun,
  ArchaeologicalAggregate,
  ProtectedArea,
} from '../../shared/types.ts';
import { usePlatform } from '../context/PlatformContext.tsx';
import { parseAuthorizedVectorFile } from '../utils/geoImport.ts';
import {
  downloadAnalysisCsv,
  downloadAnalysisGeoJson,
  downloadAnalysisReportPdf,
} from '../utils/pdfExport.ts';
import { AnalysisProvenance } from '../components/methodology/AnalysisProvenance.tsx';
import { DataStatus } from '../components/methodology/DataStatus.tsx';
import { EvidencePanel } from '../components/methodology/EvidencePanel.tsx';
import { InfoTooltip } from '../components/methodology/InfoTooltip.tsx';

type BasemapId = 'topo' | 'osm' | 'satellite';

const BASEMAPS: Record<BasemapId, { label: string; tiles: string[]; attribution: string }> = {
  topo: {
    label: 'Base Clara',
    tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}'],
    attribution: '© Esri, HERE, Garmin, OpenStreetMap contributors',
  },
  osm: {
    label: 'OpenStreetMap',
    tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
    attribution: '© OpenStreetMap contributors',
  },
  satellite: {
    label: 'Satélite (Esri)',
    tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
    attribution: '© Esri, Maxar, Earthstar Geographics',
  },
};

export const ExploreMapPage: React.FC = () => {
  const {
    userRole,
    selectedProtectedArea,
    setSelectedProtectedArea,
    latestAnalysisRun,
    setLatestAnalysisRun,
    importedParcels,
    refreshParcels,
    refreshHealth,
    navigate,
  } = usePlatform();

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(() => Boolean(selectedProtectedArea || latestAnalysisRun));
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapInitError, setMapInitError] = useState<string | null>(null);
  const [basemap, setBasemap] = useState<BasemapId>('topo');
  const [cursorCoords, setCursorCoords] = useState<{ lon: number; lat: number } | null>(null);

  // Layer visibility & opacity
  const [showStates, setShowStates] = useState(true);
  const [showTis, setShowTis] = useState(true);
  const [showUcs, setShowUcs] = useState(true);
  const [showFires, setShowFires] = useState(true);
  const [showProdes, setShowProdes] = useState(true);
  const [showCarLive, setShowCarLive] = useState(true);
  const [showAnmLive, setShowAnmLive] = useState(true);
  const [showEmbargosLive, setShowEmbargosLive] = useState(true);
  const [showImported, setShowImported] = useState(true);
  const [layerOpacity, setLayerOpacity] = useState(0.45);

  // Search & IBGE selectors
  const [searchQuery, setSearchQuery] = useState('');
  const [searchKind, setSearchKind] = useState<'all' | 'ti' | 'uc'>('all');
  const [searchResults, setSearchResults] = useState<ProtectedArea[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedUfCode, setSelectedUfCode] = useState<number>(15); // PA
  const [municipalities, setMunicipalities] = useState<{ id: number; nome: string; uf: string }[]>([]);
  const [selectedMuniId, setSelectedMuniId] = useState<string>('');
  const [coordInput, setCoordInput] = useState('');

  // Active target & geo data
  const [customTarget, setCustomTarget] = useState<{
    name: string;
    kind: string;
    uf?: string;
    areaHa: number;
    feature: Feature<Polygon | MultiPolygon>;
  } | null>(null);
  const [loadedAreas, setLoadedAreas] = useState<ProtectedArea[]>([]);
  const [statesFc, setStatesFc] = useState<FeatureCollection | null>(null);
  const [firesFc, setFiresFc] = useState<FeatureCollection<Point>>({ type: 'FeatureCollection', features: [] });
  const [firesMeta, setFiresMeta] = useState<{ fileName: string; count: number; available: boolean } | null>(null);
  const [archAggregate, setArchAggregate] = useState<ArchaeologicalAggregate | null>(null);

  // Buffer & Temporal configuration
  const [selectedDistances, setSelectedDistances] = useState<number[]>([1, 5, 10, 25]);
  const [customDistanceKm, setCustomDistanceKm] = useState<string>('');
  const [cumulativeMode, setCumulativeMode] = useState(false);
  const [yearFrom, setYearFrom] = useState(2019);
  const [yearTo, setYearTo] = useState(2025);
  const [temporalCompareSplit, setTemporalCompareSplit] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Interactive Measure / Draw tools
  const [toolMode, setToolMode] = useState<'select' | 'measure' | 'draw'>('select');
  const [sketchPoints, setSketchPoints] = useState<[number, number][]>([]);
  const [importType, setImportType] = useState<'CAR' | 'SIGEF' | 'SNCI' | 'CNFP' | 'IMPORTADO'>('CAR');

  // Refs for latest map event state
  const toolModeRef = useRef(toolMode);
  toolModeRef.current = toolMode;

  const activeTarget = useMemo(() => {
    if (customTarget) return customTarget;
    if (selectedProtectedArea) {
      return {
        name: selectedProtectedArea.name,
        kind: selectedProtectedArea.category,
        uf: selectedProtectedArea.uf,
        areaHa: selectedProtectedArea.areaHaComputed,
        feature: selectedProtectedArea.feature,
      };
    }
    return null;
  }, [customTarget, selectedProtectedArea]);

  // Initialize MapLibre GL JS
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    if (typeof window !== 'undefined' && maplibreWorkerUrl) {
      maplibregl.setWorkerUrl(new URL(maplibreWorkerUrl, window.location.href).href);
    }

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container,
        style: {
          version: 8,
          sources: {
            basemap: {
              type: 'raster',
              tiles: BASEMAPS.topo.tiles,
              tileSize: 256,
              attribution: BASEMAPS.topo.attribution,
            },
          },
          layers: [
            { id: 'bg-fallback', type: 'background', paint: { 'background-color': '#ECEAE4' } },
            { id: 'basemap-layer', type: 'raster', source: 'basemap' },
          ],
        },
        center: [-56.5, -6.5],
        zoom: 4.3,
      });
    } catch (err) {
      setMapInitError(
        err instanceof Error
          ? `Não foi possível inicializar o motor WebGL do mapa: ${err.message}`
          : 'Não foi possível inicializar o motor WebGL do mapa neste navegador.'
      );
      return;
    }

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');
    map.addControl(new maplibregl.ScaleControl({ maxWidth: 120, unit: 'metric' }), 'bottom-right');

    map.on('error', (ev) => {
      const msg = ev?.error?.message;
      if (msg && /worker|webgl|context/i.test(msg)) {
        setMapInitError(msg);
      }
    });

    const setupSourcesAndLayers = () => {
      if (map.getSource('states-src')) {
        setMapLoaded(true);
        return;
      }
      // Sources
      map.addSource('states-src', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('ti-src', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('uc-src', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('buffers-src', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('prodes-src', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('car-live-src', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('anm-live-src', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('embargos-live-src', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('fires-src', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('imported-src', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('active-target-src', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addSource('sketch-src', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });

      // Layers
      map.addLayer({
        id: 'states-fill',
        type: 'fill',
        source: 'states-src',
        paint: { 'fill-color': '#F7F6F2', 'fill-opacity': 0.22 },
      });
      map.addLayer({
        id: 'states-line',
        type: 'line',
        source: 'states-src',
        paint: { 'line-color': '#525B56', 'line-width': 1.2, 'line-dasharray': [3, 2] },
      });

      map.addLayer({
        id: 'buffers-fill',
        type: 'fill',
        source: 'buffers-src',
        paint: {
          'fill-color': ['case', ['==', ['get', 'bandId'], 'interior'], '#143D2B', '#2B5B44'],
          'fill-opacity': 0.14,
        },
      });
      map.addLayer({
        id: 'buffers-line',
        type: 'line',
        source: 'buffers-src',
        paint: { 'line-color': '#143D2B', 'line-width': 1.3, 'line-dasharray': [2, 2] },
      });

      map.addLayer({
        id: 'uc-fill',
        type: 'fill',
        source: 'uc-src',
        paint: { 'fill-color': '#1E523B', 'fill-opacity': 0.32 },
      });
      map.addLayer({
        id: 'uc-line',
        type: 'line',
        source: 'uc-src',
        paint: { 'line-color': '#143D2B', 'line-width': 1.5 },
      });

      map.addLayer({
        id: 'ti-fill',
        type: 'fill',
        source: 'ti-src',
        paint: { 'fill-color': '#8A6D3B', 'fill-opacity': 0.35 },
      });
      map.addLayer({
        id: 'ti-line',
        type: 'line',
        source: 'ti-src',
        paint: { 'line-color': '#6B5228', 'line-width': 1.6 },
      });

      map.addLayer({
        id: 'imported-fill',
        type: 'fill',
        source: 'imported-src',
        paint: { 'fill-color': '#1D4ED8', 'fill-opacity': 0.25 },
      });
      map.addLayer({
        id: 'imported-line',
        type: 'line',
        source: 'imported-src',
        paint: { 'line-color': '#1E40AF', 'line-width': 1.8 },
      });

      map.addLayer({
        id: 'prodes-fill',
        type: 'fill',
        source: 'prodes-src',
        paint: { 'fill-color': '#B91C1C', 'fill-opacity': 0.55 },
      });

      map.addLayer({
        id: 'car-live-line',
        type: 'line',
        source: 'car-live-src',
        paint: { 'line-color': '#2563EB', 'line-width': 1.2 },
      });

      map.addLayer({
        id: 'anm-live-line',
        type: 'line',
        source: 'anm-live-src',
        paint: { 'line-color': '#7C3AED', 'line-width': 1.4, 'line-dasharray': [2, 1] },
      });

      map.addLayer({
        id: 'embargos-live-fill',
        type: 'fill',
        source: 'embargos-live-src',
        paint: { 'fill-color': '#991B1B', 'fill-opacity': 0.35 },
      });

      map.addLayer({
        id: 'active-target-line',
        type: 'line',
        source: 'active-target-src',
        paint: { 'line-color': '#111827', 'line-width': 2.5 },
      });

      map.addLayer({
        id: 'fires-circle',
        type: 'circle',
        source: 'fires-src',
        paint: {
          'circle-radius': 4,
          'circle-color': '#D97706',
          'circle-stroke-color': '#7C2D12',
          'circle-stroke-width': 1,
          'circle-opacity': 0.88,
        },
      });

      map.addLayer({
        id: 'sketch-line',
        type: 'line',
        source: 'sketch-src',
        paint: { 'line-color': '#143D2B', 'line-width': 2.2 },
      });
      map.addLayer({
        id: 'sketch-points',
        type: 'circle',
        source: 'sketch-src',
        paint: { 'circle-radius': 4.5, 'circle-color': '#143D2B', 'circle-stroke-color': '#FFFFFF', 'circle-stroke-width': 1.5 },
      });

      // Fire click popup
      map.on('click', 'fires-circle', (e: maplibregl.MapLayerMouseEvent) => {
        if (toolModeRef.current !== 'select') return;
        const feat = e.features?.[0];
        if (!feat) return;
        const p = feat.properties ?? {};
        const popupEl = document.createElement('div');
        popupEl.className = 'text-xs p-1 space-y-1 text-[#1A1F1C]';
        const title = document.createElement('div');
        title.className = 'font-semibold text-[#9A3412]';
        title.textContent = 'Foco de calor (INPE Queimadas)';
        const line1 = document.createElement('div');
        line1.textContent = `${p.municipio ?? ''} / ${p.estado ?? ''} · Satélite: ${p.satelite ?? 'N/I'}`;
        const line2 = document.createElement('div');
        line2.textContent = `Data UTC: ${p.data_hora_gmt ?? 'N/I'} · FRP: ${p.frp ?? 'N/I'} MW`;
        const note = document.createElement('div');
        note.className = 'text-[11px] text-[#525B56] pt-1 border-t border-[#E4E2DA]';
        note.textContent = 'Anomalia térmica pontual; não equivale a área queimada.';
        popupEl.append(title, line1, line2, note);
        new maplibregl.Popup({ maxWidth: '280px' }).setLngLat(e.lngLat).setDOMContent(popupEl).addTo(map);
      });

      const handleProtectedPolygonClick = (kind: 'terra_indigena' | 'unidade_conservacao') =>
        (e: maplibregl.MapLayerMouseEvent) => {
          if (toolModeRef.current !== 'select') return;
          const feat = e.features?.[0];
          if (!feat || (feat.geometry.type !== 'Polygon' && feat.geometry.type !== 'MultiPolygon')) return;
          const props = (feat.properties ?? {}) as Record<string, unknown>;
          const polyFeature = {
            type: 'Feature',
            geometry: feat.geometry,
            properties: props,
          } as Feature<Polygon | MultiPolygon>;
          const areaHa = computeGeodesicAreaHa(polyFeature);
          const name = String(
            kind === 'terra_indigena'
              ? props.terrai_nom ?? props.name ?? 'Terra Indígena'
              : props.nome ?? props.name ?? 'Unidade de Conservação'
          );
          const pa: ProtectedArea = {
            id: String(props.id ?? props.terrai_cod ?? `${kind}-${name}`),
            kind,
            name,
            category:
              kind === 'terra_indigena'
                ? 'Terra Indígena'
                : String(props.categoria ?? 'Unidade de Conservação'),
            recognitionStage:
              kind === 'terra_indigena'
                ? String(props.fase_ti ?? 'Não informado')
                : String(props.grupo ?? 'Não informado'),
            jurisdiction:
              kind === 'terra_indigena'
                ? 'Federal'
                : String(props.esfera ?? 'Não informado'),
            managingAgency:
              kind === 'terra_indigena' ? 'FUNAI' : 'ICMBio / Órgão Gestor',
            uf: props.uf ? String(props.uf) : undefined,
            originalCode: String(props.terrai_cod ?? props.id ?? name),
            areaHaComputed: areaHa,
            sourceId: 'inpe-terrabrasilis-prodes',
            sourceName: 'INPE TerraBrasilis PRODES (WFS)',
            retrievedAt: new Date().toISOString(),
            feature: polyFeature,
          };
          setCustomTarget(null);
          setSelectedProtectedArea(pa);
          setLatestAnalysisRun(null);
          setErrorMessage(null);
          setStatusMessage(`Área selecionada no mapa: ${pa.name} (${areaHa.toLocaleString('pt-BR')} ha)`);
          setRightOpen(true);
        };

      map.on('click', 'ti-fill', handleProtectedPolygonClick('terra_indigena'));
      map.on('click', 'uc-fill', handleProtectedPolygonClick('unidade_conservacao'));

      map.on('click', 'imported-fill', (e: maplibregl.MapLayerMouseEvent) => {
        if (toolModeRef.current !== 'select') return;
        const feat = e.features?.[0];
        if (!feat || (feat.geometry.type !== 'Polygon' && feat.geometry.type !== 'MultiPolygon')) return;
        const props = (feat.properties ?? {}) as Record<string, unknown>;
        const polyFeature = {
          type: 'Feature',
          geometry: feat.geometry,
          properties: props,
        } as Feature<Polygon | MultiPolygon>;
        const areaHa = computeGeodesicAreaHa(polyFeature);
        const label = String(props.cod_imovel ?? props.parcela_co ?? props.name ?? 'Parcela importada');
        setSelectedProtectedArea(null);
        setLatestAnalysisRun(null);
        setCustomTarget({
          name: label,
          kind: 'Parcela importada',
          areaHa,
          feature: polyFeature,
        });
        setStatusMessage(`Parcela selecionada no mapa: ${label} (${areaHa.toLocaleString('pt-BR')} ha)`);
        setRightOpen(true);
      });

      for (const layerId of ['fires-circle', 'ti-fill', 'uc-fill', 'imported-fill']) {
        map.on('mouseenter', layerId, () => {
          if (toolModeRef.current === 'select') {
            map.getCanvas().style.cursor = 'pointer';
          }
        });
        map.on('mouseleave', layerId, () => {
          map.getCanvas().style.cursor = toolModeRef.current === 'select' ? '' : 'crosshair';
        });
      }
      setMapLoaded(true);
    };

    map.on('style.load', setupSourcesAndLayers);
    map.on('load', setupSourcesAndLayers);

    map.on('mousemove', (e: maplibregl.MapMouseEvent) => {
      setCursorCoords({ lon: Number(e.lngLat.lng.toFixed(4)), lat: Number(e.lngLat.lat.toFixed(4)) });
    });

    map.on('click', (e: maplibregl.MapMouseEvent) => {
      if (toolModeRef.current === 'measure' || toolModeRef.current === 'draw') {
        setSketchPoints((prev) => [...prev, [e.lngLat.lng, e.lngLat.lat]]);
      }
    });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            map.resize();
          })
        : null;
    resizeObserver?.observe(container);

    mapRef.current = map;
    return () => {
      resizeObserver?.disconnect();
      setMapLoaded(false);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Load initial IBGE States and INPE Daily Fires
  useEffect(() => {
    fetch('/api/geo/states')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.featureCollection) {
          setStatesFc(data.featureCollection);
        }
      })
      .catch(() => {});

    fetch('/api/geo/fires')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.featureCollection) {
          setFiresFc(data.featureCollection);
          setFiresMeta({
            fileName: data.fileName ?? 'INPE Diário',
            count: data.totalAmazoniaCount ?? data.featureCollection.features.length,
            available: Boolean(data.available),
          });
        }
      })
      .catch(() => {});
  }, []);

  // Sync initial IBGE states & INPE fires once map style is loaded
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    if (statesFc) {
      const src = map.getSource('states-src') as maplibregl.GeoJSONSource | undefined;
      if (src) src.setData(statesFc);
    }
    const firesSrc = map.getSource('fires-src') as maplibregl.GeoJSONSource | undefined;
    if (firesSrc) firesSrc.setData(firesFc);
  }, [mapLoaded, statesFc, firesFc]);

  // Load IBGE Municipalities when UF changes
  useEffect(() => {
    fetch(`/api/geo/municipalities/${selectedUfCode}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.municipalities)) {
          setMunicipalities(data.municipalities);
        }
      })
      .catch(() => {});
  }, [selectedUfCode]);

  // Update basemap tiles
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    const cfg = BASEMAPS[basemap];
    const src = map.getSource('basemap') as maplibregl.RasterTileSource | undefined;
    if (src && typeof src.setTiles === 'function') {
      src.setTiles(cfg.tiles);
    }
  }, [mapLoaded, basemap]);

  // Sync layer visibility & opacity
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    const setVis = (id: string, visible: boolean) => {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
    };
    setVis('states-fill', showStates);
    setVis('states-line', showStates);
    setVis('ti-fill', showTis);
    setVis('ti-line', showTis);
    setVis('uc-fill', showUcs);
    setVis('uc-line', showUcs);
    setVis('fires-circle', showFires);
    setVis('prodes-fill', showProdes);
    setVis('car-live-line', showCarLive);
    setVis('anm-live-line', showAnmLive);
    setVis('embargos-live-fill', showEmbargosLive);
    setVis('imported-fill', showImported);
    setVis('imported-line', showImported);

    if (map.getLayer('ti-fill')) map.setPaintProperty('ti-fill', 'fill-opacity', layerOpacity);
    if (map.getLayer('uc-fill')) map.setPaintProperty('uc-fill', 'fill-opacity', layerOpacity);
  }, [mapLoaded, showStates, showTis, showUcs, showFires, showProdes, showCarLive, showAnmLive, showEmbargosLive, showImported, layerOpacity]);

  // Sync loaded TIs/UCs & imported parcels to map sources
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    const allPa = [...loadedAreas];
    if (selectedProtectedArea && !allPa.some((a) => a.id === selectedProtectedArea.id)) {
      allPa.push(selectedProtectedArea);
    }

    const tiSrc = map.getSource('ti-src') as maplibregl.GeoJSONSource | undefined;
    const ucSrc = map.getSource('uc-src') as maplibregl.GeoJSONSource | undefined;
    if (tiSrc) {
      tiSrc.setData({
        type: 'FeatureCollection',
        features: allPa.filter((a) => a.kind === 'terra_indigena').map((a) => a.feature),
      });
    }
    if (ucSrc) {
      ucSrc.setData({
        type: 'FeatureCollection',
        features: allPa.filter((a) => a.kind === 'unidade_conservacao').map((a) => a.feature),
      });
    }

    const impSrc = map.getSource('imported-src') as maplibregl.GeoJSONSource | undefined;
    if (impSrc) {
      impSrc.setData({
        type: 'FeatureCollection',
        features: importedParcels.map((p) => p.feature),
      });
    }
  }, [mapLoaded, loadedAreas, selectedProtectedArea, importedParcels]);

  // Sync active target, buffers, PRODES & live CAR/ANM/Embargos to map
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    const targetSrc = map.getSource('active-target-src') as maplibregl.GeoJSONSource | undefined;
    if (targetSrc) {
      targetSrc.setData(
        activeTarget
          ? { type: 'FeatureCollection', features: [activeTarget.feature] }
          : { type: 'FeatureCollection', features: [] }
      );
    }

    const bufSrc = map.getSource('buffers-src') as maplibregl.GeoJSONSource | undefined;
    const prodesSrc = map.getSource('prodes-src') as maplibregl.GeoJSONSource | undefined;
    const carLiveSrc = map.getSource('car-live-src') as maplibregl.GeoJSONSource | undefined;
    const anmLiveSrc = map.getSource('anm-live-src') as maplibregl.GeoJSONSource | undefined;
    const embLiveSrc = map.getSource('embargos-live-src') as maplibregl.GeoJSONSource | undefined;

    if (bufSrc) {
      bufSrc.setData(latestAnalysisRun?.bufferFeatures ?? { type: 'FeatureCollection', features: [] });
    }
    if (prodesSrc) {
      prodesSrc.setData(latestAnalysisRun?.intersectedProdes ?? { type: 'FeatureCollection', features: [] });
    }
    if (carLiveSrc) {
      carLiveSrc.setData(latestAnalysisRun?.intersectedCar ?? { type: 'FeatureCollection', features: [] });
    }
    if (anmLiveSrc) {
      anmLiveSrc.setData(latestAnalysisRun?.intersectedAnm ?? { type: 'FeatureCollection', features: [] });
    }
    if (embLiveSrc) {
      embLiveSrc.setData(latestAnalysisRun?.intersectedEmbargos ?? { type: 'FeatureCollection', features: [] });
    }
  }, [mapLoaded, activeTarget, latestAnalysisRun]);

  // Sync sketch points to map
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    map.getCanvas().style.cursor = toolMode === 'select' ? '' : 'crosshair';
    const src = map.getSource('sketch-src') as maplibregl.GeoJSONSource | undefined;
    if (!src) return;

    const features: Feature[] = sketchPoints.map((pt) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: pt },
      properties: {},
    }));
    if (sketchPoints.length >= 2) {
      features.push({
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: toolMode === 'draw' && sketchPoints.length >= 3 ? [...sketchPoints, sketchPoints[0]] : sketchPoints,
        },
        properties: {},
      });
    }
    src.setData({ type: 'FeatureCollection', features });
  }, [mapLoaded, sketchPoints, toolMode]);

  const flyToFeature = useCallback((feature: Feature) => {
    const map = mapRef.current;
    if (!map) return;
    try {
      const [minLon, minLat, maxLon, maxLat] = turf.bbox(feature);
      map.fitBounds(
        [
          [minLon, minLat],
          [maxLon, maxLat],
        ],
        { padding: 55, duration: 800 }
      );
    } catch {
      // Ignore invalid bbox
    }
  }, []);

  const selectProtectedAreaForAnalysis = useCallback(
    (pa: ProtectedArea) => {
      setCustomTarget(null);
      setSelectedProtectedArea(pa);
      setLatestAnalysisRun(null);
      setErrorMessage(null);
      setStatusMessage(`Área selecionada: ${pa.name} (${pa.areaHaComputed.toLocaleString('pt-BR')} ha)`);
      setRightOpen(true);
      flyToFeature(pa.feature);
    },
    [setSelectedProtectedArea, setLatestAnalysisRun, flyToFeature]
  );

  const handleSearchProtectedAreas = async (overrideQuery?: string, overrideKind?: 'all' | 'ti' | 'uc') => {
    const q = (overrideQuery ?? searchQuery).trim();
    const k = overrideKind ?? searchKind;
    setSearching(true);
    setErrorMessage(null);
    try {
      const res = await fetch(
        `/api/geo/protected-areas/search?q=${encodeURIComponent(q)}&type=${k}&limit=10`
      );
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error ?? 'Erro ao buscar áreas protegidas.');
        return;
      }
      setSearchResults(data.items ?? []);
      if (Array.isArray(data.items) && data.items.length > 0 && overrideQuery) {
        selectProtectedAreaForAnalysis(data.items[0]);
      } else if (!data.items?.length) {
        setStatusMessage('Nenhuma área protegida encontrada no TerraBrasilis WFS para essa busca.');
      }
    } catch {
      setErrorMessage('Falha de rede ao consultar TerraBrasilis WFS.');
    } finally {
      setSearching(false);
    }
  };

  const handleLoadViewportAreas = async () => {
    const map = mapRef.current;
    if (!map) return;
    const b = map.getBounds();
    const bboxStr = `${b.getWest()},${b.getSouth()},${b.getEast()},${b.getNorth()}`;
    setSearching(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/geo/protected-areas/bbox?bbox=${encodeURIComponent(bboxStr)}&type=${searchKind}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.items)) {
        setLoadedAreas(data.items);
        setStatusMessage(`${data.items.length} áreas protegidas carregadas para a área visível.`);
      } else {
        setErrorMessage(data.error ?? 'Não foi possível carregar áreas do recorte visível.');
      }
    } catch {
      setErrorMessage('Erro ao consultar áreas visíveis.');
    } finally {
      setSearching(false);
    }
  };

  const handleSelectMunicipality = async (muniIdStr: string) => {
    setSelectedMuniId(muniIdStr);
    if (!muniIdStr) return;
    const muniId = Number(muniIdStr);
    const muniObj = municipalities.find((m) => m.id === muniId);
    setSearching(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/geo/municipality/${muniId}`);
      const data = await res.json();
      if (!res.ok || !data.feature) {
        setErrorMessage(data.error ?? 'Erro ao carregar malha municipal.');
        return;
      }
      setSelectedProtectedArea(null);
      setLatestAnalysisRun(null);
      setCustomTarget({
        name: `${muniObj?.nome ?? 'Município'} (${muniObj?.uf ?? ''})`,
        kind: 'Município (IBGE)',
        uf: muniObj?.uf,
        areaHa: data.areaHaComputed,
        feature: data.feature,
      });
      setRightOpen(true);
      flyToFeature(data.feature);
      setStatusMessage(`Município carregado via IBGE: ${muniObj?.nome} (${data.areaHaComputed.toLocaleString('pt-BR')} ha)`);
    } catch {
      setErrorMessage('Falha ao consultar malha municipal no IBGE.');
    } finally {
      setSearching(false);
    }
  };

  const handleSearchCoordinates = () => {
    const parts = coordInput.split(/[\s,;]+/).map(Number);
    if (parts.length !== 2 || parts.some((n) => !Number.isFinite(n))) {
      setErrorMessage('Informe latitude e longitude válidas em graus decimais (ex.: -10.91, -61.82).');
      return;
    }
    const [lat, lon] = parts;
    setErrorMessage(null);
    mapRef.current?.flyTo({ center: [lon, lat], zoom: 9.5, duration: 900 });
    setStatusMessage(`Mapa centralizado em ${lat.toFixed(4)}, ${lon.toFixed(4)}.`);
  };

  const handleRunDeterministicAnalysis = async () => {
    if (!activeTarget) return;
    const extraDist = Number(customDistanceKm);
    const distances =
      Number.isFinite(extraDist) && extraDist > 0 && extraDist <= 200
        ? Array.from(new Set([...selectedDistances, extraDist])).sort((a, b) => a - b)
        : selectedDistances;

    if (distances.length === 0) {
      setErrorMessage('Selecione ao menos uma faixa de buffer analítico.');
      return;
    }

    setAnalyzing(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/analysis/buffer-and-cross', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-unkarya-role': userRole,
        },
        body: JSON.stringify({
          territoryName: activeTarget.name,
          territoryKind: activeTarget.kind,
          uf: activeTarget.uf,
          distancesKm: distances,
          cumulativeMode,
          yearFrom,
          yearTo,
          feature: activeTarget.feature,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error ?? 'Falha ao executar análise geoespacial.');
        return;
      }
      const run = data.run as AnalysisRun;
      setLatestAnalysisRun(run);
      setRightOpen(true);
      setStatusMessage(`Análise ${run.runId} concluída (${run.bands.length} faixas calculadas).`);
      void refreshHealth();

      if (activeTarget.uf) {
        fetch(`/api/geo/archaeology/aggregate/${activeTarget.uf}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((agg) => setArchAggregate(agg))
          .catch(() => {});
      }
    } catch {
      setErrorMessage('Erro de conexão ao executar motor geoespacial.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    try {
      const parsed = await parseAuthorizedVectorFile(file);
      const first = parsed.features[0];
      const props = (first.properties ?? {}) as Record<string, unknown>;
      const code = String(
        props.cod_imovel ?? props.parcela_co ?? props.codigo ?? props.name ?? file.name
      );

      const res = await fetch('/api/land/parcels', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-unkarya-role': userRole,
        },
        body: JSON.stringify({
          sourceType: importType,
          originalCode: code,
          name: String(props.nome ?? props.name ?? file.name),
          cadastralStatus: props.ind_status ? String(props.ind_status) : undefined,
          feature: first,
        }),
      });
      if (res.ok) {
        await refreshParcels();
        await refreshHealth();
      }

      setSelectedProtectedArea(null);
      setLatestAnalysisRun(null);
      setCustomTarget({
        name: `Importado (${importType}): ${code}`,
        kind: `Polígono importado (${parsed.format})`,
        areaHa: computeGeodesicAreaHa(first),
        feature: first,
      });
      setRightOpen(true);
      flyToFeature(first);
      setStatusMessage(
        `${parsed.features.length} polígono(s) importado(s) de ${parsed.fileName} (${parsed.totalAreaHa.toLocaleString('pt-BR')} ha).`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao importar arquivo geoespacial.');
    } finally {
      e.target.value = '';
    }
  };

  const finalizeCustomPolygon = () => {
    if (sketchPoints.length < 3) {
      setErrorMessage('Clique em pelo menos 3 vértices no mapa para formar um polígono.');
      return;
    }
    const ring = [...sketchPoints, sketchPoints[0]];
    const poly = turf.polygon([ring]) as Feature<Polygon>;
    const areaHa = computeGeodesicAreaHa(poly);
    setSelectedProtectedArea(null);
    setLatestAnalysisRun(null);
    setCustomTarget({
      name: `Polígono personalizado (${areaHa.toLocaleString('pt-BR')} ha)`,
      kind: 'Polígono personalizado',
      areaHa,
      feature: poly,
    });
    setRightOpen(true);
    setToolMode('select');
    setSketchPoints([]);
    setStatusMessage('Polígono personalizado pronto para análise geoespacial.');
  };

  const measuredKm = useMemo(() => {
    if (sketchPoints.length < 2) return 0;
    try {
      return Number(turf.length(turf.lineString(sketchPoints), { units: 'kilometers' }).toFixed(2));
    } catch {
      return 0;
    }
  }, [sketchPoints]);

  const handleTrackSelected = async () => {
    if (!activeTarget) return;
    const bbox = turf.bbox(activeTarget.feature) as [number, number, number, number];
    await fetch('/api/monitoring/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: selectedProtectedArea?.id ?? `custom-${Date.now()}`,
        name: activeTarget.name,
        kind: activeTarget.kind,
        bbox,
      }),
    });
    setStatusMessage('Território adicionado ao monitoramento continuado.');
  };

  // Temporal split helper for PRODES series
  const temporalComparison = useMemo(() => {
    if (!latestAnalysisRun) return null;
    const mid = Math.floor((yearFrom + yearTo) / 2);
    const p1 = latestAnalysisRun.prodesYearlySeries
      .filter((r) => r.year <= mid)
      .reduce((s, r) => s + r.areaHa, 0);
    const p2 = latestAnalysisRun.prodesYearlySeries
      .filter((r) => r.year > mid)
      .reduce((s, r) => s + r.areaHa, 0);
    return {
      period1Label: `${yearFrom}–${mid}`,
      period1Ha: Number(p1.toFixed(2)),
      period2Label: `${mid + 1}–${yearTo}`,
      period2Ha: Number(p2.toFixed(2)),
    };
  }, [latestAnalysisRun, yearFrom, yearTo]);

  return (
    <div id="analise-protegida" className="relative flex-1 flex flex-col lg:flex-row lg:h-full lg:min-h-0 lg:overflow-hidden">
      {/* Left Collapsible Panel */}
      {leftOpen && (
        <aside className="order-2 lg:order-1 w-full lg:w-[320px] xl:w-[340px] shrink-0 bg-white border-t lg:border-t-0 lg:border-r border-[#D6D3C9] flex flex-col lg:h-full lg:min-h-0 overflow-y-auto z-10">
          <div className="px-4 py-3 border-b border-[#E4E2DA] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#143D2B]">
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>Território, camadas e buffers</span>
            </div>
            <button
              type="button"
              onClick={() => setLeftOpen(false)}
              aria-label="Recolher painel esquerdo"
              className="p-1 text-[#525B56] hover:text-[#1A1F1C]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-5 text-xs">
            {/* Quick Validation Case Studies (Section 50) */}
            <div className="space-y-2">
              <div className="font-semibold text-[#1A1F1C]">Recortes de validação (fontes oficiais ao vivo)</div>
              <div className="grid grid-cols-1 gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleSearchProtectedAreas('Sete de Setembro', 'ti')}
                  className="text-left px-3 py-2 border border-[#D6D3C9] bg-[#F7F6F2] hover:border-[#143D2B] font-medium text-[#1A1F1C] transition-colors"
                >
                  Terra Indígena Sete de Setembro (RO/MT)
                </button>
                <button
                  type="button"
                  onClick={() => void handleSearchProtectedAreas('Floresta Nacional do Jamanxim', 'uc')}
                  className="text-left px-3 py-2 border border-[#D6D3C9] bg-[#F7F6F2] hover:border-[#143D2B] font-medium text-[#1A1F1C] transition-colors"
                >
                  Floresta Nacional do Jamanxim (PA)
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setSelectedUfCode(15);
                    await handleSelectMunicipality('1504802');
                  }}
                  className="text-left px-3 py-2 border border-[#D6D3C9] bg-[#F7F6F2] hover:border-[#143D2B] font-medium text-[#1A1F1C] transition-colors"
                >
                  Município de Monte Alegre (PA · IBGE)
                </button>
              </div>
            </div>

            {/* Search Protected Area */}
            <div className="space-y-2 pt-3 border-t border-[#E4E2DA]">
              <label htmlFor="pa-search" className="block font-semibold text-[#1A1F1C]">
                Buscar Terra Indígena ou UC (INPE TerraBrasilis)
              </label>
              <div className="flex gap-1.5">
                <input
                  id="pa-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && void handleSearchProtectedAreas()}
                  placeholder="Ex.: Yanomami, Tapajós, Xingu..."
                  className="flex-1 border border-[#D6D3C9] px-2.5 py-1.5 bg-[#F7F6F2] text-xs focus:outline-none focus:border-[#143D2B]"
                />
                <button
                  type="button"
                  onClick={() => void handleSearchProtectedAreas()}
                  disabled={searching}
                  aria-label="Buscar área protegida"
                  className="px-3 py-1.5 bg-[#143D2B] text-white font-medium hover:bg-[#1E523B] disabled:opacity-50"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-1 bg-[#ECEAE4] p-1">
                {(['all', 'ti', 'uc'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSearchKind(k)}
                    className={`flex-1 py-1 text-[11px] font-medium transition-colors ${
                      searchKind === k ? 'bg-white text-[#143D2B]' : 'text-[#525B56]'
                    }`}
                  >
                    {k === 'all' ? 'Todas' : k === 'ti' ? 'TIs' : 'UCs'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => void handleLoadViewportAreas()}
                className="w-full py-1.5 border border-[#D6D3C9] text-[11px] font-medium text-[#143D2B] hover:bg-[#F7F6F2]"
              >
                Carregar TIs e UCs na área visível do mapa
              </button>

              {searchResults.length > 0 && (
                <div className="max-h-40 overflow-y-auto border border-[#D6D3C9] divide-y divide-[#E4E2DA]">
                  {searchResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectProtectedAreaForAnalysis(item)}
                      className="w-full text-left px-2.5 py-2 hover:bg-[#F7F6F2] transition-colors"
                    >
                      <div className="font-medium text-[#1A1F1C] truncate">{item.name}</div>
                      <div className="text-[11px] text-[#525B56] font-mono-tabular">
                        {item.category} · {item.areaHaComputed.toLocaleString('pt-BR')} ha
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* State & Municipality IBGE Selector */}
            <div className="space-y-2 pt-3 border-t border-[#E4E2DA]">
              <div className="font-semibold text-[#1A1F1C]">Recorte por Estado e Município (IBGE)</div>
              <div className="grid grid-cols-1 gap-2">
                <select
                  aria-label="Selecionar estado da Amazônia Legal"
                  value={selectedUfCode}
                  onChange={(e) => setSelectedUfCode(Number(e.target.value))}
                  className="border border-[#D6D3C9] bg-[#F7F6F2] px-2.5 py-1.5 text-xs"
                >
                  {AMAZONIA_LEGAL_STATES.map((st) => (
                    <option key={st.ibgeCode} value={st.ibgeCode}>
                      {st.uf} — {st.name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Selecionar município"
                  value={selectedMuniId}
                  onChange={(e) => void handleSelectMunicipality(e.target.value)}
                  className="border border-[#D6D3C9] bg-[#F7F6F2] px-2.5 py-1.5 text-xs"
                >
                  <option value="">Selecionar município ({municipalities.length})...</option>
                  {municipalities.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nome}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={coordInput}
                  onChange={(e) => setCoordInput(e.target.value)}
                  placeholder="Coordenadas: lat, lon (ex: -10.9, -61.8)"
                  className="flex-1 border border-[#D6D3C9] px-2.5 py-1.5 bg-[#F7F6F2] text-[11px] font-mono-tabular"
                />
                <button
                  type="button"
                  onClick={handleSearchCoordinates}
                  aria-label="Ir para coordenadas"
                  className="px-2.5 py-1.5 border border-[#D6D3C9] hover:border-[#143D2B]"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#143D2B]" />
                </button>
              </div>
            </div>

            {/* Buffer Configuration */}
            <div className="space-y-2 pt-3 border-t border-[#E4E2DA]">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#1A1F1C]">Buffers analíticos de entorno</span>
                <InfoTooltip methodologyId="GEO-BUFFER-001" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[1, 5, 10, 25, 50].map((km) => {
                  const active = selectedDistances.includes(km);
                  return (
                    <button
                      key={km}
                      type="button"
                      onClick={() =>
                        setSelectedDistances((prev) =>
                          prev.includes(km) ? prev.filter((x) => x !== km) : [...prev, km].sort((a, b) => a - b)
                        )
                      }
                      className={`px-2.5 py-1 text-[11px] font-mono-tabular border transition-colors ${
                        active
                          ? 'bg-[#143D2B] text-white border-[#143D2B]'
                          : 'bg-[#F7F6F2] text-[#1A1F1C] border-[#D6D3C9]'
                      }`}
                    >
                      {km} km
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={customDistanceKm}
                  onChange={(e) => setCustomDistanceKm(e.target.value)}
                  placeholder="Personalizado (km)"
                  className="w-32 border border-[#D6D3C9] px-2 py-1 text-[11px] font-mono-tabular bg-[#F7F6F2]"
                />
                <label className="inline-flex items-center gap-1.5 text-[11px] text-[#525B56] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cumulativeMode}
                    onChange={(e) => setCumulativeMode(e.target.checked)}
                    className="accent-[#143D2B]"
                  />
                  <span>Modo cumulativo</span>
                </label>
              </div>
            </div>

            {/* Layer Groups */}
            <div className="space-y-2.5 pt-3 border-t border-[#E4E2DA]">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#1A1F1C]">Grupos de camadas</span>
                <span className="font-mono-tabular text-[11px] text-[#525B56]">
                  Opac. {Math.round(layerOpacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.85}
                step={0.05}
                value={layerOpacity}
                onChange={(e) => setLayerOpacity(Number(e.target.value))}
                aria-label="Opacidade das áreas protegidas"
                className="w-full accent-[#143D2B]"
              />

              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-[#525B56]">Territórios protegidos</div>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={showStates} onChange={(e) => setShowStates(e.target.checked)} className="accent-[#143D2B]" />
                    <span>Estados Amazônia Legal (IBGE)</span>
                  </span>
                </label>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={showTis} onChange={(e) => setShowTis(e.target.checked)} className="accent-[#143D2B]" />
                    <span>Terras Indígenas (TerraBrasilis)</span>
                  </span>
                </label>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={showUcs} onChange={(e) => setShowUcs(e.target.checked)} className="accent-[#143D2B]" />
                    <span>Unidades de Conservação</span>
                  </span>
                </label>

                <div className="text-[11px] font-semibold text-[#525B56] pt-1">Pressões ambientais</div>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={showFires} onChange={(e) => setShowFires(e.target.checked)} className="accent-[#143D2B]" />
                    <span>Focos de calor diários (INPE)</span>
                  </span>
                  <InfoTooltip methodologyId="ENV-FIRE-001" />
                </label>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={showProdes} onChange={(e) => setShowProdes(e.target.checked)} className="accent-[#143D2B]" />
                    <span>Desmatamento PRODES ({yearFrom}–{yearTo})</span>
                  </span>
                  <InfoTooltip methodologyId="ENV-DEGRADATION-001" />
                </label>
                <div className="flex items-center gap-2 pl-5">
                  <input
                    type="number"
                    min={2008}
                    max={2025}
                    value={yearFrom}
                    onChange={(e) => setYearFrom(Number(e.target.value))}
                    className="w-16 border border-[#D6D3C9] px-1.5 py-0.5 text-[11px] font-mono-tabular"
                    aria-label="Ano inicial PRODES"
                  />
                  <span>a</span>
                  <input
                    type="number"
                    min={2008}
                    max={2025}
                    value={yearTo}
                    onChange={(e) => setYearTo(Number(e.target.value))}
                    className="w-16 border border-[#D6D3C9] px-1.5 py-0.5 text-[11px] font-mono-tabular"
                    aria-label="Ano final PRODES"
                  />
                </div>

                <div className="text-[11px] font-semibold text-[#525B56] pt-1">Situação fundiária e fiscalização (ao vivo sem token)</div>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={showCarLive} onChange={(e) => setShowCarLive(e.target.checked)} className="accent-[#143D2B]" />
                    <span>CAR ao vivo (SICAR WFS)</span>
                  </span>
                  <InfoTooltip methodologyId="FUND-CAR-001" />
                </label>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={showAnmLive} onChange={(e) => setShowAnmLive(e.target.checked)} className="accent-[#143D2B]" />
                    <span>Processos minerários (ANM PAMGIA)</span>
                  </span>
                  <InfoTooltip methodologyId="ENV-MINING-001" />
                </label>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={showEmbargosLive} onChange={(e) => setShowEmbargosLive(e.target.checked)} className="accent-[#143D2B]" />
                    <span>Embargos IBAMA (PAMGIA)</span>
                  </span>
                </label>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={showImported} onChange={(e) => setShowImported(e.target.checked)} className="accent-[#143D2B]" />
                    <span>Parcelas importadas na sessão ({importedParcels.length})</span>
                  </span>
                </label>

                <div className="text-[11px] font-semibold text-[#525B56] pt-1">Patrimônio & expansões opcionais</div>
                <div className="text-[11px] text-[#525B56] space-y-1 bg-[#F7F6F2] p-2.5 border border-[#E4E2DA]">
                  <div>IPHAN SICG: <span className="text-[#143D2B] font-medium">Agregado protegido (ARCH-PROT-001)</span></div>
                  <div>MapBiomas (GEE 30 m): <span className="text-[#525B56]">Opcional (não exigido)</span></div>
                </div>
              </div>
            </div>

            {/* Official Import (GeoJSON / KML / KMZ) */}
            <div className="space-y-2 pt-3 border-t border-[#E4E2DA]">
              <div className="font-semibold text-[#1A1F1C]">Importar dados oficiais (GeoJSON / KML / KMZ)</div>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Tipo de camada importada"
                  value={importType}
                  onChange={(e) => setImportType(e.target.value as typeof importType)}
                  className="border border-[#D6D3C9] bg-[#F7F6F2] px-2 py-1 text-[11px]"
                >
                  <option value="CAR">CAR (SICAR)</option>
                  <option value="SIGEF">SIGEF (INCRA)</option>
                  <option value="SNCI">SNCI (INCRA)</option>
                  <option value="CNFP">Florestas Públicas (CNFP)</option>
                  <option value="IMPORTADO">Outro recorte oficial</option>
                </select>
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 border border-[#143D2B] text-[#143D2B] font-medium cursor-pointer hover:bg-[#F7F6F2]">
                  <FileUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Selecionar arquivo</span>
                  <input
                    type="file"
                    accept=".geojson,.json,.kml,.kmz"
                    onChange={(e) => void handleImportFile(e)}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Center Map Canvas */}
      <div className="order-1 lg:order-2 relative flex-1 min-h-[460px] h-[58vh] lg:h-full lg:min-h-0 bg-[#ECEAE4]">
        <div className="absolute inset-0">
          <div ref={mapContainerRef} className="w-full h-full" />
        </div>

        {mapInitError && (
          <div className="absolute inset-x-4 bottom-16 z-20 mx-auto max-w-md bg-white border border-[#B91C1C] px-4 py-3 text-xs text-[#B91C1C] shadow-sm">
            <div className="font-semibold mb-1">Aviso do renderizador cartográfico</div>
            <div>{mapInitError}</div>
          </div>
        )}

        {/* Collapsed Left / Right Toggles */}
        {!leftOpen && (
          <button
            type="button"
            onClick={() => setLeftOpen(true)}
            aria-label="Expandir painel de camadas"
            className="absolute top-3 left-3 z-10 bg-white border border-[#D6D3C9] px-3 py-2 text-xs font-medium text-[#1A1F1C] flex items-center gap-1.5 shadow-sm"
          >
            <ChevronRight className="w-4 h-4" />
            <span>Camadas e busca</span>
          </button>
        )}

        {!rightOpen && (
          <button
            type="button"
            onClick={() => setRightOpen(true)}
            aria-label="Expandir painel de análise"
            className="absolute top-3 right-14 z-10 bg-white border border-[#D6D3C9] px-3 py-2 text-xs font-medium text-[#1A1F1C] flex items-center gap-1.5 shadow-sm"
          >
            <span>Diagnóstico</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        {/* Top Map Toolbar: Basemap & Cartographic Tools */}
        <div
          className={`absolute top-3 z-10 flex flex-wrap items-center gap-1.5 bg-white/95 border border-[#D6D3C9] px-2.5 py-1.5 text-xs shadow-sm ${
            leftOpen ? 'left-3 max-w-[calc(100%-10.5rem)]' : 'left-40 max-w-[calc(100%-19rem)]'
          }`}
        >
          <div className="flex items-center gap-1 pr-2 border-r border-[#E4E2DA]">
            {(['topo', 'osm', 'satellite'] as BasemapId[]).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBasemap(b)}
                className={`px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                  basemap === b ? 'bg-[#143D2B] text-white' : 'text-[#525B56] hover:text-[#1A1F1C]'
                }`}
              >
                {BASEMAPS[b].label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setToolMode(toolMode === 'measure' ? 'select' : 'measure');
              setSketchPoints([]);
            }}
            className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
              toolMode === 'measure' ? 'bg-[#143D2B] text-white' : 'text-[#1A1F1C] hover:bg-[#F7F6F2]'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Medir</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setToolMode(toolMode === 'draw' ? 'select' : 'draw');
              setSketchPoints([]);
            }}
            className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
              toolMode === 'draw' ? 'bg-[#143D2B] text-white' : 'text-[#1A1F1C] hover:bg-[#F7F6F2]'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Desenhar polígono</span>
          </button>

          {toolMode === 'measure' && sketchPoints.length >= 2 && (
            <span className="font-mono-tabular text-[11px] font-semibold text-[#143D2B] pl-1">
              {measuredKm} km
            </span>
          )}

          {toolMode === 'draw' && sketchPoints.length >= 3 && (
            <button
              type="button"
              onClick={finalizeCustomPolygon}
              className="px-2.5 py-1 bg-[#2B5B44] text-white text-[11px] font-semibold whitespace-nowrap"
            >
              Concluir ({sketchPoints.length} pts)
            </button>
          )}
        </div>

        {/* Bottom-left Coordinate & Legend HUD */}
        <div className="absolute bottom-3 left-3 z-10 bg-white/95 border border-[#D6D3C9] px-3 py-2 text-[11px] text-[#525B56] space-y-1 max-w-xs">
          {cursorCoords && (
            <div className="flex items-center gap-1.5 font-mono-tabular text-[#1A1F1C]">
              <Crosshair className="w-3 h-3 text-[#143D2B]" aria-hidden="true" />
              <span>
                {cursorCoords.lat.toFixed(4)}°, {cursorCoords.lon.toFixed(4)}° (SIRGAS 2000 / WGS84)
              </span>
            </div>
          )}
          {firesMeta && (
            <div>
              INPE Queimadas: <span className="font-mono-tabular font-medium text-[#1A1F1C]">{firesMeta.count}</span> focos na Amazônia Legal ({firesMeta.fileName})
            </div>
          )}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 border-t border-[#E4E2DA] text-[10px]">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 inline-block bg-[#8A6D3B]/60 border border-[#6B5228]" /> TI
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 inline-block bg-[#1E523B]/60 border border-[#143D2B]" /> UC
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 inline-block bg-[#B91C1C]/70" /> PRODES
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 inline-block rounded-full bg-[#D97706]" /> Foco INPE
            </span>
          </div>
        </div>
      </div>

      {/* Right Collapsible Contextual Analysis Panel */}
      {rightOpen && (
        <aside className="order-3 w-full lg:w-[360px] xl:w-[400px] shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-[#D6D3C9] flex flex-col lg:h-full lg:min-h-0 overflow-y-auto z-10">
          <div className="px-4 py-3 border-b border-[#E4E2DA] flex items-center justify-between">
            <div className="text-xs font-semibold text-[#143D2B]">Diagnóstico territorial e entorno</div>
            <button
              type="button"
              onClick={() => setRightOpen(false)}
              aria-label="Recolher painel direito"
              className="p-1 text-[#525B56] hover:text-[#1A1F1C]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-4 text-xs">
            {statusMessage && (
              <div className="border border-[#D6D3C9] bg-[#F7F6F2] px-3 py-2 text-[#143D2B]">
                {statusMessage}
              </div>
            )}
            {errorMessage && (
              <div className="border border-[#B91C1C] bg-white px-3 py-2 text-[#B91C1C]">
                {errorMessage}
              </div>
            )}

            {!activeTarget ? (
              <div className="border border-[#D6D3C9] bg-[#F7F6F2] p-4 space-y-2">
                <div className="font-semibold text-[#1A1F1C]">Nenhum território selecionado</div>
                <p className="text-[#525B56] leading-relaxed">
                  Selecione um dos recortes de validação no painel esquerdo (ex.: TI Sete de Setembro ou Flona do Jamanxim), busque qualquer Terra Indígena/UC, selecione um município do IBGE, importe um GeoJSON/KML/KMZ ou desenhe um polígono no mapa.
                </p>
              </div>
            ) : (
              <>
                {/* Selected Territory Summary */}
                <div className="border border-[#D6D3C9] p-4 space-y-2.5 bg-[#F7F6F2]">
                  <div className="text-[11px] font-mono-tabular text-[#525B56]">{activeTarget.kind}</div>
                  <h2 className="font-editorial text-lg font-semibold text-[#1A1F1C] leading-snug">
                    {activeTarget.name}
                  </h2>

                  <dl className="grid grid-cols-2 gap-2 pt-2 border-t border-[#D6D3C9] text-[11px]">
                    <div>
                      <dt className="text-[#525B56]">Área geodésica calculada</dt>
                      <dd className="font-mono-tabular font-semibold text-[#1A1F1C]">
                        {activeTarget.areaHa.toLocaleString('pt-BR')} ha
                      </dd>
                    </div>
                    {selectedProtectedArea && (
                      <>
                        <div>
                          <dt className="text-[#525B56]">Estágio / Grupo</dt>
                          <dd className="font-medium text-[#1A1F1C]">{selectedProtectedArea.recognitionStage}</dd>
                        </div>
                        <div>
                          <dt className="text-[#525B56]">Jurisdição / Órgão</dt>
                          <dd className="text-[#1A1F1C]">
                            {selectedProtectedArea.jurisdiction} · {selectedProtectedArea.managingAgency}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#525B56]">Código original</dt>
                          <dd className="font-mono-tabular text-[#1A1F1C]">{selectedProtectedArea.originalCode}</dd>
                        </div>
                      </>
                    )}
                  </dl>

                  {selectedProtectedArea?.kind === 'terra_indigena' && (
                    <p className="text-[11px] text-[#525B56] pt-2 border-t border-[#D6D3C9]">
                      CF/88, art. 231: Direitos originários indígenas independem da conclusão administrativa da demarcação.
                    </p>
                  )}

                  <div className="pt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void handleRunDeterministicAnalysis()}
                      disabled={analyzing}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#143D2B] text-white font-semibold hover:bg-[#1E523B] disabled:opacity-50"
                    >
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{analyzing ? 'Calculando faixas...' : 'Executar análise determinística'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleTrackSelected()}
                      title="Acompanhar no módulo de monitoramento"
                      className="px-3 py-2 border border-[#D6D3C9] bg-white hover:border-[#143D2B] text-[#1A1F1C]"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Analysis Results */}
                {latestAnalysisRun && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-[#1A1F1C]">Resultados por faixa ({latestAnalysisRun.cumulativeMode ? 'Cumulativo' : 'Disjunto'})</h3>
                      <InfoTooltip methodologyId="GEO-BUFFER-001" />
                    </div>

                    <div className="overflow-x-auto border border-[#D6D3C9]">
                      <table className="w-full text-[11px] text-left">
                        <thead className="bg-[#F7F6F2] border-b border-[#D6D3C9] text-[#525B56]">
                          <tr>
                            <th className="py-2 px-2 font-medium">Faixa</th>
                            <th className="py-2 px-1.5 font-medium text-right">Área (ha)</th>
                            <th className="py-2 px-1.5 font-medium text-right">Focos</th>
                            <th className="py-2 px-1.5 font-medium text-right">PRODES (ha)</th>
                            <th className="py-2 px-1.5 font-medium text-right">CAR</th>
                            <th className="py-2 px-1.5 font-medium text-right">ANM</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E4E2DA]">
                          {latestAnalysisRun.bands.map((b) => (
                            <tr key={b.bandId}>
                              <td className="py-2 px-2 font-medium text-[#1A1F1C]">{b.label}</td>
                              <td className="py-2 px-1.5 text-right font-mono-tabular">
                                {b.areaHa.toLocaleString('pt-BR')}
                              </td>
                              <td className="py-2 px-1.5 text-right font-mono-tabular">
                                {b.fireHotspotsCount !== null ? (
                                  <span className={b.fireHotspotsCount > 0 ? 'text-[#B45309] font-semibold' : ''}>
                                    {b.fireHotspotsCount}
                                  </span>
                                ) : (
                                  <DataStatus status={b.fireDataStatus} />
                                )}
                              </td>
                              <td className="py-2 px-1.5 text-right font-mono-tabular">
                                {b.prodesDeforestationHa !== null ? (
                                  <span className={b.prodesDeforestationHa > 0 ? 'text-[#B91C1C] font-semibold' : ''}>
                                    {b.prodesDeforestationHa.toLocaleString('pt-BR')}
                                  </span>
                                ) : (
                                  <DataStatus status={b.prodesDataStatus} />
                                )}
                              </td>
                              <td className="py-2 px-1.5 text-right font-mono-tabular">
                                {b.carOverlapCount !== null ? b.carOverlapCount : '—'}
                              </td>
                              <td className="py-2 px-1.5 text-right font-mono-tabular">
                                {b.anmProcessCount !== null && b.anmProcessCount !== undefined ? b.anmProcessCount : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* PRODES Yearly SVG Bar Chart + Temporal Comparison */}
                    <div className="border border-[#D6D3C9] p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#1A1F1C]">
                          Série anual PRODES ({yearFrom}–{yearTo})
                        </span>
                        <button
                          type="button"
                          onClick={() => setTemporalCompareSplit((v) => !v)}
                          className="text-[11px] text-[#143D2B] underline"
                        >
                          {temporalCompareSplit ? 'Ocultar comparação' : 'Comparar períodos'}
                        </button>
                      </div>

                      {latestAnalysisRun.prodesYearlySeries.length === 0 ? (
                        <DataStatus status="Nenhuma ocorrência identificada" />
                      ) : (
                        <div className="space-y-1.5">
                          {(() => {
                            const maxHa = Math.max(...latestAnalysisRun.prodesYearlySeries.map((r) => r.areaHa), 1);
                            return latestAnalysisRun.prodesYearlySeries.map((row) => (
                              <div key={row.year} className="flex items-center gap-2 text-[11px]">
                                <span className="w-10 font-mono-tabular text-[#525B56]">{row.year}</span>
                                <div className="flex-1 bg-[#ECEAE4] h-3">
                                  <div
                                    className="bg-[#B91C1C] h-3"
                                    style={{ width: `${Math.max(2, (row.areaHa / maxHa) * 100)}%` }}
                                  />
                                </div>
                                <span className="w-20 text-right font-mono-tabular text-[#1A1F1C]">
                                  {row.areaHa.toLocaleString('pt-BR')} ha
                                </span>
                              </div>
                            ));
                          })()}
                        </div>
                      )}

                      {temporalCompareSplit && temporalComparison && (
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E4E2DA] text-[11px]">
                          <div className="bg-[#F7F6F2] p-2 border border-[#E4E2DA]">
                            <div className="text-[#525B56]">{temporalComparison.period1Label}</div>
                            <div className="font-mono-tabular font-semibold text-[#1A1F1C]">
                              {temporalComparison.period1Ha.toLocaleString('pt-BR')} ha
                            </div>
                          </div>
                          <div className="bg-[#F7F6F2] p-2 border border-[#E4E2DA]">
                            <div className="text-[#525B56]">{temporalComparison.period2Label}</div>
                            <div className="font-mono-tabular font-semibold text-[#1A1F1C]">
                              {temporalComparison.period2Ha.toLocaleString('pt-BR')} ha
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Completeness & Experimental Pressure Index */}
                    <div className="border border-[#D6D3C9] p-3.5 space-y-2 bg-[#F7F6F2]">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#1A1F1C]">Completude e índice experimental</span>
                        <span className="font-mono-tabular font-semibold text-[#143D2B]">
                          {latestAnalysisRun.completenessPct}%
                        </span>
                      </div>
                      <DataStatus status={latestAnalysisRun.experimentalPressureIndex.availability} />
                      <p className="text-[11px] text-[#525B56] leading-relaxed">
                        {latestAnalysisRun.experimentalPressureIndex.note}
                      </p>
                    </div>

                    {archAggregate && (
                      <div className="border border-[#D6D3C9] p-3 text-[11px] space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#1A1F1C]">Patrimônio Arqueológico (IPHAN · {archAggregate.uf})</span>
                          <InfoTooltip methodologyId="ARCH-PROT-001" />
                        </div>
                        <div className="font-mono-tabular text-[#1A1F1C]">
                          Registros estaduais agregados: {archAggregate.registeredCount ?? 'Indisponível'}
                        </div>
                        <p className="text-[#525B56]">{archAggregate.generalizationNote}</p>
                      </div>
                    )}

                    {/* Exports */}
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => downloadAnalysisReportPdf(latestAnalysisRun)}
                        className="inline-flex items-center justify-center gap-1 px-2.5 py-2 border border-[#D6D3C9] bg-white hover:border-[#143D2B] font-medium"
                      >
                        <Download className="w-3.5 h-3.5 text-[#143D2B]" />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadAnalysisCsv(latestAnalysisRun)}
                        className="inline-flex items-center justify-center gap-1 px-2.5 py-2 border border-[#D6D3C9] bg-white hover:border-[#143D2B] font-medium"
                      >
                        <Download className="w-3.5 h-3.5 text-[#143D2B]" />
                        <span>CSV</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadAnalysisGeoJson(latestAnalysisRun)}
                        className="inline-flex items-center justify-center gap-1 px-2.5 py-2 border border-[#D6D3C9] bg-white hover:border-[#143D2B] font-medium"
                      >
                        <Download className="w-3.5 h-3.5 text-[#143D2B]" />
                        <span>GeoJSON</span>
                      </button>
                    </div>

                    <AnalysisProvenance run={latestAnalysisRun} />
                    <EvidencePanel methodologyId="GEO-BUFFER-001" />
                    <EvidencePanel methodologyId="ENV-FIRE-001" />

                    <button
                      type="button"
                      onClick={() => navigate('/fundiaria')}
                      className="w-full py-2 border border-[#143D2B] text-[#143D2B] font-semibold hover:bg-[#F7F6F2]"
                    >
                      Cruzar com situação fundiária e registral →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </aside>
      )}
    </div>
  );
};
