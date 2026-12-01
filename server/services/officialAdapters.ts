import type { Feature, FeatureCollection, MultiPolygon, Point, Polygon } from 'geojson';
import { AMAZONIA_LEGAL_STATES } from '../../shared/dataSources.ts';
import { computeGeodesicAreaHa } from '../../shared/geospatialEngine.ts';
import type { ArchaeologicalAggregate, DataSourceRecord, LandParcel, ProtectedArea } from '../../shared/types.ts';
import { serverCache } from './cache.ts';
import { territoryStore } from './territoryStore.ts';

const ALLOWED_PROBE_HOSTS = new Set([
  'servicodados.ibge.gov.br',
  'terrabrasilis.dpi.inpe.br',
  'dataserver-coids.inpe.br',
  'geoserver.iphan.gov.br',
  'geoserver.funai.gov.br',
  'geoservicos.raisg.org',
  'geoserver.car.gov.br',
  'pamgia.ibama.gov.br',
]);

function sanitizeCqlString(input: string): string {
  return input.replace(/['";\\]/g, '').trim().slice(0, 80);
}

async function fetchWithTimeout(url: string, timeoutMs = 12000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Unkarya-Inteligencia-Territorial/0.1.0',
        Accept: 'application/json, text/csv, application/xml, */*',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function probeDataSource(sourceId: string): Promise<DataSourceRecord | null> {
  const source = territoryStore.sources.find((s) => s.id === sourceId);
  if (!source) return null;

  const now = new Date().toISOString();
  source.lastSyncAttempt = now;

  if (!source.probeUrl) {
    return source;
  }

  try {
    const parsedUrl = new URL(source.probeUrl);
    if (!['https:', 'http:'].includes(parsedUrl.protocol) || !ALLOWED_PROBE_HOSTS.has(parsedUrl.hostname)) {
      source.operationalStatus = 'Indisponível';
      return source;
    }

    const res = await fetchWithTimeout(source.probeUrl, 9000);
    const bodyPrefix = await res.text();
    const isOgcException = bodyPrefix.includes('ServiceExceptionReport') || bodyPrefix.includes('ExceptionReport');

    if (res.ok && !isOgcException) {
      source.operationalStatus = 'Operacional e verificada';
      source.lastSuccessfulSync = now;
    } else {
      source.operationalStatus = 'Indisponível';
    }
  } catch {
    source.operationalStatus = 'Indisponível';
  }

  return source;
}

export async function fetchAmazoniaStatesGeoJson(): Promise<{
  featureCollection: FeatureCollection;
  retrievedAt: string;
  sourceId: string;
}> {
  const cached = serverCache.get<{ featureCollection: FeatureCollection; retrievedAt: string; sourceId: string }>(
    'ibge-amazonia-states'
  );
  if (cached) return cached;

  const features: Feature[] = [];
  const results = await Promise.allSettled(
    AMAZONIA_LEGAL_STATES.map(async (st) => {
      const url = `https://servicodados.ibge.gov.br/api/v3/malhas/estados/${st.ibgeCode}?formato=application/vnd.geo+json&qualidade=minima`;
      const res = await fetchWithTimeout(url, 12000);
      if (!res.ok) throw new Error(`IBGE HTTP ${res.status}`);
      const fc = (await res.json()) as FeatureCollection;
      const feat = fc.features?.[0];
      if (!feat) return null;
      const areaHa = computeGeodesicAreaHa(feat);
      return {
        ...feat,
        properties: {
          ...(feat.properties ?? {}),
          uf: st.uf,
          name: st.name,
          ibgeCode: st.ibgeCode,
          fullMembership: st.fullMembership,
          areaHa,
          source: 'IBGE Malhas v3',
        },
      } as Feature;
    })
  );

  for (const r of results) {
    if (r.status === 'fulfilled' && r.value) {
      features.push(r.value);
    }
  }

  const now = new Date().toISOString();
  const ibgeSrc = territoryStore.sources.find((s) => s.id === 'ibge-malhas');
  if (ibgeSrc) {
    ibgeSrc.lastSyncAttempt = now;
    if (features.length > 0) {
      ibgeSrc.lastSuccessfulSync = now;
      ibgeSrc.operationalStatus = 'Operacional e verificada';
    }
  }

  const payload = {
    featureCollection: {
      type: 'FeatureCollection',
      features,
    } as FeatureCollection,
    retrievedAt: now,
    sourceId: 'ibge-malhas',
  };

  if (features.length > 0) {
    serverCache.set('ibge-amazonia-states', payload, 1000 * 60 * 60 * 6);
  }
  return payload;
}

export async function fetchMunicipalitiesByUf(ibgeUfCode: number): Promise<{ id: number; nome: string; uf: string }[]> {
  const cacheKey = `ibge-munis-${ibgeUfCode}`;
  const cached = serverCache.get<{ id: number; nome: string; uf: string }[]>(cacheKey);
  if (cached) return cached;

  const url = `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${ibgeUfCode}/municipios`;
  const res = await fetchWithTimeout(url, 10000);
  if (!res.ok) throw new Error(`IBGE Localidades retornou HTTP ${res.status}`);
  const raw = (await res.json()) as { id: number; nome: string; microrregiao?: { mesorregiao?: { UF?: { sigla?: string } } } }[];
  const list = raw.map((m) => ({
    id: m.id,
    nome: m.nome,
    uf: m.microrregiao?.mesorregiao?.UF?.sigla ?? '',
  }));
  serverCache.set(cacheKey, list, 1000 * 60 * 60 * 12);
  return list;
}

export async function fetchMunicipalityGeoJson(municipalityId: number): Promise<Feature<Polygon | MultiPolygon> | null> {
  const cacheKey = `ibge-muni-geo-${municipalityId}`;
  const cached = serverCache.get<Feature<Polygon | MultiPolygon>>(cacheKey);
  if (cached) return cached;

  const url = `https://servicodados.ibge.gov.br/api/v3/malhas/municipios/${municipalityId}?formato=application/vnd.geo+json&qualidade=intermediaria`;
  const res = await fetchWithTimeout(url, 12000);
  if (!res.ok) return null;
  const fc = (await res.json()) as FeatureCollection;
  const feat = fc.features?.[0] as Feature<Polygon | MultiPolygon> | undefined;
  if (!feat) return null;
  serverCache.set(cacheKey, feat, 1000 * 60 * 60 * 12);
  return feat;
}

function mapTerraBrasilisFeatureToProtectedArea(
  feat: Feature<Polygon | MultiPolygon>,
  kind: 'terra_indigena' | 'unidade_conservacao',
  retrievedAt: string
): ProtectedArea {
  const props = feat.properties ?? {};
  const areaHaComputed = computeGeodesicAreaHa(feat);

  if (kind === 'terra_indigena') {
    const code = String(props.terrai_cod ?? props.id ?? feat.id ?? '');
    return {
      id: `ti-${code}`,
      originalCode: code,
      name: String(props.terrai_nom ?? 'Terra Indígena sem nome'),
      kind: 'terra_indigena',
      category: 'Terra Indígena',
      jurisdiction: 'Federal',
      managingAgency: 'FUNAI (via base TerraBrasilis/INPE)',
      recognitionStage: String(props.fase_ti ?? 'Não informado'),
      ethnicity: props.etnia_nome ? String(props.etnia_nome) : undefined,
      areaHaComputed,
      sourceId: 'inpe-terrabrasilis-prodes',
      sourceName: 'INPE TerraBrasilis (prodes-amazon-nb:indigenous_area_amazon_biome)',
      retrievedAt,
      feature: feat,
    };
  }

  const code = String(props.id ?? feat.id ?? '');
  return {
    id: `uc-${code}`,
    originalCode: code,
    name: String(props.nome ?? 'Unidade de Conservação sem nome'),
    kind: 'unidade_conservacao',
    category: String(props.categoria ?? 'Não informada'),
    jurisdiction: props.esfera ? String(props.esfera).toUpperCase() : 'Não informada',
    managingAgency: props.esfera === 'federal' ? 'ICMBio / MMA' : 'Órgão Estadual/Municipal (via CNUC/TerraBrasilis)',
    recognitionStage: props.grupo === 'PI' ? 'Proteção Integral (SNUC)' : props.grupo === 'US' ? 'Uso Sustentável (SNUC)' : String(props.grupo ?? 'SNUC'),
    creationYear: props.ano_cria ? String(props.ano_cria) : undefined,
    areaHaComputed,
    sourceId: 'inpe-terrabrasilis-prodes',
    sourceName: 'INPE TerraBrasilis (prodes-amazon-nb:conservation_units_amazon_biome)',
    retrievedAt,
    feature: feat,
  };
}

export async function searchProtectedAreas(
  query: string,
  kindFilter: 'all' | 'ti' | 'uc' = 'all',
  limit = 12
): Promise<{ items: ProtectedArea[]; retrievedAt: string; upstreamErrors: string[] }> {
  const safeQuery = sanitizeCqlString(query);
  const cacheKey = `pa-search-${kindFilter}-${safeQuery.toLowerCase()}-${limit}`;
  const cached = serverCache.get<{ items: ProtectedArea[]; retrievedAt: string; upstreamErrors: string[] }>(cacheKey);
  if (cached) return cached;

  const now = new Date().toISOString();
  const items: ProtectedArea[] = [];
  const upstreamErrors: string[] = [];

  const queries: Promise<void>[] = [];

  if (kindFilter === 'all' || kindFilter === 'ti') {
    const cql = safeQuery ? `&CQL_FILTER=${encodeURIComponent(`terrai_nom ILIKE '%${safeQuery}%'`)}` : '';
    const url = `https://terrabrasilis.dpi.inpe.br/geoserver/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=prodes-amazon-nb:indigenous_area_amazon_biome&maxFeatures=${limit}${cql}&outputFormat=application/json`;
    queries.push(
      fetchWithTimeout(url, 15000)
        .then(async (res) => {
          const text = await res.text();
          if (!res.ok || text.includes('ServiceExceptionReport')) {
            upstreamErrors.push('TerraBrasilis WFS (Terras Indígenas) indisponível temporariamente.');
            return;
          }
          const fc = JSON.parse(text) as FeatureCollection<Polygon | MultiPolygon>;
          for (const f of fc.features ?? []) {
            if (f.geometry) items.push(mapTerraBrasilisFeatureToProtectedArea(f, 'terra_indigena', now));
          }
        })
        .catch(() => {
          upstreamErrors.push('Timeout ou erro de rede ao consultar Terras Indígenas no TerraBrasilis.');
        })
    );
  }

  if (kindFilter === 'all' || kindFilter === 'uc') {
    const cql = safeQuery ? `&CQL_FILTER=${encodeURIComponent(`nome ILIKE '%${safeQuery}%'`)}` : '';
    const url = `https://terrabrasilis.dpi.inpe.br/geoserver/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=prodes-amazon-nb:conservation_units_amazon_biome&maxFeatures=${limit}${cql}&outputFormat=application/json`;
    queries.push(
      fetchWithTimeout(url, 15000)
        .then(async (res) => {
          const text = await res.text();
          if (!res.ok || text.includes('ServiceExceptionReport')) {
            upstreamErrors.push('TerraBrasilis WFS (Unidades de Conservação) indisponível temporariamente.');
            return;
          }
          const fc = JSON.parse(text) as FeatureCollection<Polygon | MultiPolygon>;
          for (const f of fc.features ?? []) {
            if (f.geometry) items.push(mapTerraBrasilisFeatureToProtectedArea(f, 'unidade_conservacao', now));
          }
        })
        .catch(() => {
          upstreamErrors.push('Timeout ou erro de rede ao consultar Unidades de Conservação no TerraBrasilis.');
        })
    );
  }

  await Promise.all(queries);

  const prodesSrc = territoryStore.sources.find((s) => s.id === 'inpe-terrabrasilis-prodes');
  if (prodesSrc) {
    prodesSrc.lastSyncAttempt = now;
    if (items.length > 0 && upstreamErrors.length === 0) {
      prodesSrc.lastSuccessfulSync = now;
      prodesSrc.operationalStatus = 'Operacional e verificada';
    }
  }

  const result = { items, retrievedAt: now, upstreamErrors };
  if (items.length > 0) {
    serverCache.set(cacheKey, result, 1000 * 60 * 30);
  }
  return result;
}

export async function fetchProtectedAreasByBbox(
  bbox: [number, number, number, number],
  kindFilter: 'all' | 'ti' | 'uc' = 'all',
  maxFeatures = 25
): Promise<{ items: ProtectedArea[]; retrievedAt: string; upstreamErrors: string[] }> {
  const bboxStr = bbox.map((n) => n.toFixed(4)).join(',');
  const cacheKey = `pa-bbox-${kindFilter}-${bboxStr}-${maxFeatures}`;
  const cached = serverCache.get<{ items: ProtectedArea[]; retrievedAt: string; upstreamErrors: string[] }>(cacheKey);
  if (cached) return cached;

  const now = new Date().toISOString();
  const items: ProtectedArea[] = [];
  const upstreamErrors: string[] = [];
  const jobs: Promise<void>[] = [];

  if (kindFilter === 'all' || kindFilter === 'ti') {
    const url = `https://terrabrasilis.dpi.inpe.br/geoserver/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=prodes-amazon-nb:indigenous_area_amazon_biome&bbox=${bboxStr},EPSG:4326&maxFeatures=${maxFeatures}&outputFormat=application/json`;
    jobs.push(
      fetchWithTimeout(url, 14000)
        .then(async (res) => {
          const text = await res.text();
          if (!res.ok || text.includes('ServiceExceptionReport')) {
            upstreamErrors.push('Erro upstream WFS (Terras Indígenas).');
            return;
          }
          const fc = JSON.parse(text) as FeatureCollection<Polygon | MultiPolygon>;
          for (const f of fc.features ?? []) {
            if (f.geometry) items.push(mapTerraBrasilisFeatureToProtectedArea(f, 'terra_indigena', now));
          }
        })
        .catch(() => {
          upstreamErrors.push('Timeout WFS Terras Indígenas.');
        })
    );
  }

  if (kindFilter === 'all' || kindFilter === 'uc') {
    const url = `https://terrabrasilis.dpi.inpe.br/geoserver/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=prodes-amazon-nb:conservation_units_amazon_biome&bbox=${bboxStr},EPSG:4326&maxFeatures=${maxFeatures}&outputFormat=application/json`;
    jobs.push(
      fetchWithTimeout(url, 14000)
        .then(async (res) => {
          const text = await res.text();
          if (!res.ok || text.includes('ServiceExceptionReport')) {
            upstreamErrors.push('Erro upstream WFS (Unidades de Conservação).');
            return;
          }
          const fc = JSON.parse(text) as FeatureCollection<Polygon | MultiPolygon>;
          for (const f of fc.features ?? []) {
            if (f.geometry) items.push(mapTerraBrasilisFeatureToProtectedArea(f, 'unidade_conservacao', now));
          }
        })
        .catch(() => {
          upstreamErrors.push('Timeout WFS Unidades de Conservação.');
        })
    );
  }

  await Promise.all(jobs);
  const result = { items, retrievedAt: now, upstreamErrors };
  if (items.length > 0) {
    serverCache.set(cacheKey, result, 1000 * 60 * 15);
  }
  return result;
}

export async function fetchProdesDeforestationByBbox(
  bbox: [number, number, number, number],
  yearFrom = 2018,
  yearTo = 2025,
  maxFeatures = 180
): Promise<{
  featureCollection: FeatureCollection<Polygon | MultiPolygon>;
  retrievedAt: string;
  available: boolean;
  note: string;
}> {
  const bboxStr = bbox.map((n) => n.toFixed(4)).join(',');
  const cacheKey = `prodes-bbox-${bboxStr}-${yearFrom}-${yearTo}-${maxFeatures}`;
  const cached = serverCache.get<{
    featureCollection: FeatureCollection<Polygon | MultiPolygon>;
    retrievedAt: string;
    available: boolean;
    note: string;
  }>(cacheKey);
  if (cached) return cached;

  const now = new Date().toISOString();
  const cql = `BBOX(geom,${bbox[0]},${bbox[1]},${bbox[2]},${bbox[3]}) AND year >= ${Number(yearFrom)} AND year <= ${Number(yearTo)}`;
  const url = `https://terrabrasilis.dpi.inpe.br/geoserver/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=prodes-amazon-nb:yearly_deforestation_biome&CQL_FILTER=${encodeURIComponent(cql)}&maxFeatures=${maxFeatures}&outputFormat=application/json`;

  try {
    const res = await fetchWithTimeout(url, 18000);
    const text = await res.text();
    if (!res.ok || text.includes('ServiceExceptionReport')) {
      return {
        featureCollection: { type: 'FeatureCollection', features: [] },
        retrievedAt: now,
        available: false,
        note: 'Fonte PRODES WFS retornou erro ou indisponibilidade para o recorte solicitado.',
      };
    }
    const fc = JSON.parse(text) as FeatureCollection<Polygon | MultiPolygon>;
    const payload = {
      featureCollection: fc,
      retrievedAt: now,
      available: true,
      note: `Polígonos PRODES (${yearFrom}–${yearTo}) obtidos via TerraBrasilis WFS (limite de consulta por recorte: ${maxFeatures} feições).`,
    };
    serverCache.set(cacheKey, payload, 1000 * 60 * 15);
    return payload;
  } catch {
    return {
      featureCollection: { type: 'FeatureCollection', features: [] },
      retrievedAt: now,
      available: false,
      note: 'Timeout ao consultar polígonos PRODES no servidor INPE TerraBrasilis.',
    };
  }
}

const AMAZONIA_STATE_NAMES = new Set([
  'ACRE',
  'AMAZONAS',
  'AMAPÁ',
  'AMAPA',
  'MARANHÃO',
  'MARANHAO',
  'MATO GROSSO',
  'PARÁ',
  'PARA',
  'RONDÔNIA',
  'RONDONIA',
  'RORAIMA',
  'TOCANTINS',
]);

export async function fetchInpeDailyFires(bbox?: [number, number, number, number]): Promise<{
  featureCollection: FeatureCollection<Point>;
  fileName: string;
  retrievedAt: string;
  totalAmazoniaCount: number;
  available: boolean;
  note: string;
}> {
  const cachedAll = serverCache.get<{
    features: Feature<Point>[];
    fileName: string;
    retrievedAt: string;
  }>('inpe-fires-daily-all');

  let allFeatures: Feature<Point>[] = [];
  let fileName = '';
  let retrievedAt = new Date().toISOString();

  if (cachedAll) {
    allFeatures = cachedAll.features;
    fileName = cachedAll.fileName;
    retrievedAt = cachedAll.retrievedAt;
  } else {
    const dirUrl = 'https://dataserver-coids.inpe.br/queimadas/queimadas/focos/csv/diario/Brasil/';
    try {
      const dirRes = await fetchWithTimeout(dirUrl, 10000);
      if (!dirRes.ok) throw new Error(`HTTP ${dirRes.status}`);
      const html = await dirRes.text();
      const matches = Array.from(html.matchAll(/href="(focos_diario_br_\d{8}\.csv)"/g)).map((m) => m[1]);
      if (matches.length === 0) throw new Error('Nenhum arquivo CSV diário listado pelo servidor INPE');

      // Prefer latest file with meaningful size, or fall back to previous day if today's file just opened at 00:00 UTC
      const sortedFiles = Array.from(new Set(matches)).sort();
      const candidateFiles = sortedFiles.slice(-2).reverse();

      const seenIds = new Set<string>();
      const parsedFeatures: Feature<Point>[] = [];
      const usedFiles: string[] = [];

      for (const fname of candidateFiles) {
        const csvRes = await fetchWithTimeout(`${dirUrl}${fname}`, 15000);
        if (!csvRes.ok) continue;
        const csvText = await csvRes.text();
        const lines = csvText.split(/\r?\n/);
        if (lines.length < 2) continue;

        const headers = lines[0].split(',').map((h) => h.trim());
        const idx = (col: string) => headers.indexOf(col);
        const idIdx = idx('id');
        const latIdx = idx('lat');
        const lonIdx = idx('lon');
        const dtIdx = idx('data_hora_gmt');
        const satIdx = idx('satelite');
        const munIdx = idx('municipio');
        const estIdx = idx('estado');
        const biomaIdx = idx('bioma');
        const frpIdx = idx('frp');

        usedFiles.push(fname);

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;
          const cols = line.split(',');
          const estado = (cols[estIdx] ?? '').trim().toUpperCase();
          if (!AMAZONIA_STATE_NAMES.has(estado)) continue;

          const id = (cols[idIdx] ?? `${i}_${fname}`).trim();
          if (seenIds.has(id)) continue;
          seenIds.add(id);

          const lat = Number(cols[latIdx]);
          const lon = Number(cols[lonIdx]);
          if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;

          parsedFeatures.push({
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: [lon, lat],
            },
            properties: {
              id,
              data_hora_gmt: (cols[dtIdx] ?? '').trim(),
              satelite: (cols[satIdx] ?? 'N/I').trim(),
              municipio: (cols[munIdx] ?? '').trim(),
              estado,
              bioma: (cols[biomaIdx] ?? '').trim(),
              frp: cols[frpIdx] ? Number(cols[frpIdx]) : null,
              sourceFile: fname,
            },
          });
        }
      }

      fileName = usedFiles.join(' + ');
      allFeatures = parsedFeatures;
      retrievedAt = new Date().toISOString();

      const fireSrc = territoryStore.sources.find((s) => s.id === 'inpe-queimadas');
      if (fireSrc) {
        fireSrc.lastSyncAttempt = retrievedAt;
        fireSrc.lastSuccessfulSync = retrievedAt;
        fireSrc.operationalStatus = 'Operacional e verificada';
      }

      serverCache.set('inpe-fires-daily-all', { features: allFeatures, fileName, retrievedAt }, 1000 * 60 * 15);
    } catch {
      const fireSrc = territoryStore.sources.find((s) => s.id === 'inpe-queimadas');
      if (fireSrc) {
        fireSrc.lastSyncAttempt = retrievedAt;
        fireSrc.operationalStatus = 'Indisponível';
      }
      return {
        featureCollection: { type: 'FeatureCollection', features: [] },
        fileName: '',
        retrievedAt,
        totalAmazoniaCount: 0,
        available: false,
        note: 'Não foi possível conectar ao servidor diário do INPE Programa Queimadas.',
      };
    }
  }

  const filtered = bbox
    ? allFeatures.filter((f) => {
        const [lon, lat] = f.geometry.coordinates;
        return lon >= bbox[0] && lon <= bbox[2] && lat >= bbox[1] && lat <= bbox[3];
      })
    : allFeatures;

  return {
    featureCollection: {
      type: 'FeatureCollection',
      features: filtered,
    },
    fileName,
    retrievedAt,
    totalAmazoniaCount: allFeatures.length,
    available: true,
    note: `Dados reais do INPE Programa Queimadas (${fileName}), filtrados para os 9 estados da Amazônia Legal e deduplicados por ID de detecção.`,
  };
}

export async function fetchIphanAggregateByUf(uf: string): Promise<ArchaeologicalAggregate> {
  const safeUf = uf.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 2);
  const cacheKey = `iphan-agg-${safeUf}`;
  const cached = serverCache.get<ArchaeologicalAggregate>(cacheKey);
  if (cached) return cached;

  const now = new Date().toISOString();
  // Query ONLY resultType=hits so ZERO exact coordinates of vulnerable archaeological sites are ever retrieved or exposed (ARCH-PROT-001).
  const url = `https://geoserver.iphan.gov.br/geoserver/ows?service=WFS&version=1.1.0&request=GetFeature&typeName=SICG:bem_poligono&resultType=hits&CQL_FILTER=${encodeURIComponent(`sg_uf='${safeUf}'`)}`;

  try {
    const res = await fetchWithTimeout(url, 9000);
    const xml = await res.text();
    const match = xml.match(/numberOfFeatures="(\d+)"/);
    if (res.ok && match) {
      const count = Number(match[1]);
      const agg: ArchaeologicalAggregate = {
        uf: safeUf,
        registeredCount: count,
        sourceId: 'iphan-sicg',
        availability: count === 0 ? 'Nenhuma ocorrência identificada' : 'Disponível',
        generalizationNote:
          'Contagem agregada estadual obtida via resultType=hits no IPHAN/SICG. Coordenadas pontuais são suprimidas pela política ARCH-PROT-001 para proteção do patrimônio arqueológico.',
        retrievedAt: now,
      };
      serverCache.set(cacheKey, agg, 1000 * 60 * 60 * 6);
      return agg;
    }
  } catch {
    // Fallback to honest unavailability
  }

  return {
    uf: safeUf,
    registeredCount: null,
    sourceId: 'iphan-sicg',
    availability: 'Fonte indisponível',
    generalizationNote:
      'Consulta agregada ao IPHAN/SICG indisponível no momento. A ausência de registro não implica ausência de patrimônio arqueológico.',
    retrievedAt: now,
  };
}

