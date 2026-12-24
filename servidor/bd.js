import { attachDatabasePool } from "@vercel/functions";
import { MongoClient } from "mongodb";
import { mongo } from "./config.js";

let cliente;

// Una sola conexión para todas las peticiones. Se abre la primera vez que hace falta.
const conectar = () => {
  if (!cliente) {
    cliente = new MongoClient(mongo.uri, {
      maxPoolSize: 10,
      maxIdleTimeMS: 10_000,
      serverSelectionTimeoutMS: 5_000,
    });
    attachDatabasePool(cliente);
  }
  return cliente;
};

export const bd = () => conectar().db(mongo.baseDeDatos);

export const coleccion = (nombre) => bd().collection(nombre);

export const cerrar = async () => {
  await cliente?.close();
  cliente = undefined;
};

// Los índices evitan dos blogs con el mismo correo y borran solos los datos caducados.
export const crearIndices = async () => {
  await coleccion("blogs").createIndex({ correo: 1 }, { unique: true });
  await coleccion("blogs").createIndex({ actividad: 1 });
  await coleccion("sesiones").createIndex({ blog: 1 });
  for (const nombre of ["enlaces", "sesiones", "contadores", "reportes"]) {
    await coleccion(nombre).createIndex({ caduca: 1 }, { expireAfterSeconds: 0 });
  }
};
