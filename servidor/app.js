import express from "express";
import { Fallo } from "./fallo.js";
import { panel } from "./rutas/panel.js";
import { publica } from "./rutas/publica.js";
import { tareas } from "./rutas/tareas.js";

const app = express();
app.disable("x-powered-by");
// Con sangría, para que también se lea bien al abrirlo en el navegador.
app.set("json spaces", 2);

app.use("/api/v1", publica);
app.use("/api/panel", panel);
app.use("/api/tareas", tareas);

app.use((req) => {
  throw new Fallo(404, `Aquí no hay nada: ${req.originalUrl.slice(0, 200)}. Mira las direcciones en /docs`);
});

// Los errores previstos llevan su mensaje. De los demás no se cuenta nada fuera.
const explicar = (error) => {
  if (error instanceof Fallo) return [error.estado, error.message];
  if (error.status >= 400 && error.status < 500) {
    return [error.status, "La petición no está bien escrita."];
  }
  console.error(error);
  return [500, "Algo ha fallado en el servidor. Prueba otra vez en un rato."];
};

// Express reconoce esta función como la de los errores porque recibe cuatro valores.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const [estado, mensaje] = explicar(error);
  res.status(estado).set("Cache-Control", "no-store").json({ error: mensaje });
});

export default app;
