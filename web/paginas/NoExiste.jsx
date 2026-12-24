import { Titulo } from "../piezas/basicas.jsx";

export const NoExiste = () => (
  <div className="max-w-xl space-y-4">
    <title>Esta página no existe · Curso 1</title>
    <Titulo>Esta página no existe</Titulo>
    <p className="text-lg text-gris">
      Es un 404: has pedido algo que no está en el menú.{" "}
      <a href="/docs" className="text-sol underline">
        Ver el menú
      </a>
    </p>
  </div>
);
