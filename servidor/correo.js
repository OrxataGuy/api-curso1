import { createTransport } from "nodemailer";
import { correo, enLocal, plazos, urlPublica } from "./config.js";
import { Fallo } from "./fallo.js";

const hayCuenta = Boolean(correo.cuenta && correo.clave);

const cartero =
  hayCuenta &&
  createTransport({
    service: "gmail",
    auth: { user: correo.cuenta, pass: correo.clave },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 8000,
  });

const enviar = async ({ para, asunto, texto, html }) => {
  if (!hayCuenta && enLocal) {
    console.log(`\n--- Correo para ${para} ---\n${asunto}\n\n${texto}\n---\n`);
    return;
  }

  try {
    if (!hayCuenta) throw new Error("Faltan MAIL_USER y MAIL_SENDER");
    await cartero.sendMail({
      from: { name: "OrxataGuy", address: correo.cuenta },
      to: para,
      subject: asunto,
      text: texto,
      html,
    });
  } catch (error) {
    // Solo el motivo: el error completo puede llevar la dirección del alumno.
    console.error("No se ha podido enviar un correo:", error.code ?? error.message);
    throw new Fallo(503, "Ahora mismo no podemos enviar el correo. Prueba otra vez en un rato.");
  }
};

// La misma carta en texto y en HTML, con un botón para el enlace.
const carta = ({ antes, boton, enlace, despues }) => ({
  texto: ["¡Hola!", antes, `${boton}:\n${enlace}`, despues, "OrxataGuy"].join("\n\n"),
  html: `
    <div style="font-family: sans-serif; font-size: 16px; line-height: 1.5; color: #181a30; max-width: 480px">
      <p>¡Hola!</p>
      <p>${antes}</p>
      <p style="margin: 24px 0">
        <a href="${enlace}" style="background: #f6c43c; color: #181a30; padding: 12px 20px; border-radius: 8px; font-weight: bold; text-decoration: none">${boton}</a>
      </p>
      <p>${despues}</p>
      <p>OrxataGuy</p>
    </div>`,
});

// La clave va detrás de la almohadilla (#): el navegador no la envía a ningún servidor.
const crearDireccion = (tipo, clave) => `${urlPublica}/entrar#${tipo}=${clave}`;

export const enviarEntrada = (para, clave) =>
  enviar({
    para,
    asunto: "Tu enlace para entrar en el panel",
    ...carta({
      antes: "Has pedido entrar en el panel de tu blog.",
      boton: "Entrar en mi panel",
      enlace: crearDireccion("entrar", clave),
      despues: `El enlace sirve una sola vez y caduca en ${plazos.minutosEnlace} minutos. Si no lo has pedido tú, no hagas nada: sin él nadie puede entrar.`,
    }),
  });

export const enviarAvisoDeBorrado = (para, clave, dias) =>
  enviar({
    para,
    asunto: `Tu blog se borrará en ${dias} días`,
    ...carta({
      antes: `Llevas ${plazos.diasAviso} días sin cambiar nada en tu blog. A los ${plazos.diasBorrado} días borramos los que no se usan, para no guardar datos de más.`,
      boton: "Conservar mi blog",
      enlace: crearDireccion("conservar", clave),
      despues: "Si ya no lo necesitas, no hagas nada: se borrará solo.",
    }),
  });

export const enviarReporte = (para, idBlog, motivo) =>
  enviar({
    para,
    asunto: `Aviso sobre el contenido del blog ${idBlog}`,
    texto: `Alguien ha avisado de un contenido.\n\nBlog: ${idBlog}\n\n${motivo}`,
  });