const UF_BBOXES: { uf: string; bbox: [number, number, number, number] }[] = [
  { uf: 'ac', bbox: [-74.0, -11.2, -66.6, -7.1] },
  { uf: 'am', bbox: [-73.8, -9.9, -56.1, 2.3] },
  { uf: 'ap', bbox: [-54.9, -1.3, -49.8, 4.5] },
  { uf: 'ma', bbox: [-48.7, -10.3, -41.7, -1.0] },
  { uf: 'mt', bbox: [-61.7, -18.1, -50.2, -7.3] },
  { uf: 'pa', bbox: [-58.9, -9.9, -46.0, 2.6] },
  { uf: 'ro', bbox: [-66.8, -13.7, -59.7, -7.9] },
  { uf: 'rr', bbox: [-64.8, -1.6, -58.8, 5.3] },
  { uf: 'to', bbox: [-50.8, -13.5, -45.7, -5.1] },
];

function inferAmazoniaUfsForBbox(bbox: [number, number, number, number]): string[] {
  const hits = UF_BBOXES.filter(
    (item) =>
      item.bbox[0] <= bbox[2] &&
      item.bbox[2] >= bbox[0] &&
      item.bbox[1] <= bbox[3] &&
      item.bbox[3] >= bbox[1]
  ).map((item) => item.uf);
  return hits.length > 0 ? hits.slice(0, 3) : ['pa', 'ro', 'mt'];
}

