// Prepara la base de datos. Se puede repetir sin miedo: lo que ya está, no lo toca.

import { bd, cerrar, crearIndices } from "../servidor/bd.js";

try {
  await crearIndices();
  console.log(`Base de datos lista: ${bd().databaseName}`);
} finally {
  await cerrar();
}
