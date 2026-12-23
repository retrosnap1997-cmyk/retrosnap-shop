# RetroSnap — Memoria del proyecto (CLAUDE.md)

## ⚠️ Reglas de trabajo (aprendidas)
- **Analizar bien el contexto ANTES de entregar algo.** No asumir. En particular,
  **verificar visualmente las imágenes/logos** (abrirlas con Read) antes de usarlas
  en el sitio. Error pasado: usé `logo 2.png` del Drive sin mirarlo y era un logo
  viejo de ThriftyMarket, no el de RetroSnap.
- El **logo correcto de RetroSnap** es el óvalo rojo con borde negro, texto blanco
  estilo punk "RetroSnap" y "SURF GOODIES" debajo.
- **Paleta de marca: blanco + negro + rojo** (los colores del logo). El panel debe
  usar exactamente esos códigos de color, tomados del logo.

## Estructura del repo
- `/` (raíz) = **Panel** de entrada (hub) → `index.html` + `panel.css` + `assets/`
- `/studio/` = **RetroSnap Studio** (PWA de captura, recorte, stock, códigos)
- `/tienda/` = la tienda online (vitrina estática con carrito por WhatsApp)
- `/caja/` = **Caja y moto** (Kali y su socio Maxi): caja en ₡ y $ por separado,
  stock de surf racks y calendario de alquiler de motos con señas. Las pantallas
  están acá y se publican solas; los DATOS viven en un Google Sheet de Kali vía
  Apps Script (`caja/apps-script/Code.gs`, se pega una sola vez y casi nunca
  cambia). La URL del Apps Script va en `caja/config.js`. Entran con un PIN
  que se valida en el Apps Script (NUNCA poner el PIN en el repo: es público).
  Si cambia el backend, avisarle a Kali que pegue el Code.gs nuevo y haga
  "Gestionar implementaciones → editar → Nueva versión" (misma URL).
  Backend v2: campos sin columna se guardan en la columna `extra` (JSON), así
  que la app puede sumar campos SIN volver a pegar el Code.gs.
  **Insumos** (elásticos, abrazaderas, etc.) se guardan en la tabla `racks`
  con el campo `item` (nombre del insumo); las filas sin `item` son surf racks.
  Una compra de insumos con "Pagado con la caja" crea un egreso en `caja`
  (rubro Insumos).
  **Vender** (POS): surf rack sin instalación ₡35.000 / con instalación ₡40.000,
  casco y baúl (precio a mano; se propone el último). Al cobrar crea un ingreso
  en `caja` (rubro Ventas, campo `venta` = id de la venta) y una fila `venta`
  en `racks` por producto (racks sin `item`; casco/baúl con `item`). "Anular"
  borra todas las filas con ese `venta`.

## Publicación
- GitHub Pages publica **desde la rama `main`** (workflow `.github/workflows/deploy-pages.yml`).
- Flujo: desarrollar en la rama de trabajo → merge a `main` para publicar.
- URL: https://retrosnap1997-cmyk.github.io/retrosnap-shop/

## Pendiente
- Fase 2: plantillas/modelos en Canva. Fase 3: Shopify. Fase 4: Instagram.
