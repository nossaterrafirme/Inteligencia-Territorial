# Guia de Implantação, Portabilidade e Independência Tecnológica

**Aplicação:** Unkarya | Inteligência Territorial  
**Versão:** 0.1.0-alpha

## 1. Arquitetura Atual (Camada Web + BFF Node.js/TypeScript)

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, MapLibre GL JS (motor cartográfico aberto e independente de provedor proprietário), Turf.js (cálculo geodésico determinístico no elipsoide WGS84 / SIRGAS 2000), jsPDF (exportação de minutas e relatórios em PDF).
- **Backend (server.ts):** Express + TypeScript, atuando como proxy seguro e camada de validação (Zod), cache em memória com TTL configurável, adaptadores modulares de dados oficiais (IBGE, INPE Programa Queimadas, INPE TerraBrasilis, IPHAN agregado, GEE/MapBiomas e ONR/SIG-RI) e cliente server-side do Gemini (`@google/genai`) com *function calling* estritamente determinístico.

## 2. Variáveis de Ambiente

Consulte `.env.example` (nenhum segredo deve ser versionado no repositório):
- `GEMINI_API_KEY`: Chave da API Gemini utilizada exclusivamente no servidor (`server.ts`).
- `GOOGLE_EARTH_ENGINE_PROJECT_ID` / `GOOGLE_APPLICATION_CREDENTIALS` *(opcional, Fase 2/produção)*: Projeto Google Cloud dedicado para processamento raster no Earth Engine (MapBiomas).
- `ONR_INSTITUTIONAL_ENDPOINT` / `ONR_API_TOKEN` *(opcional, Fase 4/convênio)*: Credenciais institucionais para interoperabilidade registral Nível C.
- `DATABASE_URL` *(opcional, produção)*: String de conexão PostgreSQL/PostGIS para persistência em produção.

## 3. Migração para Infraestrutura Geoespacial de Produção

A aplicação foi estruturada para manter **independência tecnológica integral** e portabilidade para ambiente GitHub / Cloud Run / Kubernetes / infraestrutura própria da Unkarya:
1. **Camada de Dados Espaciais (PostGIS):** Migrar os repositórios em memória (`server/services/territoryStore.ts`) para tabelas PostgreSQL/PostGIS (`territories`, `protected_areas`, `land_parcels`, `land_records`, `registry_evidence`, `environmental_events`, `analysis_runs`, `audit_logs`) utilizando os schemas definidos em `src/types/territorial.ts`.
2. **Processamento Pesado (Python / GDAL / GeoPandas / PyProj / Rasterio):** Operações sobre bases nacionais completas (SICAR, SIGEF nacional, COG/GeoParquet e tiles vetoriais MVT/PMTiles) devem ser delegadas a workers assíncronos em Python consumindo filas, preservando a API REST documentada do servidor Node.js.
3. **Substituição de Provedor de Mapas ou IA:** O componente de mapa (`MapWorkspace.tsx`) usa MapLibre GL JS puro com estilos substituíveis (`OSM / Carto / Satélite / WMS`); a camada de IA (`server/services/geminiAssistant.ts`) é isolada por interface determinística de ferramentas.

## 4. Controle de Custos

Nenhum serviço pago adicional (Google Earth Engine comercial, Google Maps Platform pago, consultas tarifadas do ONR ou modelos pagos) é habilitado automaticamente. Antes da ativação em produção, avalie quotas, modelo de cobrança por requisição/GB processado e limites de cache no painel administrativo de fontes.
