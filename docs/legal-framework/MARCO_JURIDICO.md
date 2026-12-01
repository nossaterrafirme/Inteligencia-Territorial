# Marco Jurídico e Racional Técnico de Governança Fundiária na Amazônia Legal

**Identificador:** `LEGAL-FRAMEWORK-001`  
**Versão:** 0.1.0-alpha  
**Autoria institucional:** Unkarya

## 1. Distinção Conceitual Fundamental

Um dos erros estruturais mais frequentes em sistemas territoriais é reduzir a situação jurídica de uma área a um atributo binário ("público" vs. "privado"). Na governança fundiária brasileira — e particularmente na Amazônia Legal —, sete dimensões jurídicas e fáticas distintas coexistem e não se confundem:

1. **Domínio (Propriedade):** Titularidade jurídica do bem imóvel, pública (União, Estados, Municípios) ou privada (mediante título legítimo transcrito ou registrado no Registro de Imóveis, com origem destacada do patrimônio público de forma regular).
2. **Destinação territorial:** Afetação ou alocação jurídico-administrativa de terras públicas para finalidade específica (Terra Indígena, Unidade de Conservação, Território Quilombola, Projeto de Assentamento, Floresta Pública destinada), em oposição às terras públicas arrecadadas ou não destinadas.
3. **Titularidade registral:** Situação formal perante o Serviço de Registro de Imóveis competente (matrícula ou transcrição, com Código Nacional de Matrícula — CNM, serventia de origem, cadeia dominial, ônus e averbações).
4. **Cadastro ambiental ou rural (CAR, SNCR, CNIR):** Declaração ou registro cadastral administrativo de natureza declaratória, fiscal ou ambiental. **Não comprova domínio nem posse legítima.**
5. **Certificação georreferenciada (SIGEF / SNCI):** Ato técnico do INCRA (Lei nº 10.267/2001) que verifica que os limites georreferenciados de uma parcela não se sobrepõem a outros já certificados na base cadastral. **Não valida cadeia dominial nem substitui o registro imobiliário.**
6. **Posse e ocupação:** Exercício fático de poderes inerentes à propriedade ou ocupação direta da terra, que pode ser legítima, passível de regularização fundiária (observados os requisitos legais e vedações constitucionais) ou irregular/esbulho sobre área pública ou coletiva.
7. **Uso observado:** Cobertura e transformação física do solo detectada por sensoriamento remoto (floresta, pastagem, agricultura, mineração, desmatamento, fogo). **Atividade observada por satélite não equivale automaticamente a ilegalidade comprovada**, exigindo verificação de autorizações, licenças, embargos e regime jurídico da área.

## 2. Formação Fundiária Amazônica e Terras Públicas

- **Terras devolutas:** Terras públicas que não ingressaram validamente no patrimônio privado por título legítimo nem receberam destinação pública específica. Pertencem aos Estados-membros, salvo aquelas indispensáveis à defesa das fronteiras, fortificações, construções militares, vias federais de comunicação e preservação ambiental, que pertencem à União (CF/88, art. 20, II). **Regra analítica Unkarya:** A mera ausência de inscrição cadastral no CAR ou SIGEF **nunca** autoriza classificar automaticamente uma área como terra devoluta.
- **Glebas arrecadadas:** Terras públicas já discriminadas e incorporadas formalmente ao patrimônio da União ou dos Estados mediante processo discriminatório administrativo ou judicial.
- **Terras públicas destinadas e não destinadas:** A destinação (ex.: criação de UC, homologação de TI, criação de assentamento, concessão florestal) vincula o uso público ou coletivo da gleba. Florestas públicas não destinadas permanecem vulneráveis à apropriação irregular (grilagem) até sua destinação socioambiental. O Cadastro Nacional de Florestas Públicas (CNFP, Lei nº 11.284/2006) é uma fonte essencial, mas **não constitui inventário exaustivo de todas as terras públicas brasileiras**.

## 3. Referências Normativas Auditadas

| Norma | Escopo Principal na Plataforma | Regra Analítica Associada |
| --- | --- | --- |
| **Constituição Federal de 1988, arts. 20, 216, 225 e 231** | Bens da União, patrimônio cultural/arqueológico, meio ambiente e direitos originários dos povos indígenas. | Direitos originários indígenas independem da conclusão administrativa da demarcação; atos sobre terras indígenas são nulos (art. 231, § 6º). |
| **Lei nº 12.651/2012 (Código Florestal), art. 29, § 2º** | Cadastro Ambiental Rural (CAR), APP, Reserva Legal e uso consolidado. | A inscrição no CAR **não** constitui título para reconhecimento de propriedade ou posse. |
| **Lei nº 9.985/2000 (SNUC)** | Unidades de Conservação de Proteção Integral e de Uso Sustentável; Zonas de Amortecimento. | Diferenciar regimes de domínio por categoria de UC; áreas privadas preexistentes exigem análise do ato de criação e regularização; buffer analítico ≠ zona de amortecimento legal. |
| **Lei nº 6.015/1973 e Código Civil (arts. 1.245–1.247)** | Registro de Imóveis e aquisição/transferência da propriedade imobiliária. | Propriedade entre vivos só se transfere pelo registro do título no cartório competente; análise dominial exige matrícula e cadeia de transmissões. |
| **Lei nº 10.267/2001 e Decreto nº 4.449/2002** | Georreferenciamento e certificação de imóveis rurais (SIGEF/SNCI). | Certificação técnica de ausência de sobreposição na base do INCRA não comprova legitimidade do título nem garante coincidência geométrica com CAR ou matrícula. |
| **Lei nº 11.952/2009** | Regularização fundiária de ocupações em terras da União na Amazônia Legal. | Verifica limites temporais, vedações legais (áreas protegidas, terras indígenas) e requisitos de ocupação. |
| **Lei nº 11.284/2006** | Gestão de florestas públicas e Cadastro Nacional de Florestas Públicas (CNFP). | CNFP documenta florestas públicas cadastradas, sem esgotar a totalidade das terras públicas federais, estaduais ou municipais. |
| **Lei nº 3.924/1961** | Proteção de monumentos arqueológicos e pré-históricos. | Sítios arqueológicos são bens da União (CF, art. 20, X); coordenadas sensíveis devem ser generalizadas (`ARCH-PROT-001`). |
| **Lei nº 13.709/2018 (LGPD)** | Proteção de dados pessoais. | Dados pessoais de titulares, ocupantes e certidões devem ser protegidos contra exposição indevida. |
| **Convenção nº 169 da OIT** | Direitos de povos indígenas e tribais e consulta livre, prévia e informada. | Territórios tradicionais e conhecimentos associados exigem respeito à autodeterminação e protocolos de soberania de dados (CARE/FAIR). |
| **Normas do CNJ (Provimento nº 149/2023, SREI, SIG-RI, CNM)** | Código Nacional de Matrícula, Registro Eletrônico de Imóveis e interoperabilidade geoespacial registral (ONR). | Ausência de polígono no mapa público do ONR não significa inexistência de matrícula; acesso institucional requer credenciamento. |

## 4. Classificação Fundiária Multidimensional (`FUND-CLASS-001`)

Toda unidade territorial analisada pela plataforma é avaliada em **seis dimensões independentes** que coexistem sem colapsar para um rótulo único:
- **Dimensão A — Evidência dominial**
- **Dimensão B — Destinação territorial**
- **Dimensão C — Cadastro ambiental**
- **Dimensão D — Certificação**
- **Dimensão E — Registro imobiliário**
- **Dimensão F — Conflitos e restrições**
