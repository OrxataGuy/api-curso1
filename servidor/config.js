// Todo lo que se puede ajustar, en un solo sitio.
// Lo secreto o personal llega por variables de entorno: aquí solo está su nombre.

export { limites } from "../comun/limites.js";

const { env } = process;

const lista = (texto = "") =>
  texto.split(",").map((parte) => parte.trim().toLowerCase()).filter(Boolean);

export const enLocal = !env.VERCEL;
export const puerto = Number(env.PORT) || 3000;

export const urlPublica = enLocal
  ? `http://localhost:${puerto}`
  : env.URL_PUBLICA || `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;

export const mongo = {
  uri: env.MONGODB_URI,
  // Sin este valor se usa la base de datos que indique la propia cadena.
  baseDeDatos: env.MONGODB_BD || undefined,
};

// Una cuenta de Google y su contraseña de aplicación, que Google enseña con espacios.
export const correo = {
  cuenta: env.MAIL_USER,
  clave: env.MAIL_SENDER?.replaceAll(" ", ""),
};

export const claveTareas = env.CRON_SECRET;

export const titular = {
  nombre: env.TITULAR_NOMBRE,
  nif: env.TITULAR_NIF,
  domicilio: env.TITULAR_DOMICILIO,
  correo: env.TITULAR_CORREO,
};

export const titularCompleto = Object.values(titular).every(Boolean);

// Sin titular no hay aviso legal, y sin aviso legal no se piden datos a nadie.
export const registroAbierto = env.REGISTRO_ABIERTO === "si" && titularCompleto;
export const correosPrueba = lista(env.CORREOS_PRUEBA);

// Gmail corta a partir de 500 al día. Este tope también protege la cuenta de un abuso.
export const correosPorDia = 300;

export const plazos = {
  minutosEnlace: 15,
  diasSesion: 30,
  // Un blog sin cambios se borra a los 30 días, y se avisa por correo 5 días antes.
  diasBorrado: 30,
  diasAviso: 25,
  // Aunque el aviso se retrase, siempre quedan al menos estos días para reaccionar.
  diasMinimosTrasAviso: 4,
};
