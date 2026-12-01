import * as turf from '@turf/turf';
import type { Feature, FeatureCollection, MultiPolygon, Point, Polygon } from 'geojson';
import type {
  AnalysisRun,
  BufferBandMetrics,
  DataAvailabilityState,
  LandParcel,
  MultidimensionalLandClassification,
  ProtectedArea,
  RegistryEvidence,
  SpatialAssociation,
} from './types.ts';
import { METHODOLOGY_VERSION } from './methodology.ts';

export type PolygonFeature = Feature<Polygon | MultiPolygon>;

export function computeGeodesicAreaHa(feature: Feature | FeatureCollection): number {
  try {
    const areaSqMeters = turf.area(feature);
    return Number((areaSqMeters / 10_000).toFixed(2));
  } catch {
    return 0;
  }
}

export function cleanAndValidatePolygon(
  feature: PolygonFeature
): { feature: PolygonFeature; transformations: string[] } {
  const transformations: string[] = [];
  let current = feature;
  try {
    current = turf.cleanCoords(current) as PolygonFeature;
    transformations.push('Remoção de vértices redundantes (cleanCoords)');
  } catch {
    // Keep original if cleanCoords fails on edge geometry
  }
  try {
    current = turf.rewind(current, { reverse: false }) as PolygonFeature;
    transformations.push('Padronização de orientação de anéis conforme RFC 7946');
  } catch {
    // Keep original
  }
  return { feature: current, transformations };
}

export function safeIntersect(a: PolygonFeature, b: PolygonFeature): PolygonFeature | null {
  try {
    const res = turf.intersect(turf.featureCollection([a, b]));
    return (res as PolygonFeature | null) ?? null;
  } catch {
    try {
      const ca = turf.cleanCoords(a) as PolygonFeature;
      const cb = turf.cleanCoords(b) as PolygonFeature;
      const res = turf.intersect(turf.featureCollection([ca, cb]));
      return (res as PolygonFeature | null) ?? null;
    } catch {
      return null;
    }
  }
}

export function safeDifference(a: PolygonFeature, b: PolygonFeature): PolygonFeature | null {
  try {
    const res = turf.difference(turf.featureCollection([a, b]));
    return (res as PolygonFeature | null) ?? null;
  } catch {
    try {
      const ca = turf.cleanCoords(a) as PolygonFeature;
      const cb = turf.cleanCoords(b) as PolygonFeature;
      const res = turf.difference(turf.featureCollection([ca, cb]));
      return (res as PolygonFeature | null) ?? null;
    } catch {
      return null;
    }
  }
}

export interface GeneratedBand {
  bandId: string;
  label: string;
  distanceMinKm: number;
  distanceMaxKm: number;
  isCumulative: boolean;
  geometry: PolygonFeature;
  areaHa: number;
}

