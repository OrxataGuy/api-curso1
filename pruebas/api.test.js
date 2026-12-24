// Prueba la API entera contra una base de datos aparte, que se borra al terminar.

import assert from "node:assert/strict";
import { after, before, mock, test } from "node:test";

const BASE_DE_PRUEBAS = "curso1-pruebas";
Object.assign(process.env, {
  MONGODB_BD: BASE_DE_PRUEBAS,
  CORREOS_PRUEBA: "ana@example.com, luis@example.com",
  CRON_SECRET: "clave-solo-para-las-pruebas",
  REGISTRO_ABIERTO: "",
  // Sin cuenta de correo: ninguna prueba envía nada de verdad.
  MAIL_USER: "",
  MAIL_SENDER: "",
  TITULAR_CORREO: "",
});
delete process.env.VERCEL;

const { default: app } = await import("../servidor/app.js");
const { bd, cerrar, coleccion, crearIndices } = await import("../servidor/bd.js");
const { haceDias } = await import("../servidor/blogs.js");

let servidor;
let direccion;
const correos = [];

const borrarBase = async () => {
  assert.equal(bd().databaseName, BASE_DE_PRUEBAS);
  await bd().dropDatabase();
};

before(async () => {
  await borrarBase();
  await crearIndices();
  // En local, los correos salen por la terminal: se recogen de ahí.
  mock.method(console, "log", (texto) => correos.push(String(texto)));
  servidor = app.listen(0);
  await new Promise((listo) => servidor.once("listening", listo));
  direccion = `http://localhost:${servidor.address().port}`;
});

after(async () => {
  mock.restoreAll();
  servidor?.close();
  await borrarBase();
  await cerrar();
});

const pedir = async (ruta, { metodo = "GET", datos, cookie, cabeceras } = {}) => {
  const respuesta = await fetch(direccion + ruta, {
    method: metodo,
    headers: {
      Origin: direccion,
      ...(datos && { "Content-Type": "application/json" }),
      ...(cookie && { Cookie: cookie }),
      ...cabeceras,
    },
    body: datos && JSON.stringify(datos),
  });
  const texto = await respuesta.text();
  return {
    estado: respuesta.status,
    cabeceras: respuesta.headers,
    cookie: respuesta.headers.get("set-cookie")?.split(";")[0],
    json: texto ? JSON.parse(texto) : null,
  };
};

const ultimaClave = (tipo) => correos.at(-1).match(new RegExp(`#${tipo}=(\\S+)`))[1];

const entrar = async (correo) => {
  await pedir("/api/panel/entrar", { metodo: "POST", datos: { correo } });
  const datos = { clave: ultimaClave("entrar"), acepta: true };
  return (await pedir("/api/panel/confirmar", { metodo: "POST", datos })).cookie;
};

const playa = { titulo: "Mi playa", texto: "Con mi perro.", foto: "https://example.com/playa.jpg" };

test("los viajes de ejemplo se leen desde cualquier web", async () => {
  const { estado, json, cabeceras } = await pedir("/api/v1/viajes");
  assert.equal(estado, 200);
  assert.equal(json.length, 6);
  assert.deepEqual(Object.keys(json[0]), ["id", "titulo", "texto", "foto"]);
  assert.equal(cabeceras.get("access-control-allow-origin"), "*");
  assert.equal(cabeceras.get("x-powered-by"), null);
});

test("un viaje suelto, y lo que pasa al pedirlo mal", async () => {
  assert.equal((await pedir("/api/v1/viajes/3")).json.titulo, "El castillo");

  const noExiste = await pedir("/api/v1/viajes/99");
  assert.equal(noExiste.estado, 404);
  assert.equal(noExiste.json.error, "No existe ningún viaje con el id 99.");
  assert.equal(noExiste.cabeceras.get("cache-control"), "no-store");
  assert.equal(noExiste.cabeceras.get("access-control-allow-origin"), "*");

  assert.equal((await pedir("/api/v1/viajes/playa")).estado, 400);
  assert.equal((await pedir("/api/v1/viaje")).estado, 404);
  assert.equal((await pedir("/api/v1/viajes", { metodo: "POST", datos: {} })).estado, 405);
  assert.equal((await pedir("/api/v1/viajes/%E0")).estado, 400);
  assert.equal((await pedir("/api/v1/blogs/noexiste/viajes")).estado, 404);
});

