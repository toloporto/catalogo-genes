# Manual de usuario — Catálogo de xenes

[Español](MANUAL.md) · [English](MANUAL.en.md) · [Galego](MANUAL.gl.md)

Guía completa de uso de **Catálogo de xenes**, a plataforma web de análise
xenómica con datos abertos. Demo: https://toloporto.github.io/catalogo-genes/

## 1. Primeiros pasos

Abre a demo en calquera navegador moderno. Non necesitas conta nin rexistro:
todos os datos veñen de APIs públicas e o teu historial gárdase só no teu
dispositivo.

Na parte superior podes cambiar o idioma da interface entre **español, inglés
e galego**, compartir a busca actual e saltar ao repositorio de GitHub. O modo
escuro segue automaticamente o axuste do teu sistema.

## 2. Buscar xenes

No campo **«Símbolo, nome ou lista»** podes escribir tres tipos de consulta:

- **Un xene**: `BRCA1` ou parte do seu nome, por exemplo `DNA repair`.
- **Unha lista de xenes**: `BRCA1, TP53, EGFR` (separados por comas, punto e
  coma ou saltos de liña). A busca devolve exactamente eses xenes.
- **Unha rexión cromosómica**: `chr17:43000000-43200000` devolve os xenes desa
  xanela. Acepta cromosomas X, Y e M, e puntos de millar
  (`chrX:1.000.000-2.000.000`).

Escolle a **especie** entre humano, rato, rata, peixe cebra, mosca, lévedo, chimpancé, can, polo, ra,
verme e Arabidopsis, e cantos resultados ver por páxina. Preme **Buscar**.

### Filtros e ordenación

Sobre os resultados (ata 1.000) podes filtrar por cromosoma e por rango de
posición, e ordenar facendo clic nas cabeceiras da táboa. Os filtros aplícanse
ao instante, sen volver consultar a API.

### Exportar e compartir

- **Descargar CSV / JSON**: exporta os resultados filtrados.
- **Compartir**: o URL contén a túa busca
  (`?gen=BRCA1&especie=human&pagina=2`); cópiaa e quen a abra verá o mesmo.
- **Buscas recentes**: as túas últimas consultas quedan gardadas no navegador
  para repetilas cun clic.

## 3. A ficha de cada xene

Fai clic no **símbolo** dun xene na táboa para abrir a súa ficha completa. De
arriba a abaixo atoparás:

1. **Datos básicos**: alias, tipo de xene, posición, febra, identificadores
   Entrez, Ensembl, OMIM e HGNC, Tax ID e resumo completo.
2. **Ortólogos nas 6 especies**: o xene equivalente en humano, rato, rata,
   peixe cebra, mosca e lévedo segundo HomoloGene, con símbolo, nome e
   posición. «Sen ortólogo coñecido» significa que HomoloGene non rexistra
   equivalente nesa especie.
3. **Variantes en ClinVar** (só xenes humanos): reconto total, patoxénicas ou
   probablemente patoxénicas, de significado incerto (VUS) e benignas, con
   ligazón a ClinVar. Son recontos orientativos, non consello médico.
4. **Enfermidades asociadas (Open Targets)** (só xenes humanos): as oito
   enfermidades con maior puntuación de asociación, enlazadas a Open Targets.
   A puntuación vai de 0 a 1; canto maior, máis evidencia acumulada.
5. **Estrutura predita (AlphaFold)**: pLDDT medio da proteína e confianza por
   residuo en porcentaxes (moi alta, alta, baixa, moi baixa), con ligazón á
   estrutura, un botón **«Ver estrutura 3D»** que renderiza a proteína no
   navegador coloreada por confianza pLDDT (azul = moi alta, vermello = moi
   baixa; podes xirala e facer zoom co rato) e descarga do ficheiro PDB. Un pLDDT baixo adoita indicar rexións
   desordenadas, non necesariamente un erro de predición.
6. **Rutas biolóxicas (Reactome)**: as dez primeiras rutas curadas nas que
   participa o xene, enlazadas ao PathwayBrowser de Reactome.
7. **Interaccións (STRING)**: as dez proteínas coas que máis interactúa, con
   puntuación de confianza de 0 a 1 e ligazón á rede completa.
8. **Expresión por tecidos (Human Protein Atlas)** (só xenes humanos):
   especificidade e distribución do ARN, tipos celulares enriquecidos e
   clúster de expresión.
9. **Restrición poboacional (gnomAD)** (só xenes humanos): pLI e LOEUF, que
   indican canto tolera o xene perder unha copia en poboación xeral.
10. **Dominios da proteína (InterPro)**: dominios e familias coas súas
    posicións na secuencia, enlazados a InterPro.
11. **Fármacos e dianas (ChEMBL)**: moléculas que actúan sobre o xene, o seu
    mecanismo de acción e fase clínica máxima.
12. **Secuencia FASTA**: descarga a secuencia da **proteína** (UniProt) ou a
   **secuencia xenómica** completa do xene (Ensembl), lista para usar noutras
   ferramentas.

