import type { Feature, FeatureCollection, Geometry, MultiPolygon, Polygon, Point } from 'geojson';

export type UserRole = 'publico' | 'analista' | 'administrador';

export type LanguageMode = 'introdutoria' | 'tecnica';

export type SourceOperationalStatus =
  | 'Operacional e verificada'
  | 'Download disponível'
  | 'Acesso público ainda não testado'
  | 'Dependente de credenciais'
  | 'Dependente de autorização institucional'
  | 'Dependente de contratação'
  | 'Indisponível'
  | 'Planejada';

export type DataAvailabilityState =
  | 'Nenhuma ocorrência identificada'
  | 'Fonte indisponível'
  | 'Área fora da cobertura'
  | 'Informação desatualizada'
  | 'Análise não executada'
  | 'Dados insuficientes'
  | 'Disponível';

export type ImplementationStage =
  | 'Implementada'
  | 'Experimental'
  | 'Planejada'
  | 'Pendente de autorização'
  | 'Indisponível';

export type ConfidenceCategory =
  | 'Evidência direta verificada'
  | 'Evidência indireta / requer verificação'
  | 'Hipótese experimental (não validada)'
  | 'Indisponível / dados insuficientes';

export interface DataSourceRecord {
  id: string;
  officialName: string;
  institution: string;
  officialUrl: string;
  realEndpoint: string;
  accessMethod: 'REST/GeoJSON' | 'WFS/WMS' | 'CSV Diário' | 'GEE Asset' | 'Download Oficial' | 'API Restrita' | 'Importação Documental';
  authRequired: boolean;
  authRequirementsNote: string;
  license: string;
  commercialUseAllowed: string;
  redistributionAllowed: string;
  spatialResolution: string;
  coverage: string;
  referencePeriod: string;
  updateFrequency: string;
  lastSyncAttempt: string | null;
  lastSuccessfulSync: string | null;
  version: string;
  limitations: string;
  operationalStatus: SourceOperationalStatus;
  layerGroup: LayerGroupId;
  methodologyId: string;
  probeUrl?: string;
}

export interface DatasetVersion {
  id: string;
  sourceId: string;
  versionLabel: string;
  retrievedAt: string;
  recordCount?: number;
  checksum?: string;
}

export type LayerGroupId =
  | 'territorios_protegidos'
  | 'situacao_fundiaria'
  | 'pressoes_ambientais'
  | 'ameacas_potenciais'
  | 'ecologia_hidrografia'
  | 'patrimonio_cultural'
  | 'fiscalizacao';

export interface LayerCatalogItem {
  id: string;
  name: string;
  group: LayerGroupId;
  sourceId: string;
  methodologyId: string;
  referencePeriod: string;
  geometryType: 'Polygon' | 'Point' | 'Line' | 'Raster' | 'WMS';
  operational: boolean;
  requiresUpload?: boolean;
  description: string;
}

export interface Territory {
  id: string;
  originalId: string;
  name: string;
  type: 'amazonia_legal' | 'estado' | 'municipio' | 'bacia' | 'terra_indigena' | 'unidade_conservacao' | 'quilombola' | 'gleba' | 'imovel_rural' | 'poligono_personalizado';
  uf?: string;
  areaHa: number;
  sourceId: string;
  feature: Feature<Polygon | MultiPolygon>;
}

export interface ProtectedArea {
  id: string;
  originalCode: string;
  name: string;
  kind: 'terra_indigena' | 'unidade_conservacao';
  category: string;
  jurisdiction: string;
  managingAgency: string;
  legalAct?: string;
  recognitionStage: string;
  creationYear?: string;
  ethnicity?: string;
  uf?: string;
  areaHaComputed: number;
  areaHaOfficial?: number;
  sourceId: string;
  sourceName: string;
  retrievedAt: string;
  feature: Feature<Polygon | MultiPolygon>;
}

export interface LandParcel {
  id: string;
  sourceType: 'CAR' | 'SIGEF' | 'SNCI' | 'CNFP' | 'GLEBA' | 'ONR_PUBLICO' | 'IMPORTADO';
  originalCode: string;
  name?: string;
  uf?: string;
  municipality?: string;
  cadastralStatus?: string;
  declaredAreaHa?: number;
  computedAreaHa: number;
  sourceId: string;
  retrievedAt: string;
  feature: Feature<Polygon | MultiPolygon>;
}

