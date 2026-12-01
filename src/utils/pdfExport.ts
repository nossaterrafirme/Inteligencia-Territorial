import { jsPDF } from 'jspdf';
import {
  GLOSSARY_TERMS,
  LEGAL_REFERENCES,
  METHODOLOGY_VERSION,
  MINUTA_CHAPTERS,
} from '../../shared/methodology.ts';
import type { AnalysisRun, MultidimensionalLandClassification } from '../../shared/types.ts';

function addWrappedText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  let cursorY = y;
  for (const line of lines) {
    if (cursorY > 278) {
      doc.addPage();
      cursorY = 20;
    }
    doc.text(line, x, cursorY);
    cursorY += lineHeight;
  }
  return cursorY;
}

export function downloadMinutaTecnicaPdf(): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const marginX = 18;
  const maxWidth = 174;
  let y = 24;

  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(20, 61, 43);
  doc.text('UNKARYA | INTELIGÊNCIA TERRITORIAL', marginX, y);
  y += 9;

  doc.setFontSize(18);
  doc.setTextColor(26, 31, 28);
  y = addWrappedText(
    doc,
    'Inteligência territorial na Amazônia Legal: fundamentos, metodologia e arquitetura de análise socioambiental e fundiária',
    marginX,
    y,
    maxWidth,
    7.5
  );
  y += 4;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(82, 91, 86);
  y = addWrappedText(
    doc,
    `Versão: ${METHODOLOGY_VERSION.version} | Publicação: ${METHODOLOGY_VERSION.publishedAt} | Revisão: ${METHODOLOGY_VERSION.revisedAt}`,
    marginX,
    y,
    maxWidth,
    5
  );
  y = addWrappedText(doc, `Status científico: ${METHODOLOGY_VERSION.status}`, marginX, y, maxWidth, 5);
  y = addWrappedText(doc, `Citação sugerida: ${METHODOLOGY_VERSION.citationSuggested}`, marginX, y + 1, maxWidth, 4.8);
  y += 6;

  doc.setDrawColor(214, 211, 201);
  doc.line(marginX, y, marginX + maxWidth, y);
  y += 8;

  for (const ch of MINUTA_CHAPTERS) {
    if (y > 250) {
      doc.addPage();
      y = 22;
    }
    doc.setFont('times', 'bold');
    doc.setFontSize(13.5);
    doc.setTextColor(20, 61, 43);
    y = addWrappedText(doc, `Capítulo ${ch.number} — ${ch.title}`, marginX, y, maxWidth, 6);

    doc.setFont('times', 'italic');
    doc.setFontSize(10);
    doc.setTextColor(82, 91, 86);
    y = addWrappedText(doc, `${ch.subtitle} (${ch.implementationNote})`, marginX, y + 1, maxWidth, 5);
    y += 3;

    for (const sec of ch.sections) {
      if (y > 260) {
        doc.addPage();
        y = 22;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(26, 31, 28);
      y = addWrappedText(doc, sec.heading, marginX, y + 1, maxWidth, 5.2);

      doc.setFont('times', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(31, 38, 34);
      for (const p of sec.paragraphs) {
        y = addWrappedText(doc, p, marginX, y + 1, maxWidth, 5.1);
        y += 1.5;
      }
    }
    y += 4;
  }

  doc.addPage();
  y = 22;
  doc.setFont('times', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(20, 61, 43);
  y = addWrappedText(doc, 'Referências Normativas Auditadas', marginX, y, maxWidth, 6);
  y += 3;

  for (const ref of LEGAL_REFERENCES) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(26, 31, 28);
    y = addWrappedText(doc, `${ref.citation} — ${ref.title}`, marginX, y + 1, maxWidth, 4.8);
    doc.setFont('times', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(65, 72, 68);
    y = addWrappedText(doc, ref.summary, marginX, y, maxWidth, 4.6);
    y += 2;
  }

  doc.addPage();
  y = 22;
  doc.setFont('times', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(20, 61, 43);
  y = addWrappedText(doc, 'Glossário Técnico Controlado', marginX, y, maxWidth, 6);
  y += 3;

  for (const term of GLOSSARY_TERMS) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(26, 31, 28);
    y = addWrappedText(doc, `${term.term} (${term.category})`, marginX, y + 1, maxWidth, 4.8);
    doc.setFont('times', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(65, 72, 68);
    y = addWrappedText(doc, term.definition, marginX, y, maxWidth, 4.6);
    y += 1.5;
  }

  doc.save(`unkarya-minuta-tecnica-v${METHODOLOGY_VERSION.version}.pdf`);
}

export function downloadAnalysisReportPdf(
  run: AnalysisRun,
  classification?: MultidimensionalLandClassification | null
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const marginX = 18;
  const maxWidth = 174;
  let y = 22;

  doc.setFont('times', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(20, 61, 43);
  doc.text('UNKARYA | INTELIGÊNCIA TERRITORIAL — RELATÓRIO ANALÍTICO', marginX, y);
  y += 8;

  doc.setFontSize(16);
  doc.setTextColor(26, 31, 28);
  y = addWrappedText(doc, `Diagnóstico Territorial: ${run.territoryName}`, marginX, y, maxWidth, 6.8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(82, 91, 86);
  y = addWrappedText(
    doc,
    `Execução: ${run.runId} | Gerado em: ${new Date(run.createdAt).toLocaleString('pt-BR')} | Versão metodológica: ${run.methodologyVersion}`,
    marginX,
    y + 1,
    maxWidth,
    4.8
  );
  y = addWrappedText(doc, `Tipo: ${run.territoryKind} | CRS de cálculo: ${run.crsCalculation}`, marginX, y, maxWidth, 4.8);
  y = addWrappedText(
    doc,
    `Completude das dimensões ambientais: ${run.completenessPct}% | Modo de buffer: ${run.cumulativeMode ? 'Cumulativo' : 'Faixas anelares independentes'}`,
    marginX,
    y,
    maxWidth,
    4.8
  );
  y += 4;

  doc.setDrawColor(214, 211, 201);
  doc.line(marginX, y, marginX + maxWidth, y);
  y += 6;

  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 61, 43);
  y = addWrappedText(doc, '1. Monitoramento por Faixas Analíticas (Interior e Entorno)', marginX, y, maxWidth, 5.5);
  y += 2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(26, 31, 28);
  for (const band of run.bands) {
    const line = `${band.label} | Área: ${band.areaHa.toLocaleString('pt-BR')} ha | Focos INPE: ${
      band.fireHotspotsCount ?? band.fireDataStatus
    } | PRODES: ${
      band.prodesDeforestationHa !== null ? `${band.prodesDeforestationHa.toLocaleString('pt-BR')} ha` : band.prodesDataStatus
    } | MapBiomas/Mineração: ${band.miningStatus}`;
    y = addWrappedText(doc, line, marginX, y, maxWidth, 4.5);
    y += 1.2;
  }

  y += 4;
  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 61, 43);
  y = addWrappedText(doc, '2. Série Anual de Desmatamento Consolidado (PRODES WFS)', marginX, y, maxWidth, 5.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(26, 31, 28);
  if (run.prodesYearlySeries.length === 0) {
    y = addWrappedText(doc, 'Sem polígonos PRODES intersectados no recorte e período consultados.', marginX, y + 1, maxWidth, 4.8);
  } else {
    for (const row of run.prodesYearlySeries) {
      y = addWrappedText(
        doc,
        `Ano ${row.year}: ${row.areaHa.toLocaleString('pt-BR')} ha (${row.polygonCount} feições intersectadas)`,
        marginX,
        y + 0.5,
        maxWidth,
        4.6
      );
    }
  }

  if (classification) {
    y += 5;
    doc.setFont('times', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(20, 61, 43);
    y = addWrappedText(doc, '3. Classificação Fundiária Multidimensional (FUND-CLASS-001)', marginX, y, maxWidth, 5.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(26, 31, 28);
    y = addWrappedText(doc, `Dimensão A (Domínio): ${classification.dimensionA_dominial}`, marginX, y + 1, maxWidth, 4.6);
    y = addWrappedText(doc, `Dimensão B (Destinação): ${classification.dimensionB_destinacao}`, marginX, y, maxWidth, 4.6);
    y = addWrappedText(doc, `Dimensão C (CAR): ${classification.dimensionC_cadastroAmbiental}`, marginX, y, maxWidth, 4.6);
    y = addWrappedText(doc, `Dimensão D (Certificação): ${classification.dimensionD_certificacao}`, marginX, y, maxWidth, 4.6);
    y = addWrappedText(doc, `Dimensão E (Registro Imobiliário): ${classification.dimensionE_registroImobiliario}`, marginX, y, maxWidth, 4.6);
    y = addWrappedText(doc, `Nota jurídica: ${classification.legalNote}`, marginX, y + 1, maxWidth, 4.5);
  }

  y += 5;
  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 61, 43);
  y = addWrappedText(doc, '4. Fontes, Lacunas e Limitações Metodológicas', marginX, y, maxWidth, 5.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(65, 72, 68);
  for (const src of run.sourceVersions) {
    y = addWrappedText(doc, `• ${src.name} (${src.version}) — Período: ${src.referencePeriod}`, marginX, y + 0.5, maxWidth, 4.5);
  }
  for (const lim of run.limitations) {
    y = addWrappedText(doc, `• ${lim}`, marginX, y + 0.5, maxWidth, 4.5);
  }

  doc.save(`unkarya-relatorio-${run.runId.toLowerCase()}.pdf`);
}

export function downloadAnalysisCsv(run: AnalysisRun): void {
  const headers = [
    'run_id',
    'territorio',
    'versao_metodologica',
    'faixa',
    'dist_min_km',
    'dist_max_km',
    'cumulativo',
    'area_ha',
    'focos_calor_inpe',
    'densidade_focos_1000ha',
    'status_focos',
    'desmatamento_prodes_ha',
    'pct_faixa_prodes',
    'status_prodes',
    'status_vegetacao_nativa',
    'status_mineracao',
  ];
  const rows = run.bands.map((b) => [
    run.runId,
    `"${run.territoryName.replace(/"/g, '""')}"`,
    run.methodologyVersion,
    `"${b.label}"`,
    b.distanceMinKm,
    b.distanceMaxKm,
    b.isCumulative,
    b.areaHa,
    b.fireHotspotsCount ?? '',
    b.fireDensityPer1000Ha ?? '',
    `"${b.fireDataStatus}"`,
    b.prodesDeforestationHa ?? '',
    b.prodesPctOfBand ?? '',
    `"${b.prodesDataStatus}"`,
    `"${b.nativeVegetationStatus}"`,
    `"${b.miningStatus}"`,
  ]);

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `unkarya-${run.runId.toLowerCase()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadAnalysisGeoJson(run: AnalysisRun): void {
  const payload = {
    type: 'FeatureCollection',
    metadata: {
      runId: run.runId,
      territoryName: run.territoryName,
      methodologyVersion: run.methodologyVersion,
      crs: run.crsCalculation,
      createdAt: run.createdAt,
      sources: run.sourceVersions,
    },
    features: [
      ...run.bufferFeatures.features,
      ...run.intersectedFires.features.map((f) => ({
        ...f,
        properties: { ...f.properties, unkaryaLayer: 'focos_calor_inpe' },
      })),
      ...run.intersectedProdes.features.map((f) => ({
        ...f,
        properties: { ...f.properties, unkaryaLayer: 'desmatamento_prodes' },
      })),
    ],
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/geo+json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `unkarya-${run.runId.toLowerCase()}.geojson`;
  a.click();
  URL.revokeObjectURL(url);
}
