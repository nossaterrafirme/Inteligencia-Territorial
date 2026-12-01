import type { LegalReferenceItem, MethodologyDefinition, MethodologyVersion } from './types.ts';

export const METHODOLOGY_VERSION: MethodologyVersion = {
  version: '0.1.0-alpha',
  publishedAt: '2026-12-01',
  revisedAt: '2026-12-01',
  status: 'Minuta técnica em desenvolvimento — versão inicial sem revisão externa por pares concluída',
  citationSuggested:
    'UNKARYA. Inteligência territorial na Amazônia Legal: fundamentos, metodologia e arquitetura de análise socioambiental e fundiária. Minuta técnica v. 0.1.0-alpha. Unkarya, 01 dez. 2026.',
};

export const LEGAL_REFERENCES: LegalReferenceItem[] = [
  {
    id: 'cf88-art20-231',
    citation: 'Constituição Federal de 1988, arts. 20, 216, 225 e 231',
    title: 'Bens da União, Patrimônio Cultural, Meio Ambiente e Direitos Originários Indígenas',
    summary:
      'Estabelece o domínio da União sobre terras tradicionalmente ocupadas pelos índios, sítios arqueológicos, recursos minerais e terras devolutas indispensáveis à preservação; reconhece os direitos originários indígenas independentemente da conclusão da demarcação e declara nulos atos que visem posse, domínio ou ocupação sobre terras indígenas (art. 231, § 6º).',
    officialUrl: 'https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm',
  },
  {
    id: 'lei-12651-2012',
    citation: 'Lei nº 12.651/2012, art. 29, § 2º (Código Florestal)',
    title: 'Natureza Declaratória do Cadastro Ambiental Rural (CAR)',
    summary:
      'Determina expressamente que o cadastramento no CAR não será considerado título para fins de reconhecimento do direito de propriedade ou posse, tampouco substitui o georreferenciamento exigido pelo art. 2º da Lei nº 10.267/2001.',
    officialUrl: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12651.htm',
  },
  {
    id: 'lei-9985-2000',
    citation: 'Lei nº 9.985/2000 (Sistema Nacional de Unidades de Conservação — SNUC)',
    title: 'Regimes Jurídicos de Unidades de Conservação e Zonas de Amortecimento',
    summary:
      'Distingue Unidades de Proteção Integral e de Uso Sustentável, seus regimes de posse/domínio (incluindo situações com áreas privadas preexistentes ou RPPNs) e define a Zona de Amortecimento legalmente instituída (art. 2º, XVIII e art. 25), distinta de buffers analíticos simétricos.',
    officialUrl: 'https://www.planalto.gov.br/ccivil_03/leis/l9985.htm',
  },
  {
    id: 'lei-6015-cc',
    citation: 'Lei nº 6.015/1973 e Código Civil (Lei nº 10.406/2002, arts. 1.245 a 1.247)',
    title: 'Registro Imobiliário e Transferência da Propriedade',
    summary:
      'Estabelece que a propriedade imóvel entre vivos se transfere exclusivamente mediante o registro do título translativo no Serviço de Registro de Imóveis competente, exigindo verificação de matrícula, cadeia dominial, ônus e averbações.',
    officialUrl: 'https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm',
  },
  {
    id: 'lei-10267-2001',
    citation: 'Lei nº 10.267/2001 e Decreto nº 4.449/2002',
    title: 'Georreferenciamento e Certificação Cadastral (SIGEF/SNCI)',
    summary:
      'Institui a obrigatoriedade do georreferenciamento de imóveis rurais e a certificação pelo INCRA. A certificação atesta ausência de sobreposição na base cadastral georreferenciada do INCRA, sem conferir nem validar legitimidade dominial.',
    officialUrl: 'https://www.planalto.gov.br/ccivil_03/leis/leis_2001/l10267.htm',
  },
  {
    id: 'lei-11952-2009',
    citation: 'Lei nº 11.952/2009',
    title: 'Regularização Fundiária de Ocupações em Terras da União na Amazônia Legal',
    summary:
      'Disciplina os critérios, marcos temporais e vedações legais (como sobreposição com TIs, UCs ou terras públicas destinadas) para regularização fundiária na Amazônia Legal.',
    officialUrl: 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2009/lei/l11952.htm',
  },
  {
    id: 'lei-11284-2006',
    citation: 'Lei nº 11.284/2006',
    title: 'Gestão de Florestas Públicas e Cadastro Nacional de Florestas Públicas (CNFP)',
    summary:
      'Institui o CNFP sob gestão do Serviço Florestal Brasileiro. O cadastro reúne florestas públicas destinadas e não destinadas identificadas, não constituindo inventário exaustivo de todas as terras públicas.',
    officialUrl: 'https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2006/lei/l11284.htm',
  },
  {
    id: 'lei-3924-1961',
    citation: 'Lei nº 3.924/1961',
    title: 'Proteção dos Monumentos Arqueológicos e Pré-Históricos',
    summary:
      'Coloca sob guarda e proteção do Poder Público os monumentos arqueológicos e pré-históricos (bens da União conforme CF/88, art. 20, X), justificando restrições à exposição de coordenadas vulneráveis.',
    officialUrl: 'https://www.planalto.gov.br/ccivil_03/leis/1950-1969/l3924.htm',
  },
  {
    id: 'lei-13709-lgpd',
    citation: 'Lei nº 13.709/2018 (LGPD)',
    title: 'Proteção de Dados Pessoais',
    summary:
      'Regula o tratamento de dados pessoais em cadastros rurais, certidões registrais e documentos importados, vedando exposição pública indevida de informações pessoais ou sensíveis.',
    officialUrl: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm',
  },
  {
    id: 'oit-169',
    citation: 'Convenção nº 169 da OIT (Decreto nº 10.088/2019)',
    title: 'Povos Indígenas e Tribais — Consulta Livre, Prévia e Informada',
    summary:
      'Garante o reconhecimento dos direitos de posse e propriedade tradicionais e exige consulta prévia, livre e informada diante de medidas ou projetos suscetíveis de afetar territórios tradicionais.',
    officialUrl: 'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2019/decreto/d10088.htm',
  },
  {
    id: 'cnj-onr-srei',
    citation: 'Normas do CNJ sobre SREI, SIG-RI e CNM (Provimento CNJ nº 149/2023)',
    title: 'Registro Eletrônico de Imóveis, Código Nacional de Matrícula e ONR',
    summary:
      'Disciplina o Sistema de Registro Eletrônico de Imóveis (SREI), o Mapa do Registro de Imóveis (SIG-RI) e o Código Nacional de Matrícula (CNM), operando sob governança do ONR.',
    officialUrl: 'https://atos.cnj.jus.br/atos/detalhar/6151',
  },
];

