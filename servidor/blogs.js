// Cada blog es un solo documento, con sus viajes dentro.
// Así, borrar un blog es borrar un documento: no queda nada suelto.

import { randomInt } from "node:crypto";
import { coleccion } from "./bd.js";
import { limites, plazos } from "./config.js";
import { Fallo } from "./fallo.js";

const blogs = () => coleccion("blogs");

const DIA = 24 * 60 * 60 * 1000;
export const haceDias = (dias) => new Date(Date.now() - dias * DIA);

// Sin vocales ni caracteres que se confunden (0 y o, 1 y l).
const LETRAS = "23456789bcdfghjkmnpqrstvwxz";
const LARGO_ID = 10;
const FORMATO_ID = new RegExp(`^[${LETRAS}]{${LARGO_ID}}$`);

const crearId = () =>
  Array.from({ length: LARGO_ID }, () => LETRAS[randomInt(LETRAS.length)]).join("");

export const esIdDeBlog = (id) => typeof id === "string" && FORMATO_ID.test(id);

// Cualquier cambio reinicia la cuenta de los 30 días.
const conActividad = () => ({ actividad: new Date(), avisado: null });

export const buscarBlog = (id) => blogs().findOne({ _id: id });
export const buscarPorCorreo = (correo) => blogs().findOne({ correo });

export const crearBlog = async (correo) => {
  const ahora = new Date();
  const blog = {
    _id: crearId(),
    correo,
    viajes: [],
    siguiente: 1,
    bloqueado: false,
    condiciones: ahora,
    creado: ahora,
    ...conActividad(),
  };
  await blogs().insertOne(blog);
  return blog;
};

export const conservarBlog = (id) =>
  blogs().findOneAndUpdate({ _id: id }, { $set: conActividad() }, { returnDocument: "after" });

// La condición es para la limpieza: si el blog ha cambiado mientras tanto, no se borra.
export const borrarBlog = async (id, condicion = {}) => {
  const { deletedCount } = await blogs().deleteOne({ ...condicion, _id: id });
  if (deletedCount) await coleccion("sesiones").deleteMany({ blog: id });
  return deletedCount === 1;
};

export const seConservaHasta = (blog) =>
  new Date(blog.actividad.getTime() + plazos.diasBorrado * DIA);

// --- Viajes ---

// Lo único que sale de un viaje, siempre en el mismo orden.
export const verViaje = ({ id, titulo, texto, foto }) => ({ id, titulo, texto, foto });

const leerTexto = (valor, nombre, maximo) => {
  const texto = typeof valor === "string" ? valor.trim() : "";
  if (!texto) throw new Fallo(400, `Falta ${nombre}.`);
  if (texto.length > maximo) {
    throw new Fallo(400, `Te has pasado con ${nombre}: el máximo son ${maximo} caracteres.`);
  }
  return texto;
};

const leerFoto = (valor) => {
  const foto = leerTexto(valor, "la dirección de la foto", limites.foto);
  if (!URL.canParse(foto) || new URL(foto).protocol !== "https:") {
    throw new Fallo(400, "La foto tiene que ser una dirección que empiece por https://");
  }
  return foto;
};

const leerViaje = (datos) => ({
  titulo: leerTexto(datos.titulo, "el título", limites.titulo),
  texto: leerTexto(datos.texto, "el texto", limites.texto),
  foto: leerFoto(datos.foto),
});

export const crearViaje = async (idBlog, datos) => {
  const viaje = leerViaje(datos);
  // El límite, el número del viaje y el guardado van en la misma operación:
  // aunque lleguen dos peticiones a la vez, no se repite ningún número.
  const blog = await blogs().findOneAndUpdate(
    { _id: idBlog, [`viajes.${limites.viajes - 1}`]: { $exists: false } },
    [
      {
        $set: {
          viajes: {
            $concatArrays: [
              "$viajes",
              [{ $mergeObjects: [{ id: "$siguiente" }, { $literal: viaje }] }],
            ],
          },
          siguiente: { $add: ["$siguiente", 1] },
          ...conActividad(),
        },
      },
    ],
    { returnDocument: "after" },
  );
  if (!blog) {
    throw new Fallo(409, `Tu blog ya tiene ${limites.viajes} viajes. Borra uno para añadir otro.`);
  }
  return blog;
};

const comprobar = (blog) => {
  if (!blog) throw new Fallo(404, "Ese viaje ya no está en tu blog.");
  return blog;
};

export const editarViaje = async (idBlog, id, datos) =>
  comprobar(
    await blogs().findOneAndUpdate(
      { _id: idBlog, "viajes.id": id },
      { $set: { "viajes.$": { id, ...leerViaje(datos) }, ...conActividad() } },
      { returnDocument: "after" },
    ),
  );

export const borrarViaje = async (idBlog, id) =>
  comprobar(
    await blogs().findOneAndUpdate(
      { _id: idBlog, "viajes.id": id },
      { $pull: { viajes: { id } }, $set: conActividad() },
      { returnDocument: "after" },
    ),
  );
