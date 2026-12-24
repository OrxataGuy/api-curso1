// npm run moderar                      los avisos recibidos
// npm run moderar -- bloquear ID       deja de publicar un blog
// npm run moderar -- desbloquear ID    lo vuelve a publicar

import { cerrar, coleccion } from "../servidor/bd.js";

const [orden, id] = process.argv.slice(2);

try {
  if (!orden) {
    const reportes = await coleccion("reportes").find().sort({ creado: -1 }).limit(50).toArray();
    if (!reportes.length) console.log("No hay avisos.");
    for (const { blog, motivo, creado } of reportes) {
      console.log(`${creado.toLocaleString("es-ES")}  ${blog}\n  ${motivo}\n`);
    }
  } else if (["bloquear", "desbloquear"].includes(orden) && id) {
    const bloqueado = orden === "bloquear";
    const { matchedCount } = await coleccion("blogs").updateOne({ _id: id }, { $set: { bloqueado } });
    console.log(matchedCount ? `Hecho: ${orden} ${id}` : `No existe el blog ${id}`);
  } else {
    console.log("Uso: npm run moderar -- [bloquear | desbloquear] ID");
  }
} finally {
  await cerrar();
}