export interface LandRecord {
  id: string;
  parcelId: string;
  carCode?: string;
  sigefCode?: string;
  snciCode?: string;
  sncrCode?: string;
  cnm?: string;
  matriculaNumber?: string;
  cnsServentia?: string;
  serventiaName?: string;
}

export interface RegistryEvidence {
  id: string;
  parcelId?: string;
  level: 'A_publico' | 'B_importacao_documental' | 'C_interoperabilidade_institucional';
  cnm?: string;
  matriculaNumber?: string;
  serventia?: string;
  cns?: string;
  documentTitle?: string;
  documentHash?: string;
  extractedSummary?: string;
  reviewedByHuman: boolean;
  reviewerNote?: string;
  uploadedAt: string;
  checklist: {
    serventiaIdentificada: boolean;
    matriculaOuTranscricao: boolean;
    certidaoAtualizada: boolean;
    titularidadeRegistral: boolean;
    origemTitulo: boolean;
    cadeiaDominial: boolean;
    onusEAverbacoes: boolean;
    compatibilidadePerimetro: boolean;
    destinacaoPublicaVerificada: boolean;
    restricoesAmbientais: boolean;
  };
}

export interface PublicLandUnit {
  id: string;
  name: string;
  category: 'CNFP_Destinada' | 'CNFP_Nao_Destinada' | 'Gleba_Federal' | 'Gleba_Estadual' | 'Assentamento' | 'Quilombola';
  uf: string;
  agency: string;
  areaHa: number;
  sourceId: string;
}

export interface EnvironmentalEvent {
  id: string;
  originalId: string;
  eventType: 'foco_calor' | 'desmatamento_prodes' | 'alerta_deter' | 'mineracao_detectada' | 'area_queimada';
  date: string;
  year?: number;
  satellite?: string;
  sensor?: string;
  frp?: number;
  areaHa?: number;
  uf?: string;
  municipality?: string;
  sourceId: string;
}

export interface InfrastructureProject {
  id: string;
  name: string;
  sector: 'rodovia' | 'ferrovia' | 'hidreletrica' | 'linha_transmissao' | 'oleo_gas' | 'processo_minerario';
  status: 'existente' | 'em_implantacao' | 'licenciada' | 'planejada' | 'proposta' | 'requerimento';
  sourceId: string;
  referenceYear: string;
}

export interface ArchaeologicalAggregate {
  uf: string;
  municipality?: string;
  registeredCount: number | null;
  sourceId: string;
  availability: DataAvailabilityState;
  generalizationNote: string;
  retrievedAt: string;
}

export interface Watershed {
  id: string;
  name: string;
  level: string;
  sourceId: string;
}

export interface SpatialAssociation {
  id: string;
  sourceRecordA: { id: string; type: string; code: string; areaHa: number };
  sourceRecordB: { id: string; type: string; code: string; areaHa: number };
  matchBasis: 'identificador_exato' | 'correspondencia_candidata_geometrica' | 'misto';
  commonAreaHa: number;
  divergentAreaHa: number;
  pctACoveredByB: number;
  pctBCoveredByA: number;
  iou: number;
  centroidDistanceKm: number;
  relationshipCardinality: '1:1' | '1:N' | 'N:1' | 'N:N';
  interpretationNote: string;
}

export interface TerritorialConflict {
  id: string;
  type:
    | 'Sobreposição com área pública'
    | 'Sobreposição com território coletivo'
    | 'Sobreposição entre cadastros'
    | 'Restrição ambiental'
    | 'Divergência de perímetro'
    | 'Pendência documental';
  description: string;
  areaHa?: number;
  requiresDiligence: boolean;
}

export interface MultidimensionalLandClassification {
  dimensionA_dominial:
    | 'Domínio público informado em fonte oficial'
    | 'Domínio privado com evidência registral'
    | 'Natureza privada informada em cadastro'
    | 'Informação dominial insuficiente'
    | 'Evidências conflitantes';
  dimensionB_destinacao:
    | 'Área pública destinada'
    | 'Área pública não destinada'
    | 'Terra Indígena'
    | 'Território quilombola'
    | 'Unidade de Conservação'
    | 'Assentamento'
    | 'Outra destinação'
    | 'Destinação não identificada';
  dimensionC_cadastroAmbiental:
    | 'CAR identificado'
    | 'CAR não identificado na fonte consultada'
    | 'CAR em situação que exige verificação'
    | 'Informação indisponível';
  dimensionD_certificacao:
    | 'SIGEF identificado'
    | 'SNCI identificado'
    | 'Certificação não identificada'
    | 'Informação indisponível';
  dimensionE_registroImobiliario:
    | 'Evidência registral pública identificada'
    | 'Documento registral apresentado'
    | 'Certidão verificada conforme procedimento documentado'
    | 'Registro não identificado na consulta'
    | 'Informação indisponível';
  dimensionF_conflitosERestricoes: string[];
  legalNote: string;
}

