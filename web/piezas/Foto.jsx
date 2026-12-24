import { ImageOff } from "lucide-react";
import { useState } from "react";

// Si la dirección no lleva a ninguna foto, lo dice en lugar de dejar un hueco.
export const Foto = ({ className = "", ...resto }) => {
  const [falla, setFalla] = useState(false);
  const estilo = `aspect-3/2 w-full bg-tinta object-cover ${className}`;

  if (falla) {
    return (
      <div className={`flex flex-col items-center justify-center gap-2 text-sm text-gris ${estilo}`}>
        <ImageOff size={28} aria-hidden />
        En esa dirección no hay ninguna foto
      </div>
    );
  }
  return <img onError={() => setFalla(true)} className={estilo} {...resto} />;
};
