# Personalización y checkout de la colección deportiva 2026/2027

## Catálogo y precios

Los precios de la nueva colección están definidos en dos lugares controlados por el proyecto:

- Frontend informativo: `js/products.js` (precios en céntimos para mostrar en ficha y carrito).
- Backend autoritativo: `api/create-checkout-session.php` (catálogo PHP, importes en céntimos).

| Prenda | Estándar | Personalizada |
|---|---:|---:|
| Tops | 34,90 € | 39,90 € |
| Camiseta | 29,90 € | 34,90 € |
| Pantalón | 34,90 € | 39,90 € |
| Sudadera | 59,90 € | 64,90 € |
| Falda | 49,90 € | 54,90 € |

IVA incluido (21 %). La personalización añade 5,00 € por unidad. El servidor calcula el importe con el catálogo PHP; nunca utiliza el precio enviado por el navegador como fuente de verdad.

## Flujo de datos

1. `js/apparel-product.js` recoge color, talla, estado de personalización, nombre y banderas.
2. El artículo se añade al carrito con una clave derivada de su configuración. Variantes distintas permanecen como líneas independientes.
3. `js/carrito-page.js` muestra cada configuración y calcula el resumen estimado.
4. `js/checkout.js` envía únicamente identificador de producto, cantidad y configuración.
5. `api/create-checkout-session.php` valida identificador, cantidad, color, talla, nombre y banderas; obtiene el precio del catálogo PHP y crea un line item con `price_data`.
6. Stripe Checkout recibe el importe calculado en el servidor. El metadato `item_0`, `item_1`, etc. conserva por separado producto, cantidad, color, talla, personalización, nombre, banderas e importe unitario. Los metadatos se guardan en Checkout Session y PaymentIntent.

## ¿Hay que crear nuevos productos o Prices en Stripe?

Para la nueva colección, no es necesario crear previamente un Price ID por variante. El backend usa `price_data` y establece el importe desde el catálogo PHP. Stripe registra los productos/Prices asociados a la sesión conforme a la API de Checkout.

Los Price IDs existentes de palas y Superpibes se mantienen. La configuración de Superpibes y su suplemento independiente de personalización no se modifica.

## Envío

- Nueva colección deportiva: 15,00 € una sola vez por pedido.
- Superpibes sin productos de la nueva colección: se mantiene el porte fijo de 12,00 €.
- Si un pedido mezcla Superpibes y la nueva colección, se aplica un único porte de 15,00 €.

## Variables de entorno

Configura en el servidor, nunca en JavaScript público:

```dotenv
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PRICE_SUPERPIBES_KIT=price_...
STRIPE_PRICE_SUPERPIBES_SHIRT_PRO=price_...
STRIPE_PRICE_SUPERPIBES_SHIRT_COMPETITION=price_...
STRIPE_PRICE_SUPERPIBES_PANTS_PRO=price_...
STRIPE_PRICE_SUPERPIBES_PANTS_COMPETITION=price_...
STRIPE_PRICE_SUPERPIBES_PERSONALIZATION=price_...
```

No compartas ni subas claves secretas al repositorio. La clave de Stripe debe estar definida en el entorno del servidor. `api/config.php` no contiene una clave de reserva.

## Límites y pendientes operativos

- El checkout valida las opciones en servidor y conserva una entrada JSON por línea de carrito en los metadatos.
- El pedido se limita a 40 líneas configurables para respetar los límites de metadatos de Stripe.
- Los metadatos no sustituyen una base de datos de pedidos. Para fulfillment, reembolsos y trazabilidad a largo plazo se recomienda un webhook firmado de Stripe y persistencia propia.
- Ejecutar pruebas de extremo a extremo en modo test y comprobar el pedido creado en Stripe antes de publicar.
- Confirmar con producción las tallas, colores realmente fabricables y plazos de entrega.