export interface LegalReferenceItem {
  id: string;
  citation: string;
  title: string;
  summary: string;
  officialUrl: string;
}

export interface MethodologyDefinition {
  id: string;
  title: string;
  chapterRef: string;
  stage: ImplementationStage;
  confidence: ConfidenceCategory;
  introText: string;
  techText: string;
  formula?: string;
  unit?: string;
  whatIsVisible: string;
  whatItMeans: string;
  whereItComesFrom: string;
  howCalculated: string;
  whatCanConclude: string[];
  whatCannotConclude: string[];
  legalReferences: string[];
}

export interface MethodologyVersion {
  version: string;
  publishedAt: string;
  revisedAt: string;
  status: string;
  citationSuggested: string;
}

export interface BufferBandMetrics {
  bandId: string;
  label: string;
  distanceMinKm: number;
  distanceMaxKm: number;
  isCumulative: boolean;
  areaHa: number;
  fireHotspotsCount: number | null;
  fireDensityPer1000Ha: number | null;
  fireDataStatus: DataAvailabilityState;
  prodesDeforestationHa: number | null;
  prodesPolygonsCount: number | null;
  prodesPctOfBand: number | null;
  prodesDataStatus: DataAvailabilityState;
  nativeVegetationHa: number | null;
  nativeVegetationStatus: DataAvailabilityState;
  miningDetectedHa: number | null;
  miningStatus: DataAvailabilityState;
  anmProcessCount?: number | null;
  anmStatus?: DataAvailabilityState;
  ibamaEmbargosCount?: number | null;
  ibamaEmbargosStatus?: DataAvailabilityState;
  deterAlertsCount?: number | null;
  deterStatus?: DataAvailabilityState;
  carOverlapCount: number | null;
  carOverlapStatus: DataAvailabilityState;
  archaeologicalStatus: string;
}

export interface IndicatorResult {
  id: string;
  methodologyId: string;
  name: string;
  value: number | null;
  unit: string;
  availability: DataAvailabilityState;
  confidence: ConfidenceCategory;
  isExperimental: boolean;
  completenessPct: number;
  note: string;
}

export interface AnalysisRun {
  runId: string;
  createdAt: string;
  territoryName: string;
  territoryKind: string;
  crsCalculation: string;
  methodologyVersion: string;
  sourceVersions: { sourceId: string; name: string; version: string; referencePeriod: string }[];
  bufferDistancesKm: number[];
  cumulativeMode: boolean;
  bands: BufferBandMetrics[];
  prodesYearlySeries: { year: number; areaHa: number; polygonCount: number }[];
  firesBySatellite: { satellite: string; count: number }[];
  completenessPct: number;
  experimentalPressureIndex: IndicatorResult;
  limitations: string[];
  bufferFeatures: FeatureCollection;
  intersectedFires: FeatureCollection<Point>;
  intersectedProdes: FeatureCollection;
  intersectedCar?: FeatureCollection;
  intersectedAnm?: FeatureCollection;
  intersectedEmbargos?: FeatureCollection;
}

export interface TerritorialAlert {
  id: string;
  territoryId: string;
  territoryName: string;
  alertType: 'foco_calor' | 'desmatamento_prodes' | 'sobreposicao_cadastral' | 'atualizacao_fonte';
  detectedAt: string;
  sourceId: string;
  summary: string;
  requiresVerification: boolean;
}

export interface TerritorialReport {
  reportId: string;
  generatedAt: string;
  methodologyVersion: string;
  territoryName: string;
  analysisRun: AnalysisRun;
  classification?: MultidimensionalLandClassification;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  role: UserRole;
  action: string;
  target: string;
  details: string;
}

export interface StateLandInventory {
  uf: string;
  stateName: string;
  ibgeCode: number;
  stateLandInstitute: string;
  officialPortalUrl: string;
  sicarAvailability: string;
  sigefCoverageNote: string;
  statePublicLandsAvailability: string;
  knownGaps: string;
}
