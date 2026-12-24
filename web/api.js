import { useState } from "react";

export const pedir = async (ruta, { metodo = "GET", datos } = {}) => {
  const respuesta = await fetch(`/api/panel${ruta}`, {
    method: metodo,
    headers: datos && { "Content-Type": "application/json" },
    body: datos && JSON.stringify(datos),
  }).catch(() => null);
  const cuerpo = await respuesta?.json().catch(() => null);

  if (!respuesta?.ok || !cuerpo) {
    const mensaje = cuerpo?.error ?? "No hemos podido conectar. Revisa tu conexión y prueba otra vez.";
    throw Object.assign(new Error(mensaje), { estado: respuesta?.status });
  }
  return cuerpo;
};

// Lanza una acción y cuenta cómo va: si está en marcha y si ha fallado.
export const useAccion = (accion) => {
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");

  const lanzar = async (...valores) => {
    setOcupado(true);
    setError("");
    try {
      await accion(...valores);
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setOcupado(false);
    }
  };

  return { lanzar, ocupado, error };
};

export const fechaLarga = (fecha) =>
  new Date(fecha).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