export async function fetchSicarCarByBbox(
  bbox: [number, number, number, number],
  explicitUf?: string,
  maxFeatures = 35
): Promise<{
  featureCollection: FeatureCollection<Polygon | MultiPolygon>;
  parcels: LandParcel[];
  retrievedAt: string;
  available: boolean;
  note: string;
}> {
  const ufs = explicitUf
    ? [explicitUf.replace(/[^a-zA-Z]/g, '').toLowerCase().slice(0, 2)]
    : inferAmazoniaUfsForBbox(bbox);
  const bboxStr = bbox.map((n) => n.toFixed(4)).join(',');
  const cacheKey = `sicar-car-${ufs.join('_')}-${bboxStr}-${maxFeatures}`;
  const cached = serverCache.get<{
    featureCollection: FeatureCollection<Polygon | MultiPolygon>;
    parcels: LandParcel[];
    retrievedAt: string;
    available: boolean;
    note: string;
  }>(cacheKey);
  if (cached) return cached;

  const now = new Date().toISOString();
  const features: Feature<Polygon | MultiPolygon>[] = [];
  const parcels: LandParcel[] = [];

  await Promise.allSettled(
    ufs.map(async (uf) => {
      const url = `https://geoserver.car.gov.br/geoserver/sicar/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=sicar:sicar_imoveis_${uf}&bbox=${bboxStr},EPSG:4326&maxFeatures=${Math.max(10, Math.floor(maxFeatures / ufs.length))}&outputFormat=application/json`;
      const res = await fetchWithTimeout(url, 14000);
      if (!res.ok) return;
      const text = await res.text();
      if (text.includes('ServiceExceptionReport') || text.includes('ExceptionReport')) return;
      const fc = JSON.parse(text) as FeatureCollection<Polygon | MultiPolygon>;
      for (const f of fc.features ?? []) {
        if (!f.geometry) continue;
        const props = (f.properties ?? {}) as Record<string, unknown>;
        const code = String(props.cod_imovel ?? f.id ?? `CAR-${uf}-${parcels.length}`);
        const areaComputed = computeGeodesicAreaHa(f);
        features.push(f);
        parcels.push({
          id: `sicar-${code}`,
          sourceType: 'CAR',
          originalCode: code,
          name: `${props.municipio ?? ''} (${props.uf ?? uf.toUpperCase()}) · ${props.tipo_imovel ?? 'IRU'}`,
          uf: props.uf ? String(props.uf) : uf.toUpperCase(),
          municipality: props.municipio ? String(props.municipio) : undefined,
          cadastralStatus: props.condicao ? String(props.condicao) : props.status_imovel ? String(props.status_imovel) : undefined,
          declaredAreaHa: typeof props.area === 'number' ? props.area : undefined,
          computedAreaHa: areaComputed,
          sourceId: 'sicar-car',
          retrievedAt: now,
          feature: f,
        });
      }
    })
  );

  const carSrc = territoryStore.sources.find((s) => s.id === 'sicar-car');
  if (carSrc) {
    carSrc.lastSyncAttempt = now;
    if (features.length > 0) {
      carSrc.lastSuccessfulSync = now;
      carSrc.operationalStatus = 'Operacional e verificada';
    }
  }

  const payload = {
    featureCollection: { type: 'FeatureCollection', features } as FeatureCollection<Polygon | MultiPolygon>,
    parcels,
    retrievedAt: now,
    available: true,
    note: `Consulta ao vivo no SICAR WFS (${ufs.map((u) => u.toUpperCase()).join(', ')}): ${features.length} imóveis retornados (limite ${maxFeatures} feições por recorte).`,
  };
  serverCache.set(cacheKey, payload, 1000 * 60 * 15);
  return payload;
}

