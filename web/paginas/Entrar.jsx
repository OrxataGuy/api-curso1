import { useState } from "react";
import { fechaLarga, pedir, useAccion } from "../api.js";
import { Boton, Error, Titulo } from "../piezas/basicas.jsx";

// Los enlaces del correo acaban en #entrar=CLAVE o en #conservar=CLAVE.
const [tipo, clave] = location.hash.slice(1).split("=");

const Pagina = ({ titulo, children }) => (
  <div className="max-w-xl space-y-6">
    <title>{`${titulo} · Curso 1`}</title>
    <Titulo>{titulo}</Titulo>
    {children}
  </div>
);

const Confirmacion = () => {
  const [nuevo, setNuevo] = useState(false);
  const { lanzar, ocupado, error } = useAccion(async (acepta) => {
    const { dentro } = await pedir("/confirmar", { metodo: "POST", datos: { clave, acepta } });
    if (dentro) location.replace("/");
    else setNuevo(true);
  });

  if (!nuevo) {
    return (
      <Pagina titulo="Ya casi estás">
        <Error>{error}</Error>
        <Boton tipo="principal" onClick={() => lanzar(false)} disabled={ocupado}>
          Entrar en mi panel
        </Boton>
      </Pagina>
    );
  }

  const crear = (evento) => {
    evento.preventDefault();
    lanzar(true);
  };

  return (
    <Pagina titulo="Crea tu blog">
      <p className="text-lg text-gris">
        Solo guardamos tu correo y lo que escribas. Si pasas 30 días sin cambiar nada, lo borramos todo, y
        antes te avisamos.
      </p>
      <form onSubmit={crear} className="space-y-5">
        <label className="flex items-start gap-3">
          <input type="checkbox" required className="mt-1 size-5 shrink-0 accent-sol" />
          <span>
            Tengo 14 años o más, y acepto las{" "}
            <a href="/legal#condiciones" target="_blank" className="text-sol underline">
              condiciones de uso
            </a>{" "}
            y la{" "}
            <a href="/legal#privacidad" target="_blank" className="text-sol underline">
              política de privacidad
            </a>
            .
          </span>
        </label>
        <Error>{error}</Error>
        <Boton tipo="principal" type="submit" disabled={ocupado}>
          Crear mi blog
        </Boton>
      </form>
    </Pagina>
  );
};

const Conservar = () => {
  const [hasta, setHasta] = useState("");
  const { lanzar, ocupado, error } = useAccion(async () => {
    const { seConservaHasta } = await pedir("/conservar", { metodo: "POST", datos: { clave } });
    setHasta(seConservaHasta);
  });

  if (hasta) {
    return (
      <Pagina titulo="Tu blog sigue contigo">
        <p className="text-lg text-gris">Se conserva hasta el {fechaLarga(hasta)}.</p>
        <a href="/" className="text-sol underline">
          Ir a mi panel
        </a>
      </Pagina>
    );
  }

  return (
    <Pagina titulo="¿Conservamos tu blog?">
      <p className="text-lg text-gris">Lo guardaremos otros 30 días desde hoy.</p>
      <Error>{error}</Error>
      <Boton tipo="principal" onClick={() => lanzar()} disabled={ocupado}>
        Conservar mi blog
      </Boton>
    </Pagina>
  );
};

export const Entrar = () => {
  if (clave && tipo === "entrar") return <Confirmacion />;
  if (clave && tipo === "conservar") return <Conservar />;
  return (
    <Pagina titulo="A este enlace le falta algo">
      <p className="text-lg text-gris">Cópialo entero desde el correo o pide otro.</p>
      <a href="/" className="text-sol underline">
        Pedir otro enlace
      </a>
    </Pagina>
  );
};
