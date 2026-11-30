// Cambia aquí las cinco fotografías principales de la colección deportiva.
// Guarda las nuevas imágenes en /img/ropa/ y actualiza únicamente estas rutas.
document.addEventListener('DOMContentLoaded', () => {
  const apparelCategoryImages = {
    shirts: 'img/jugadoras-team.png',
    pants: 'img/jugador-pista.jpg',
    hoodies: 'img/jugador-pista-fondo.jpg',
    tops: 'img/jugadoras-riendo.png',
    skirts: 'img/pista2.PNG'
  };
  const overlays = 'linear-gradient(180deg, rgba(15,17,18,.12), rgba(15,17,18,.36))';
  Object.entries(apparelCategoryImages).forEach(([category, src]) => {
    const node = document.querySelector('.apparel-category-photo--' + category);
    if (node) {
      node.style.backgroundImage = overlays + ', url("' + src + '")';
      node.style.backgroundSize = 'cover';
      node.style.backgroundPosition = 'center';
    }
  });
});