export function generateAnalyticalBuffers(
  target: PolygonFeature,
  distancesKm: number[] = [1, 5, 10, 25, 50],
  cumulativeMode = false
): GeneratedBand[] {
  const cleanTarget = cleanAndValidatePolygon(target).feature;
  const uniqueSorted = Array.from(
    new Set(distancesKm.filter((d) => Number.isFinite(d) && d > 0 && d <= 200))
  ).sort((a, b) => a - b);

  const bands: GeneratedBand[] = [
    {
      bandId: 'interior',
      label: 'Interior da área selecionada',
      distanceMinKm: 0,
      distanceMaxKm: 0,
      isCumulative: false,
      geometry: cleanTarget,
      areaHa: computeGeodesicAreaHa(cleanTarget),
    },
  ];

  // For performance and stability on complex IBGE/INPE MultiPolygons, compute geodesic buffers on simplified copy if huge,
  // while preserving original polygon for interior calculations.
  let bufferBase = cleanTarget;
  const vertexCount = JSON.stringify(cleanTarget.geometry.coordinates).length;
  if (vertexCount > 120_000) {
    try {
      bufferBase = turf.simplify(cleanTarget, { tolerance: 0.002, highQuality: true }) as PolygonFeature;
    } catch {
      bufferBase = cleanTarget;
    }
  }

  let previousBuffer: PolygonFeature = bufferBase;
  let previousDist = 0;

  for (const dist of uniqueSorted) {
    const outer = turf.buffer(bufferBase, dist, { units: 'kilometers', steps: 24 }) as PolygonFeature | undefined;
    if (!outer) continue;

    if (cumulativeMode) {
      const cumRing = safeDifference(outer, bufferBase);
      if (cumRing) {
        bands.push({
          bandId: `cum-0-${dist}`,
          label: `Entorno cumulativo 0 a ${dist} km`,
          distanceMinKm: 0,
          distanceMaxKm: dist,
          isCumulative: true,
          geometry: cumRing,
          areaHa: computeGeodesicAreaHa(cumRing),
        });
      }
    } else {
      const ring = safeDifference(outer, previousBuffer);
      if (ring) {
        bands.push({
          bandId: `ring-${previousDist}-${dist}`,
          label: `Faixa ${previousDist} a ${dist} km`,
          distanceMinKm: previousDist,
          distanceMaxKm: dist,
          isCumulative: false,
          geometry: ring,
          areaHa: computeGeodesicAreaHa(ring),
        });
      }
    }

    previousBuffer = outer;
    previousDist = dist;
  }

  return bands;
}

export interface CrossAnalysisInput {
  targetFeature: PolygonFeature;
  territoryName: string;
  territoryKind: string;
  distancesKm: number[];
  cumulativeMode: boolean;
  firesGeoJson: FeatureCollection<Point> | null;
  firesStatus: DataAvailabilityState;
  firesPeriodLabel: string;
  prodesGeoJson: FeatureCollection<Polygon | MultiPolygon> | null;
  prodesStatus: DataAvailabilityState;
  prodesPeriodLabel: string;
  carGeoJson?: FeatureCollection<Polygon | MultiPolygon> | null;
  carStatus?: DataAvailabilityState;
  anmGeoJson?: FeatureCollection<Polygon | MultiPolygon> | null;
  anmStatus?: DataAvailabilityState;
  embargosGeoJson?: FeatureCollection<Polygon | MultiPolygon> | null;
  embargosStatus?: DataAvailabilityState;
  deterGeoJson?: FeatureCollection<Polygon | MultiPolygon> | null;
  deterStatus?: DataAvailabilityState;
  archaeologyNote: string;
}

function countPolygonOverlapsInBand(
  bandGeom: PolygonFeature,
  bandBbox: [number, number, number, number],
  fc: FeatureCollection<Polygon | MultiPolygon> | null | undefined,
  status: DataAvailabilityState | undefined,
  collector?: Feature<Polygon | MultiPolygon>[],
  seenCollectorIds?: Set<string>
): { count: number | null; status: DataAvailabilityState } {
  if (!status || status !== 'Disponível' || !fc) {
    return { count: null, status: status ?? 'Análise não executada' };
  }
  let count = 0;
  for (const feat of fc.features) {
    if (!feat.geometry || (feat.geometry.type !== 'Polygon' && feat.geometry.type !== 'MultiPolygon')) continue;
    try {
      const fBbox = turf.bbox(feat);
      const overlaps =
        fBbox[0] <= bandBbox[2] &&
        fBbox[2] >= bandBbox[0] &&
        fBbox[1] <= bandBbox[3] &&
        fBbox[3] >= bandBbox[1];
      if (!overlaps) continue;
      if (turf.booleanIntersects(feat, bandGeom)) {
        count++;
        if (collector && seenCollectorIds) {
          const id = String(feat.id ?? feat.properties?.cod_imovel ?? feat.properties?.processo ?? feat.properties?.num_tad ?? collector.length);
          if (!seenCollectorIds.has(id)) {
            seenCollectorIds.add(id);
            collector.push(feat);
          }
        }
      }
    } catch {
      // Skip malformed polygon
    }
  }
  return {
    count,
    status: count === 0 ? 'Nenhuma ocorrência identificada' : 'Disponível',
  };
}