async function queryPamgiaFeatureServer(
  servicePath: string,
  bbox: [number, number, number, number],
  maxFeatures = 40
): Promise<FeatureCollection<Polygon | MultiPolygon> | null> {
  const bboxStr = bbox.map((n) => n.toFixed(4)).join(',');
  const url = `https://pamgia.ibama.gov.br/server/rest/services/${servicePath}/FeatureServer/0/query?where=1%3D1&geometry=${bboxStr}&geometryType=esriGeometryEnvelope&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=true&outSR=4326&resultRecordCount=${maxFeatures}&f=geojson`;
  const res = await fetchWithTimeout(url, 15000);
  if (!res.ok) return null;
  const fc = (await res.json()) as FeatureCollection<Polygon | MultiPolygon> & { error?: unknown };
  if (fc.error || !Array.isArray(fc.features)) return null;
  return fc;
}

export async function fetchIncraSigefByBbox(
  bbox: [number, number, number, number],
  maxFeatures = 35
): Promise<{
  featureCollection: FeatureCollection<Polygon | MultiPolygon>;
  parcels: LandParcel[];
  retrievedAt: string;
  available: boolean;
  note: string;
}> {
  const bboxStr = bbox.map((n) => n.toFixed(4)).join(',');
  const cacheKey = `sigef-pamgia-${bboxStr}-${maxFeatures}`;
  const cached = serverCache.get<{
    featureCollection: FeatureCollection<Polygon | MultiPolygon>;
    parcels: LandParcel[];
    retrievedAt: string;
    available: boolean;
    note: string;
  }>(cacheKey);
  if (cached) return cached;

  const now = new Date().toISOString();
  try {
    const fc = await queryPamgiaFeatureServer('BasesSincronizadas/lim_sigef_publico_incra_p', bbox, maxFeatures);
    if (!fc) throw new Error('SIGEF indisponível');
    const parcels: LandParcel[] = [];
    for (const f of fc.features) {
      if (!f.geometry) continue;
      const p = (f.properties ?? {}) as Record<string, unknown>;
      const code = String(p.parcela_co ?? p.codigo_imo ?? f.id ?? `SIGEF-${parcels.length}`);
      parcels.push({
        id: `sigef-${code}`,
        sourceType: 'SIGEF',
        originalCode: code,
        name: String(p.nome_area ?? `Parcela SIGEF ${code.slice(0, 8)}`),
        cadastralStatus: p.status ? String(p.status) : p.situacao_i ? String(p.situacao_i) : undefined,
        computedAreaHa: computeGeodesicAreaHa(f),
        sourceId: 'incra-sigef',
        retrievedAt: now,
        feature: f,
      });
    }
    const payload = {
      featureCollection: fc,
      parcels,
      retrievedAt: now,
      available: true,
      note: `SIGEF INCRA público via PAMGIA: ${parcels.length} parcelas certificadas retornadas.`,
    };
    serverCache.set(cacheKey, payload, 1000 * 60 * 15);
    return payload;
  } catch {
    return {
      featureCollection: { type: 'FeatureCollection', features: [] },
      parcels: [],
      retrievedAt: now,
      available: false,
      note: 'Serviço SIGEF público via PAMGIA temporariamente indisponível.',
    };
  }
}

