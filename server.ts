import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import * as turf from '@turf/turf';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import type { Feature, MultiPolygon, Polygon } from 'geojson';
import {
  AMAZONIA_LEGAL_STATES,
  LAYER_CATALOG,
  NINE_STATES_LAND_INVENTORY,
} from './shared/dataSources.ts';
import {
  classifyMultidimensional,
  computeGeodesicAreaHa,
  matchHeterogeneousRecords,
  runDeterministicCrossAnalysis,
} from './shared/geospatialEngine.ts';
import { METHODOLOGY_VERSION } from './shared/methodology.ts';
import type { LandParcel, RegistryEvidence, UserRole } from './shared/types.ts';
import { serverCache } from './server/services/cache.ts';
import { runTerritorialAssistant } from './server/services/geminiAssistant.ts';
import {
  fetchAmazoniaStatesGeoJson,
  fetchAnmMiningByBbox,
  fetchDeterAlertsByBbox,
  fetchIbamaEmbargosByBbox,
  fetchIncraSigefByBbox,
  fetchInpeDailyFires,
  fetchIphanAggregateByUf,
  fetchMunicipalitiesByUf,
  fetchMunicipalityGeoJson,
  fetchProdesDeforestationByBbox,
  fetchProtectedAreasByBbox,
  fetchSfbPublicLandsByBbox,
  fetchSicarCarByBbox,
  getExternalAdaptersReadiness,
  probeDataSource,
  searchProtectedAreas,
} from './server/services/officialAdapters.ts';
import { territoryStore } from './server/services/territoryStore.ts';

const PORT = Number(process.env.PORT ?? 3000);

function parseRole(req: express.Request): UserRole {
  const raw = String(req.headers['x-unkarya-role'] ?? 'publico').toLowerCase();
  if (raw === 'administrador' || raw === 'analista') return raw;
  return 'publico';
}