export function runDeterministicCrossAnalysis(input: CrossAnalysisInput): AnalysisRun {
  const runId = `UNK-ANL-${Date.now().toString(36).toUpperCase()}`;
  const createdAt = new Date().toISOString();
  const bands = generateAnalyticalBuffers(input.targetFeature, input.distancesKm, input.cumulativeMode);

  const intersectedFireFeatures: Feature<Point>[] = [];
  const seenFireIds = new Set<string>();
  const firesBySatelliteMap = new Map<string, number>();

  const intersectedProdesFeatures: Feature<Polygon | MultiPolygon>[] = [];
  const prodesYearlyMap = new Map<number, { areaHa: number; polygonCount: number }>();

  const intersectedCarFeatures: Feature<Polygon | MultiPolygon>[] = [];
  const seenCarIds = new Set<string>();
  const intersectedAnmFeatures: Feature<Polygon | MultiPolygon>[] = [];
  const seenAnmIds = new Set<string>();
  const intersectedEmbargoFeatures: Feature<Polygon | MultiPolygon>[] = [];
  const seenEmbargoIds = new Set<string>();

  const bandMetrics: BufferBandMetrics[] = [];

  for (const band of bands) {
    const bandBbox = turf.bbox(band.geometry) as [number, number, number, number];

    // 1. Fire hotspots deterministic point-in-polygon
    let fireCount: number | null = null;
    let fireDensity: number | null = null;

    if (input.firesStatus === 'Disponível' && input.firesGeoJson) {
      let count = 0;
      for (const f of input.firesGeoJson.features) {
        if (!f.geometry || f.geometry.type !== 'Point') continue;
        const [lon, lat] = f.geometry.coordinates;
        if (lon < bandBbox[0] || lon > bandBbox[2] || lat < bandBbox[1] || lat > bandBbox[3]) continue;
        try {
          if (turf.booleanPointInPolygon(f, band.geometry)) {
            count++;
            const fid = String(f.properties?.id ?? f.id ?? `${lon}_${lat}`);
            if (!seenFireIds.has(fid)) {
              seenFireIds.add(fid);
              intersectedFireFeatures.push({
                ...f,
                properties: { ...(f.properties ?? {}), matchedBand: band.label },
              });
              const sat = String(f.properties?.satelite ?? 'Não informado');
              firesBySatelliteMap.set(sat, (firesBySatelliteMap.get(sat) ?? 0) + 1);
            }
          }
        } catch {
          // Skip invalid point geometry
        }
      }
      fireCount = count;
      fireDensity = band.areaHa > 0 ? Number(((count / band.areaHa) * 1000).toFixed(3)) : 0;
    }

    // 2. PRODES deforestation polygons deterministic clipping
    let prodesAreaHa: number | null = null;
    let prodesCount: number | null = null;
    let prodesPct: number | null = null;

    if (input.prodesStatus === 'Disponível' && input.prodesGeoJson) {
      let totalDefHa = 0;
      let polyCount = 0;

      for (const pf of input.prodesGeoJson.features) {
        if (!pf.geometry || (pf.geometry.type !== 'Polygon' && pf.geometry.type !== 'MultiPolygon')) continue;
        try {
          const pBbox = turf.bbox(pf);
          const overlapsBbox =
            pBbox[0] <= bandBbox[2] &&
            pBbox[2] >= bandBbox[0] &&
            pBbox[1] <= bandBbox[3] &&
            pBbox[3] >= bandBbox[1];
          if (!overlapsBbox) continue;

          const clipped = safeIntersect(pf as PolygonFeature, band.geometry);
          if (clipped) {
            const clippedHa = computeGeodesicAreaHa(clipped);
            if (clippedHa > 0.01) {
              totalDefHa += clippedHa;
              polyCount++;
              const yr = Number(pf.properties?.year ?? 0);
              if (yr > 0 && !band.isCumulative) {
                const prev = prodesYearlyMap.get(yr) ?? { areaHa: 0, polygonCount: 0 };
                prodesYearlyMap.set(yr, {
                  areaHa: Number((prev.areaHa + clippedHa).toFixed(2)),
                  polygonCount: prev.polygonCount + 1,
                });
              }
              intersectedProdesFeatures.push({
                ...clipped,
                properties: {
                  ...(pf.properties ?? {}),
                  clippedAreaHa: clippedHa,
                  matchedBand: band.label,
                },
              });
            }
          }
        } catch {
          // Skip invalid polygon
        }
      }

      prodesAreaHa = Number(totalDefHa.toFixed(2));
      prodesCount = polyCount;
      prodesPct = band.areaHa > 0 ? Number(((prodesAreaHa / band.areaHa) * 100).toFixed(2)) : 0;
    }

    // 3. Live CAR, ANM Mining Processes, IBAMA Embargos, DETER
    const carOverlap = countPolygonOverlapsInBand(
      band.geometry,
      bandBbox,
      input.carGeoJson,
      input.carStatus,
      intersectedCarFeatures,
      seenCarIds
    );
    const anmOverlap = countPolygonOverlapsInBand(
      band.geometry,
      bandBbox,
      input.anmGeoJson,
      input.anmStatus,
      intersectedAnmFeatures,
      seenAnmIds
    );
    const embargosOverlap = countPolygonOverlapsInBand(
      band.geometry,
      bandBbox,
      input.embargosGeoJson,
      input.embargosStatus,
      intersectedEmbargoFeatures,
      seenEmbargoIds
    );
    const deterOverlap = countPolygonOverlapsInBand(
      band.geometry,
      bandBbox,
      input.deterGeoJson,
      input.deterStatus
    );

    bandMetrics.push({
      bandId: band.bandId,
      label: band.label,
      distanceMinKm: band.distanceMinKm,
      distanceMaxKm: band.distanceMaxKm,
      isCumulative: band.isCumulative,
      areaHa: band.areaHa,
      fireHotspotsCount: fireCount,
      fireDensityPer1000Ha: fireDensity,
      fireDataStatus:
        fireCount === null ? input.firesStatus : fireCount === 0 ? 'Nenhuma ocorrência identificada' : 'Disponível',
      prodesDeforestationHa: prodesAreaHa,
      prodesPolygonsCount: prodesCount,
      prodesPctOfBand: prodesPct,
      prodesDataStatus:
        prodesAreaHa === null
          ? input.prodesStatus
          : prodesAreaHa === 0
            ? 'Nenhuma ocorrência identificada'
            : 'Disponível',
      nativeVegetationHa: null,
      nativeVegetationStatus: 'Fonte indisponível',
      miningDetectedHa: null,
      miningStatus: 'Fonte indisponível',
      anmProcessCount: anmOverlap.count,
      anmStatus: anmOverlap.status,
      ibamaEmbargosCount: embargosOverlap.count,
      ibamaEmbargosStatus: embargosOverlap.status,
      deterAlertsCount: deterOverlap.count,
      deterStatus: deterOverlap.status,
      carOverlapCount: carOverlap.count,
      carOverlapStatus: carOverlap.status,
      archaeologicalStatus: input.archaeologyNote,
    });
  }

  // Operational completeness across environmental/regulatory dimensions:
  // 1. PRODES, 2. Fire (Queimadas), 3. DETER/Embargos, 4. ANM/CAR administrative pressure, 5. Native veg/mining raster (GEE)
  let activeDimensions = 0;
  if (input.prodesStatus === 'Disponível') activeDimensions++;
  if (input.firesStatus === 'Disponível') activeDimensions++;
  if (input.deterStatus === 'Disponível' || input.embargosStatus === 'Disponível') activeDimensions++;
  if (input.carStatus === 'Disponível' || input.anmStatus === 'Disponível') activeDimensions++;
  const completenessPct = Math.round((activeDimensions / 5) * 100);

  const prodesYearlySeries = Array.from(prodesYearlyMap.entries())
    .map(([year, val]) => ({ year, areaHa: val.areaHa, polygonCount: val.polygonCount }))
    .sort((a, b) => a.year - b.year);

  const firesBySatellite = Array.from(firesBySatelliteMap.entries())
    .map(([satellite, count]) => ({ satellite, count }))
    .sort((a, b) => b.count - a.count);

  const bufferFeatures: FeatureCollection = {
    type: 'FeatureCollection',
    features: bands.map((b) => ({
      ...b.geometry,
      properties: {
        bandId: b.bandId,
        label: b.label,
        distanceMinKm: b.distanceMinKm,
        distanceMaxKm: b.distanceMaxKm,
        isCumulative: b.isCumulative,
        areaHa: b.areaHa,
      },
    })),
  };

  const sourceVersions = [
    {
      sourceId: 'inpe-queimadas',
      name: 'INPE Programa Queimadas (Diário)',
      version: 'BDQueimadas CSV',
      referencePeriod: input.firesPeriodLabel,
    },
    {
      sourceId: 'inpe-terrabrasilis-prodes',
      name: 'INPE PRODES Amazônia (WFS prodes-amazon-nb)',
      version: 'prodes-amazon-nb',
      referencePeriod: input.prodesPeriodLabel,
    },
  ];
  if (input.carStatus === 'Disponível') {
    sourceVersions.push({
      sourceId: 'sicar-car',
      name: 'SICAR — Cadastro Ambiental Rural (WFS público)',
      version: 'geoserver.car.gov.br',
      referencePeriod: 'Base corrente',
    });
  }
  if (input.anmStatus === 'Disponível') {
    sourceVersions.push({
      sourceId: 'anm-sigmine',
      name: 'ANM SIGMINE (PAMGIA)',
      version: 'BasesSincronizadas',
      referencePeriod: 'Base sincronizada',
    });
  }
  if (input.embargosStatus === 'Disponível') {
    sourceVersions.push({
      sourceId: 'ibama-embargos',
      name: 'IBAMA Embargos (PAMGIA)',
      version: '01_Publicacoes_Bases',
      referencePeriod: 'Base sincronizada',
    });
  }

  return {
    runId,
    createdAt,
    territoryName: input.territoryName,
    territoryKind: input.territoryKind,
    crsCalculation: 'SIRGAS 2000 / WGS84 (cálculo geodésico elipsoidal em hectares)',
    methodologyVersion: METHODOLOGY_VERSION.version,
    sourceVersions,
    bufferDistancesKm: input.distancesKm,
    cumulativeMode: input.cumulativeMode,
    bands: bandMetrics,
    prodesYearlySeries,
    firesBySatellite,
    completenessPct,
    experimentalPressureIndex: {
      id: 'ind-pressure-exp',
      methodologyId: 'IND-PRESSURE-001',
      name: 'Índice Experimental de Pressão Ambiental Observada',
      value: null,
      unit: 'adimensional [0, 1]',
      availability: 'Dados insuficientes',
      confidence: 'Hipótese experimental (não validada)',
      isExperimental: true,
      completenessPct,
      note:
        completenessPct < 100
          ? `Completude atual de ${completenessPct}% (${activeDimensions}/5 dimensões operacionais sem necessidade de tokens). Cobertura raster anual MapBiomas 30 m não está conectada; portanto, o índice composto não recebe valor artificial.`
          : 'Calculado com pesos experimentais não validados.',
    },
    limitations: [
      'Buffers analíticos simétricos não equivalem a Zonas de Amortecimento legalmente instituídas (Lei nº 9.985/2000).',
      'Focos de calor indicam anomalias térmicas pontuais no período consultado e não medem área efetivamente queimada.',
      'Inscrição no CAR (Lei nº 12.651/2012, art. 29, § 2º) e requerimentos minerários ANM não constituem direito de propriedade ou autorização de lavra.',
      'Polígonos PRODES no workspace prodes-amazon-nb cobrem o Bioma Amazônia; consultas ao vivo de CAR/ANM/Embargos aplicam limite de feições por recorte para desempenho.',
    ],
    bufferFeatures,
    intersectedFires: {
      type: 'FeatureCollection',
      features: intersectedFireFeatures,
    },
    intersectedProdes: {
      type: 'FeatureCollection',
      features: intersectedProdesFeatures,
    },
    intersectedCar: {
      type: 'FeatureCollection',
      features: intersectedCarFeatures,
    },
    intersectedAnm: {
      type: 'FeatureCollection',
      features: intersectedAnmFeatures,
    },
    intersectedEmbargos: {
      type: 'FeatureCollection',
      features: intersectedEmbargoFeatures,
    },
  };
}

