import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-700.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "./estilos.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Docs } from "./paginas/Docs.jsx";
import { Entrar } from "./paginas/Entrar.jsx";
import { Legal } from "./paginas/Legal.jsx";
import { NoExiste } from "./paginas/NoExiste.jsx";
import { Panel } from "./paginas/Panel.jsx";
import { Reportar } from "./paginas/Reportar.jsx";
import { Marco } from "./piezas/Marco.jsx";

const paginas = {
  "/": Panel,
  "/docs": Docs,
  "/entrar": Entrar,
  "/legal": Legal,
  "/reportar": Reportar,
};

const ruta = location.pathname.replace(/\/+$/, "") || "/";
const Pagina = paginas[ruta] ?? NoExiste;

createRoot(document.querySelector("#app")).render(
  <StrictMode>
    <Marco ruta={ruta}>
      <Pagina />
    </Marco>
  </StrictMode>,
);
