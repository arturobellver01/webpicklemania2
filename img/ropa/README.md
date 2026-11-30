# Fotografías de Picklemania Apparel

Esta carpeta usa minúsculas para coincidir con la ruta `img/` existente del repositorio y evitar errores en servidores Linux.

Fotografías recomendadas para la landing:

- `campana-apparel.jpg`: fotografía horizontal panorámica para el hero de ropa deportiva.
- `camisetas-coleccion.jpg`: fotografía conjunta de la colección de camisetas.
- `pantalones-coleccion.jpg`: fotografía conjunta de los pantalones.
- `tops-todos.jpg`: todos los tops juntos, mostrando la gama de colores.
- `sudaderas-coleccion.jpg`: fotografía de las sudaderas.
- `faldas-coleccion.jpg`: fotografía de las faldas.

Las rutas de producto y las galerías se actualizarán cuando los archivos finales estén subidos. No se deben sustituir fotografías reales por imágenes generadas que no representen las prendas disponibles.


## Fotografías de las cinco categorías

Las imágenes que aparecen en las tarjetas de la landing `ropa-deportiva.html` se asignan desde un único archivo: `js/apparel-images.js`.

Edita las rutas de este objeto (líneas 4–10):

- `shirts`: actualmente `img/jugadoras-team.png`
- `pants`: actualmente `img/jugador-pista.jpg`
- `hoodies`: actualmente `img/jugador-pista-fondo.jpg`
- `tops`: actualmente `img/jugadoras-riendo.png`
- `skirts`: actualmente `img/pista2.PNG`

Para cambiar una imagen, sube el archivo nuevo a esta carpeta y sustituye el valor correspondiente, por ejemplo `shirts: 'img/ropa/camisetas-coleccion.jpg'`. Mantén las rutas relativas desde la raíz del sitio. El script aplica las imágenes como `background-image` a cada tarjeta. Las fotografías de producto individuales se incorporarán cuando estén disponibles las imágenes finales.
