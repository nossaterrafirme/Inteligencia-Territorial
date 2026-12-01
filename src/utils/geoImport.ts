import JSZip from 'jszip';
import { kml as kmlToGeoJson } from '@tmcw/togeojson';
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import { cleanAndValidatePolygon, computeGeodesicAreaHa } from '../../shared/geospatialEngine.ts';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB safety limit

export interface ParsedImportResult {
  features: Feature<Polygon | MultiPolygon>[];
  fileName: string;
  format: 'GeoJSON' | 'KML' | 'KMZ';
  totalAreaHa: number;
  transformations: string[];
  warnings: string[];
}

function extractPolygonFeatures(raw: unknown): {
  features: Feature<Polygon | MultiPolygon>[];
  transformations: string[];
  warnings: string[];
} {
  const features: Feature<Polygon | MultiPolygon>[] = [];
  const transformations: string[] = [];
  const warnings: string[] = [];

  const list: Feature[] = [];
  if (raw && typeof raw === 'object') {
    const obj = raw as { type?: string; features?: Feature[]; geometry?: unknown };
    if (obj.type === 'FeatureCollection' && Array.isArray(obj.features)) {
      list.push(...obj.features);
    } else if (obj.type === 'Feature' && obj.geometry) {
      list.push(obj as Feature);
    } else if (obj.type === 'Polygon' || obj.type === 'MultiPolygon') {
      list.push({ type: 'Feature', geometry: obj as Polygon | MultiPolygon, properties: {} });
    }
  }

  for (const item of list) {
    if (!item.geometry) continue;
    if (item.geometry.type === 'Polygon' || item.geometry.type === 'MultiPolygon') {
      const cleaned = cleanAndValidatePolygon(item as Feature<Polygon | MultiPolygon>);
      features.push(cleaned.feature);
      for (const t of cleaned.transformations) {
        if (!transformations.includes(t)) transformations.push(t);
      }
    } else {
      warnings.push(`Geometria ignorada (${item.geometry.type}): apenas Polygon e MultiPolygon são suportados para análise de área.`);
    }
  }

  return { features, transformations, warnings };
}

export async function parseAuthorizedVectorFile(file: File): Promise<ParsedImportResult> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Arquivo excede o limite de segurança de 5 MB para processamento em navegador. Para bases nacionais completas, utilize o recorte municipal ou backend PostGIS.');
  }

  const lower = file.name.toLowerCase();
  let format: 'GeoJSON' | 'KML' | 'KMZ';
  let parsedGeoJson: unknown;

  if (lower.endsWith('.geojson') || lower.endsWith('.json')) {
    format = 'GeoJSON';
    const text = await file.text();
    parsedGeoJson = JSON.parse(text);
  } else if (lower.endsWith('.kml')) {
    format = 'KML';
    const text = await file.text();
    const doc = new DOMParser().parseFromString(text, 'application/xml');
    parsedGeoJson = kmlToGeoJson(doc);
  } else if (lower.endsWith('.kmz')) {
    format = 'KMZ';
    const buffer = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(buffer);
    const kmlEntry = Object.values(zip.files).find((f) => !f.dir && f.name.toLowerCase().endsWith('.kml'));
    if (!kmlEntry) {
      throw new Error('O arquivo KMZ não contém nenhum arquivo .kml interno válido.');
    }
    const kmlText = await kmlEntry.async('string');
    const doc = new DOMParser().parseFromString(kmlText, 'application/xml');
    parsedGeoJson = kmlToGeoJson(doc);
  } else {
    throw new Error('Formato não suportado. Utilize arquivos oficiais .geojson, .json, .kml ou .kmz.');
  }

  const extracted = extractPolygonFeatures(parsedGeoJson);
  if (extracted.features.length === 0) {
    throw new Error('Nenhuma feição poligonal válida (Polygon/MultiPolygon) foi encontrada no arquivo.');
  }

  const fc: FeatureCollection = { type: 'FeatureCollection', features: extracted.features };
  const totalAreaHa = computeGeodesicAreaHa(fc);

  return {
    features: extracted.features,
    fileName: file.name,
    format,
    totalAreaHa,
    transformations: extracted.transformations,
    warnings: extracted.warnings,
  };
}
