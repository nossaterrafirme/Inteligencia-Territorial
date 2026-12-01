# Unkarya | Inteligência Territorial — Documentação Metodológica e Arquitetura

**Versão:** 0.1.0-alpha (Minuta Técnica em Desenvolvimento)  
**Data de publicação:** 01 de dezembro de 2026  
**Última revisão:** 01 de dezembro de 2026  
**Autoria institucional:** Unkarya  
**Status de validação científica:** Metodologia em desenvolvimento — minuta técnica inicial sem revisão por pares concluída.

## Estrutura do Repositório Metodológico

- `docs/methodology/`: Capítulos da minuta técnica institucional (*Inteligência territorial na Amazônia Legal: fundamentos, metodologia e arquitetura de análise socioambiental e fundiária*).
- `docs/legal-framework/`: Matriz normativa e análise jurídica fundiária, ambiental, indígena, registral e arqueológica.
- `docs/data-sources/`: Catálogo centralizado de fontes de dados, licenças, endpoints, estado operacional e inventário estadual da Amazônia Legal.
- `docs/indicators/`: Definições formais, fórmulas, unidades, limitações e identificadores metodológicos estáveis.
- `docs/glossary/`: Glossário técnico controlado (domínio, destinação, cadastro, certificação, registro, pressões e ameaças).
- `docs/changelog/`: Histórico versionado de alterações metodológicas.
- `docs/deployment.md`: Guia de implantação, independência tecnológica e portabilidade para infraestrutura de produção (PostGIS + Python/GDAL + Google Earth Engine).

## Identificadores Metodológicos Estáveis (Versão 0.1.0-alpha)

| ID | Módulo | Estado na v0.1.0 |
| --- | --- | --- |
| `GEO-CRS-001` | Sistemas de referência espacial (SIRGAS 2000 / WGS84) e cálculo geodésico de área em hectares | Implementado |
| `GEO-BUFFER-001` | Geração de buffers analíticos configuráveis e faixas de entorno (0–1, 1–5, 5–10, 10–25, 25–50 km) | Implementado |
| `ENV-FIRE-001` | Monitoramento de focos de calor ativos (INPE Programa Queimadas) e diferenciação de área queimada | Implementado (focos diários INPE); área queimada dependente de GEE/MapBiomas |
| `ENV-DEGRADATION-001` | Desmatamento consolidado (PRODES), alertas (DETER/MapBiomas) e degradação florestal | Adaptador estruturado; dependente de disponibilidade upstream/GEE |
| `ENV-MINING-001` | Cruzamento entre mineração detectada por sensoriamento remoto e processos administrativos da ANM | Adaptador estruturado; importação GeoJSON autorizada operacional |
| `FUND-CAR-001` | Interpretação jurídica e cadastral do Cadastro Ambiental Rural (Lei nº 12.651/2012, art. 29, § 2º) | Implementado |
| `FUND-SIGEF-001` | Análise de parcelas certificadas SIGEF/SNCI e divergência de perímetros | Implementado (para parcelas importadas/consultadas) |
| `FUND-REG-001` | Integração registral ONR/SIG-RI em três níveis (público, importação documental, institucional) | Nível B operacional; Níveis A/C estruturados por adaptador |
| `FUND-MATCH-001` | Motor de cruzamento heterogêneo CAR × SIGEF × Matrícula (IoU, área comum e correspondência candidata) | Implementado |
| `FUND-CLASS-001` | Classificação fundiária multidimensional em 6 eixos independentes | Implementado |
| `ARCH-PROT-001` | Generalização territorial e proteção de patrimônio arqueológico e dados indígenas (CARE/FAIR) | Implementado |
| `HYD-UPSTREAM-001` | Análise de proximidade e risco potencial a montante em bacias hidrográficas | Experimental |
| `IND-PRESSURE-001` | Hipótese experimental de índice de pressão ambiental observada e completude de dados | Experimental (não validado estatisticamente) |
| `CONS-OPP-001` | Identificação de prioridades ecológicas separada da viabilidade fundiária | Implementado (regra de separação estrita) |