test("sin permiso no se entra", async () => {
  const fuera = await pedir("/api/panel/entrar", {
    metodo: "POST",
    datos: { correo: "otra@example.com" },
  });
  assert.equal(fuera.estado, 403);
  assert.equal((await pedir("/api/panel/blog")).estado, 401);
  assert.equal((await pedir("/api/panel/blog", { cookie: "sesion=inventada" })).estado, 401);

  const otraWeb = { Origin: "https://example.com" };
  const datos = { correo: "ana@example.com" };
  const desdeFuera = await pedir("/api/panel/entrar", { metodo: "POST", datos, cabeceras: otraWeb });
  assert.equal(desdeFuera.estado, 403);

  // Un objeto donde va un texto no debe llegar a la base de datos.
  const trampa = { clave: { $ne: null }, acepta: true };
  assert.equal((await pedir("/api/panel/confirmar", { metodo: "POST", datos: trampa })).estado, 400);
});

test("el recorrido de un alumno, de principio a fin", async () => {
  await pedir("/api/panel/entrar", { metodo: "POST", datos: { correo: " Ana@Example.com " } });
  const clave = ultimaClave("entrar");

  // Sin aceptar las condiciones no se crea nada, y el enlace sigue sirviendo.
  const nuevo = await pedir("/api/panel/confirmar", { metodo: "POST", datos: { clave } });
  assert.deepEqual(nuevo.json, { nuevo: true });
  assert.equal(await coleccion("blogs").countDocuments(), 0);

  const datos = { clave, acepta: true };
  const { cookie, cabeceras } = await pedir("/api/panel/confirmar", { metodo: "POST", datos });
  assert.match(cabeceras.get("set-cookie"), /HttpOnly/);
  assert.equal((await pedir("/api/panel/confirmar", { metodo: "POST", datos })).estado, 410);

  const { json: blog } = await pedir("/api/panel/blog", { cookie });
  assert.equal(blog.correo, "ana@example.com");
  const publica = `/api/v1/blogs/${blog.id}/viajes`;
  assert.deepEqual((await pedir(publica)).json, []);

  // Un texto con $ se guarda tal cual, sin que MongoDB lo interprete.
  const raro = { ...playa, titulo: "$correo" };
  await pedir("/api/panel/blog/viajes", { metodo: "POST", cookie, datos: playa });
  await pedir("/api/panel/blog/viajes", { metodo: "POST", cookie, datos: raro });
  const leidos = (await pedir(publica)).json;
  assert.deepEqual(leidos, [{ id: 1, ...playa }, { id: 2, ...raro }]);

  const cambiado = { ...playa, titulo: "Otra playa" };
  await pedir("/api/panel/blog/viajes/1", { metodo: "PUT", cookie, datos: cambiado });
  assert.deepEqual((await pedir(`${publica}/1`)).json, { id: 1, ...cambiado });

  // El número de un viaje borrado no se vuelve a usar.
  await pedir("/api/panel/blog/viajes/2", { metodo: "DELETE", cookie });
  await pedir("/api/panel/blog/viajes", { metodo: "POST", cookie, datos: playa });
  assert.deepEqual((await pedir(publica)).json.map(({ id }) => id), [1, 3]);

  // Fuera solo sale el contenido: ni el correo ni las fechas.
  assert.ok(!JSON.stringify((await pedir(publica)).json).includes("ana@"));

  await pedir("/api/panel/salir", { metodo: "POST", cookie });
  assert.equal((await pedir("/api/panel/blog", { cookie })).estado, 401);
});

