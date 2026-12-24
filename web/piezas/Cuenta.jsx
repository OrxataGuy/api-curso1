import { useState } from "react";
import { fechaLarga, pedir, useAccion } from "../api.js";
import { Boton, Error, Subtitulo } from "./basicas.jsx";
import { Confirmar } from "./Confirmar.jsx";

export const Cuenta = ({ blog, alCambiar, alSalir }) => {
  const [borrando, setBorrando] = useState(false);
  const conservar = useAccion(async () => alCambiar(await pedir("/blog/conservar", { metodo: "POST" })));
  const salir = useAccion(async () => {
    await pedir("/salir", { metodo: "POST" });
    alSalir();
  });

  const borrar = async () => {
    await pedir("/blog", { metodo: "DELETE" });
    alSalir();
  };

  return (
    <section className="space-y-4 border-t border-borde pt-8">
      <Subtitulo>Tu cuenta</Subtitulo>
      <p className="max-w-2xl text-gris">
        Has entrado como <span className="text-nata">{blog.correo}</span>. Tu blog se conserva hasta el{" "}
        <span className="text-nata">{fechaLarga(blog.seConservaHasta)}</span>. Con cada cambio, los 30 días
        vuelven a empezar.
      </p>
      <Error>{conservar.error || salir.error}</Error>
      <div className="flex flex-wrap gap-3">
        <Boton onClick={() => conservar.lanzar()} disabled={conservar.ocupado}>
          Conservar 30 días desde hoy
        </Boton>
        <Boton onClick={() => salir.lanzar()} disabled={salir.ocupado}>
          Salir
        </Boton>
        <Boton tipo="peligro" onClick={() => setBorrando(true)}>
          Borrar mi cuenta
        </Boton>
      </div>

      {borrando && (
        <Confirmar
          titulo="Borrar mi cuenta"
          accion="Borrar mi cuenta"
          alConfirmar={borrar}
          alCerrar={() => setBorrando(false)}
        >
          Se borran ahora mismo tu correo, tu blog y todos tus viajes, y tu web dejará de recibirlos. No se
          puede deshacer.
        </Confirmar>
      )}
    </section>
  );
};
