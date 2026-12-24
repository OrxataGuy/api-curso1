import { Copiar } from "./basicas.jsx";

export const Direccion = ({ id }) => {
  const [antes, despues] = [`${location.origin}/api/v1/blogs/`, "/viajes"];

  return (
    <section aria-label="La dirección de tu blog" className="space-y-2">
      <div className="flex flex-col gap-3 rounded-2xl border border-borde bg-tinta p-4 sm:flex-row sm:items-center">
        <p className="min-w-0 flex-1 font-mono break-all text-gris">
          {antes}
          <strong className="font-medium text-sol">{id}</strong>
          {despues}
        </p>
        <Copiar texto={antes + id + despues} nombre="Copiar dirección" />
      </div>
      <p className="text-gris">
        Es la dirección que lee tu web. Lo amarillo es el id de tu blog: es público y solo sirve para leer.
      </p>
    </section>
  );
};
