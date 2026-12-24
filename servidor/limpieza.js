// Se ejecuta una vez al día: avisa de los blogs sin uso y borra los que ya se avisaron.

import { coleccion } from "./bd.js";
import { borrarBlog, haceDias } from "./blogs.js";
import { plazos } from "./config.js";
import { enviarAvisoDeBorrado } from "./correo.js";
import { crearEnlace } from "./seguridad.js";

// Gmail tiene un tope de correos al día. Lo que no quepa hoy se envía mañana.
const AVISOS_POR_DIA = 50;
const MINUTOS_POR_DIA = 24 * 60;

const avisar = async () => {
  const blogs = coleccion("blogs");
  const dormidos = await blogs
    .find({ actividad: { $lte: haceDias(plazos.diasAviso) }, avisado: null })
    .sort({ actividad: 1 })
    .limit(AVISOS_POR_DIA)
    .toArray();

  const dias = plazos.diasBorrado - plazos.diasAviso;
  let avisados = 0;
  for (const { _id, correo, actividad } of dormidos) {
    try {
      const clave = await crearEnlace("conservar", { blog: _id }, dias * 2 * MINUTOS_POR_DIA);
      await enviarAvisoDeBorrado(correo, clave, dias);
      // Si justo ahora ha cambiado algo, ya no está dormido y no se marca.
      await blogs.updateOne({ _id, actividad }, { $set: { avisado: new Date() } });
      avisados += 1;
    } catch {
      // Sin aviso no hay borrado: se vuelve a intentar mañana.
    }
  }
  return avisados;
};

const borrar = async () => {
  const olvidado = {
    actividad: { $lte: haceDias(plazos.diasBorrado) },
    avisado: { $lte: haceDias(plazos.diasMinimosTrasAviso) },
  };
  const olvidados = await coleccion("blogs").find(olvidado).project({ _id: 1 }).toArray();

  let borrados = 0;
  for (const { _id } of olvidados) {
    if (await borrarBlog(_id, olvidado)) borrados += 1;
  }
  return borrados;
};

export const limpiar = async () => {
  const borrados = await borrar();
  const avisados = await avisar();
  return { avisados, borrados };
};