Ao pé da ficha tes ligazóns directas a NCBI, Ensembl e OMIM.

## 4. Gráficos

Con resultados en pantalla, a sección de visualización ofrece cinco gráficos
interactivos de Plotly: distribución por cromosoma, posición xenómica, tipos
de xene, xenes máis longos e distribución por febra. Cada gráfico ten unha
alternativa textual en táboa para accesibilidade.

## 5. Análise de funcións GO

Cunha lista de xenes nos resultados (por exemplo `BRCA1, TP53, EGFR`):

1. **Analizar funcións**: mostra os termos de Gene Ontology compartidos polos
   teus xenes, agrupados en proceso biolóxico, función molecular e compoñente
   celular, co número de xenes e os seus símbolos.
2. **Descargar CSV da análise GO**: exporta a táboa completa (categoría, ID GO,
   termo, nº de xenes e símbolos) para abrila nunha folla de cálculo.
3. **Enriquecemento GO (p-valores FDR)**: análise estatística con g:Profiler.
   Mostra os termos sobrerrepresentados na túa lista fronte ao xenoma de
   fondo, con p-valor axustado por FDR (Benjamini-Hochberg). Un p-valor
   axustado menor que 0,05 considérase significativo.
4. **Xerar informe coa IA**: redacta un informe breve que interpreta o
   enriquecemento, con cautela científica. Se o backend de IA non responde,
   xérase un informe local equivalente.

## 6. Interpretador de variantes

Pega unha variante e preme **Interpretar**. Formatos aceptados:

- **rsID**: `rs55770810`
- **HGVS de transcrito**: `ENST00000357654:c.5095C>T`

A táboa de resultados, vía Ensembl VEP, mostra por transcrito o xene, a
consecuencia, o cambio de aminoácido e a súa posición, a puntuación
**AlphaMissense** (0 = probablemente benigna, 1 = probablemente patoxénica) coa
súa clase, e as predicións SIFT e PolyPhen. Debaixo, a significación
rexistrada en **ClinVar**.

Ten en conta que un mesmo rsID pode ter varios alelos con clasificacións
ClinVar distintas, e que AlphaMissense é unha predición computacional: o
interpretador é orientativo e **non é consello médico**. Co botón
**«Ver a variante na estrutura 3D»** verás a posición do cambio resaltada en
vermello sobre a estrutura AlphaFold do xene.

## 7. Comparador de dous xenes

Escribe dous símbolos (por exemplo `BRCA1` e `TP53`) e preme **Comparar**.
Verás lado a lado nome, tipo, posición, lonxitude, número de alias, termos GO
e Entrez, e debaixo as **funcións GO compartidas** por ambos os xenes.

## 8. Asistente IA

Pregunta en linguaxe natural, por exemplo «Busca xenes relacionados coa
reparación do ADN en humanos» ou «Cal é o ortólogo de TP53 en rato?». O
asistente usa Gemma 4 en Cloudflare Workers AI con respaldo de regras locais
sen custo, e responde no idioma da interface. A IA pode equivocarse: verifica
sempre os datos en NCBI ou Ensembl.

## 9. Uso sen conexión e instalación (PWA)

A aplicación é unha PWA instalable: desde o navegador podes engadila á túa
pantalla de inicio ou escritorio. Sen conexión segue funcionando con datos
locais de respaldo, incluídas buscas por lista e por rexión. Se tras unha
actualización non ves unha novidade, recarga con **Ctrl + Shift + R** para
saltar a caché.

## 10. Accesibilidade

Interface con obxectivo WCAG 2.1 AA: ligazón para saltar ao contido, foco
visible, navegación por teclado na táboa, rexións de estado para lectores de
pantalla e alternativa textual dos gráficos.

## 11. Fontes de datos

| Fonte | Que achega |
| --- | --- |
| MyGene.info | Busca, ficha, ortólogos (HomoloGene) e termos GO |
| NCBI E-utilities / ClinVar | Recontos e significación de variantes |
| Open Targets | Enfermidades asociadas a xenes humanos |
| AlphaFold | Estrutura predita e confianza pLDDT |
| Reactome | Rutas biolóxicas curadas |
| UniProt e Ensembl | Descarga FASTA de proteína e secuencia xenómica |
| Ensembl VEP | Consecuencias de variantes con AlphaMissense |
| g:Profiler | Enriquecemento GO con p-valores FDR |
| Cloudflare Workers AI | Asistente e informe automático, con respaldo local |

## 12. Uso local e desenvolvemento

```bash
git clone https://github.com/toloporto/catalogo-genes.git
cd catalogo-genes
npm install
npm run serve        # serve a aplicación en local
npm test             # tests unitarios (Vitest)
npm run test:e2e     # tests end-to-end (Playwright)
```

## Licenza e autor

Licenza CC BY 4.0. Autor: toloporto.
Repositorio: https://github.com/toloporto/catalogo-genes
