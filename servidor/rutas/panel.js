// La API del panel: entrar, escribir en el blog y gestionar la cuenta.

import express, { Router } from "express";
import {
  borrarBlog,
  borrarViaje,
  buscarBlog,
  buscarPorCorreo,
  conservarBlog,
  crearBlog,
  crearViaje,
  editarViaje,
  esIdDeBlog,
  seConservaHasta,
  verViaje,
} from "../blogs.js";
import { coleccion } from "../bd.js";
import {
  correosPorDia,
  correosPrueba,
  limites,
  plazos,
  registroAbierto,
  titular,
} from "../config.js";
import { enviarEntrada, enviarReporte } from "../correo.js";
import { Fallo } from "../fallo.js";
import {
  abrirSesion,
  cerrarSesion,
  conSesion,
  crearEnlace,
  gastarEnlace,
  limitar,
  mirarEnlace,
  mismoOrigen,
  quien,
} from "../seguridad.js";

export const panel = Router();

panel.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
panel.use(mismoOrigen);
panel.use(express.json({ limit: "20kb" }));
panel.use((req, res, next) => {
  req.body ??= {};
  next();
});

const verBlog = (blog) => ({
  id: blog._id,
  correo: blog.correo,
  viajes: blog.viajes.map(verViaje),
  bloqueado: blog.bloqueado,
  seConservaHasta: seConservaHasta(blog),
});

panel.get("/info", (req, res) => {
  res.json({ registroAbierto, titular });
});

// --- Entrar y salir ---

const leerCorreo = (valor) => {
  const correo = typeof valor === "string" ? valor.trim().toLowerCase() : "";
  if (correo.length > 200 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(correo)) {
    throw new Fallo(400, "Revisa el correo: no parece una dirección válida.");
  }
  return correo;
};

const puedeRegistrarse = (correo) => registroAbierto || correosPrueba.includes(correo);

panel.post("/entrar", async (req, res) => {
  const correo = leerCorreo(req.body.correo);
  await limitar(`entrar:${quien(req)}`, 20, 60);
  if (!puedeRegistrarse(correo) && !(await buscarPorCorreo(correo))) {
    throw new Fallo(403, "El registro todavía no está abierto.");
  }
  await limitar(`correo:${correo}`, 3, 15);
  await limitar("correos", correosPorDia, 24 * 60);
  await enviarEntrada(correo, await crearEnlace("entrar", { correo }, plazos.minutosEnlace));
  res.json({ enviado: true });
});

// El enlace no entra solo: hay que pulsar un botón. Algunos programas de correo abren
// los enlaces para revisarlos, y si bastara con abrirlo lo gastarían ellos.
panel.post("/confirmar", async (req, res) => {
  const { clave, acepta } = req.body;
  const { correo } = await mirarEnlace("entrar", clave);
  let blog = await buscarPorCorreo(correo);

  // Es nuevo: no se crea nada hasta que acepte las condiciones.
  if (!blog && acepta !== true) return res.json({ nuevo: true });
  if (!blog && !puedeRegistrarse(correo)) throw new Fallo(403, "El registro no está abierto.");

  await gastarEnlace("entrar", clave);
  blog ??= await crearBlog(correo);
  await abrirSesion(res, blog._id);
  res.json({ dentro: true });
});

panel.post("/conservar", async (req, res) => {
  const { blog: id } = await gastarEnlace("conservar", req.body.clave);
  const blog = await conservarBlog(id);
  if (!blog) throw new Fallo(404, "Ese blog ya no existe.");
  res.json({ seConservaHasta: seConservaHasta(blog) });
});

panel.post("/salir", async (req, res) => {
  await cerrarSesion(req, res);
  res.json({ dentro: false });
});

// --- Avisar de un contenido. No hace falta tener cuenta ---

panel.post("/reportes", async (req, res) => {
  const { blog: id } = req.body;
  const motivo = typeof req.body.motivo === "string" ? req.body.motivo.trim() : "";
  if (!motivo || motivo.length > limites.motivo) {
    throw new Fallo(400, `Cuéntanos qué ocurre, en ${limites.motivo} caracteres como máximo.`);
  }
  await limitar(`reporte:${quien(req)}`, 5, 60);
  if (!esIdDeBlog(id) || !(await buscarBlog(id))) {
    throw new Fallo(404, "No existe ningún blog con ese id.");
  }
  const caduca = new Date();
  caduca.setFullYear(caduca.getFullYear() + 1);
  await coleccion("reportes").insertOne({ blog: id, motivo, creado: new Date(), caduca });
  // Ya está guardado: si el correo falla, el aviso no se pierde.
  if (titular.correo) await enviarReporte(titular.correo, id, motivo).catch(() => {});
  res.status(201).json({ recibido: true });
});

// --- El blog. A partir de aquí hace falta haber entrado ---

panel.use("/blog", conSesion);

const frenarCambios = async (req, res, next) => {
  await limitar(`cambios:${res.locals.blog._id}`, 60, 1);
  next();
};

const responder = (res, blog) => res.json(verBlog(blog));

panel.get("/blog", (req, res) => responder(res, res.locals.blog));

panel.post("/blog/conservar", frenarCambios, async (req, res) => {
  responder(res, await conservarBlog(res.locals.blog._id));
});

panel.delete("/blog", async (req, res) => {
  await borrarBlog(res.locals.blog._id);
  await cerrarSesion(req, res);
  res.json({ borrado: true });
});

panel.post("/blog/viajes", frenarCambios, async (req, res) => {
  responder(res.status(201), await crearViaje(res.locals.blog._id, req.body));
});

panel.put("/blog/viajes/:id", frenarCambios, async (req, res) => {
  responder(res, await editarViaje(res.locals.blog._id, Number(req.params.id), req.body));
});

panel.delete("/blog/viajes/:id", frenarCambios, async (req, res) => {
  responder(res, await borrarViaje(res.locals.blog._id, Number(req.params.id)));
});
