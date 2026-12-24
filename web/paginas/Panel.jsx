import { useEffect, useState } from "react";
import { pedir } from "../api.js";
import { Acceso } from "../piezas/Acceso.jsx";
import { Error, Titulo } from "../piezas/basicas.jsx";
import { Cuenta } from "../piezas/Cuenta.jsx";
import { Direccion } from "../piezas/Direccion.jsx";
import { Viajes } from "../piezas/Viajes.jsx";

export const Panel = () => {
  // undefined: aún no se sabe. null: no ha entrado.
  const [blog, setBlog] = useState(undefined);
  const [error, setError] = useState("");

  useEffect(() => {
    pedir("/blog")
      .then(setBlog)
      .catch((fallo) => (fallo.estado === 401 ? setBlog(null) : setError(fallo.message)));
  }, []);

  if (error) return <Error>{error}</Error>;
  if (blog === undefined) return <p className="text-gris">Cargando…</p>;
  if (blog === null) return <Acceso />;

  return (
    <div className="space-y-10">
      <title>Tu blog · Curso 1</title>
      <Titulo>Tu blog</Titulo>
      {blog.bloqueado && (
        <Error>Tu blog está retirado y tu web no puede leerlo. Escríbenos si crees que es un error.</Error>
      )}
      <Direccion id={blog.id} />
      <Viajes viajes={blog.viajes} alCambiar={setBlog} />
      <Cuenta blog={blog} alCambiar={setBlog} alSalir={() => setBlog(null)} />
    </div>
  );
};
