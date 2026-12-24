// Lo que se ejecuta solo, sin que nadie lo pida desde el panel.

import { Router } from "express";
import { bd } from "../bd.js";
import { claveTareas } from "../config.js";
import { Fallo } from "../fallo.js";
import { limpiar } from "../limpieza.js";

export const tareas = Router();

// Para un vigilante externo: responde 200 si la app llega a su base de datos.
tareas.get("/estado", async (req, res) => {
  await bd().command({ ping: 1 });
  res.set("Cache-Control", "public, max-age=0, s-maxage=30").json({ estado: "bien" });
});

// Vercel la llama una vez al día, y envía esta clave en la cabecera.
tareas.get("/limpieza", async (req, res) => {
  if (!claveTareas || req.headers.authorization !== `Bearer ${claveTareas}`) {
    throw new Fallo(401, "Aquí solo entra la tarea programada.");
  }
  res.set("Cache-Control", "no-store").json(await limpiar());
});
