# Indicadores, Métricas Geoespaciais e Critérios de Interpretação

**Versão:** 0.1.0-alpha  
**Status:** Minuta técnica em desenvolvimento

## 1. Regras Transversais de Cálculo e Ausência de Dados

1. **Proibição de áreas em graus decimais (`GEO-CRS-001`):** Nenhum cálculo de área em hectares é executado diretamente em graus decimais (EPSG:4326). Todas as áreas e buffers utilizam cálculo geodésico no elipsoide WGS84 / SIRGAS 2000 ou projeções equivalentes de área igual.
2. **Proibição de atribuição de zero a dados ausentes:** A ausência de cobertura, indisponibilidade de serviço externo ou lacuna cadastral nunca é convertida em `0`. O sistema distingue explicitamente:
   - Nenhuma ocorrência identificada na fonte e período consultados;
   - Fonte indisponível no momento da análise;
   - Área fora da cobertura da fonte;
   - Informação desatualizada;
   - Análise ainda não executada;
   - Dados insuficientes para cálculo confiável.
3. **Completude dos dados (`IND-COMP-001`):** Mede a proporção de camadas operacionais disponíveis para o recorte e período selecionados. Quando a completude é insuficiente, índices compostos não são exibidos como resultados conclusivos.

## 2. Faixas Analíticas de Entorno (`GEO-BUFFER-001`)

Para qualquer área protegida ou polígono de interesse $A$, as faixas anelares independentes para distância $d \in \{1, 5, 10, 25, 50\text{ km}\}$ (ou distância personalizada) são definidas por diferença geométrica:

- **Interior:** $B_0 = A$
- **Faixa 0 a 1 km:** $B_{0-1} = \text{Buffer}(A, 1\text{ km}) \setminus A$
- **Faixa 1 a 5 km:** $B_{1-5} = \text{Buffer}(A, 5\text{ km}) \setminus \text{Buffer}(A, 1\text{ km})$
- **Faixa 5 a 10 km:** $B_{5-10} = \text{Buffer}(A, 10\text{ km}) \setminus \text{Buffer}(A, 5\text{ km})$
- **Faixa 10 a 25 km:** $B_{10-25} = \text{Buffer}(A, 25\text{ km}) \setminus \text{Buffer}(A, 10\text{ km})$
- **Faixa 25 a 50 km:** $B_{25-50} = \text{Buffer}(A, 50\text{ km}) \setminus \text{Buffer}(A, 25\text{ km})$

Em análises **cumulativas**, o sistema exibe a envoltória $\text{Buffer}(A, d) \setminus A$ e proíbe a soma aritmética entre faixas cumulativas sobrepostas.

**Nota jurídica obrigatória:** O buffer analítico é um recorte geoespacial simétrico e não corresponde necessariamente à Zona de Amortecimento legalmente instituída pelo plano de manejo ou ato de criação da Unidade de Conservação (Lei nº 9.985/2000).

## 3. Cruzamento Cadastral e Registral (`FUND-MATCH-001`)

Dados dois polígonos $P_A$ e $P_B$ provenientes de bases heterogêneas (ex.: CAR vs. SIGEF vs. polígono de matrícula), o motor calcula:

- **Área comum:** $\text{Área}(P_A \cap P_B)$ em hectares;
- **Cobertura de A por B:** $\frac{\text{Área}(P_A \cap P_B)}{\text{Área}(P_A)} \times 100\%$;
- **Cobertura de B por A:** $\frac{\text{Área}(P_A \cap P_B)}{\text{Área}(P_B)} \times 100\%$;
- **Área divergente:** $\text{Área}(P_A \triangle P_B)$ em hectares;
- **Interseção sobre União (IoU):** $\text{IoU}(P_A, P_B) = \frac{\text{Área}(P_A \cap P_B)}{\text{Área}(P_A \cup P_B)}$.

**Regra de interpretação:** Quando a associação é inferida exclusivamente por métrica espacial sem correspondência exata de código identificador (CAR, SIGEF, SNCI ou CNM), o resultado é classificado estritamente como **correspondência candidata**, nunca como comprovação de identidade jurídica entre imóveis.

## 4. Hipótese Experimental — Índice de Pressão Ambiental Observada (`IND-PRESSURE-001`)

**Status:** Experimental — pesos iniciais **não** validados estatisticamente.

Quando todas as cinco dimensões ambientais possuem dados operacionais verificados para o recorte, avalia-se a hipótese experimental:

$$I_{\text{pressão}} = 0{,}30 \cdot D + 0{,}20 \cdot F + 0{,}20 \cdot M + 0{,}20 \cdot G + 0{,}10 \cdot E$$

Onde:
- $D$: Taxa normalizada de desmatamento observado no período;
- $F$: Densidade normalizada de focos de calor / área queimada;
- $M$: Proporção de área com mineração detectada por sensoriamento remoto;
- $G$: Degradação florestal e fragmentação da paisagem;
- $E$: Densidade de infraestrutura existente (rodovias, linhas, barragens implantadas).

Projetos planejados ou propostos de infraestrutura e requerimentos minerários não autorizados **não** entram em $I_{\text{pressão}}$; integram separadamente a dimensão de **Ameaça Potencial**. A interface permite análise de sensibilidade variando os pesos ou exibindo apenas os indicadores individuais desagregados.