export const METHODOLOGY_DEFINITIONS: Record<string, MethodologyDefinition> = {
  'GEO-CRS-001': {
    id: 'GEO-CRS-001',
    title: 'Sistemas de Coordenadas e Cálculo Geodésico de Áreas',
    chapterRef: 'cap-5',
    stage: 'Implementada',
    confidence: 'Evidência direta verificada',
    introText:
      'Todas as áreas exibidas em hectares são calculadas respeitando a curvatura da Terra (cálculo geodésico), evitando distorções causadas por coordenadas planas em graus.',
    techText:
      'Geometrias recebidas em EPSG:4326 (WGS84) ou SIRGAS 2000 (EPSG:4674) têm sua área computada sobre o elipsoide geodésico via algoritmo de excesso esférico/geodésico (Turf/GeographicLib-equivalente em hectares = m² / 10.000), vedado o cálculo direto em graus decimais.',
    formula: 'Área (ha) = Área_geodésica_WGS84(geometria) / 10.000',
    unit: 'hectares (ha)',
    whatIsVisible: 'Superfície territorial medida em hectares e limites oficiais validados geometricamente.',
    whatItMeans: 'Indica a extensão planimétrica/geodésica calculada diretamente sobre a geometria da fonte consultada.',
    whereItComesFrom: 'Limites oficiais IBGE (Malhas v3) e INPE TerraBrasilis (prodes-amazon-nb), ou geometria importada pelo usuário.',
    howCalculated: 'Integração geodésica sobre o elipsoide de referência a partir dos vértices em WGS84/SIRGAS 2000, com validação de anéis e orientação.',
    whatCanConclude: [
      'A área calculada reflete com consistência matemática a geometria atualmente disponível na fonte.',
      'Diferenças entre área calculada e área oficial declarada em decreto/ato legal podem indicar escala cartográfica ou atualização geométrica.',
    ],
    whatCannotConclude: [
      'Não substitui levantamento topográfico georreferenciado de campo (NBR 13133 / INCRA).',
      'Não altera a área jurídica averbada em matrícula imobiliária ou ato de criação.',
    ],
    legalReferences: ['lei-10267-2001'],
  },
  'GEO-BUFFER-001': {
    id: 'GEO-BUFFER-001',
    title: 'Buffers Analíticos e Faixas Anelares de Entorno',
    chapterRef: 'cap-5',
    stage: 'Implementada',
    confidence: 'Evidência direta verificada',
    introText:
      'Esta faixa corresponde a um recorte analítico em torno da área protegida para investigar pressões próximas. Ela não representa automaticamente a Zona de Amortecimento legal da unidade.',
    techText:
      'Geração determinística de envoltórias geodésicas para 1, 5, 10, 25 e 50 km (ou distância personalizada) e extração de faixas anelares disjuntas (0–1, 1–5, 5–10, 10–25, 25–50 km) por diferença booleana B(d₂) \\ B(d₁), separando-as do modo cumulativo.',
    formula: 'Faixa(d₁, d₂) = Buffer_geodésico(A, d₂) \\ Buffer_geodésico(A, d₁)',
    unit: 'km e ha',
    whatIsVisible: 'Anéis concêntricos de entorno calculados ao redor do perímetro da área protegida selecionada.',
    whatItMeans: 'Permite comparar a intensidade de pressões ambientais no interior da área protegida e em distâncias graduais do entorno.',
    whereItComesFrom: 'Polígono oficial da área protegida processado pelo motor geoespacial determinístico Unkarya.',
    howCalculated: 'Buffer geodésico por distância em quilômetros seguido de operação booleana de diferença simétrica entre raios sucessivos.',
    whatCanConclude: [
      'Quantificação objetiva de eventos detectados (focos de calor, polígonos PRODES) dentro de cada distância radial.',
      'Comparação espacial entre interior da área protegida e faixas imediatas ou estendidas de entorno.',
    ],
    whatCannotConclude: [
      'Não representa Zona de Amortecimento legalmente instituída (Lei nº 9.985/2000).',
      'Proximidade espacial de pressões no entorno não comprova relação causal direta sem investigação complementar.',
    ],
    legalReferences: ['lei-9985-2000'],
  },
  'ENV-FIRE-001': {
    id: 'ENV-FIRE-001',
    title: 'Focos de Calor Ativos vs. Área Efetivamente Queimada',
    chapterRef: 'cap-6',
    stage: 'Implementada',
    confidence: 'Evidência direta verificada',
    introText:
      'Os pontos exibidos são focos de calor detectados por satélites nas últimas 24–48 horas (INPE). Um foco indica calor intenso no solo, mas não mede o tamanho da área queimada nem prova incêndio criminoso.',
    techText:
      'Ingestão direta dos arquivos diários CSV do INPE Programa Queimadas (COIDS), com deduplicação estrita por identificador único (id) e interseção ponto-em-polígono por faixa analítica. Preserva FRP (Fire Radiative Power), satélite e timestamp UTC.',
    formula: 'Densidade_focos = (N_focos_deduplicados / Área_faixa_ha) × 1.000',
    unit: 'focos e focos / 1.000 ha',
    whatIsVisible: 'Pontos de detecção orbital de anomalia térmica do Programa Queimadas do INPE no recorte visível ou analisado.',
    whatItMeans: 'Sinaliza atividade térmica ativa recente detectada por sensores como VIIRS, MODIS ou GOES.',
    whereItComesFrom: 'INPE — Programa Queimadas (dataserver-coids.inpe.br, CSV diário oficial).',
    howCalculated: 'Leitura do feed diário oficial do INPE, filtragem espacial por Amazônia Legal / polígono de análise e deduplicação por ID de detecção.',
    whatCanConclude: [
      'Ocorrência de anomalias térmicas ativas na data/hora UTC e satélite registrados.',
      'Concentração espacial relativa entre o interior e as faixas de entorno.',
    ],
    whatCannotConclude: [
      'Não mede área queimada em hectares (que exige mapeamento de cicatriz de fogo, como MapBiomas Fogo).',
      'Não distingue isoladamente queima autorizada, manejo de pastagem, fogo acidental ou incêndio ilícito.',
    ],
    legalReferences: ['lei-12651-2012'],
  },
  'ENV-DEGRADATION-001': {
    id: 'ENV-DEGRADATION-001',
    title: 'Desmatamento Consolidado (PRODES), Alertas e Degradação',
    chapterRef: 'cap-6',
    stage: 'Implementada',
    confidence: 'Evidência direta verificada',
    introText:
      'Polígonos anuais de supressão de floresta primária consolidados pelo INPE (PRODES). Alertas rápidos (DETER) e séries de degradação/uso do solo (MapBiomas) são mantidos separados para não duplicar contagens.',
    techText:
      'Consulta WFS por caixa envolvente (BBOX) sobre prodes-amazon-nb:yearly_deforestation_biome, seguida de recorte vetorial (clip/interseção) determinístico para computar área efetivamente contida em cada faixa e série temporal anual por ano PRODES.',
    formula: 'Desmatamento_faixa(t) = Σ Área_geodésica(Polígono_PRODES_t ∩ Faixa)',
    unit: 'hectares (ha) e % da faixa',
    whatIsVisible: 'Polígonos anuais de desmatamento consolidado (PRODES) intersectados com a área de interesse e faixas de entorno.',
    whatItMeans: 'Mostra a evolução anual da perda de vegetação florestal primária mapeada pelo INPE no Bioma Amazônia.',
    whereItComesFrom: 'INPE — TerraBrasilis WFS (workspace prodes-amazon-nb).',
    howCalculated: 'Interseção geométrica exata entre polígonos anuais PRODES e as faixas de buffer, somada por ano de referência sem misturar alertas DETER.',
    whatCanConclude: [
      'Área de supressão florestal primária mapeada pelo PRODES dentro do recorte e período.',
      'Tendência temporal anual do desmatamento consolidado no interior vs. entorno.',
    ],
    whatCannotConclude: [
      'Não representa autorização ou ilegalidade automática (exige verificar ASV, embargos e regime fundiário).',
      'Não cobre vegetação secundária nem formações savânicas de Cerrado fora do Bioma Amazônia no workspace prodes-amazon-nb.',
    ],
    legalReferences: ['lei-12651-2012', 'lei-9985-2000'],
  },
  'ENV-MINING-001': {
    id: 'ENV-MINING-001',
    title: 'Mineração Detectada e Processos Minerários (ANM)',
    chapterRef: 'cap-6',
    stage: 'Pendente de autorização',
    confidence: 'Evidência indireta / requer verificação',
    introText:
      'Atividade minerária observada por satélite e processos registrados na ANM são camadas distintas. Uma diferença entre o que o satélite vê e a autorização da ANM indica pendência de verificação, não crime comprovado.',
    techText:
      'Separação estrita entre evidência física observada (MapBiomas Mineração / RAISG histórico com ano explicitado) e poligonais administrativas (ANM SIGMINE: requerimento, pesquisa, lavra, PLG). Divergências geram sinalização de diligência.',
    whatIsVisible: 'Camada preparada para importação de poligonais SIGMINE ou ingestão GEE de mineração detectada.',
    whatItMeans: 'Permite confrontar títulos/requerimentos minerários administrativos com evidências físicas de abertura mineral.',
    whereItComesFrom: 'ANM SIGMINE (download oficial) e MapBiomas / RAISG (quando operacionais).',
    howCalculated: 'Interseção espacial entre polígonos de atividade mineral observada e poligonais vigentes da ANM por fase processual.',
    whatCanConclude: [
      'Existência de requerimento, autorização de pesquisa ou lavra na área, quando o recorte ANM estiver carregado.',
      'Necessidade de fiscalização ou diligência quando há evidência física sem título compatível.',
    ],
    whatCannotConclude: [
      'Requerimento de pesquisa não equivale a direito de lavrar.',
      'Discrepância geoespacial isolada não constitui sentença nem prova definitiva de crime ambiental.',
    ],
    legalReferences: ['cf88-art20-231'],
  },
  'FUND-CAR-001': {
    id: 'FUND-CAR-001',
    title: 'Imóvel ou Posse Rural Autodeclarada (CAR)',
    chapterRef: 'cap-7',
    stage: 'Implementada',
    confidence: 'Evidência indireta / requer verificação',
    introText:
      'A inscrição no CAR representa uma declaração ambiental autodeclarada pelo ocupante ou proprietário e NÃO constitui comprovação de propriedade ou posse legítima (Lei nº 12.651/2012, art. 29, § 2º).',
    techText:
      'Preservação estrita da situação cadastral original (Ativo, Pendente, Cancelado, Analisado), código público do CAR, perímetro autodeclarado e cruzamento com áreas públicas e protegidas sem inferir legitimidade dominial.',
    whatIsVisible: 'Perímetro autodeclarado no SICAR importado para análise territorial e sobreposições.',
    whatItMeans: 'Informa apenas que existe um polígono declarado no sistema ambiental com determinada situação cadastral.',
    whereItComesFrom: 'SICAR / Consulta Pública CAR (via importação oficial autorizada de GeoJSON/KML/KMZ).',
    howCalculated: 'Leitura dos atributos originais do SICAR e cálculo de área geodésica e sobreposição contra áreas protegidas e terras públicas.',
    whatCanConclude: [
      'Existência de declaração ambiental sobre o recorte espacial e eventuais sobreposições físicas com TIs, UCs ou outros cadastros.',
      'Divergência entre área declarada no recibo e área geodésica calculada.',
    ],
    whatCannotConclude: [
      'CAR ativo NÃO significa propriedade nem posse legítima (Lei nº 12.651/2012, art. 29, § 2º).',
      'CAR ativo NÃO equivale à regularidade ambiental integral nem aprova reserva legal sem validação técnica.',
    ],
    legalReferences: ['lei-12651-2012', 'lei-11952-2009'],
  },
  'FUND-SIGEF-001': {
    id: 'FUND-SIGEF-001',
    title: 'Certificação Georreferenciada de Parcelas (SIGEF / SNCI)',
    chapterRef: 'cap-7',
    stage: 'Implementada',
    confidence: 'Evidência indireta / requer verificação',
    introText:
      'A certificação no SIGEF confirma que os limites medidos não se sobrepõem a outras parcelas certificadas no cadastro do INCRA, mas não prova que o imóvel tem escritura válida ou domínio legítimo.',
    techText:
      'Avaliação de parcelas certificadas SIGEF/SNCI preservando código da parcela, código do imóvel (SNCR/CNIR) e geometria geodésica original para confronto com perímetros CAR e matrículas.',
    whatIsVisible: 'Poligonais certificadas no INCRA (SIGEF ou SNCI) importadas para verificação cadastral.',
    whatItMeans: 'Indica que houve peça técnica georreferenciada aceita no sistema fundiário de certificação.',
    whereItComesFrom: 'INCRA — SIGEF / Acervo Fundiário (importação oficial autorizada).',
    howCalculated: 'Comparação geométrica e de identificadores públicos com perímetros do CAR e evidências registrais.',
    whatCanConclude: [
      'Precisão técnica de vértices perante o sistema cadastral do INCRA na data da certificação.',
      'Existência ou ausência de coincidência geométrica com polígonos do CAR.',
    ],
    whatCannotConclude: [
      'Certificação georreferenciada NÃO comprova domínio legítimo nem dispensa verificação da matrícula no Registro de Imóveis.',
      'Perímetro SIGEF não coincide necessariamente com o perímetro autodeclarado no CAR.',
    ],
    legalReferences: ['lei-10267-2001', 'lei-6015-cc'],
  },
  'FUND-REG-001': {
    id: 'FUND-REG-001',
    title: 'Evidência Registral e Interoperabilidade ONR / SIG-RI',
    chapterRef: 'cap-7',
    stage: 'Implementada',
    confidence: 'Evidência direta verificada',
    introText:
      'A propriedade imóvel só se comprova no Cartório de Registro de Imóveis. A plataforma opera em três níveis: encaminhamento público (Nível A), importação de certidões com revisão humana (Nível B) e adaptador institucional sob convênio (Nível C).',
    techText:
      'Estruturação em 3 níveis conforme normas do CNJ (Provimento nº 149/2023, SREI, CNM). A ausência de polígono no mapa público do ONR não implica inexistência de matrícula. Extração documental exige revisão humana obrigatória.',
    whatIsVisible: 'Registro documental de matrícula/CNM, serventia e checklist de diligência registral (Nível B operacional).',
    whatItMeans: 'Documenta o vínculo jurídico entre o território analisado e sua situação no Registro de Imóveis competente.',
    whereItComesFrom: 'Certidões/matrículas legitimamente importadas pelo analista (Nível B) e serviços oficiais ONR/RI Digital.',
    howCalculated: 'Associação estruturada por CNM, número de matrícula + CNS da serventia e verificação humana em checklist de 10 itens.',
    whatCanConclude: [
      'Presença de evidência registral documentada e pendências específicas de cadeia dominial, ônus ou retificação.',
    ],
    whatCannotConclude: [
      'O dossiê não substitui parecer jurídico definitivo nem certidão atualizada emitida pelo cartório.',
      'Ausência de registro no mapa público não significa inexistência de matrícula.',
    ],
    legalReferences: ['lei-6015-cc', 'cnj-onr-srei', 'lei-13709-lgpd'],
  },
  'FUND-MATCH-001': {
    id: 'FUND-MATCH-001',
    title: 'Motor de Cruzamento Cadastral-Registral (CAR × SIGEF × Matrícula)',
    chapterRef: 'cap-7',
    stage: 'Implementada',
    confidence: 'Evidência indireta / requer verificação',
    introText:
      'A coincidência espacial entre dois registros pode decorrer de divergências técnicas, históricas ou desmembramentos. Sobreposição geográfica isolada não comprova fraude nem garante que dois cadastros pertencem ao mesmo imóvel.',
    techText:
      'Cálculo determinístico de Área Comum (A ∩ B), Área Divergente (A Δ B), % de A coberto por B, % de B coberto por A, IoU (Interseção sobre União) e distância entre centroides. Associações sem identificador exato são rotuladas como correspondência candidata.',
    formula: 'IoU(A, B) = Área(A ∩ B) / Área(A ∪ B)',
    unit: 'ha, % e índice [0, 1]',
    whatIsVisible: 'Métricas geométricas de coincidência e divergência entre dois polígonos fundiários comparados.',
    whatItMeans: 'Mede o grau de compatibilidade espacial entre cadastros heterogêneos (ex.: CAR vs. SIGEF).',
    whereItComesFrom: 'Motor geoespacial determinístico Unkarya sobre feições importadas ou consultadas.',
    howCalculated: 'Operações booleanas exatas (interseção, união, diferença simétrica) com cálculo de área geodésica em hectares.',
    whatCanConclude: [
      'Extensão exata da área em sobreposição e da área divergente entre duas geometrias.',
      'Necessidade de retificação ou diligência registral quando há divergência significativa.',
    ],
    whatCannotConclude: [
      'Sobreposição entre cadastros não comprova fraude ou grilagem por si só.',
      'Correspondência espacial alta sem identificador compartilhado é apenas correspondência candidata.',
    ],
    legalReferences: ['lei-10267-2001', 'lei-12651-2012', 'lei-6015-cc'],
  },
  'FUND-CLASS-001': {
    id: 'FUND-CLASS-001',
    title: 'Classificação Fundiária Multidimensional (6 Eixos Independentes)',
    chapterRef: 'cap-7',
    stage: 'Implementada',
    confidence: 'Evidência direta verificada',
    introText:
      'Nenhuma área é rotulada simplesmente como "pública" ou "privada". A plataforma avalia seis dimensões separadas: domínio, destinação, cadastro ambiental, certificação, registro imobiliário e conflitos.',
    techText:
      'Modelo vetorial-jurídico de 6 dimensões independentes (Dimensões A a F) capaz de representar coexistência de evidências conflitantes sem colapso binário nem conclusão automática sobre legitimidade dominial.',
    whatIsVisible: 'Matriz de seis dimensões independentes associada ao imóvel ou recorte analisado.',
    whatItMeans: 'Preserva a complexidade jurídica real entre posse, cadastro ambiental, certificação técnica, destinação pública e título registral.',
    whereItComesFrom: 'Síntese estruturada das camadas oficiais consultadas e documentos importados.',
    howCalculated: 'Regras determinísticas de enquadramento por dimensão sem preenchimento artificial de lacunas.',
    whatCanConclude: [
      'Qual dimensão possui evidência direta e quais exigem diligência adicional.',
    ],
    whatCannotConclude: [
      'Não classifica áreas sem cadastro como terras devolutas nem terras públicas como disponíveis para aquisição.',
    ],
    legalReferences: ['cf88-art20-231', 'lei-12651-2012', 'lei-11284-2006', 'lei-6015-cc'],
  },
  'ARCH-PROT-001': {
    id: 'ARCH-PROT-001',
    title: 'Proteção e Generalização de Patrimônio Arqueológico e Dados Sensíveis',
    chapterRef: 'cap-9',
    stage: 'Implementada',
    confidence: 'Evidência direta verificada',
    introText:
      'Para evitar saques e proteger locais sagrados, coordenadas exatas de sítios arqueológicos não são exibidas. A ausência de registro conhecido não significa ausência de patrimônio arqueológico.',
    techText:
      'Implementação dos princípios CARE e FAIR: consultas ao GeoServer do IPHAN restritas a agregados (`resultType=hits` por UF/município), proibição de inferência preditiva por IA de sítios não registrados e bloqueio de exposição de coordenadas sensíveis.',
    whatIsVisible: 'Contagem agregada regional de registros no IPHAN/SICG e recomendação de diligência arqueológica.',
    whatItMeans: 'Indica presença documentada em nível macro-territorial sem expor localização vulnerável.',
    whereItComesFrom: 'IPHAN — GeoServer SICG (consulta agregada protegida).',
    howCalculated: 'Agregação administrativa sem retorno de geometrias pontuais sensíveis ao cliente.',
    whatCanConclude: [
      'Existência de registros arqueológicos catalogados no recorte estadual e necessidade de diligência em projetos.',
    ],
    whatCannotConclude: [
      'Ausência de registro no SICG NÃO significa ausência de patrimônio arqueológico no território.',
    ],
    legalReferences: ['cf88-art20-231', 'lei-3924-1961', 'oit-169'],
  },
  'HYD-UPSTREAM-001': {
    id: 'HYD-UPSTREAM-001',
    title: 'Hidrografia e Risco Potencial a Montante',
    chapterRef: 'cap-5',
    stage: 'Planejada',
    confidence: 'Evidência indireta / requer verificação',
    introText:
      'Identifica atividades situadas rio acima (a montante) de áreas protegidas. Proximidade a um curso d’água indica risco potencial que exige amostragem em campo, não prova contaminação.',
    techText:
      'Análise topológica de rede de drenagem e direção de fluxo (Otto-bacias ANA / hidrografia INPE), diferenciando risco potencial a montante de impacto hídrico físico-químico comprovado.',
    whatIsVisible: 'Estrutura analítica preparada para integração de ottobacias ANA e modelos digitais de elevação.',
    whatItMeans: 'Permite rastrear vetores potenciais de pressão hidrológica antes que atinjam áreas protegidas a jusante.',
    whereItComesFrom: 'ANA / INPE Hidrografia (integração plena prevista para infraestrutura PostGIS/Python).',
    howCalculated: 'Traçado de conectividade fluvial direcional por sub-bacia contribuinte.',
    whatCanConclude: [
      'Relação topológica potencial entre pressão e drenagem contribuinte quando a camada estiver ativa.',
    ],
    whatCannotConclude: [
      'Mera proximidade entre mineração/desmatamento e rio NÃO comprova contaminação hídrica.',
    ],
    legalReferences: ['lei-9985-2000', 'lei-12651-2012'],
  },
  'IND-PRESSURE-001': {
    id: 'IND-PRESSURE-001',
    title: 'Hipótese Experimental — Índice de Pressão Ambiental Observada',
    chapterRef: 'cap-8',
    stage: 'Experimental',
    confidence: 'Hipótese experimental (não validada)',
    introText:
      'Índice exploratório que combina indicadores individuais (desmatamento, fogo, mineração, degradação e infraestrutura existente). Se faltar cobertura de dados, o índice não é calculado como válido.',
    techText:
      'Modelo linear ponderado experimental (0,30·D + 0,20·F + 0,20·M + 0,20·G + 0,10·E) condicionado à completude de todas as camadas componentes. Pesos são hipóteses iniciais não validadas estatisticamente; infraestrutura planejada é excluída.',
    formula: 'I_pressão = 0,30·D + 0,20·F + 0,20·M + 0,20·G + 0,10·E (somente se completude = 100% das 5 dimensões)',
    unit: 'adimensional [0, 1] (experimental)',
    whatIsVisible: 'Indicadores individuais de pressão e cálculo experimental condicional quando dados suficientes estão disponíveis.',
    whatItMeans: 'Permite explorar sensibilidade entre pressões distintas sem ocultar lacunas de fontes pendentes.',
    whereItComesFrom: 'Cálculo determinístico sobre camadas operacionais (INPE PRODES + Queimadas + fontes complementares).',
    howCalculated: 'Normalização por área e exibição obrigatória da completude de dados antes de qualquer síntese.',
    whatCanConclude: [
      'Comparação relativa exploratória apenas quando as camadas constituintes estiverem operacionais.',
    ],
    whatCannotConclude: [
      'Não representa métrica científica validada nem ranking definitivo de criticidade.',
      'Quando a completude for insuficiente, o índice não pode ser calculado de forma confiável.',
    ],
    legalReferences: ['lei-12651-2012'],
  },
  'CONS-OPP-001': {
    id: 'CONS-OPP-001',
    title: 'Oportunidades Legítimas de Conservação e Conectividade',
    chapterRef: 'cap-8',
    stage: 'Implementada',
    confidence: 'Evidência indireta / requer verificação',
    introText:
      'Separa prioridade ecológica (corredores, nascentes, redução de efeito de borda) de viabilidade fundiária. Terras públicas, coletivas ou com conflito nunca são listadas como áreas disponíveis para compra privada.',
    techText:
      'Avaliação em duas camadas: (1) relevância ecológica e conectividade da paisagem; (2) filtro jurídico-fundiário que bloqueia terras públicas, TIs, UCs de posse pública e sobreposições conflituosas de qualquer sugestão de aquisição privada, exigindo diligência e participação legítima.',
    whatIsVisible: 'Critérios de priorização ecológica separados das restrições de governança fundiária.',
    whatItMeans: 'Orienta estratégias legítimas (RPPN, PSA, cooperação comunitária, restauração) sem fomentar especulação fundiária.',
    whereItComesFrom: 'Cruzamento entre métricas de entorno e classificação multidimensional FUND-CLASS-001.',
    howCalculated: 'Regras determinísticas de elegibilidade jurídica após análise espacial ecológica.',
    whatCanConclude: [
      'Adequação preliminar para cooperação territorial, restauração ou conservação voluntária sujeita a diligência.',
    ],
    whatCannotConclude: [
      'Alta prioridade ecológica NÃO significa disponibilidade comercial de imóvel nem viabilidade fundiária.',
    ],
    legalReferences: ['lei-9985-2000', 'oit-169', 'lei-11284-2006'],
  },
};

