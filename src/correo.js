import { correo, enLocal, plazos, urlPublica } from "./config.js";
import { Fallo } from "./fallo.js";

const enviar = async ({ para, asunto, texto }) => {
  if (!correo.clave && enLocal) {
    console.log(`\n--- Correo para ${para} ---\n${asunto}\n\n${texto}\n---\n`);
    return;
  }

  const respuesta = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${correo.clave}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: correo.remitente, to: [para], subject: asunto, text: texto }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);

  if (!respuesta?.ok) {
    console.error("No se ha podido enviar un correo. Estado:", respuesta?.status ?? "sin respuesta");
    throw new Fallo(503, "Ahora mismo no podemos enviar el correo. Prueba otra vez en un rato.");
  }
};

// La clave va detrás de la almohadilla (#): el navegador no la envía a ningún servidor.
const enlace = (tipo, clave) => `${urlPublica}/entrar#${tipo}=${clave}`;

export const enviarEntrada = (para, clave) =>
  enviar({
    para,
    asunto: "Tu enlace para entrar en el panel",
    texto: `¡Hola!

Abre este enlace para entrar en el panel de tu blog:

${enlace("entrar", clave)}

Sirve una sola vez y caduca en ${plazos.minutosEnlace} minutos.
Si no lo has pedido tú, no hagas nada: sin el enlace nadie puede entrar.

OrxataGuy`,
  });

export const enviarAvisoDeBorrado = (para, clave, dias) =>
  enviar({
    para,
    asunto: `Tu blog se borrará en ${dias} días`,
    texto: `¡Hola!

Llevas ${plazos.diasAviso} días sin cambiar nada en tu blog. A los ${plazos.diasBorrado} días borramos los datos que
nadie usa, para no guardar más de lo necesario.

Si quieres conservarlo, abre este enlace:

${enlace("conservar", clave)}

Si ya no lo necesitas, no hagas nada: se borrará solo.

OrxataGuy`,
  });

export const enviarReporte = (para, idBlog, motivo) =>
  enviar({
    para,
    asunto: `Aviso sobre el contenido del blog ${idBlog}`,
    texto: `Alguien ha avisado de un contenido.\n\nBlog: ${idBlog}\n\n${motivo}`,
  });
