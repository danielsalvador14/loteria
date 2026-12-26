# Convenciones propias de Lotería

Las reglas comunes están en
[core-ai](https://github.com/danielsalvador14/core-ai/tree/main/reglas) y se cargan desde el
submódulo `.core-ai`. Aquí solo va lo que es exclusivo de este proyecto.

## Tablas

- [reglas-del-juego.md](reglas-del-juego.md) manda: un cambio en las reglas se hace ahí y en el
  código en el mismo merge request.
- Una tabla siempre tiene 16 cartas distintas. Todo cambio de carta pasa por `placeCard`.
- El formato del código del QR no se cambia: rompería las tablas ya impresas.

## Antes de abrir el merge request

- [ ] Si se tocó la hoja: se probó el PDF y la impresión con 1, 2 y 4 tablas por hoja.
- [ ] Si se tocó el QR o la hoja: el QR se escaneó con un celular y abre la tabla correcta.
- [ ] Si se tocó el generador: un juego de 50 tablas da 0 formas de ganar repetidas.