export function matchHeterogeneousRecords(
  parcelA: LandParcel,
  parcelB: LandParcel
): SpatialAssociation {
  const areaA = parcelA.computedAreaHa || computeGeodesicAreaHa(parcelA.feature);
  const areaB = parcelB.computedAreaHa || computeGeodesicAreaHa(parcelB.feature);

  const intersection = safeIntersect(parcelA.feature, parcelB.feature);
  const commonAreaHa = intersection ? computeGeodesicAreaHa(intersection) : 0;

  let unionAreaHa = areaA + areaB - commonAreaHa;
  try {
    const united = turf.union(turf.featureCollection([parcelA.feature, parcelB.feature]));
    if (united) {
      unionAreaHa = computeGeodesicAreaHa(united);
    }
  } catch {
    // fallback already calculated above
  }

  const divergentAreaHa = Number(Math.max(0, unionAreaHa - commonAreaHa).toFixed(2));
  const pctACoveredByB = areaA > 0 ? Number(((commonAreaHa / areaA) * 100).toFixed(2)) : 0;
  const pctBCoveredByA = areaB > 0 ? Number(((commonAreaHa / areaB) * 100).toFixed(2)) : 0;
  const iou = unionAreaHa > 0 ? Number((commonAreaHa / unionAreaHa).toFixed(4)) : 0;

  let centroidDistanceKm = 0;
  try {
    const cA = turf.centroid(parcelA.feature);
    const cB = turf.centroid(parcelB.feature);
    centroidDistanceKm = Number(turf.distance(cA, cB, { units: 'kilometers' }).toFixed(3));
  } catch {
    centroidDistanceKm = 0;
  }

  const exactIdMatch =
    Boolean(parcelA.originalCode && parcelB.originalCode) &&
    parcelA.originalCode.trim().toLowerCase() === parcelB.originalCode.trim().toLowerCase();

  return {
    id: `MATCH-${parcelA.id}-${parcelB.id}`,
    sourceRecordA: { id: parcelA.id, type: parcelA.sourceType, code: parcelA.originalCode, areaHa: areaA },
    sourceRecordB: { id: parcelB.id, type: parcelB.sourceType, code: parcelB.originalCode, areaHa: areaB },
    matchBasis: exactIdMatch ? 'identificador_exato' : 'correspondencia_candidata_geometrica',
    commonAreaHa,
    divergentAreaHa,
    pctACoveredByB,
    pctBCoveredByA,
    iou,
    centroidDistanceKm,
    relationshipCardinality: '1:1',
    interpretationNote: exactIdMatch
      ? 'Identificador compartilhado entre os registros, preservando verificação de compatibilidade de perímetros.'
      : 'Associação inferida exclusivamente por geometria: classificada como CORRESPONDÊNCIA CANDIDATA. Sobreposição geográfica não comprova identidade jurídica nem fraude.',
  };
}