export async function fetchSfbPublicLandsByBbox(
  bbox: [number, number, number, number],
  maxFeatures = 25
): Promise<{
  featureCollection: FeatureCollection<Polygon | MultiPolygon>;
  parcels: LandParcel[];
  retrievedAt: string;
  available: boolean;
}> {
  const bboxStr = bbox.map((n) => n.toFixed(4)).join(',');
  const cacheKey = `sfb-pamgia-${bboxStr}-${maxFeatures}`;
  const cached = serverCache.get<{
    featureCollection: FeatureCollection<Polygon | MultiPolygon>;
    parcels: LandParcel[];
    retrievedAt: string;
    available: boolean;
  }>(cacheKey);
  if (cached) return cached;

  const now = new Date().toISOString();
  try {
    const fc = await queryPamgiaFeatureServer('BasesSincronizadas/lim_ter_pub_n_desti_sfb_a', bbox, maxFeatures);
    if (!fc) throw new Error('SFB indisponível');
    const parcels: LandParcel[] = fc.features
      .filter((f) => Boolean(f.geometry))
      .map((f, i) => {
        const p = (f.properties ?? {}) as Record<string, unknown>;
        const code = String(p.codigo ?? p.objectid ?? `SFB-${i}`);
        return {
          id: `cnfp-${code}`,
          sourceType: 'CNFP',
          originalCode: code,
          name: String(p.nome ?? p.categoria ?? 'Terra Pública SFB/CNFP'),
          uf: p.uf ? String(p.uf) : undefined,
          cadastralStatus: `${p.classe ?? 'Pública'} · ${p.protecao ?? 'Não destinada'}`,
          declaredAreaHa: typeof p.area_ha === 'number' ? p.area_ha : undefined,
          computedAreaHa: computeGeodesicAreaHa(f),
          sourceId: 'sfb-cnfp',
          retrievedAt: now,
          feature: f,
        };
      });
    const payload = { featureCollection: fc, parcels, retrievedAt: now, available: true };
    serverCache.set(cacheKey, payload, 1000 * 60 * 15);
    return payload;
  } catch {
    return {
      featureCollection: { type: 'FeatureCollection', features: [] },
      parcels: [],
      retrievedAt: now,
      available: false,
    };
  }
}