export interface MinutaChapter {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  implementationNote: string;
  sections: { heading: string; paragraphs: string[] }[];
}

export const MINUTA_CHAPTERS: MinutaChapter[] = [
  {
    id: 'cap-1',
    number: 1,
    title: 'Contextualização e objetivos',
    subtitle: 'Fragmentação informacional na Amazônia Legal e monitoramento de áreas protegidas e seus entornos',
    implementationNote: 'Fundamentação institucional vigente (v. 0.1.0-alpha).',
    sections: [
      {
        heading: '1.1 Justificativa da plataforma',
        paragraphs: [
          'A governança socioambiental e fundiária na Amazônia Legal brasileira enfrenta um desafio estrutural de fragmentação informacional. Dados sobre limites de Terras Indígenas e Unidades de Conservação, alertas e séries consolidadas de desmatamento, focos de calor, processos minerários, cadastros ambientais rurais (CAR), certificações georreferenciadas (SIGEF/SNCI), florestas públicas (CNFP) e registros imobiliários (matrículas e serventias) residem em órgãos distintos, com arquiteturas heterogêneas, temporalidades assíncronas e regimes jurídicos específicos.',
          'Sem uma camada científica de integração e interpretação jurídica rigorosa, cruzamentos cartográficos simplificados produzem erros graves: confundir autodeclaração ambiental com propriedade, equiparar foco de calor a área queimada, rotular áreas sem cadastro como terras devolutas ou tratar sobreposições técnicas como fraude comprovada.',
        ],
      },
      {
        heading: '1.2 Relevância do entorno e missão da Unkarya',
        paragraphs: [
          'As pressões sobre Terras Indígenas e Unidades de Conservação raramente se originam de forma isolada em seu interior; elas avançam pelas faixas de entorno imediato e regional por meio de abertura de estradas, frentes agropecuárias, especulação fundiária, requerimentos minerários e efeitos de borda.',
          'A plataforma Unkarya | Inteligência Territorial tem como missão oferecer uma infraestrutura independente, auditável e cientificamente transparente para cruzar dados ambientais e evidências fundiárias na Amazônia Legal, funcionando como base sólida para futura integração opcional com o Evergreen Protocol e a Rede de Reservas da Unkarya.',
        ],
      },
    ],
  },
  {
    id: 'cap-2',
    number: 2,
    title: 'Marco conceitual',
    subtitle: 'Inteligência territorial, pressões observadas, ameaças potenciais, vulnerabilidade e conectividade',
    implementationNote: 'Marco conceitual adotado em toda a interface e nos modelos de dados.',
    sections: [
      {
        heading: '2.1 Pressões existentes vs. ameaças potenciais',
        paragraphs: [
          'Inspirada nas distinções consolidadas pelo monitoramento socioambiental amazônico (reconhecendo as contribuições metodológicas do Instituto Socioambiental — ISA e da RAISG), a plataforma separa estritamente pressões ambientais observadas de ameaças potenciais.',
          'Pressões observadas correspondem a transformações físicas já detectadas por evidência empírica (desmatamento consolidado PRODES, anomalias térmicas ativas INPE, mineração superficial mapeada, infraestrutura existente implantada). Ameaças potenciais correspondem a vetores documentados em curso, planejamento ou expectativa jurídica (requerimentos minerários, projetos rodoviários ou hidrelétricos planejados, sobreposições cadastrais não convertidas).',
        ],
      },
      {
        heading: '2.2 Vulnerabilidade fundiária e conectividade ecológica',
        paragraphs: [
          'A vulnerabilidade territorial resulta da convergência entre pressão física e fragilidade ou ambiguidade de governança fundiária (como terras públicas não destinadas expostas à grilagem, sobreposições cadastrais não saneadas e ausência de regularização). Em sentido complementar, a conectividade ecológica analisa oportunidades legítimas de restauração, corredores florestais e redução de efeitos de borda sem confundir prioridade ecológica com disponibilidade comercial de terras.',
        ],
      },
    ],
  },
  {
    id: 'cap-3',
    number: 3,
    title: 'Fundamentos jurídicos e fundiários',
    subtitle: 'Domínio, destinação, titularidade registral, cadastro, certificação, posse e uso observado',
    implementationNote: 'Implementado integralmente nas regras de negócio e na classificação multidimensional FUND-CLASS-001.',
    sections: [
      {
        heading: '3.1 Separação não binária das dimensões fundiárias',
        paragraphs: [
          'A estrutura fundiária amazônica não admite redução binária entre "público" e "privado". Sete dimensões autônomas devem ser preservadas: (i) domínio jurídico; (ii) destinação territorial; (iii) titularidade registral em matrícula ou transcrição; (iv) cadastro ambiental ou fiscal (CAR, SNCR, CNIR); (v) certificação georreferenciada (SIGEF/SNCI); (vi) posse ou ocupação fática; e (vii) uso do solo observado por sensoriamento remoto.',
          'Nos termos do art. 29, § 2º, da Lei nº 12.651/2012, a inscrição no CAR não constitui título de propriedade ou posse. Da mesma forma, a certificação georreferenciada no SIGEF (Lei nº 10.267/2001) atesta não sobreposição na base cadastral do INCRA, mas a transferência e comprovação do domínio privado dependem do registro imobiliário válido no Cartório de Registro de Imóveis (Código Civil, art. 1.245, e Lei nº 6.015/1973), amparado em cadeia dominial íntegra.',
        ],
      },
      {
        heading: '3.2 Terras públicas, direitos indígenas e unidades de conservação',
        paragraphs: [
          'Os direitos originários dos povos indígenas sobre as terras que tradicionalmente ocupam (CF/88, art. 231, e Convenção nº 169 da OIT) são anteriores ao próprio Estado e independem da conclusão administrativa da demarcação; portanto, terras em estudo ou delimitação jamais podem ser descartadas ou tratadas como disponíveis.',
          'Nas Unidades de Conservação (Lei nº 9.985/2000), a presença de eventual imóvel privado no interior do perímetro exige verificação específica da categoria (Proteção Integral vs. Uso Sustentável), do ato normativo de criação e do estágio de regularização fundiária ou desapropriação. Quanto às terras públicas, o CNFP (Lei nº 11.284/2006) não esgota todas as terras públicas brasileiras, e a ausência de inscrição cadastral nunca autoriza presumir terra devoluta ou propriedade privada.',
        ],
      },
    ],
  },
  {
    id: 'cap-4',
    number: 4,
    title: 'Fontes de dados',
    subtitle: 'Catálogo institucional, licenças, temporalidade, limitações e inventário estadual',
    implementationNote: 'Catálogo público dinâmico disponível na rota /fontes com verificação real de conectividade.',
    sections: [
      {
        heading: '4.1 Princípios de catalogação e honestidade operacional',
        paragraphs: [
          'Cada conjunto de dados integrado ou mapeado na plataforma possui registro próprio com identificador interno, instituição responsável, URL oficial, endpoint real, método de acesso, requisitos de autenticação, licença, permissões de uso comercial e redistribuição, resolução espacial, cobertura, período de referência, frequência de atualização e limitações conhecidas.',
          'Nenhuma integração dependente de credenciais (como Google Earth Engine), autorização institucional (como ONR Nível C ou SisArp/ISA) ou cujo endpoint oficial apresente indisponibilidade momentânea é mascarada como operacional. O catálogo distingue oito estados operacionais reais e disponibiliza um inventário específico da heterogeneidade fundiária dos nove estados da Amazônia Legal (AC, AM, AP, MA, MT, PA, RO, RR e TO).',
        ],
      },
    ],
  },
  {
    id: 'cap-5',
    number: 5,
    title: 'Metodologia geoespacial',
    subtitle: 'Recortes oficiais, buffers analíticos, elipsoide de cálculo e análises hidrográficas',
    implementationNote: 'Operações geodésicas implementadas em servidor e navegador; módulo hidrográfico a montante planejado para PostGIS/Python.',
    sections: [
      {
        heading: '5.1 Sistemas de coordenadas e recorte da Amazônia Legal',
        paragraphs: [
          'A plataforma utiliza os limites oficiais do IBGE para os estados e municípios da Amazônia Legal, diferenciando expressamente Amazônia Legal (recorte político-administrativo da LC nº 124/2007, que inclui parte do Maranhão a oeste do meridiano 44° W), Bioma Amazônia, Bacia Hidrográfica Amazônica e Pan-Amazônia.',
          'Todas as operações de cálculo de área e geração de buffers são realizadas por métodos geodésicos sobre o elipsoide WGS84 / SIRGAS 2000 (nunca diretamente sobre graus decimais). Simplificações geométricas são permitidas apenas na renderização cartográfica em tela, preservando as geometrias originais nos cálculos analíticos.',
        ],
      },
      {
        heading: '5.2 Buffers analíticos disjuntos vs. cumulativos',
        paragraphs: [
          'O entorno de áreas protegidas é segmentado em faixas anelares independentes (0–1 km, 1–5 km, 5–10 km, 10–25 km e 25–50 km, além de distância personalizada), permitindo também visão cumulativa sem jamais somar áreas de faixas cumulativas como se fossem disjuntas. A interface explicita que o buffer analítico não equivale à Zona de Amortecimento legalmente instituída.',
        ],
      },
    ],
  },
  {
    id: 'cap-6',
    number: 6,
    title: 'Monitoramento ambiental',
    subtitle: 'Focos de calor, desmatamento consolidado, alertas, fogo, mineração e infraestrutura',
    implementationNote: 'Focos de calor diários INPE e PRODES WFS operacionais; séries MapBiomas via GEE condicionadas a credenciais GCP.',
    sections: [
      {
        heading: '6.1 Diferenciação estrita de fenômenos ambientais',
        paragraphs: [
          'A plataforma proíbe somar indiscriminadamente ocorrências de fontes ou naturezas distintas. Focos de calor (INPE Programa Queimadas) são tratados como detecções pontuais de anomalia térmica com deduplicação por identificador; área queimada exige mapeamento de cicatriz espectral; alertas rápidos (DETER) são separados do desmatamento anual consolidado (PRODES).',
          'Do mesmo modo, infraestrutura existente (rodovias implantadas, hidrelétricas em operação) é mantida separada de projetos planejados ou propostos, e atividade minerária detectada por sensoriamento remoto é confrontada com processos administrativos da ANM (requerimento, pesquisa, lavra, PLG) antes de qualquer interpretação.',
        ],
      },
    ],
  },
  {
    id: 'cap-7',
    number: 7,
    title: 'Inteligência fundiária e registral',
    subtitle: 'Classificação multidimensional, cruzamento heterogêneo, níveis do ONR e dossiê territorial',
    implementationNote: 'Motor FUND-MATCH-001, classificação FUND-CLASS-001 e Nível B (importação documental) implementados.',
    sections: [
      {
        heading: '7.1 Cruzamento cadastral-registral e correspondências candidatas',
        paragraphs: [
          'O motor de associação relaciona registros de CAR, SIGEF, SNCI e matrículas por identificadores exatos quando disponíveis e por métricas espaciais determinísticas (área comum, área divergente, % de A coberto por B, % de B coberto por A, IoU e distância entre centroides), suportando cardinalidades 1:N e N:N decorrentes de desmembramentos e remembramentos.',
          'Associações inferidas exclusivamente por geometria são obrigatoriamente rotuladas como correspondências candidatas. Para a integração registral (ONR / SIG-RI), adotam-se três níveis: Nível A (consulta/encaminhamento a informações públicas), Nível B (importação legítima de certidões com revisão humana obrigatória) e Nível C (adaptador para interoperabilidade institucional sob convênio, vedado scraping ou contorno de controles de acesso).',
        ],
      },
    ],
  },
  {
    id: 'cap-8',
    number: 8,
    title: 'Indicadores, índices e oportunidades de conservação',
    subtitle: 'Completude de dados, hipótese experimental de pressão e separação entre ecologia e viabilidade fundiária',
    implementationNote: 'Indicadores individuais e completude implementados; índice composto marcado como hipótese experimental.',
    sections: [
      {
        heading: '8.1 Tratamento de lacunas e índice experimental',
        paragraphs: [
          'Dados ausentes nunca recebem valor zero. Cada resultado informa a completude das fontes disponíveis e distingue explicitamente "nenhuma ocorrência identificada" de "fonte indisponível", "fora de cobertura", "desatualizado", "não executado" ou "dados insuficientes".',
          'A fórmula experimental I_pressão = 0,30·D + 0,20·F + 0,20·M + 0,20·G + 0,10·E constitui hipótese de trabalho não validada estatisticamente, exibida com análise de sensibilidade e bloqueada quando faltar cobertura de suas dimensões constituintes. No módulo de conservação, prioridade ecológica e viabilidade fundiária permanecem estritamente separadas, vedando indicar terras públicas, coletivas ou conflituosas como passíveis de aquisição privada.',
        ],
      },
    ],
  },
  {
    id: 'cap-9',
    number: 9,
    title: 'Patrimônio arqueológico e proteção territorial',
    subtitle: 'Generalização espacial, soberania de dados indígenas e princípios CARE e FAIR',
    implementationNote: 'Política ARCH-PROT-001 ativa em consultas ao GeoServer do IPHAN e importações.',
    sections: [
      {
        heading: '9.1 Salvaguardas territoriais e culturais',
        paragraphs: [
          'Em conformidade com a Lei nº 3.924/1961, o art. 216 da Constituição Federal e os princípios CARE (Collective Benefit, Authority to Control, Responsibility, Ethics) aliados aos princípios FAIR, a plataforma generaliza informações arqueológicas em agregados estaduais ou municipais, nunca expondo coordenadas precisas de sítios vulneráveis, locais sagrados, conhecimentos tradicionais restritos ou localizações de povos indígenas isolados.',
          'É terminantemente proibido empregar modelos de inteligência artificial para inferir ou divulgar localizações de sítios arqueológicos ainda não registrados.',
        ],
      },
    ],
  },
  {
    id: 'cap-10',
    number: 10,
    title: 'Inteligência artificial',
    subtitle: 'Assistente Gemini com chamadas determinísticas, rastreabilidade e limites de interpretação',
    implementationNote: 'Implementado via SDK @google/genai no servidor com function calling estrito.',
    sections: [
      {
        heading: '10.1 Papel auxiliar da IA e execução determinística',
        paragraphs: [
          'O modelo generativo (Gemini) atua exclusivamente como interface analítica e explicativa conectada a funções determinísticas no servidor. Nenhuma área em hectares, distância, contagem de focos de calor ou classificação fundiária é estimada por texto probabilístico.',
          'Toda resposta do assistente deve declarar fontes utilizadas, período de referência, recorte espacial, cálculos efetivamente executados, versão metodológica (v. 0.1.0-alpha), limitações aplicáveis e identificador da execução. Conteúdos importados de documentos externos são tratados como dados não confiáveis, com proteção contra injeção de instruções.',
        ],
      },
    ],
  },
  {
    id: 'cap-11',
    number: 11,
    title: 'Validação científica e auditoria',
    subtitle: 'Casos de teste amazônicos, controle de qualidade e comparação independente em SIG',
    implementationNote: 'Protocolos de validação definidos; estudos de caso TI Sete de Setembro, Flona do Jamanxim e Monte Alegre (PA) habilitados para inspeção.',
    sections: [
      {
        heading: '11.1 Estudos de caso e verificação cruzada',
        paragraphs: [
          'A versão inicial adota três recortes iniciais de verificação técnica: Terra Indígena Sete de Setembro (RO/MT), Floresta Nacional do Jamanxim (PA) e o município de Monte Alegre (PA). Os cálculos geodésicos de área, buffers anelares, interseção PRODES e contagem de focos de calor são auditados contra ferramentas geoespaciais independentes (QGIS/PyProj) e contra os metadados originais do IBGE e do INPE.',
          'Esta versão não declara revisão externa por pares nem validação científica definitiva; toda limitação e divergência detectada é registrada no histórico metodológico.',
        ],
      },
    ],
  },
  {
    id: 'cap-12',
    number: 12,
    title: 'Referências e histórico metodológico',
    subtitle: 'Referências normativas verificáveis, fontes oficiais e versionamento',
    implementationNote: 'Consolidado e sincronizado automaticamente com docs/legal-framework e docs/changelog.',
    sections: [
      {
        heading: '12.1 Governança de versões e portabilidade',
        paragraphs: [
          'Todas as definições, fórmulas e interpretações jurídicas mantêm identificadores estáveis (como GEO-CRS-001, GEO-BUFFER-001, ENV-FIRE-001, FUND-CAR-001, FUND-MATCH-001, FUND-CLASS-001 e ARCH-PROT-001) compartilhados entre documentação, código analítico, interface de usuário, relatórios exportados e assistente de IA.',
          'O código-fonte e os arquivos estruturados em docs/ permanecem integralmente exportáveis e preparados para evolução incremental rumo ao backend geoespacial completo em PostgreSQL/PostGIS, Python/GDAL/GeoPandas/PyProj/Rasterio e Google Earth Engine.',
        ],
      },
    ],
  },
];