export function classifyMultidimensional(params: {
  parcel?: LandParcel | null;
  overlappingProtectedAreas?: ProtectedArea[];
  overlappingPublicLands?: string[];
  registryEvidence?: RegistryEvidence | null;
  hasSigef?: boolean;
  hasSnci?: boolean;
  hasPerimeterDivergence?: boolean;
}): MultidimensionalLandClassification {
  const conflicts: string[] = [];
  const paOverlaps = params.overlappingProtectedAreas ?? [];
  const publicOverlaps = params.overlappingPublicLands ?? [];

  const hasTI = paOverlaps.some((p) => p.kind === 'terra_indigena');
  const hasUC = paOverlaps.some((p) => p.kind === 'unidade_conservacao');

  if (hasTI) conflicts.push('Sobreposição com território coletivo (Terra Indígena — CF/88, art. 231)');
  if (hasUC) conflicts.push('Sobreposição com área pública / Unidade de Conservação (verificar categoria e regime jurídico)');
  if (publicOverlaps.length > 0) conflicts.push('Sobreposição com área pública informada em fonte oficial');
  if (params.hasPerimeterDivergence) conflicts.push('Divergência de perímetro entre bases cadastrais');

  const reg = params.registryEvidence;
  const hasVerifiedReg = Boolean(reg && reg.reviewedByHuman && (reg.cnm || reg.matriculaNumber));
  const hasSubmittedReg = Boolean(reg && (reg.cnm || reg.matriculaNumber || reg.documentTitle));

  if (!hasVerifiedReg) {
    conflicts.push('Pendência documental: certidão atualizada e cadeia dominial não verificadas');
  }

  let dimensionA: MultidimensionalLandClassification['dimensionA_dominial'] = 'Informação dominial insuficiente';
  if ((hasTI || publicOverlaps.length > 0) && (params.parcel?.sourceType === 'CAR' || hasSubmittedReg)) {
    dimensionA = 'Evidências conflitantes';
  } else if (hasTI || publicOverlaps.length > 0) {
    dimensionA = 'Domínio público informado em fonte oficial';
  } else if (hasVerifiedReg) {
    dimensionA = 'Domínio privado com evidência registral';
  } else if (params.parcel?.sourceType === 'CAR' || params.parcel?.sourceType === 'SIGEF') {
    dimensionA = 'Natureza privada informada em cadastro';
  }

  let dimensionB: MultidimensionalLandClassification['dimensionB_destinacao'] = 'Destinação não identificada';
  if (hasTI) {
    dimensionB = 'Terra Indígena';
  } else if (hasUC) {
    dimensionB = 'Unidade de Conservação';
  } else if (publicOverlaps.length > 0) {
    dimensionB = 'Área pública destinada';
  }

  let dimensionC: MultidimensionalLandClassification['dimensionC_cadastroAmbiental'] = 'Informação indisponível';
  if (params.parcel?.sourceType === 'CAR') {
    const st = (params.parcel.cadastralStatus ?? '').toLowerCase();
    dimensionC =
      st.includes('cancel') || st.includes('pend') || st.includes('susp')
        ? 'CAR em situação que exige verificação'
        : 'CAR identificado';
  }

  let dimensionD: MultidimensionalLandClassification['dimensionD_certificacao'] = 'Informação indisponível';
  if (params.hasSigef || params.parcel?.sourceType === 'SIGEF') {
    dimensionD = 'SIGEF identificado';
  } else if (params.hasSnci || params.parcel?.sourceType === 'SNCI') {
    dimensionD = 'SNCI identificado';
  }

  let dimensionE: MultidimensionalLandClassification['dimensionE_registroImobiliario'] =
    'Registro não identificado na consulta';
  if (hasVerifiedReg) {
    dimensionE = 'Certidão verificada conforme procedimento documentado';
  } else if (hasSubmittedReg) {
    dimensionE = 'Documento registral apresentado';
  } else if (params.parcel?.sourceType === 'ONR_PUBLICO') {
    dimensionE = 'Evidência registral pública identificada';
  }

  return {
    dimensionA_dominial: dimensionA,
    dimensionB_destinacao: dimensionB,
    dimensionC_cadastroAmbiental: dimensionC,
    dimensionD_certificacao: dimensionD,
    dimensionE_registroImobiliario: dimensionE,
    dimensionF_conflitosERestricoes: conflicts,
    legalNote:
      'Classificação multidimensional não binária (FUND-CLASS-001). Não substitui parecer jurídico definitivo nem certidão do Cartório de Registro de Imóveis. Conforme Lei nº 12.651/2012, art. 29, § 2º, a inscrição no CAR não constitui título de propriedade ou posse.',
  };
}
