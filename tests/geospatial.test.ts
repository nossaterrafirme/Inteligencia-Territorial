import assert from 'node:assert/strict';
import test from 'node:test';
import * as turf from '@turf/turf';
import type { Feature, Polygon } from 'geojson';
import {
  classifyMultidimensional,
  computeGeodesicAreaHa,
  generateAnalyticalBuffers,
  matchHeterogeneousRecords,
  runDeterministicCrossAnalysis,
} from '../shared/geospatialEngine.ts';
import type { LandParcel, ProtectedArea } from '../shared/types.ts';

// Helper: deterministic 0.1 deg x 0.1 deg polygon near Rondônia (-61.5, -10.5)
function makeSquarePolygon(minLon: number, minLat: number, sizeDeg: number): Feature<Polygon> {
  return turf.polygon([
    [
      [minLon, minLat],
      [minLon + sizeDeg, minLat],
      [minLon + sizeDeg, minLat + sizeDeg],
      [minLon, minLat + sizeDeg],
      [minLon, minLat],
    ],
  ]) as Feature<Polygon>;
}

test('GEO-CRS-001: cálculo geodésico em hectares não usa área em graus²', () => {
  const poly = makeSquarePolygon(-61.5, -10.5, 0.1); // ~11 km x ~11.1 km ≈ 12.100 ha
  const ha = computeGeodesicAreaHa(poly);
  assert.ok(ha > 11_000 && ha < 13_000, `Expected ~12,100 ha, got ${ha}`);
});

test('GEO-BUFFER-001: modo disjunto produz anéis crescentes sem dupla contagem', () => {
  const poly = makeSquarePolygon(-61.5, -10.5, 0.05);
  const disjointBands = generateAnalyticalBuffers(poly, [1, 5, 10], false);

  assert.equal(disjointBands.length, 4); // interior + 0-1 + 1-5 + 5-10
  assert.equal(disjointBands[0].bandId, 'interior');
  assert.equal(disjointBands[1].bandId, 'ring-0-1');
  assert.equal(disjointBands[2].bandId, 'ring-1-5');
  assert.equal(disjointBands[3].bandId, 'ring-5-10');

  const cumBands = generateAnalyticalBuffers(poly, [1, 5, 10], true);
  assert.equal(cumBands.length, 4);
  assert.equal(cumBands[1].bandId, 'cum-0-1');
  assert.equal(cumBands[2].bandId, 'cum-0-5');
  assert.equal(cumBands[3].bandId, 'cum-0-10');

  // Sum of disjoint ring areas must approximate outer 0-10 cumulative ring area
  const sumDisjoint = disjointBands[1].areaHa + disjointBands[2].areaHa + disjointBands[3].areaHa;
  const ratio = sumDisjoint / cumBands[3].areaHa;
  assert.ok(ratio > 0.98 && ratio < 1.02, `Disjoint sum (${sumDisjoint}) vs cumulative 0-10 (${cumBands[3].areaHa})`);
});

test('FUND-MATCH-001: comparação geométrica classifica códigos distintos como correspondencia_candidata_geometrica', () => {
  const featA = makeSquarePolygon(-61.5, -10.5, 0.1);
  const featB = makeSquarePolygon(-61.45, -10.5, 0.1); // 50% overlap

  const parcelA: LandParcel = {
    id: 'car-1',
    sourceType: 'CAR',
    originalCode: 'RO-1100049-AAAA',
    name: 'Imóvel Teste A',
    computedAreaHa: computeGeodesicAreaHa(featA),
    sourceId: 'teste-local',
    retrievedAt: new Date().toISOString(),
    feature: featA,
  };

  const parcelB: LandParcel = {
    id: 'sigef-1',
    sourceType: 'SIGEF',
    originalCode: 'SIGEF-9999-BBBB',
    name: 'Parcela Teste B',
    computedAreaHa: computeGeodesicAreaHa(featB),
    sourceId: 'teste-local',
    retrievedAt: new Date().toISOString(),
    feature: featB,
  };

  const candidateMatch = matchHeterogeneousRecords(parcelA, parcelB);
  assert.equal(candidateMatch.matchBasis, 'correspondencia_candidata_geometrica');
  assert.ok(candidateMatch.commonAreaHa > 5_000, 'Expected common area > 5000 ha');
  assert.ok(candidateMatch.divergentAreaHa > 10_000, 'Expected divergent area > 10000 ha');
  assert.ok(candidateMatch.iou > 0.25 && candidateMatch.iou < 0.45, `Expected IoU ~0.33, got ${candidateMatch.iou}`);

  const exactMatch = matchHeterogeneousRecords(parcelA, { ...parcelB, originalCode: 'RO-1100049-AAAA' });
  assert.equal(exactMatch.matchBasis, 'identificador_exato');
});

test('FUND-CLASS-001: CAR isolado nunca gera domínio privado com evidência registral e TI ativa Evidências conflitantes', () => {
  const poly = makeSquarePolygon(-61.5, -10.5, 0.04);
  const carOnly: LandParcel = {
    id: 'car-only',
    sourceType: 'CAR',
    originalCode: 'PA-1504802-XYZ',
    name: 'CAR Teste',
    computedAreaHa: computeGeodesicAreaHa(poly),
    sourceId: 'teste-local',
    retrievedAt: new Date().toISOString(),
    feature: poly,
  };

  const classIsolated = classifyMultidimensional({ parcel: carOnly });
  assert.equal(classIsolated.dimensionA_dominial, 'Natureza privada informada em cadastro');
  assert.equal(classIsolated.dimensionE_registroImobiliario, 'Registro não identificado na consulta');

  const fakeTi: ProtectedArea = {
    id: 'ti-43001',
    kind: 'terra_indigena',
    name: 'Sete de Setembro',
    category: 'Terra Indígena',
    recognitionStage: 'Regularizada',
    jurisdiction: 'Federal',
    managingAgency: 'FUNAI',
    originalCode: '43001',
    areaHaComputed: 248000,
    sourceId: 'inpe-terrabrasilis-prodes',
    sourceName: 'INPE TerraBrasilis PRODES',
    retrievedAt: new Date().toISOString(),
    feature: poly,
  };

  const classConflict = classifyMultidimensional({
    parcel: carOnly,
    overlappingProtectedAreas: [fakeTi],
  });
  assert.equal(classConflict.dimensionA_dominial, 'Evidências conflitantes');
  assert.equal(classConflict.dimensionB_destinacao, 'Terra Indígena');
  assert.ok(classConflict.dimensionF_conflitosERestricoes.length >= 2);
});

