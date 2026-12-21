# Manual de usuario — Catálogo de genes

[Español](MANUAL.md) · [English](MANUAL.en.md) · [Galego](MANUAL.gl.md)

Guía completa de uso de **Catálogo de genes**, la plataforma web de análisis
genómico con datos abiertos. Demo: https://toloporto.github.io/catalogo-genes/

## 1. Primeros pasos

Abre la demo en cualquier navegador moderno. No necesitas cuenta ni registro:
todos los datos vienen de APIs públicas y tu historial se guarda solo en tu
dispositivo.

En la parte superior puedes cambiar el idioma de la interfaz entre
**español, inglés y gallego**, compartir la búsqueda actual y saltar al
repositorio de GitHub. El modo oscuro sigue automáticamente el ajuste de tu
sistema.

## 2. Buscar genes

En el campo **«Símbolo, nombre o lista»** puedes escribir tres tipos de
consulta:

- **Un gen**: `BRCA1` o parte de su nombre, por ejemplo `DNA repair`.
- **Una lista de genes**: `BRCA1, TP53, EGFR` (separados por comas, punto y
  coma o saltos de línea). La búsqueda devuelve exactamente esos genes.
- **Una región cromosómica**: `chr17:43000000-43200000` devuelve los genes de
  esa ventana. Acepta cromosomas X, Y y M, y puntos de millar
  (`chrX:1.000.000-2.000.000`).

Elige la **especie** entre humano, ratón, rata, zebrafish, mosca, levadura, chimpancé, perro, pollo,
rana, gusano y Arabidopsis, y cuántos resultados ver por página. Pulsa **Buscar**.

### Filtros y ordenación

Sobre los resultados (hasta 1.000) puedes filtrar por cromosoma y por rango de
posición, y ordenar haciendo clic en las cabeceras de la tabla. Los filtros se
aplican al instante, sin volver a consultar la API.

### Exportar y compartir

- **Descargar CSV / JSON**: exporta los resultados filtrados.
- **Compartir**: la URL contiene tu búsqueda
  (`?gen=BRCA1&especie=human&pagina=2`); cópiala y quien la abra verá lo mismo.
- **Búsquedas recientes**: tus últimas consultas quedan guardadas en tu
  navegador para repetirlas con un clic.

## 3. La ficha de cada gen

Haz clic en el **símbolo** de un gen en la tabla para abrir su ficha completa.
De arriba abajo encontrarás:

1. **Datos básicos**: alias, tipo de gen, posición, hebra, identificadores
   Entrez, Ensembl, OMIM y HGNC, Tax ID y resumen completo.
2. **Ortólogos en las 6 especies**: el gen equivalente en humano, ratón, rata,
   zebrafish, mosca y levadura según HomoloGene, con símbolo, nombre y
   posición. «Sin ortólogo conocido» significa que HomoloGene no registra
   equivalente en esa especie.
3. **Variantes en ClinVar** (solo genes humanos): recuentos total, patogénicas
   o probablemente patogénicas, de significado incierto (VUS) y benignas, con
   enlace a ClinVar. Son recuentos orientativos, no consejo médico.
4. **Enfermedades asociadas (Open Targets)** (solo genes humanos): las ocho
   enfermedades con mayor puntuación de asociación, enlazadas a Open Targets.
   La puntuación va de 0 a 1; cuanto mayor, más evidencia acumulada.
5. **Estructura predicha (AlphaFold)**: pLDDT medio de la proteína y confianza
   por residuo en porcentajes (muy alta, alta, baja, muy baja), con enlace a la
   estructura, un botón **«Ver estructura 3D»** que renderiza la proteína en
   el navegador coloreada por confianza pLDDT (azul = muy alta, rojo = muy
   baja; puedes girarla y hacer zoom con el ratón) y descarga del archivo PDB. Un pLDDT bajo suele indicar regiones
   desordenadas, no necesariamente un error de predicción.
6. **Rutas biológicas (Reactome)**: las diez primeras rutas curadas en las que
   participa el gen, enlazadas al PathwayBrowser de Reactome.
7. **Interacciones (STRING)**: las diez proteínas con las que más interactúa,
   con puntuación de confianza de 0 a 1 y enlace a la red completa.
8. **Expresión por tejidos (Human Protein Atlas)** (solo genes humanos):
   especificidad y distribución del ARN, tipos celulares enriquecidos y
   clúster de expresión.
9. **Restricción poblacional (gnomAD)** (solo genes humanos): pLI y LOEUF, que
   indican cuánto tolera el gen perder una copia en población general.
10. **Dominios de la proteína (InterPro)**: dominios y familias con sus
    posiciones en la secuencia, enlazados a InterPro.
11. **Fármacos y dianas (ChEMBL)**: moléculas que actúan sobre el gen, su
    mecanismo de acción y fase clínica máxima.
12. **Secuencia FASTA**: descarga la secuencia de la **proteína** (UniProt) o la
   **secuencia genómica** completa del gen (Ensembl), lista para usar en otras
   herramientas.

