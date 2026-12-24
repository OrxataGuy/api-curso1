// Un error previsto: lleva el código HTTP y un mensaje que puede leer cualquiera.
// Todo lo que no sea un Fallo se responde como un 500, sin dar detalles.

export class Fallo extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
}