test('Ausência de fonte retorna Fonte indisponível / Dados insuficientes, nunca zero silencioso', () => {
  const target = makeSquarePolygon(-61.5, -10.5, 0.05);
  const run = runDeterministicCrossAnalysis({
    targetFeature: target,
    territoryName: 'Teste Ausência',
    territoryKind: 'Polígono de teste',
    distancesKm: [1, 5],
    cumulativeMode: false,
    firesGeoJson: null,
    firesStatus: 'Fonte indisponível',
    firesPeriodLabel: 'Indisponível',
    prodesGeoJson: null,
    prodesStatus: 'Fonte indisponível',
    prodesPeriodLabel: 'Indisponível',
    archaeologyNote: 'Agregado estadual protegido',
  });

  assert.equal(run.completenessPct, 0);
  assert.equal(run.bands[0].fireHotspotsCount, null);
  assert.equal(run.bands[0].fireDataStatus, 'Fonte indisponível');
  assert.equal(run.bands[0].prodesDeforestationHa, null);
  assert.equal(run.bands[0].prodesDataStatus, 'Fonte indisponível');
  assert.equal(run.experimentalPressureIndex.value, null);
  assert.equal(run.experimentalPressureIndex.availability, 'Dados insuficientes');
});

test('Cruzamento vetorial CAR/ANM/Embargos/DETER popula contagens reais e completude operacional', () => {
  const target = makeSquarePolygon(-61.5, -10.5, 0.05);
  const insideCar = makeSquarePolygon(-61.49, -10.49, 0.01);
  const insideAnm = makeSquarePolygon(-61.48, -10.48, 0.01);
  const insideEmbargo = makeSquarePolygon(-61.47, -10.47, 0.01);

  const run = runDeterministicCrossAnalysis({
    targetFeature: target,
    territoryName: 'Área Teste Vetorial',
    territoryKind: 'Terra Indígena',
    distancesKm: [1],
    cumulativeMode: false,
    firesGeoJson: {
      type: 'FeatureCollection',
      features: [turf.point([-61.48, -10.48])],
    },
    firesStatus: 'Disponível',
    firesPeriodLabel: '24h',
    prodesGeoJson: {
      type: 'FeatureCollection',
      features: [],
    },
    prodesStatus: 'Disponível',
    prodesPeriodLabel: 'PRODES vigente',
    carGeoJson: {
      type: 'FeatureCollection',
      features: [
        {
          ...insideCar,
          properties: {
            cod_imovel: 'RO-1100049-CAR01',
            status_imovel: 'AT',
            condicao: 'Aguardando analise',
            area: 120.5,
            municipio: 'Cacoal',
            uf: 'RO',
          },
        },
      ],
    },
    carStatus: 'Disponível',
    anmGeoJson: {
      type: 'FeatureCollection',
      features: [
        {
          ...insideAnm,
          properties: {
            processo: '886123/2020',
            fase: 'REQUERIMENTO DE PESQUISA',
            subs: 'OURO',
            nome: 'EMPRESA TESTE',
            uf: 'RO',
            area_ha: 90,
          },
        },
      ],
    },
    anmStatus: 'Disponível',
    embargosGeoJson: {
      type: 'FeatureCollection',
      features: [
        {
          ...insideEmbargo,
          properties: {
            num_tad: 'TAD-9999',
            uf: 'RO',
            municipio: 'Cacoal',
            des_infracao: 'Desmatamento sem autorização',
            qtd_area_embargada: 45,
          },
        },
      ],
    },
    embargosStatus: 'Disponível',
    deterGeoJson: {
      type: 'FeatureCollection',
      features: [insideCar],
    },
    deterStatus: 'Disponível',
    archaeologyNote: 'Agregado estadual protegido',
  });

  // 4 of 5 core dimensions active (Focos, PRODES/DETER, CAR/Embargos, ANM; MapBiomas raster omitted = 80%)
  assert.equal(run.completenessPct, 80);
  assert.equal(run.bands[0].fireHotspotsCount, 1);
  assert.equal(run.bands[0].carOverlapCount, 1);
  assert.equal(run.bands[0].anmProcessCount, 1);
  assert.equal(run.bands[0].ibamaEmbargosCount, 1);
  assert.equal(run.bands[0].deterAlertsCount, 1);
  assert.equal(run.intersectedCar?.features.length, 1);
  assert.equal(run.intersectedCar?.features[0]?.properties?.cod_imovel, 'RO-1100049-CAR01');
  assert.equal(run.intersectedAnm?.features.length, 1);
  assert.equal(run.intersectedAnm?.features[0]?.properties?.processo, '886123/2020');
  assert.equal(run.intersectedEmbargos?.features.length, 1);
  assert.equal(run.intersectedEmbargos?.features[0]?.properties?.num_tad, 'TAD-9999');
});

