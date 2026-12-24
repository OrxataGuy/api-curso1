import { useState } from "react";
import { pedir, useAccion } from "../api.js";
import { Boton, Campo, Error, Titulo } from "./basicas.jsx";

export const Acceso = () => {
  const [enviadoA, setEnviadoA] = useState("");
  const { lanzar, ocupado, error } = useAccion(async (correo) => {
    await pedir("/entrar", { metodo: "POST", datos: { correo } });
    setEnviadoA(correo);
  });

  const enviar = (evento) => {
    evento.preventDefault();
    lanzar(new FormData(evento.target).get("correo").trim());
  };

  if (enviadoA) {
    return (
      <div className="max-w-xl space-y-4">
        <title>Mira tu correo · Curso 1</title>
        <Titulo>Mira tu correo</Titulo>
        <p className="text-lg text-gris">
          Hemos enviado un enlace a <span className="text-nata">{enviadoA}</span>. Caduca en 15 minutos. Si no
          lo ves, busca en la carpeta de spam.
        </p>
        <Boton onClick={() => setEnviadoA("")}>Usar otro correo</Boton>
      </div>
    );
  }

  return (
    <div className="max-w-xl space-y-6">
      <title>Tu blog · Curso 1</title>
      <Titulo>Escribe aquí y aparecerá en tu web</Titulo>
      <p className="text-lg text-gris">
        Este es el panel del blog que haces en el curso. Entra con tu correo: te enviamos un enlace y no hay
        contraseñas que recordar.
      </p>
      <form onSubmit={enviar} className="space-y-4">
        <Campo
          nombre="Tu correo"
          name="correo"
          type="email"
          autoComplete="email"
          placeholder="nombre@correo.com"
          required
        />
        <Error>{error}</Error>
        <Boton tipo="principal" type="submit" disabled={ocupado}>
          {ocupado ? "Enviando…" : "Enviarme el enlace"}
        </Boton>
      </form>
    </div>
  );
};
