import { createHash, randomBytes } from "node:crypto";
import { coleccion } from "./bd.js";
import { buscarBlog } from "./blogs.js";
import { enLocal, plazos } from "./config.js";
import { Fallo } from "./fallo.js";

const MINUTO = 60 * 1000;
const DIA = 24 * 60 * MINUTO;

// En la base de datos solo se guarda la huella: con ella no se puede entrar.
const huella = (texto) => createHash("sha256").update(texto).digest("hex");
const crearClave = () => randomBytes(32).toString("base64url");

// --- Enlaces que se envían por correo ---

export const crearEnlace = async (tipo, datos, minutos) => {
  const clave = crearClave();
  await coleccion("enlaces").insertOne({
    _id: huella(clave),
    tipo,
    ...datos,
    caduca: new Date(Date.now() + minutos * MINUTO),
  });
  return clave;
};

const filtroEnlace = (tipo, clave) => {
  if (typeof clave !== "string" || !clave) throw new Fallo(400, "Falta la clave del enlace.");
  return { _id: huella(clave), tipo, caduca: { $gt: new Date() } };
};

const enlaceValido = (enlace) => {
  if (!enlace) throw new Fallo(410, "Este enlace ya se ha usado o ha caducado. Pide otro.");
  return enlace;
};

export const mirarEnlace = async (tipo, clave) =>
  enlaceValido(await coleccion("enlaces").findOne(filtroEnlace(tipo, clave)));

export const gastarEnlace = async (tipo, clave) =>
  enlaceValido(await coleccion("enlaces").findOneAndDelete(filtroEnlace(tipo, clave)));

// --- Sesiones ---

// El prefijo __Host- impide que otro subdominio pueda escribir esta cookie.
const COOKIE = enLocal ? "sesion" : "__Host-sesion";
const opcionesCookie = { httpOnly: true, secure: !enLocal, sameSite: "lax", path: "/" };

const leerCookie = (req) =>
  (req.headers.cookie ?? "")
    .split("; ")
    .find((parte) => parte.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);

export const abrirSesion = async (res, idBlog) => {
  const clave = crearClave();
  const duracion = plazos.diasSesion * DIA;
  await coleccion("sesiones").insertOne({
    _id: huella(clave),
    blog: idBlog,
    caduca: new Date(Date.now() + duracion),
  });
  res.cookie(COOKIE, clave, { ...opcionesCookie, maxAge: duracion });
};

export const cerrarSesion = async (req, res) => {
  const clave = leerCookie(req);
  if (clave) await coleccion("sesiones").deleteOne({ _id: huella(clave) });
  res.clearCookie(COOKIE, opcionesCookie);
};

export const conSesion = async (req, res, next) => {
  const clave = leerCookie(req);
  const sesion =
    clave &&
    (await coleccion("sesiones").findOne({ _id: huella(clave), caduca: { $gt: new Date() } }));
  const blog = sesion && (await buscarBlog(sesion.blog));
  if (!blog) throw new Fallo(401, "Tienes que entrar en tu panel.");
  res.locals.blog = blog;
  next();
};

// Los cambios solo se aceptan si salen de una página de esta misma web.
export const mismoOrigen = (req, res, next) => {
  if (["GET", "HEAD"].includes(req.method)) return next();
  const { origin, host } = req.headers;
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) {
    throw new Fallo(403, "Esta petición tiene que salir del panel.");
  }
  next();
};

// --- Límites de uso ---

const demasiadas = () => new Fallo(429, "Demasiadas peticiones seguidas. Espera un poco.");

// La dirección IP no se guarda: solo su huella, y durante una hora como mucho.
export const quien = (req) => huella(req.headers["x-real-ip"] ?? req.socket.remoteAddress ?? "");

// Cuenta en la base de datos. Para lo delicado: correos y cambios.
export const limitar = async (clave, maximo, minutos) => {
  const duracion = minutos * MINUTO;
  const tramo = Math.floor(Date.now() / duracion);
  const { veces } = await coleccion("contadores").findOneAndUpdate(
    { _id: `${clave}:${tramo}` },
    { $inc: { veces: 1 }, $setOnInsert: { caduca: new Date((tramo + 1) * duracion) } },
    { upsert: true, returnDocument: "after" },
  );
  if (veces > maximo) throw demasiadas();
};

// Cuenta en memoria, sin tocar la base de datos. Es aproximado, porque Vercel puede
// tener varias copias de la app a la vez, pero frena a quien lee sin parar.
export const limitarLecturas = (maximo) => {
  let tramo = 0;
  let veces = new Map();
  return (req, res, next) => {
    const ahora = Math.floor(Date.now() / MINUTO);
    if (ahora !== tramo) {
      tramo = ahora;
      veces = new Map();
    }
    const persona = quien(req);
    const total = (veces.get(persona) ?? 0) + 1;
    veces.set(persona, total);
    if (total > maximo) throw demasiadas();
    next();
  };
};
