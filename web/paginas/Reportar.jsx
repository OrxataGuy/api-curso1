import { useState } from "react";
import { limites } from "../../comun/limites.js";
import { pedir, useAccion } from "../api.js";
import { Boton, Campo, Error, Titulo } from "../piezas/basicas.jsx";

export const Reportar = () => {
  const [recibido, setRecibido] = useState(false);
  const { lanzar, ocupado, error } = useAccion(async (datos) => {
    await pedir("/reportes", { metodo: "POST", datos });
    setRecibido(true);
  });

  const enviar = (evento) => {
    evento.preventDefault();
    const datos = Object.fromEntries(new FormData(evento.target));
    // Vale pegar la dirección entera: de ella se saca el id.
    const id = datos.blog.match(/blogs\/([^/]+)/)?.[1] ?? datos.blog.trim();
    lanzar({ ...datos, blog: id });
  };

  return (
    <div className="max-w-xl space-y-6">
      <title>Avisar de un contenido · Curso 1</title>
      <Titulo>{recibido ? "Gracias por avisar" : "Avisar de un contenido"}</Titulo>
      {recibido ? (
        <p className="text-lg text-gris">Lo revisaremos y, si no cumple las condiciones, lo retiraremos.</p>
      ) : (
        <>
          <p className="text-lg text-gris">
            Si has visto algo que no debería estar en un blog, cuéntanoslo. No hace falta que digas quién eres.
          </p>
          <form onSubmit={enviar} className="space-y-4">
            <Campo nombre="Id o dirección del blog" name="blog" required />
            <Campo nombre="Qué ocurre" name="motivo" maxLength={limites.motivo} largo required />
            <Error>{error}</Error>
            <Boton tipo="principal" type="submit" disabled={ocupado}>
              Enviar aviso
            </Boton>
          </form>
        </>
      )}
    </div>
  );
};