export async function fetchAnmMiningByBbox(
  bbox: [number, number, number, number],
  maxFeatures = 50
): Promise<{
  featureCollection: FeatureCollection<Polygon | MultiPolygon>;
  retrievedAt: string;
  available: boolean;
  note: string;
}> {
  const bboxStr = bbox.map((n) => n.toFixed(4)).join(',');
  const cacheKey = `anm-pamgia-${bboxStr}-${maxFeatures}`;
  const cached = serverCache.get<{
    featureCollection: FeatureCollection<Polygon | MultiPolygon>;
    retrievedAt: string;
    available: boolean;
    note: string;
  }>(cacheKey);
  if (cached) return cached;

  const now = new Date().toISOString();
  try {
    const fc = await queryPamgiaFeatureServer('BasesSincronizadas/lim_processo_minerarios_anm_a', bbox, maxFeatures);
    if (!fc) throw new Error('ANM indisponível');
    const payload = {
      featureCollection: fc,
      retrievedAt: now,
      available: true,
      note: `ANM SIGMINE via PAMGIA: ${fc.features.length} processos minerários no recorte.`,
    };
    serverCache.set(cacheKey, payload, 1000 * 60 * 15);
    return payload;
  } catch {
    return {
      featureCollection: { type: 'FeatureCollection', features: [] },
      retrievedAt: now,
      available: false,
      note: 'Fonte ANM SIGMINE via PAMGIA temporariamente indisponível.',
    };
  }
}