test("los datos mal escritos se explican, y hay un máximo de viajes", async () => {
  const cookie = await entrar("luis@example.com");
  const crear = (datos) => pedir("/api/panel/blog/viajes", { metodo: "POST", cookie, datos });

  assert.equal((await crear({ ...playa, titulo: " " })).json.error, "Falta el título.");
  assert.equal((await crear({ ...playa, titulo: "a".repeat(81) })).estado, 400);
  assert.equal((await crear({ ...playa, foto: "http://example.com/a.jpg" })).estado, 400);
  assert.equal((await crear({ ...playa, foto: "javascript:alert(1)" })).estado, 400);

  const estados = await Promise.all(Array.from({ length: 32 }, () => crear(playa)));
  assert.equal(estados.filter(({ estado }) => estado === 201).length, 30);
  assert.equal(estados.filter(({ estado }) => estado === 409).length, 2);

  const { json: blog } = await pedir("/api/panel/blog", { cookie });
  assert.equal(new Set(blog.viajes.map(({ id }) => id)).size, 30);

  assert.equal((await pedir("/api/panel/blog", { metodo: "DELETE", cookie })).json.borrado, true);
  assert.equal((await pedir(`/api/v1/blogs/${blog.id}/viajes`)).estado, 404);
  assert.equal(await coleccion("sesiones").countDocuments({ blog: blog.id }), 0);
});

test("un blog se puede reportar y bloquear", async () => {
  const { _id: id } = await coleccion("blogs").findOne({ correo: "ana@example.com" });
  const datos = { blog: id, motivo: "Prueba de aviso" };
  assert.equal((await pedir("/api/panel/reportes", { metodo: "POST", datos })).estado, 201);

  await coleccion("blogs").updateOne({ _id: id }, { $set: { bloqueado: true } });
  assert.equal((await pedir(`/api/v1/blogs/${id}/viajes`)).estado, 404);
  await coleccion("blogs").updateOne({ _id: id }, { $set: { bloqueado: false } });
});

test("la limpieza avisa primero y borra después", async () => {
  const blogs = coleccion("blogs");
  const { _id } = await blogs.findOne({ correo: "ana@example.com" });
  const cabeceras = { Authorization: "Bearer clave-solo-para-las-pruebas" };
  const limpiar = async () => (await pedir("/api/tareas/limpieza", { cabeceras })).json;

  assert.equal((await pedir("/api/tareas/limpieza")).estado, 401);
  assert.deepEqual(await limpiar(), { avisados: 0, borrados: 0 });

  // Lleva 40 días sin cambios, pero sin aviso no se borra.
  await blogs.updateOne({ _id }, { $set: { actividad: haceDias(40) } });
  assert.deepEqual(await limpiar(), { avisados: 1, borrados: 0 });
  assert.deepEqual(await limpiar(), { avisados: 0, borrados: 0 });

  // El enlace del aviso lo conserva.
  const datos = { clave: ultimaClave("conservar") };
  assert.equal((await pedir("/api/panel/conservar", { metodo: "POST", datos })).estado, 200);
  assert.equal((await blogs.findOne({ _id })).avisado, null);

  await blogs.updateOne({ _id }, { $set: { actividad: haceDias(31), avisado: haceDias(5) } });
  assert.deepEqual(await limpiar(), { avisados: 0, borrados: 1 });
  assert.equal(await blogs.countDocuments({ _id }), 0);
});

test("se frena a quien pide demasiados correos", async () => {
  const datos = { correo: "ana@example.com" };
  const estados = [];
  for (let i = 0; i < 4; i += 1) {
    estados.push((await pedir("/api/panel/entrar", { metodo: "POST", datos })).estado);
  }
  assert.equal(estados.at(-1), 429);
});

test("el estado responde si la base de datos contesta", async () => {
  assert.equal((await pedir("/api/tareas/estado")).json.estado, "bien");
});
