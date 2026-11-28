# Personalización y recuperación de pedidos en Stripe

## Estado de la implementación

La ficha `producto-top-picklemania.html` utiliza `js/top-product.js` y el producto `picklemania-womens-top` definido en `js/products.js`.

- Top estándar: 3.490 céntimos (34,90 €), Price ID de entorno `STRIPE_PRICE_TOP_PICKLEMANIA`.
- Top personalizado: 3.990 céntimos (39,90 €), Price ID de entorno `STRIPE_PRICE_TOP_PICKLEMANIA_PERSONALIZED`.
- El frontend solicita color, talla, modalidad y, si corresponde, nombre y una o varias banderas.
- El nombre tiene un máximo de 24 caracteres.
- El servidor vuelve a validar los datos y selecciona el Price ID; no acepta un importe enviado por JavaScript como fuente de verdad.

## Flujo de datos

1. `js/top-product.js` recoge las variantes seleccionadas y construye `configuration`.
2. El artículo se añade al carrito con `cartKey` derivada de su configuración. Así, dos tops con distinta talla, color, nombre o banderas permanecen como líneas independientes.
3. `js/carrito-page.js` envía a `js/checkout.js` únicamente `productId`, cantidad y configuración.
4. `api/create-checkout-session.php` valida el producto, talla, color, modalidad, nombre y banderas; calcula el Price ID según la modalidad y genera los line items.
5. Stripe Checkout recibe los Price IDs del servidor. Los precios que aparecen en el navegador no autorizan el cobro.

## Metadatos por artículo

La versión 2 del backend ya no concatena todas las configuraciones en un único campo `product_configurations` truncado a 500 caracteres.

En su lugar, escribe en los metadatos de Checkout Session y de PaymentIntent:

- `schema_version`: versión del formato (actualmente `2`).
- `item_count`: número de líneas del carrito.
- `item_0`, `item_1`, etc.: un objeto JSON independiente por línea, con `product_id`, `quantity` y `configuration`.

Cada valor se comprueba antes de crear la sesión para que no supere 500 caracteres. Se limita el pedido a 41 líneas porque Stripe permite como máximo 50 claves por objeto de metadatos y se reservan nueve claves para versión, contador y datos de envío. Si un registro excede el límite, el checkout se rechaza en lugar de truncar silenciosamente los datos.

Para recuperar la personalización desde el Dashboard o la API de Stripe:

1. Localiza la Checkout Session del pedido y consulta sus metadatos `item_0...`.
2. También puedes abrir el PaymentIntent asociado y consultar los mismos metadatos.
3. Decodifica cada valor `item_N` como JSON y usa `product_id` para identificar el producto; `configuration` contiene color, talla, modalidad, nombre y banderas para el top.
4. Usa `item_count` para saber cuántas líneas recorrer. No dependas del antiguo campo agregado `product_configurations`.

Los metadatos del PaymentIntent son útiles para localizar la configuración desde el pago; los de Checkout Session permiten recuperarla directamente desde la sesión. Para una operación de producción con gestión de pedidos, reembolsos, fulfillment y conservación a largo plazo, el siguiente paso recomendado es persistir estos registros en una tabla de pedidos propia (por ejemplo, Supabase) mediante un webhook firmado de Stripe. Los metadatos no sustituyen una base de datos de pedidos.

## Variables de entorno

Configura en el servidor (nunca en JavaScript público):

```dotenv
STRIPE_PRICE_TOP_PICKLEMANIA=price_...
STRIPE_PRICE_TOP_PICKLEMANIA_PERSONALIZED=price_...
```

Crea dos Prices recurrentes? No: crea dos Prices de pago único en EUR para el mismo producto Stripe: 34,90 € y 39,90 €. Copia sus respectivos Price IDs exactos. No reutilices IDs de prueba en producción ni al contrario.

## Pendientes antes de activar la nueva colección

- Crear los productos y Prices de las nuevas prendas en Stripe.
- Incorporar sus Price IDs al catálogo validado en PHP y probarlos en modo test.
- Confirmar las tallas reales por prenda y completar el catálogo de banderas si se amplía.
- Configurar un webhook firmado y una persistencia de pedidos para disponer de un registro operativo y consultable fuera de Stripe.
- Ejecutar pruebas de extremo a extremo en el entorno de staging antes de publicar.

## Compatibilidad

Se mantienen `allow_promotion_codes`, el cálculo de envío existente y los Price IDs actuales de las palas y de Superpibes. El envío fijo de prendas continúa siendo una única línea de 12 € por pedido.