function parseBboxParam(raw: unknown): [number, number, number, number] | null {
  if (typeof raw !== 'string') return null;
  const parts = raw.split(',').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) return null;
  const [minLon, minLat, maxLon, maxLat] = parts;
  if (minLon < -180 || maxLon > 180 || minLat < -90 || maxLat > 90 || minLon >= maxLon || minLat >= maxLat) {
    return null;
  }
  return [minLon, minLat, maxLon, maxLat];
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  // 1. Health & Platform Summary (calculated dynamically from real operational state)
  app.get('/api/health', (_req, res) => {
    const operationalCount = territoryStore.sources.filter(
      (s) => s.operationalStatus === 'Operacional e verificada'
    ).length;
    res.json({
      status: 'ok',
      platform: 'Unkarya | Inteligência Territorial',
      methodologyVersion: METHODOLOGY_VERSION.version,
      zeroConfigOperational: true,
      assistantMode: process.env.GEMINI_API_KEY ? 'gemini-4-hydrogen' : 'deterministico-local',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      adaptersReadiness: getExternalAdaptersReadiness(),
      cacheStats: serverCache.stats(),
      dynamicMetrics: {
        totalCatalogedSources: territoryStore.sources.length,
        operationalSourcesCount: operationalCount,
        importedParcelsCount: territoryStore.importedParcels.length,
        executedAnalysesCount: territoryStore.analysisRuns.length,
        monitoredTerritoriesCount: territoryStore.monitoredTerritories.length,
      },
    });
  });

  // 2. Centralized Sources Catalog & Live Probe
  app.get('/api/sources', (_req, res) => {
    res.json({
      sources: territoryStore.sources,
      layers: LAYER_CATALOG,
      nineStatesInventory: NINE_STATES_LAND_INVENTORY,
      adaptersReadiness: getExternalAdaptersReadiness(),
    });
  });

  app.post('/api/sources/:id/probe', async (req, res) => {
    const role = parseRole(req);
    const id = String(req.params.id ?? '');
    const updated = await probeDataSource(id);
    if (!updated) {
      res.status(404).json({ error: 'Fonte não encontrada no catálogo.' });
      return;
    }
    territoryStore.addAuditLog(
      role,
      'SOURCE_PROBE',
      updated.id,
      `Verificação de endpoint concluída: ${updated.operationalStatus}`
    );
    res.json({ source: updated });
  });

  // 3. IBGE Official Boundaries (9 States + Municipalities)
  app.get('/api/geo/states', async (_req, res) => {
    try {
      const data = await fetchAmazoniaStatesGeoJson();
      res.json({
        ...data,
        statesMetadata: AMAZONIA_LEGAL_STATES,
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Falha ao consultar malha estadual oficial do IBGE.',
      });
    }
  });

  app.get('/api/geo/municipalities/:ufCode', async (req, res) => {
    const ufCode = Number(req.params.ufCode);
    if (!Number.isInteger(ufCode) || ufCode < 11 || ufCode > 53) {
      res.status(400).json({ error: 'Código IBGE de UF inválido.' });
      return;
    }
    try {
      const municipalities = await fetchMunicipalitiesByUf(ufCode);
      res.json({ ufCode, municipalities });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Falha ao consultar municípios no IBGE.',
      });
    }
  });

  app.get('/api/geo/municipality/:id', async (req, res) => {
    const munId = Number(req.params.id);
    if (!Number.isInteger(munId) || munId < 1000000) {
      res.status(400).json({ error: 'Código IBGE de município inválido.' });
      return;
    }
    try {
      const feat = await fetchMunicipalityGeoJson(munId);
      if (!feat) {
        res.status(404).json({ error: 'Município não encontrado na malha IBGE.' });
        return;
      }
      res.json({
        feature: feat,
        areaHaComputed: computeGeodesicAreaHa(feat),
        sourceId: 'ibge-malhas',
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Falha ao obter geometria municipal do IBGE.',
      });
    }
  });

  // 4. Protected Areas (TIs & UCs via TerraBrasilis WFS)
  app.get('/api/geo/protected-areas/search', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const rawType = typeof req.query.type === 'string' ? req.query.type : 'all';
    const kindFilter = rawType === 'ti' || rawType === 'uc' ? rawType : 'all';
    const limit = Math.min(20, Math.max(1, Number(req.query.limit ?? 10)));

    try {
      const result = await searchProtectedAreas(q, kindFilter, limit);
      res.json(result);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Erro ao consultar áreas protegidas no TerraBrasilis.',
      });
    }
  });

  app.get('/api/geo/protected-areas/bbox', async (req, res) => {
    const bbox = parseBboxParam(req.query.bbox);
    if (!bbox) {
      res.status(400).json({ error: 'Parâmetro bbox inválido. Use minLon,minLat,maxLon,maxLat.' });
      return;
    }
    const rawType = typeof req.query.type === 'string' ? req.query.type : 'all';
    const kindFilter = rawType === 'ti' || rawType === 'uc' ? rawType : 'all';
    try {
      const result = await fetchProtectedAreasByBbox(bbox, kindFilter, 24);
      res.json(result);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Erro ao consultar áreas protegidas por área visível.',
      });
    }
  });

  // 5. Real INPE Daily Fire Hotspots
  app.get('/api/geo/fires', async (req, res) => {
    const bbox = req.query.bbox ? parseBboxParam(req.query.bbox) ?? undefined : undefined;
    const result = await fetchInpeDailyFires(bbox);
    res.json(result);
  });

  // 6. Real INPE PRODES Deforestation Polygons by BBOX
  app.get('/api/geo/deforestation', async (req, res) => {
    const bbox = parseBboxParam(req.query.bbox);
    if (!bbox) {
      res.status(400).json({ error: 'Parâmetro bbox obrigatório para consulta PRODES.' });
      return;
    }
    const yearFrom = Number(req.query.yearFrom ?? 2019);
    const yearTo = Number(req.query.yearTo ?? 2025);
    const result = await fetchProdesDeforestationByBbox(bbox, yearFrom, yearTo, 180);
    res.json(result);
  });

  // 7. Protected Archaeological Aggregate (IPHAN SICG - ARCH-PROT-001)
  app.get('/api/geo/archaeology/aggregate/:uf', async (req, res) => {
    const uf = String(req.params.uf ?? '').toUpperCase();
    if (!/^[A-Z]{2}$/.test(uf)) {
      res.status(400).json({ error: 'Sigla de UF inválida.' });
      return;
    }
    const result = await fetchIphanAggregateByUf(uf);
    res.json(result);
  });

  // 7b. Live Zero-Token Official Vector Layers (CAR WFS, SIGEF, ANM, IBAMA Embargos, SFB CNFP)
  app.get('/api/geo/car', async (req, res) => {
    const bbox = parseBboxParam(req.query.bbox);
    if (!bbox) {
      res.status(400).json({ error: 'Parâmetro bbox obrigatório.' });
      return;
    }
    const uf = typeof req.query.uf === 'string' ? req.query.uf : undefined;
    res.json(await fetchSicarCarByBbox(bbox, uf, 35));
  });

  app.get('/api/geo/sigef', async (req, res) => {
    const bbox = parseBboxParam(req.query.bbox);
    if (!bbox) {
      res.status(400).json({ error: 'Parâmetro bbox obrigatório.' });
      return;
    }
    res.json(await fetchIncraSigefByBbox(bbox, 35));
  });

  app.get('/api/geo/mining', async (req, res) => {
    const bbox = parseBboxParam(req.query.bbox);
    if (!bbox) {
      res.status(400).json({ error: 'Parâmetro bbox obrigatório.' });
      return;
    }
    res.json(await fetchAnmMiningByBbox(bbox, 50));
  });

  app.get('/api/geo/embargos', async (req, res) => {
    const bbox = parseBboxParam(req.query.bbox);
    if (!bbox) {
      res.status(400).json({ error: 'Parâmetro bbox obrigatório.' });
      return;
    }
    const role = parseRole(req);
    res.json(await fetchIbamaEmbargosByBbox(bbox, role !== 'publico', 40));
  });

  app.get('/api/geo/public-lands', async (req, res) => {
    const bbox = parseBboxParam(req.query.bbox);
    if (!bbox) {
      res.status(400).json({ error: 'Parâmetro bbox obrigatório.' });
      return;
    }
    res.json(await fetchSfbPublicLandsByBbox(bbox, 25));
  });

  // 8. Deterministic Spatial Cross-Analysis & Buffers
  const BufferAnalysisSchema = z.object({
    territoryName: z.string().min(1).max(160),
    territoryKind: z.string().min(1).max(80),
    uf: z.string().max(4).optional(),
    distancesKm: z.array(z.number().positive().max(200)).min(1).max(8),
    cumulativeMode: z.boolean().default(false),
    yearFrom: z.number().int().min(2008).max(2030).default(2019),
    yearTo: z.number().int().min(2008).max(2030).default(2025),
    feature: z.object({
      type: z.literal('Feature'),
      geometry: z.object({
        type: z.enum(['Polygon', 'MultiPolygon']),
        coordinates: z.any(),
      }),
      properties: z.record(z.string(), z.any()).nullable().optional(),
    }),
  });

  app.post('/api/analysis/buffer-and-cross', async (req, res) => {
    const parsed = BufferAnalysisSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Parâmetros inválidos para análise geoespacial.', details: parsed.error.issues });
      return;
    }

    const { territoryName, territoryKind, uf, distancesKm, cumulativeMode, yearFrom, yearTo, feature } = parsed.data;
    const role = parseRole(req);

    try {
      const targetFeat = feature as Feature<Polygon | MultiPolygon>;
      const maxDist = Math.max(...distancesKm);
      const envelope = turf.buffer(targetFeat, maxDist, { units: 'kilometers', steps: 16 });
      const envBbox = turf.bbox(envelope ?? targetFeat) as [number, number, number, number];

      const [firesRes, prodesRes, carRes, anmRes, embRes, deterRes, iphanRes] = await Promise.all([
        fetchInpeDailyFires(envBbox),
        fetchProdesDeforestationByBbox(envBbox, yearFrom, yearTo, 180),
        fetchSicarCarByBbox(envBbox, uf, 35),
        fetchAnmMiningByBbox(envBbox, 45),
        fetchIbamaEmbargosByBbox(envBbox, role !== 'publico', 40),
        fetchDeterAlertsByBbox(envBbox, 60),
        uf && /^[A-Z]{2}$/.test(uf) ? fetchIphanAggregateByUf(uf) : Promise.resolve(null),
      ]);

      const archNote = iphanRes
        ? `IPHAN (${iphanRes.uf}): ${iphanRes.registeredCount ?? 'Indisponível'} registros agregados no estado (coordenadas ocultadas pela regra ARCH-PROT-001).`
        : 'Consulta agregada por UF disponível mediante seleção estadual (coordenadas sensíveis protegidas pela regra ARCH-PROT-001).';

      const run = runDeterministicCrossAnalysis({
        targetFeature: targetFeat,
        territoryName,
        territoryKind,
        distancesKm,
        cumulativeMode,
        firesGeoJson: firesRes.featureCollection,
        firesStatus: firesRes.available ? 'Disponível' : 'Fonte indisponível',
        firesPeriodLabel: firesRes.fileName || 'Diário INPE',
        prodesGeoJson: prodesRes.featureCollection,
        prodesStatus: prodesRes.available ? 'Disponível' : 'Fonte indisponível',
        prodesPeriodLabel: `${yearFrom}–${yearTo} (PRODES WFS)`,
        carGeoJson: carRes.featureCollection,
        carStatus: carRes.available ? 'Disponível' : 'Fonte indisponível',
        anmGeoJson: anmRes.featureCollection,
        anmStatus: anmRes.available ? 'Disponível' : 'Fonte indisponível',
        embargosGeoJson: embRes.featureCollection,
        embargosStatus: embRes.available ? 'Disponível' : 'Fonte indisponível',
        deterGeoJson: deterRes.featureCollection,
        deterStatus: deterRes.available ? 'Disponível' : 'Fonte indisponível',
        archaeologyNote: archNote,
      });

      territoryStore.recordAnalysisRun(run, role);
      res.json({ run });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Erro interno no motor geoespacial.',
      });
    }
  });

  // 9. Authorized Land Parcels Import (CAR / SIGEF / SNCI / CNFP / Gleba)
  const ImportParcelSchema = z.object({
    sourceType: z.enum(['CAR', 'SIGEF', 'SNCI', 'CNFP', 'GLEBA', 'ONR_PUBLICO', 'IMPORTADO']),
    originalCode: z.string().min(1).max(120),
    name: z.string().max(160).optional(),
    uf: z.string().max(4).optional(),
    municipality: z.string().max(120).optional(),
    cadastralStatus: z.string().max(60).optional(),
    declaredAreaHa: z.number().nonnegative().optional(),
    feature: z.object({
      type: z.literal('Feature'),
      geometry: z.object({
        type: z.enum(['Polygon', 'MultiPolygon']),
        coordinates: z.any(),
      }),
      properties: z.record(z.string(), z.any()).nullable().optional(),
    }),
  });

  app.get('/api/land/parcels', (_req, res) => {
    res.json({ parcels: territoryStore.importedParcels });
  });

  const FetchOfficialLandSchema = z.object({
    bbox: z.tuple([z.number(), z.number(), z.number(), z.number()]),
    uf: z.string().max(4).optional(),
    label: z.string().max(120).optional(),
  });

  app.post('/api/land/fetch-official-bbox', async (req, res) => {
    const parsed = FetchOfficialLandSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Bounding box inválido para busca fundiária oficial.' });
      return;
    }
    const role = parseRole(req);
    const { bbox, uf, label } = parsed.data;
    const [carRes, sigefRes, sfbRes] = await Promise.all([
      fetchSicarCarByBbox(bbox, uf, 12),
      fetchIncraSigefByBbox(bbox, 12),
      fetchSfbPublicLandsByBbox(bbox, 8),
    ]);

    const combined = [...carRes.parcels, ...sigefRes.parcels, ...sfbRes.parcels];
    let added = 0;
    for (const p of combined) {
      if (!territoryStore.importedParcels.some((existing) => existing.id === p.id)) {
        territoryStore.importedParcels.unshift(p);
        added++;
      }
    }
    territoryStore.addAuditLog(
      role,
      'OFFICIAL_LAND_FETCH',
      label ?? bbox.join(','),
      `CAR: ${carRes.parcels.length}, SIGEF: ${sigefRes.parcels.length}, SFB: ${sfbRes.parcels.length}`
    );
    res.json({
      addedCount: added,
      counts: {
        car: carRes.parcels.length,
        sigef: sigefRes.parcels.length,
        cnfp: sfbRes.parcels.length,
      },
      parcels: territoryStore.importedParcels,
    });
  });

  app.post('/api/land/parcels', (req, res) => {
    const parsed = ImportParcelSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Parcela fundiária inválida.', details: parsed.error.issues });
      return;
    }
    const role = parseRole(req);
    const data = parsed.data;
    const feat = data.feature as Feature<Polygon | MultiPolygon>;
    const computedAreaHa = computeGeodesicAreaHa(feat);

    const parcel: LandParcel = {
      id: `PARCEL-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5)}`,
      sourceType: data.sourceType,
      originalCode: data.originalCode,
      name: data.name,
      uf: data.uf,
      municipality: data.municipality,
      cadastralStatus: data.cadastralStatus,
      declaredAreaHa: data.declaredAreaHa,
      computedAreaHa,
      sourceId:
        data.sourceType === 'CAR'
          ? 'sicar-car'
          : data.sourceType === 'SIGEF' || data.sourceType === 'SNCI'
            ? 'incra-sigef'
            : data.sourceType === 'CNFP'
              ? 'sfb-cnfp'
              : 'importacao-oficial',
      retrievedAt: new Date().toISOString(),
      feature: feat,
    };

    territoryStore.importedParcels.unshift(parcel);
    territoryStore.addAuditLog(
      role,
      'PARCEL_IMPORT',
      parcel.originalCode,
      `Tipo: ${parcel.sourceType}, área geodésica: ${parcel.computedAreaHa} ha`
    );
    res.status(201).json({ parcel });
  });

  // 10. Heterogeneous Matching (FUND-MATCH-001) & Multidimensional Classification (FUND-CLASS-001)
  const MatchSchema = z.object({
    parcelAId: z.string().min(1),
    parcelBId: z.string().min(1),
  });

  app.post('/api/land/match', (req, res) => {
    const parsed = MatchSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Informe os identificadores de duas parcelas para cruzamento.' });
      return;
    }
    const pA = territoryStore.importedParcels.find((p) => p.id === parsed.data.parcelAId);
    const pB = territoryStore.importedParcels.find((p) => p.id === parsed.data.parcelBId);
    if (!pA || !pB) {
      res.status(404).json({ error: 'Uma ou ambas as parcelas não foram encontradas.' });
      return;
    }
    const association = matchHeterogeneousRecords(pA, pB);
    const evidence = territoryStore.registryEvidences.find((e) => e.parcelId === pA.id || e.parcelId === pB.id) ?? null;
    const classification = classifyMultidimensional({
      parcel: pA,
      registryEvidence: evidence,
      hasSigef: pA.sourceType === 'SIGEF' || pB.sourceType === 'SIGEF',
      hasSnci: pA.sourceType === 'SNCI' || pB.sourceType === 'SNCI',
      hasPerimeterDivergence: association.iou > 0 && association.iou < 0.92,
    });
    res.json({ association, classification });
  });

  // 11. ONR Level B Document Import & Verification Checklist
  const RegistryEvidenceSchema = z.object({
    parcelId: z.string().optional(),
    cnm: z.string().max(60).optional(),
    matriculaNumber: z.string().max(40).optional(),
    serventia: z.string().max(160).optional(),
    cns: z.string().max(20).optional(),
    documentTitle: z.string().min(1).max(160),
    extractedSummary: z.string().max(1500).optional(),
    reviewedByHuman: z.boolean(),
    reviewerNote: z.string().max(600).optional(),
    checklist: z.object({
      serventiaIdentificada: z.boolean(),
      matriculaOuTranscricao: z.boolean(),
      certidaoAtualizada: z.boolean(),
      titularidadeRegistral: z.boolean(),
      origemTitulo: z.boolean(),
      cadeiaDominial: z.boolean(),
      onusEAverbacoes: z.boolean(),
      compatibilidadePerimetro: z.boolean(),
      destinacaoPublicaVerificada: z.boolean(),
      restricoesAmbientais: z.boolean(),
    }),
  });

  app.get('/api/land/registry-evidence', (req, res) => {
    const role = parseRole(req);
    if (role === 'publico') {
      // Protect PII/documents from unprivileged public role (Section 46)
      res.json({
        evidences: territoryStore.registryEvidences.map((e) => ({
          id: e.id,
          level: e.level,
          reviewedByHuman: e.reviewedByHuman,
          uploadedAt: e.uploadedAt,
          restrictedNotice: 'Detalhes documentais completos restritos aos perfis Analista e Administrador (LGPD).',
        })),
      });
      return;
    }
    res.json({ evidences: territoryStore.registryEvidences });
  });

  app.post('/api/land/registry-evidence', (req, res) => {
    const role = parseRole(req);
    if (role === 'publico') {
      res.status(403).json({ error: 'Perfil Público não pode registrar evidências documentais. Selecione perfil Analista ou Administrador.' });
      return;
    }
    const parsed = RegistryEvidenceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Dados registrais inválidos.', details: parsed.error.issues });
      return;
    }
    const ev: RegistryEvidence = {
      id: `REG-${Date.now().toString(36).toUpperCase()}`,
      level: 'B_importacao_documental',
      ...parsed.data,
      uploadedAt: new Date().toISOString(),
    };
    territoryStore.registryEvidences.unshift(ev);
    territoryStore.addAuditLog(
      role,
      'REGISTRY_EVIDENCE_UPLOAD',
      ev.id,
      `Documento: ${ev.documentTitle}; revisão humana: ${ev.reviewedByHuman ? 'sim' : 'pendente'}`
    );
    res.status(201).json({ evidence: ev });
  });

  // 12. Continuous Monitoring & Alerts
  app.get('/api/monitoring/summary', (_req, res) => {
    res.json({
      monitoredTerritories: territoryStore.monitoredTerritories,
      alerts: territoryStore.alerts,
      analysisRuns: territoryStore.analysisRuns.slice(0, 15).map((r) => ({
        runId: r.runId,
        createdAt: r.createdAt,
        territoryName: r.territoryName,
        territoryKind: r.territoryKind,
        completenessPct: r.completenessPct,
        bands: r.bands,
      })),
    });
  });

  const TrackTerritorySchema = z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    kind: z.string().min(1),
    bbox: z.tuple([z.number(), z.number(), z.number(), z.number()]),
  });

  app.post('/api/monitoring/track', async (req, res) => {
    const parsed = TrackTerritorySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Território inválido para acompanhamento.' });
      return;
    }
    const t = parsed.data;
    if (!territoryStore.monitoredTerritories.some((m) => m.id === t.id)) {
      territoryStore.monitoredTerritories.unshift({
        ...t,
        addedAt: new Date().toISOString(),
      });
    }
    // Check live INPE fires in bbox right now
    const fires = await fetchInpeDailyFires(t.bbox);
    if (fires.available && fires.featureCollection.features.length > 0) {
      const alertId = `ALT-FIRE-${t.id}-${new Date().toISOString().slice(0, 10)}`;
      if (!territoryStore.alerts.some((a) => a.id === alertId)) {
        territoryStore.alerts.unshift({
          id: alertId,
          territoryId: t.id,
          territoryName: t.name,
          alertType: 'foco_calor',
          detectedAt: fires.retrievedAt,
          sourceId: 'inpe-queimadas',
          summary: `${fires.featureCollection.features.length} focos de calor ativos identificados no recorte envolvente (${fires.fileName}). Requer verificação em campo/imagens.`,
          requiresVerification: true,
        });
      }
    }
    res.json({
      monitoredTerritories: territoryStore.monitoredTerritories,
      alerts: territoryStore.alerts,
    });
  });

  // 13. Gemini AI Specialist Assistant (Server-Side Function Calling)
  const AssistantInputSchema = z.object({
    message: z.string().min(1).max(2000),
    activeTerritoryContext: z
      .object({
        name: z.string(),
        kind: z.string(),
        areaHa: z.number().optional(),
        bbox: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional(),
        latestRunId: z.string().optional(),
      })
      .optional(),
    history: z
      .array(
        z.object({
          role: z.enum(['user', 'model']),
          text: z.string().max(4000),
        })
      )
      .optional(),
  });

  app.post('/api/ai/assistant', async (req, res) => {
    const parsed = AssistantInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Solicitação inválida para o assistente.', details: parsed.error.issues });
      return;
    }

    const role = parseRole(req);
    try {
      const result = await runTerritorialAssistant(parsed.data);
      territoryStore.addAuditLog(
        role,
        'AI_ASSISTANT_QUERY',
        parsed.data.activeTerritoryContext?.name ?? 'Amazônia Legal',
        `Ferramentas executadas: ${result.executedTools.join(', ') || 'nenhuma'}`
      );
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao consultar o Assistente Gemini.';
      const status = message.includes('GEMINI_API_KEY') ? 503 : 502;
      res.status(status).json({ error: message });
    }
  });

  // 14. Audit Logs (Admin)
  app.get('/api/audit-logs', (req, res) => {
    const role = parseRole(req);
    if (role !== 'administrador') {
      res.status(403).json({ error: 'Acesso restrito ao perfil Administrador.' });
      return;
    }
    res.json({ logs: territoryStore.auditLogs });
  });

  // Vite or static assets
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Unkarya | Inteligência Territorial ativo em http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Erro fatal ao iniciar servidor:', err);
  process.exit(1);
});
