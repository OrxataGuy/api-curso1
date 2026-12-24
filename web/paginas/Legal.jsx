import { useEffect, useState } from "react";
import { limites } from "../../comun/limites.js";
import { pedir } from "../api.js";
import { Error, Subtitulo, Titulo } from "../piezas/basicas.jsx";

const Apartado = ({ id, titulo, children }) => (
  <section id={id} className="scroll-mt-6 space-y-4 text-gris [&_strong]:text-nata">
    <Subtitulo>
      <span className="text-nata">{titulo}</span>
    </Subtitulo>
    {children}
  </section>
);

export const Legal = () => {
  const [titular, setTitular] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    pedir("/info")
      .then((info) => setTitular(info.titular))
      .catch((fallo) => setError(fallo.message));
  }, []);

  // El texto llega después que la página: hay que ir entonces al apartado del enlace.
  useEffect(() => {
    if (titular && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [titular]);

  if (error) return <Error>{error}</Error>;
  if (!titular) return <p className="text-gris">Cargando…</p>;

  const { nombre, nif, domicilio, correo } = titular;
  const completo = nombre && nif && domicilio && correo;

  return (
    <div className="max-w-3xl space-y-12">
      <title>Aviso legal, condiciones y privacidad · Curso 1</title>
      <Titulo>Aviso legal, condiciones y privacidad</Titulo>
      {!completo && (
        <p className="rounded-lg border border-sol px-4 py-3 text-sol">
          Borrador: faltan los datos del titular. El registro está cerrado hasta completarlos.
        </p>
      )}

      <Apartado id="aviso" titulo="Aviso legal">
        {completo && (
          <p>
            El titular de esta web es <strong>{nombre}</strong>, con NIF {nif} y domicilio en {domicilio}. Puedes
            escribir a <strong>{correo}</strong>.
          </p>
        )}
        <p>
          Esta web acompaña al curso 1 del canal OrxataGuy. Ofrece una API de viajes para practicar y un panel
          para escribir el contenido de un blog. Es gratuita.
        </p>
      </Apartado>

      <Apartado id="condiciones" titulo="Condiciones de uso">
        <ul className="list-disc space-y-3 pl-5">
          <li>Para crear un blog tienes que tener 14 años o más.</li>
          <li>
            Lo que publicas es <strong>público</strong>: cualquiera que tenga la dirección puede leerlo. No
            escribas datos privados, ni tuyos ni de otras personas.
          </li>
          <li>Publica solo textos y fotos que sean tuyos o que tengas permiso para usar.</li>
          <li>
            No se admite contenido ilegal, violento, sexual o que insulte o acose a alguien. Si lo hay, lo
            retiraremos. Cualquiera puede avisarnos desde{" "}
            <a href="/reportar" className="text-sol underline">
              esta página
            </a>
            .
          </li>
          <li>Cada blog admite {limites.viajes} viajes, y hay un máximo de peticiones por minuto.</li>
          <li>
            Si pasas <strong>30 días sin cambios</strong>, borramos tu cuenta y tu blog. Antes te avisamos por
            correo.
          </li>
          <li>
            Es un servicio para aprender. Puede fallar, cambiar o terminar, así que guarda una copia de lo que
            te importe.
          </li>
        </ul>
      </Apartado>

      <Apartado id="privacidad" titulo="Privacidad">
        <p>
          <strong>Qué guardamos.</strong> Tu correo, lo que escribes en tu blog y las fechas de alta y del último
          cambio. Para evitar abusos usamos una huella de tu dirección IP, que se borra en una hora como máximo.
          Si avisas de un contenido, guardamos tu aviso durante un año.
        </p>
        <p>
          <strong>Para qué.</strong> Para que puedas entrar, para publicar tu blog y para avisarte antes de
          borrarlo. No enviamos publicidad ni vendemos datos. La base legal es prestarte el servicio que pides
          y, en la protección frente a abusos, nuestro interés legítimo.
        </p>
        <p>
          <strong>Cuánto tiempo.</strong> Hasta que borres tu cuenta o pasen 30 días sin cambios.
        </p>
        <p>
          <strong>Quién más interviene.</strong> Vercel aloja la web, MongoDB Atlas guarda los datos y Google
          envía los correos. Son empresas de Estados Unidos y pueden tratar datos fuera de la Unión Europea.
          Las fotos se cargan desde la web en la que estén.
        </p>
        <p>
          <strong>Cookies.</strong> Solo una, imprescindible para mantenerte dentro del panel. Dura 30 días y se
          borra al salir.
        </p>
        <p>
          <strong>Tus derechos.</strong> Puedes ver, cambiar y borrar tus datos desde el panel.
          {correo && ` Para cualquier otra petición, escribe a ${correo}.`} También puedes reclamar ante la
          Agencia Española de Protección de Datos (aepd.es).
        </p>
      </Apartado>
    </div>
  );
};
