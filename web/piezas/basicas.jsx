import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const estilos = {
  principal: "bg-sol text-tinta hover:brightness-110",
  normal: "border border-borde text-nata hover:bg-borde",
  peligro: "border border-fresa/50 text-fresa hover:bg-fresa hover:text-tinta",
};

export const Boton = ({ tipo = "normal", className = "", ...resto }) => (
  <button
    type="button"
    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 transition disabled:opacity-50 ${estilos[tipo]} ${className}`}
    {...resto}
  />
);

export const Titulo = ({ children }) => (
  <h1 className="text-3xl font-bold text-balance sm:text-4xl">{children}</h1>
);

export const Subtitulo = ({ children, ...resto }) => (
  <h2 className="text-2xl font-bold" {...resto}>
    {children}
  </h2>
);

export const Error = ({ children }) =>
  children ? (
    <p role="alert" className="text-fresa">
      {children}
    </p>
  ) : null;

const estiloCampo =
  "mt-1 block w-full rounded-lg border border-borde bg-tinta px-3 py-2.5 text-nata placeholder:text-gris/70";

export const Campo = ({ nombre, ayuda, largo = false, ...resto }) => {
  const Etiqueta = largo ? "textarea" : "input";
  return (
    <label className="block">
      <span className="font-bold">{nombre}</span>
      <Etiqueta className={estiloCampo} rows={largo ? 4 : undefined} {...resto} />
      {ayuda && <span className="mt-1 block text-sm text-gris">{ayuda}</span>}
    </label>
  );
};

export const Copiar = ({ texto, nombre = "Copiar" }) => {
  const [copiado, setCopiado] = useState(false);

  const copiar = async () => {
    await navigator.clipboard.writeText(texto);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const Icono = copiado ? Check : Copy;
  return (
    <Boton onClick={copiar} className="shrink-0">
      <Icono size={18} aria-hidden />
      <span aria-live="polite">{copiado ? "Copiado" : nombre}</span>
    </Boton>
  );
};

// Una ventana sobre la página. Con Escape se cierra sola, porque es un <dialog>.
export const Ventana = ({ titulo, alCerrar, children }) => {
  const ventana = useRef(null);

  useEffect(() => {
    const actual = ventana.current;
    actual.showModal();
    return () => actual.close();
  }, []);

  return (
    <dialog
      ref={ventana}
      onCancel={alCerrar}
      aria-label={titulo}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-borde bg-panel p-6 text-nata"
    >
      <h2 className="mb-5 text-2xl font-bold">{titulo}</h2>
      {children}
    </dialog>
  );
};