export const GLOSSARY_TERMS: {
  id: string;
  term: string;
  category: 'Fundiário e Jurídico' | 'Geoespacial e Ambiental' | 'Governança e Dados';
  definition: string;
  legalOrMethodRef?: string;
}[] = [
  {
    id: 'amazonia-legal',
    term: 'Amazônia Legal',
    category: 'Geoespacial e Ambiental',
    definition:
      'Recorte político-administrativo instituído por lei federal (LC nº 124/2007), abrangendo AC, AM, AP, MT, PA, RO, RR, TO e a porção do MA a oeste do meridiano 44° W. Distinta do Bioma Amazônia e da Bacia Amazônica.',
    legalOrMethodRef: 'GEO-CRS-001',
  },
  {
    id: 'buffer-analitico',
    term: 'Buffer Analítico vs. Zona de Amortecimento',
    category: 'Geoespacial e Ambiental',
    definition:
      'O buffer analítico é uma faixa geométrica simétrica (ex.: 1, 5, 10, 25, 50 km) calculada para monitoramento espacial. A Zona de Amortecimento é um perímetro normativo legalmente instituído pelo ato de criação ou plano de manejo da UC.',
    legalOrMethodRef: 'GEO-BUFFER-001',
  },
  {
    id: 'car',
    term: 'CAR (Cadastro Ambiental Rural)',
    category: 'Fundiário e Jurídico',
    definition:
      'Registro público eletrônico declaratório para controle ambiental (Lei nº 12.651/2012). Nos termos do art. 29, § 2º, não constitui título de propriedade ou posse.',
    legalOrMethodRef: 'FUND-CAR-001',
  },
  {
    id: 'cnfp',
    term: 'CNFP (Cadastro Nacional de Florestas Públicas)',
    category: 'Fundiário e Jurídico',
    definition:
      'Base do Serviço Florestal Brasileiro (Lei nº 11.284/2006) com florestas públicas destinadas e não destinadas cadastradas. Não esgota todas as terras públicas brasileiras.',
    legalOrMethodRef: 'FUND-CLASS-001',
  },
  {
    id: 'correspondencia-candidata',
    term: 'Correspondência Candidata',
    category: 'Fundiário e Jurídico',
    definition:
      'Associação entre registros heterogêneos (ex.: CAR e SIGEF) sugerida por sobreposição geométrica sem compartilhamento de código identificador exato nem validação documental.',
    legalOrMethodRef: 'FUND-MATCH-001',
  },
  {
    id: 'dominio-vs-posse',
    term: 'Domínio vs. Posse vs. Destinação',
    category: 'Fundiário e Jurídico',
    definition:
      'Domínio é a titularidade jurídica da propriedade (registrada em matrícula ou pública originária); posse é a ocupação fática; destinação é a afetação de área pública para fim específico (TI, UC, assentamento).',
    legalOrMethodRef: 'FUND-CLASS-001',
  },
  {
    id: 'foco-vs-area-queimada',
    term: 'Foco de Calor vs. Área Queimada',
    category: 'Geoespacial e Ambiental',
    definition:
      'Foco de calor é uma detecção orbital pontual de anomalia térmica; área queimada corresponde à cicatriz superficial efetivamente mapeada após a passagem do fogo.',
    legalOrMethodRef: 'ENV-FIRE-001',
  },
  {
    id: 'prodes-vs-deter',
    term: 'PRODES vs. DETER',
    category: 'Geoespacial e Ambiental',
    definition:
      'PRODES mede anualmente o desmatamento consolidado em corte raso de floresta primária (>= 6,25 ha). DETER gera alertas subanuais rápidos (>= 3 ha) para apoio à fiscalização.',
    legalOrMethodRef: 'ENV-DEGRADATION-001',
  },
  {
    id: 'sigef-snci',
    term: 'SIGEF / SNCI',
    category: 'Fundiário e Jurídico',
    definition:
      'Sistemas do INCRA de certificação georreferenciada de imóveis rurais (Lei nº 10.267/2001). Certificação técnica não comprova legitimidade de domínio registral.',
    legalOrMethodRef: 'FUND-SIGEF-001',
  },
  {
    id: 'soberania-care',
    term: 'Soberania de Dados (Princípios CARE e FAIR)',
    category: 'Governança e Dados',
    definition:
      'Diretrizes que garantem controle coletivo, responsabilidade ética e proteção de dados territoriais indígenas, locais sagrados e sítios arqueológicos contra exposição vulnerável.',
    legalOrMethodRef: 'ARCH-PROT-001',
  },
  {
    id: 'terra-devoluta',
    term: 'Terra Devoluta',
    category: 'Fundiário e Jurídico',
    definition:
      'Terra pública sem destinação específica que nunca ingressou validamente no patrimônio privado. A falta de registro cadastral em uma área nunca autoriza classificá-la automaticamente como devoluta.',
    legalOrMethodRef: 'FUND-CLASS-001',
  },
  {
    id: 'terra-indigena',
    term: 'Terra Indígena (Direito Originário)',
    category: 'Fundiário e Jurídico',
    definition:
      'Território tradicionalmente ocupado pelos povos indígenas (CF/88, art. 231). Os direitos originários independem da conclusão do procedimento administrativo de demarcação.',
    legalOrMethodRef: 'FUND-CLASS-001',
  },
];