export async function fetchIbamaEmbargosByBbox(
  bbox: [number, number, number, number],
  includePersonalIdentifiers = false,
  maxFeatures = 40
): Promise<{
  featureCollection: FeatureCollection<Polygon | MultiPolygon>;
  retrievedAt: string;
  available: boolean;
  note: string;
}> {
  const bboxStr = bbox.map((n) => n.toFixed(4)).join(',');
  const cacheKey = `ibama-emb-${bboxStr}-${includePersonalIdentifiers ? 'priv' : 'pub'}-${maxFeatures}`;
  const cached = serverCache.get<{
    featureCollection: FeatureCollection<Polygon | MultiPolygon>;
    retrievedAt: string;
    available: boolean;
    note: string;
  }>(cacheKey);
  if (cached) return cached;

  const now = new Date().toISOString();
  try {
    const fc = await queryPamgiaFeatureServer('01_Publicacoes_Bases/adm_embargos_ibama_a', bbox, maxFeatures);
    if (!fc) throw new Error('IBAMA Embargos indisponível');
    // Scrub personal CPF/CNPJ/name fields from public profile responses (LGPD)
    const sanitizedFeatures = fc.features.map((f) => {
      const props = { ...(f.properties ?? {}) } as Record<string, unknown>;
      if (!includePersonalIdentifiers) {
        delete props.cpf_cnpj_embargado;
        delete props.nome_embargado;
      }
      return { ...f, properties: props };
    });
    const payload = {
      featureCollection: { type: 'FeatureCollection', features: sanitizedFeatures } as FeatureCollection<Polygon | MultiPolygon>,
      retrievedAt: now,
      available: true,
      note: `IBAMA Embargos via PAMGIA: ${sanitizedFeatures.length} termos no recorte.`,
    };
    serverCache.set(cacheKey, payload, 1000 * 60 * 15);
    return payload;
  } catch {
    return {
      featureCollection: { type: 'FeatureCollection', features: [] },
      retrievedAt: now,
      available: false,
      note: 'Serviço IBAMA Embargos temporariamente indisponível.',
    };
  }
}

