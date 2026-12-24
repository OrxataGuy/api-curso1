import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { limites } from "../../comun/limites.js";
import { pedir } from "../api.js";
import { Boton, Subtitulo } from "./basicas.jsx";
import { Confirmar } from "./Confirmar.jsx";
import { FormularioViaje } from "./FormularioViaje.jsx";
import { Foto } from "./Foto.jsx";

const Viaje = ({ viaje, alEditar, alBorrar }) => (
  <li className="flex flex-col overflow-hidden rounded-2xl border border-borde bg-panel">
    <Foto key={viaje.foto} src={viaje.foto} alt="" loading="lazy" />
    <div className="flex flex-1 flex-col gap-2 p-4">
      <p className="font-mono text-sm text-sol">id {viaje.id}</p>
      <h3 className="text-lg leading-snug font-bold break-words">{viaje.titulo}</h3>
      <p className="line-clamp-3 break-words text-gris">{viaje.texto}</p>
      <div className="mt-auto flex gap-2 pt-3">
        <Boton onClick={alEditar} aria-label={`Editar ${viaje.titulo}`} className="flex-1">
          <Pencil size={18} aria-hidden /> Editar
        </Boton>
        <Boton onClick={alBorrar} aria-label={`Borrar ${viaje.titulo}`}>
          <Trash2 size={18} aria-hidden />
        </Boton>
      </div>
    </div>
  </li>
);

export const Viajes = ({ viajes, alCambiar }) => {
  // Qué ventana está abierta: { tipo: "formulario" | "borrar", viaje }
  const [ventana, setVentana] = useState(null);
  const cerrar = () => setVentana(null);
  const { tipo, viaje } = ventana ?? {};

  const enviar = async (metodo, ruta, datos) => {
    alCambiar(await pedir(`/blog/viajes${ruta}`, { metodo, datos }));
    cerrar();
  };

  const guardar = (datos) => (viaje ? enviar("PUT", `/${viaje.id}`, datos) : enviar("POST", "", datos));

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Subtitulo>
          Tus viajes{" "}
          <span className="text-base font-medium text-gris">
            {viajes.length} de {limites.viajes}
          </span>
        </Subtitulo>
        <Boton
          tipo="principal"
          onClick={() => setVentana({ tipo: "formulario" })}
          disabled={viajes.length >= limites.viajes}
        >
          <Plus size={20} aria-hidden /> Nuevo viaje
        </Boton>
      </div>

      {viajes.length ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {viajes.map((viaje) => (
            <Viaje
              key={viaje.id}
              viaje={viaje}
              alEditar={() => setVentana({ tipo: "formulario", viaje })}
              alBorrar={() => setVentana({ tipo: "borrar", viaje })}
            />
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-dashed border-borde px-6 py-12 text-center text-gris">
          Todavía no hay viajes. Añade el primero y abre tu dirección: ya estará ahí.
        </p>
      )}

      {tipo === "formulario" && <FormularioViaje viaje={viaje} alGuardar={guardar} alCerrar={cerrar} />}
      {tipo === "borrar" && (
        <Confirmar
          titulo="Borrar viaje"
          accion="Borrar viaje"
          alConfirmar={() => enviar("DELETE", `/${viaje.id}`)}
          alCerrar={cerrar}
        >
          «{viaje.titulo}» desaparecerá también de tu web. No se puede deshacer.
        </Confirmar>
      )}
    </section>
  );
};
