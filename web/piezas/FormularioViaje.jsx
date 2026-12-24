import { useState } from "react";
import { limites } from "../../comun/limites.js";
import { useAccion } from "../api.js";
import { Boton, Campo, Error, Ventana } from "./basicas.jsx";
import { Foto } from "./Foto.jsx";

export const FormularioViaje = ({ viaje, alGuardar, alCerrar }) => {
  const [foto, setFoto] = useState(viaje?.foto ?? "");
  const { lanzar, ocupado, error } = useAccion(alGuardar);

  const guardar = (evento) => {
    evento.preventDefault();
    lanzar(Object.fromEntries(new FormData(evento.target)));
  };

  return (
    <Ventana titulo={viaje ? "Editar viaje" : "Nuevo viaje"} alCerrar={alCerrar}>
      <form onSubmit={guardar} className="space-y-4">
        <Campo nombre="Título" name="titulo" defaultValue={viaje?.titulo} maxLength={limites.titulo} required />
        <Campo nombre="Texto" name="texto" defaultValue={viaje?.texto} maxLength={limites.texto} largo required />
        <Campo
          nombre="Dirección de la foto"
          ayuda="Tiene que empezar por https:// y ser una foto que puedas usar."
          name="foto"
          type="url"
          pattern="https://.*"
          value={foto}
          onChange={(evento) => setFoto(evento.target.value)}
          maxLength={limites.foto}
          placeholder="https://picsum.photos/id/13/1200/800"
          required
        />
        {foto.startsWith("https://") && (
          <Foto key={foto} src={foto} alt="Así se verá la foto" className="rounded-lg" />
        )}
        <Error>{error}</Error>
        <div className="flex justify-end gap-3">
          <Boton onClick={alCerrar}>Cancelar</Boton>
          <Boton tipo="principal" type="submit" disabled={ocupado}>
            {ocupado ? "Guardando…" : "Guardar viaje"}
          </Boton>
        </div>
      </form>
    </Ventana>
  );
};
