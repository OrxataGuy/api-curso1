// Solo para desarrollar: la API y las vistas en la misma dirección, como en producción.

import { createServer } from "vite";
import express from "express";
import app from "./app.js";
import { puerto, urlPublica } from "./config.js";

const vite = await createServer({ server: { middlewareMode: true }, appType: "spa" });

express()
  .use((req, res, next) => (req.url.startsWith("/api/") ? app : vite.middlewares)(req, res, next))
  .listen(puerto, () => console.log(`Listo: ${urlPublica}`));