export async function fetchDeterAlertsByBbox(
  bbox: [number, number, number, number],
  maxFeatures = 60
): Promise<{
  featureCollection: FeatureCollection<Polygon | MultiPolygon>;
  retrievedAt: string;
  available: boolean;
  note: string;
}> {
  const bboxStr = bbox.map((n) => n.toFixed(4)).join(',');
  const cacheKey = `deter-pamgia-${bboxStr}-${maxFeatures}`;
  const cached = serverCache.get<{
    featureCollection: FeatureCollection<Polygon | MultiPolygon>;
    retrievedAt: string;
    available: boolean;
    note: string;
  }>(cacheKey);
  if (cached) return cached;

  const now = new Date().toISOString();
  try {
    const fc = await queryPamgiaFeatureServer('lim_deter_amz_public_a', bbox, maxFeatures);
    if (!fc) throw new Error('DETER PAMGIA indisponível');
    const payload = {
      featureCollection: fc,
      retrievedAt: now,
      available: true,
      note: `DETER Amazônia via PAMGIA: ${fc.features.length} alertas no recorte.`,
    };
    serverCache.set(cacheKey, payload, 1000 * 60 * 15);
    return payload;
  } catch {
    return {
      featureCollection: { type: 'FeatureCollection', features: [] },
      retrievedAt: now,
      available: false,
      note: 'Alertas DETER temporariamente indisponíveis.',
    };
  }
}

export function getExternalAdaptersReadiness() {
  return {
    zeroConfigPublicCore: {
      operational: true,
      status: 'Operacional sem variáveis de ambiente ou tokens externos',
      activeProviders: [
        'IBGE Malhas e Localidades',
        'INPE Programa Queimadas (CSV diário)',
        'INPE TerraBrasilis PRODES (WFS)',
        'SICAR / CAR (WFS público)',
        'INCRA SIGEF, ANM SIGMINE, SFB CNFP, IBAMA Embargos e DETER (PAMGIA)',
        'IPHAN SICG (agregado estadual)',
        'Motor Geodésico e Assistente Determinístico local',
      ],
    },
    googleEarthEngine: {
      configured: Boolean(process.env.GOOGLE_EARTH_ENGINE_PROJECT_ID && process.env.GOOGLE_APPLICATION_CREDENTIALS),
      projectIdConfigured: Boolean(process.env.GOOGLE_EARTH_ENGINE_PROJECT_ID),
      status: Boolean(process.env.GOOGLE_EARTH_ENGINE_PROJECT_ID && process.env.GOOGLE_APPLICATION_CREDENTIALS)
        ? 'Credenciais configuradas no servidor'
        : 'Expansão institucional opcional (não exigida para operação padrão)',
      requirements: [
        'Opcional: Projeto Google Cloud dedicado à Unkarya com API Earth Engine habilitada para séries raster 30 m.',
      ],
    },
    onrSigRi: {
      levelA_publicRedirect: {
        status: 'Operacional (encaminhamento oficial sem token)',
        url: 'https://mapa.onr.org.br/',
      },
      levelB_documentImport: {
        status: 'Operacional (importação legítima com revisão humana obrigatória, sem token)',
      },
      levelC_institutionalApi: {
        configured: Boolean(process.env.ONR_INSTITUTIONAL_ENDPOINT && process.env.ONR_API_TOKEN),
        status: Boolean(process.env.ONR_INSTITUTIONAL_ENDPOINT && process.env.ONR_API_TOKEN)
          ? 'Credenciais institucionais configuradas'
          : 'Expansão opcional sob convênio institucional ONR (ACT nº 32/2025)',
      },
    },
  };
}
