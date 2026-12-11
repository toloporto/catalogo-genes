# Catálogo de genes

Buscador web de genes que consulta la API pública de
[MyGene.info](https://mygene.info/) y muestra enlaces a NCBI y Ensembl.

## Demo

https://toloporto.github.io/catalogo-genes/

## Características

- Búsqueda por símbolo o nombre de gen.
- Selección de especie: humano, ratón, rata, zebrafish, mosca, levadura.
- Límite de resultados configurable.
- Tabla con símbolo, nombre, alias, IDs, posición genómica, tax ID y resumen.
- Enlaces directos a NCBI Gene y Ensembl.
- Descarga de resultados en CSV.
- Diseño responsivo y modo oscuro automático.
- Accesibilidad básica: etiquetas, `aria-live`, tabla con `caption` y `scope`.

## Tecnologías

- HTML5 semántico
- CSS moderno con variables y `prefers-color-scheme`
- JavaScript con `fetch`
- API REST de MyGene.info

## Estructura
