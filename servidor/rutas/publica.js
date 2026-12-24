// La API que leen las webs de los alumnos. Solo lectura y abierta a cualquier web.

import { Router } from "express";
import { buscarBlog, esIdDeBlog, verViaje } from "../blogs.js";
import { viajesDeEjemplo } from "../datos/viajes.js";
import { Fallo } from "../fallo.js";
import { limitarLecturas } from "../seguridad.js";

export const publica = Router();

publica.use((req, res, next) => {
  res.set("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") {
    return res.set("Access-Control-Allow-Methods", "GET").status(204).end();
  }
  if (!["GET", "HEAD"].includes(req.method)) {
    res.set("Allow", "GET");
    throw new Fallo(405, `Esta API solo sirve para leer. Has usado ${req.method}: cámbialo por GET.`);
  }
  next();
});

publica.use(limitarLecturas(120));

const cargarEjemplos = (req, res, next) => {
  res.locals.viajes = viajesDeEjemplo;
  res.locals.segundos = 300;
  next();
};

const cargarBlog = async (req, res, next) => {
  const { blog: id } = req.params;
  const blog = esIdDeBlog(id) ? await buscarBlog(id) : null;
  if (!blog || blog.bloqueado) {
    throw new Fallo(404, "No existe ningún blog con ese id. Cópialo otra vez desde tu panel.");
  }
  res.locals.viajes = blog.viajes;
  // Poco tiempo, para que un cambio en el panel se vea enseguida en la web.
  res.locals.segundos = 5;
  next();
};

const responder = (res, datos) =>
  res.set("Cache-Control", `public, max-age=0, s-maxage=${res.locals.segundos}`).json(datos);

const todos = (req, res) => responder(res, res.locals.viajes.map(verViaje));

const uno = (req, res) => {
  const { id } = req.params;
  if (!/^\d{1,9}$/.test(id)) {
    throw new Fallo(400, "El id de un viaje es un número. Por ejemplo: /viajes/2");
  }
  const viaje = res.locals.viajes.find((viaje) => viaje.id === Number(id));
  if (!viaje) throw new Fallo(404, `No existe ningún viaje con el id ${id}.`);
  responder(res, verViaje(viaje));
};

// Las dos listas comparten código, y por eso responden siempre con el mismo formato.
publica.get("/viajes", cargarEjemplos, todos);
publica.get("/viajes/:id", cargarEjemplos, uno);
publica.get("/blogs/:blog/viajes", cargarBlog, todos);
publica.get("/blogs/:blog/viajes/:id", cargarBlog, uno);
