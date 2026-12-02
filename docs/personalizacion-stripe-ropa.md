# Personalización y checkout de la colección deportiva 2026/2027

## Catálogo y precios

Los precios se definen en `js/products.js` para la interfaz y en `api/create-checkout-session.php` como fuente autoritativa del servidor.

| Prenda | Precio base | Suplemento | Total personalizado |
|---|---:|---:|---:|
| Tops | 34,90 € | 5,00 € | 39,90 € |
| Camiseta | 29,90 € | 5,00 € | 34,90 € |
| Pantalón | 34,90 € | 5,00 € | 39,90 € |
| Sudadera | 59,90 € | 5,00 € | 64,90 € |
| Falda | 49,90 € | 5,00 € | 54,90 € |

La personalización se aplica por unidad cuando el cliente la activa y aporta un nombre y/o una bandera. La bandera es texto libre. Los importes enviados por el navegador nunca se utilizan para calcular el pago.

## Variantes

- Tallas: XS, S, M, L, XL y 2XL.
- Sudaderas: blanco y otro color personalizado.
- Camisetas: blanco, naranja y otro color personalizado.
- Tops, pantalones y faldas: negro, blanco, chocolate, verde salvia, rosa empolvado y azul marino, además de color personalizado.
- Color y bandera personalizados se conservan como campos separados.

## Flujo y datos de Stripe

1. `js/apparel-product.js` valida y serializa color, talla, personalización, nombre y bandera.
2. `js/cart.js` mantiene líneas distintas para configuraciones diferentes mediante una clave derivada de la configuración.
3. `js/carrito-page.js` muestra la configuración de cada línea.
4. `js/checkout.js` envía identificador, cantidad y configuración, no un precio autoritativo.
5. `api/create-checkout-session.php` valida variantes y calcula precio base y suplemento en el servidor.
6. Cada `line_item` de Stripe usa `price_data`; `product_data.metadata` guarda las opciones y los importes de esa línea.
7. Checkout Session y PaymentIntent reciben `item_0`, `item_1`, etc., con un JSON por línea.

## Guías de tallas

Las cinco páginas muestran guías desplegables específicas. No se han encontrado tablas verificables ni fichas técnicas de proveedor en el repositorio. Todas las medidas quedan como «Pendiente de confirmar» hasta recibir datos reales.

## Envío y pendientes

Se conserva el envío fijo de 15,00 € por pedido para esta colección. Antes de producción deben confirmarse las medidas con el proveedor y ejecutarse pruebas de extremo a extremo con claves Stripe de test, verificando Session, PaymentIntent y metadatos de producto. Se recomienda webhook firmado y persistencia propia para automatizar fulfillment.
