// Los viajes de ejemplo. No están en la base de datos: así responden siempre.
// Los cuatro primeros son los mismos que se escriben a mano en la lección 2.

const foto = (numero) => `https://picsum.photos/id/${numero}/1200/800`;

export const viajesDeEjemplo = [
  { id: 1, titulo: "La playa", texto: "Un paseo sin prisa.", foto: foto(13) },
  { id: 2, titulo: "La cascada", texto: "Lleva calzado cómodo.", foto: foto(1039) },
  { id: 3, titulo: "El castillo", texto: "Parece de cuento.", foto: foto(1040) },
  { id: 4, titulo: "El pueblo blanco", texto: "Calles llenas de luz.", foto: foto(49) },
  { id: 5, titulo: "El fiordo", texto: "Agua azul entre montañas.", foto: foto(1015) },
  { id: 6, titulo: "El valle", texto: "Colinas verdes entre nubes.", foto: foto(1018) },
];
