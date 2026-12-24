import { useAccion } from "../api.js";
import { Boton, Error, Ventana } from "./basicas.jsx";

export const Confirmar = ({ titulo, accion, alConfirmar, alCerrar, children }) => {
  const { lanzar, ocupado, error } = useAccion(alConfirmar);

  return (
    <Ventana titulo={titulo} alCerrar={alCerrar}>
      <div className="space-y-5">
        <p className="text-gris">{children}</p>
        <Error>{error}</Error>
        <div className="flex justify-end gap-3">
          <Boton onClick={alCerrar}>Cancelar</Boton>
          <Boton tipo="peligro" onClick={() => lanzar()} disabled={ocupado}>
            {accion}
          </Boton>
        </div>
      </div>
    </Ventana>
  );
};
