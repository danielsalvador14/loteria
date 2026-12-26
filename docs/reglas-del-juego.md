# Reglas del juego y de las tablas

Referencia del proyecto. Si una regla cambia aquí, cambia también en el código que se indica.

## La tabla

16 cartas distintas en 4 × 4. Las posiciones se numeran siempre así (`Table` en
`src/lib/types.ts`; el índice del arreglo es la posición menos 1):

|        |    |    |    |    |
|--------|----|----|----|----|
| Fila 1 | 1  | 2  | 3  | 4  |
| Fila 2 | 5  | 6  | 7  | 8  |
| Fila 3 | 9  | 10 | 11 | 12 |
| Fila 4 | 13 | 14 | 15 | 16 |

## Cómo se gana («sencilla»)

Gana quien complete 4 posiciones de cualquiera de estas **20 formas** (`src/lib/rules.ts`):

| Forma | Cantidad | Posiciones |
|---|---|---|
| Filas | 4 | `1,2,3,4` · `5,6,7,8` · `9,10,11,12` · `13,14,15,16` |
| Columnas | 4 | `1,5,9,13` · `2,6,10,14` · `3,7,11,15` · `4,8,12,16` |
| Diagonales | 2 | `1,6,11,16` · `13,10,7,4` |
| Cuatro esquinas | 1 | `1,4,13,16` |
| Cuadrito del centro | 1 | `6,7,10,11` |
| Cuadrito en otro lugar | 8 | `1,2,5,6` · `2,3,6,7` · `3,4,7,8` · `5,6,9,10` · `7,8,11,12` · `9,10,13,14` · `10,11,14,15` · `11,12,15,16` |

## Qué busca el generador

Que dos personas no ganen siempre al mismo tiempo. Por orden de importancia
(`COST` en `src/lib/generator.ts`):

1. **Ninguna forma de ganar repetida**: dos tablas no deben ganar con las mismas 4 cartas,
   aunque estén en posiciones o formas distintas.
2. **Posiciones variadas**: una carta no debe caer en la misma posición en dos tablas. Con más
   de 54 tablas es imposible evitarlo por completo.
3. **Pocas casi repetidas**: evitar formas de ganar que compartan 3 de sus 4 cartas.
4. **Uso parejo** de las 54 cartas y pocas cartas en común entre tablas.

Lo que no se puede evitar: con 54 cartas y 16 por tabla, dos tablas comparten en promedio casi
5 cartas. Además, dos personas pueden ganar con la misma carta cantada aunque sus formas de
ganar sean distintas. El generador hace que eso pase menos, no que desaparezca.

## Indicador de repeticiones

El número grande cuenta las formas de ganar (grupos de 4 cartas) que comparten dos o más tablas:
**0 es lo ideal**. También muestra las cartas repetidas en la misma posición y el máximo de cartas
en común entre dos tablas (`analyzeRepeats` en `src/lib/rules.ts`).

## El QR de cada tabla

Abre la página publicada con la tabla y su juego en el enlace (`src/lib/tableCode.ts`):

`…/loteria/#ABCDEFGHIJKLMNOP-1k3f9zq-30-7`

- **Tabla**: 16 letras, una por posición. `A`–`Z` son las cartas 1–26, `a`–`z` las 27–52, `0` la 53
  y `1` la 54. Los QR anteriores solo traen esto y siguen funcionando.
- **Semilla**: la versión del generador (`1`) y un número en base 36. Con ella se vuelve a generar el
  juego completo, siempre igual (`src/lib/tableSet.ts`).
- **Cuántas tablas** tiene el juego y **qué número** es esta; el 0 es una tabla agregada después. Si el
  juego se expandió, van separadas por puntos las originales y las de cada expansión: `…-1k3f9zq-30.30-31`
  es la primera tabla nueva de un juego de 30 con 30 más.

Reglas:

- **No se puede cambiar** el alfabeto, el formato ni la dirección: las tablas ya impresas dejarían de
  funcionar.
- **El generador está congelado**: si un cambio altera sus resultados (también las formas de ganar), se
  sube `SEED_VERSION` y se conserva el anterior para leer los QR ya impresos.
- La página muestra la tabla y deja ver las demás del juego, una por una o en galería. Permite editar una
  copia de la tabla, avisando si repite una forma de ganar con las demás, o abrir una copia de todo el
  juego en el generador; las tablas impresas no cambian.
- **Las ediciones a mano no van en la semilla.** La tabla editada se abre bien, pero los demás QR no la
  conocen: dos tablas editadas por separado sí pueden repetir una forma de ganar. La app lo avisa.
- **Expandir un juego** conserva la semilla: el generador crea las tablas en orden y cada una evita a las
  anteriores, así que las primeras salen iguales y las nuevas no repiten formas de ganar con ellas. El
  máximo sigue siendo 100 tablas en total. Las nuevas llevan «Expansión 1» (2, 3…) junto a su número.
- **Las tablas ya impresas no saben que hubo una expansión.** Para expandir otra vez hay que escanear una
  tabla de la última: desde una anterior saldrían de nuevo las mismas. La app lo avisa.
- Los QR sin semilla no se pueden expandir.
- Junto al QR se imprimen los 16 números en su posición, por si no hay celular.
- Mide 1.8 cm de fábrica y no baja de 1.5 cm, para que la cámara pueda leerlo.

## Las 54 cartas

| N.º | Carta | N.º | Carta | N.º | Carta |
|---|---|---|---|---|---|
| 1 | El Gallo | 19 | La Garza | 37 | El Mundo |
| 2 | El Diablito | 20 | El Pájaro | 38 | El Apache |
| 3 | La Dama | 21 | La Mano | 39 | El Nopal |
| 4 | El Catrín | 22 | La Bota | 40 | El Alacrán |
| 5 | El Paraguas | 23 | La Luna | 41 | La Rosa |
| 6 | La Sirena | 24 | El Cotorro | 42 | La Calavera |
| 7 | La Escalera | 25 | El Borracho | 43 | La Campana |
| 8 | La Botella | 26 | El Negrito | 44 | El Cantarito |
| 9 | El Barril | 27 | El Corazón | 45 | El Venado |
| 10 | El Árbol | 28 | La Sandía | 46 | El Sol |
| 11 | El Melón | 29 | El Tambor | 47 | La Corona |
| 12 | El Valiente | 30 | El Camarón | 48 | La Chalupa |
| 13 | El Gorrito | 31 | Las Jaras | 49 | El Pino |
| 14 | La Muerte | 32 | El Músico | 50 | El Pescado |
| 15 | La Pera | 33 | La Araña | 51 | La Palma |
| 16 | La Bandera | 34 | El Soldado | 52 | La Maceta |
| 17 | El Bandolón | 35 | La Estrella | 53 | El Arpa |
| 18 | El Violoncello | 36 | El Cazo | 54 | La Rana |

Las imágenes vienen en dos conjuntos (`src/lib/cardSets.ts`), y de fábrica se carga el de ejemplo:

- `cartas_ejemplo`: solo el dibujo; la app pone encima el número y el nombre.
- `original`: ya incluyen número y nombre, así que la app solo las coloca.

Los archivos se llaman con el número de la carta y su nombre: `30-el-camaron.webp`.
