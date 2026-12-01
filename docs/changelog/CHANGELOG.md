# Histórico de Alterações Metodológicas

## Versão 0.1.0-alpha — 01 de dezembro de 2026
- **Natureza:** Minuta técnica inicial e arquitetura de referência (metodologia em desenvolvimento).
- **Implementações verificadas:**
  - Integração operacional com a API oficial do IBGE (malhas estaduais e municipais dos 9 estados da Amazônia Legal).
  - Integração operacional com o servidor de dados do INPE Programa Queimadas (focos de calor diários em formato CSV com filtragem geoespacial para a Amazônia Legal e deduplicação por identificador de foco).
  - Motor geoespacial determinístico baseado em cálculo geodésico no elipsoide WGS84 / SIRGAS 2000 para áreas em hectares, interseções, diferenças e faixas analíticas de buffer (`0–1 km`, `1–5 km`, `5–10 km`, `10–25 km`, `25–50 km` e distância personalizada).
  - Importador seguro de dados vetoriais autorizados (GeoJSON, KML e KMZ) com validação geométrica.
  - Motor determinístico de cruzamento cadastral-registral (`FUND-MATCH-001`) e classificação fundiária multidimensional em 6 dimensões independentes (`FUND-CLASS-001`).
  - Mecanismo de proteção e generalização de dados arqueológicos sensíveis (`ARCH-PROT-001`).
  - Assistente analítico integrado ao Gemini via function calling determinístico e rastreável.
- **Pendências documentadas:**
  - Processamento raster em larga escala no Google Earth Engine (MapBiomas Coleção e Alerta) pendente de credenciais de conta de serviço em projeto Google Cloud dedicado.
  - Interoperabilidade registral institucional (ONR/SIG-RI Nível C) pendente de credenciamento e acordo institucional.
  - WFS do INPE TerraBrasilis (`prodes-legal-amz`) sujeito à disponibilidade do banco de dados upstream da fonte oficial.