Al pie de la ficha tienes enlaces directos a NCBI, Ensembl y OMIM.

## 4. Gráficos

Con resultados en pantalla, la sección de visualización ofrece cinco gráficos
interactivos de Plotly: distribución por cromosoma, posición genómica, tipos
de gen, genes más largos y distribución por hebra. Cada gráfico tiene una
alternativa textual en tabla para accesibilidad.

## 5. Análisis de funciones GO

Con una lista de genes en los resultados (por ejemplo `BRCA1, TP53, EGFR`):

1. **Analizar funciones**: muestra los términos de Gene Ontology compartidos
   por tus genes, agrupados en proceso biológico, función molecular y
   componente celular, con el número de genes y sus símbolos.
2. **Descargar CSV del análisis GO**: exporta la tabla completa
   (categoría, ID GO, término, nº de genes y símbolos) para abrirla en una
   hoja de cálculo.
3. **Enriquecimiento GO (p-valores FDR)**: análisis estadístico con g:Profiler.
   Muestra los términos sobrerrepresentados en tu lista frente al genoma de
   fondo, con p-valor ajustado por FDR (Benjamini-Hochberg). Un p-valor
   ajustado menor que 0,05 se considera significativo.
4. **Generar informe con IA**: redacta un informe breve que interpreta el
   enriquecimiento, con cautela científica. Si el backend de IA no responde,
   se genera un informe local equivalente.

## 6. Interpretador de variantes

Pega una variante y pulsa **Interpretar**. Formatos aceptados:

- **rsID**: `rs55770810`
- **HGVS de transcrito**: `ENST00000357654:c.5095C>T`

La tabla de resultados, vía Ensembl VEP, muestra por transcrito el gen, la
consecuencia, el cambio de aminoácido y su posición, la puntuación
**AlphaMissense** (0 = probablemente benigna, 1 = probablemente patogénica) con
su clase, y las predicciones SIFT y PolyPhen. Debajo, la significación
registrada en **ClinVar**.

Ten en cuenta que un mismo rsID puede tener varios alelos con clasificaciones
ClinVar distintas, y que AlphaMissense es una predicción computacional: el
interpretador es orientativo y **no es consejo médico**. Con el botón
**«Ver la variante en la estructura 3D»** verás la posición del cambio
resaltada en rojo sobre la estructura AlphaFold del gen.

## 7. Comparador de dos genes

Escribe dos símbolos (por ejemplo `BRCA1` y `TP53`) y pulsa **Comparar**. Verás
lado a lado nombre, tipo, posición, longitud, número de alias, términos GO y
Entrez, y debajo las **funciones GO compartidas** por ambos genes.

## 8. Asistente IA

Pregunta en lenguaje natural, por ejemplo «Busca genes relacionados con
reparación del ADN en humanos» o «¿Cuál es el ortólogo de TP53 en ratón?». El
asistente usa Gemma 4 en Cloudflare Workers AI con respaldo de reglas locales
sin coste, y responde en el idioma de la interfaz. La IA puede equivocarse:
verifica siempre los datos en NCBI o Ensembl.

## 9. Uso offline e instalación (PWA)

La aplicación es una PWA instalable: desde el navegador puedes añadirla a tu
pantalla de inicio o escritorio. Sin conexión sigue funcionando con datos
locales de respaldo, incluidas búsquedas por lista y por región. Si tras una
actualización no ves una novedad, recarga con **Ctrl + Shift + R** para saltar
la caché.

## 10. Accesibilidad

Interfaz con objetivo WCAG 2.1 AA: enlace para saltar al contenido, foco
visible, navegación por teclado en la tabla, regiones de estado para lectores
de pantalla y alternativa textual de los gráficos.

## 11. Fuentes de datos

| Fuente | Qué aporta |
| --- | --- |
| MyGene.info | Búsqueda, ficha, ortólogos (HomoloGene) y términos GO |
| NCBI E-utilities / ClinVar | Recuentos y significación de variantes |
| Open Targets | Enfermedades asociadas a genes humanos |
| AlphaFold | Estructura predicha y confianza pLDDT |
| Reactome | Rutas biológicas curadas |
| UniProt y Ensembl | Descarga FASTA de proteína y secuencia genómica |
| Ensembl VEP | Consecuencias de variantes con AlphaMissense |
| g:Profiler | Enriquecimiento GO con p-valores FDR |
| Cloudflare Workers AI | Asistente e informe automático, con respaldo local |

## 12. Uso local y desarrollo

```bash
git clone https://github.com/toloporto/catalogo-genes.git
cd catalogo-genes
npm install
npm run serve        # sirve la aplicación en local
npm test             # tests unitarios (Vitest)
npm run test:e2e     # tests end-to-end (Playwright)
```

## Licencia y autor

Licencia CC BY 4.0. Autor: toloporto.
Repositorio: https://github.com/toloporto/catalogo-genes
