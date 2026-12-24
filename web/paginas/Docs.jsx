import { Copiar, Subtitulo, Titulo } from "../piezas/basicas.jsx";

const carta = [
  {
    seccion: "Viajes de ejemplo",
    platos: [
      { nombre: "Todos los viajes", ruta: "/api/v1/viajes", llega: "Una lista con todos los viajes." },
      {
        nombre: "Un solo viaje",
        ruta: "/api/v1/viajes/{id}",
        llega: "El viaje que pidas. Cambia {id} por su número.",
      },
    ],
  },
  {
    seccion: "Tu propio blog",
    platos: [
      {
        nombre: "Todos tus viajes",
        ruta: "/api/v1/blogs/{blog}/viajes",
        llega: "La lista de tu blog. Cambia {blog} por el id que ves en tu panel.",
      },
      {
        nombre: "Uno de tus viajes",
        ruta: "/api/v1/blogs/{blog}/viajes/{id}",
        llega: "Un viaje de tu blog, por su número.",
      },
    ],
  },
];

const campos = [
  ["id", "El número del viaje. No se repite."],
  ["titulo", "El nombre del viaje."],
  ["texto", "Lo que cuentas de él."],
  ["foto", "La dirección de la foto, lista para poner en una imagen."],
];

const fallos = [
  [400, "La dirección tiene algo mal escrito. Por ejemplo, una palabra donde va un número."],
  [404, "Lo que pides no existe: ese viaje, ese blog o esa dirección."],
  [405, "Esta API solo sirve para leer, así que solo acepta GET."],
  [429, "Demasiadas peticiones seguidas. Espera un minuto."],
  [500, "El fallo es nuestro. Prueba otra vez en un rato."],
];

const viaje = {
  id: 2,
  titulo: "La cascada",
  texto: "Lleva calzado cómodo.",
  foto: "https://picsum.photos/id/1039/1200/800",
};

// Resalta lo que hay que cambiar, que va entre llaves.
const Ruta = ({ children }) =>
  children.split(/(\{\w+\})/).map((parte, i) => (
    <span key={i} className={parte.startsWith("{") ? "text-sol" : undefined}>
      {parte}
    </span>
  ));

const Plato = ({ nombre, ruta, llega }) => (
  <li className="space-y-2 py-5">
    <h3 className="text-lg font-bold">{nombre}</h3>
    <p className="text-gris">{llega}</p>
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <p className="min-w-0 flex-1 rounded-lg bg-tinta px-4 py-3 font-mono break-all">
        <span className="mr-3 text-hoja">GET</span>
        <Ruta>{ruta}</Ruta>
      </p>
      <Copiar texto={location.origin + ruta} />
    </div>
  </li>
);

const Definiciones = ({ lista, color }) => (
  <dl className="space-y-3">
    {lista.map(([nombre, explicacion]) => (
      <div key={nombre} className="flex gap-4">
        <dt className={`w-16 shrink-0 font-mono ${color}`}>{nombre}</dt>
        <dd className="text-gris">{explicacion}</dd>
      </div>
    ))}
  </dl>
);

export const Docs = () => (
  <div className="max-w-3xl space-y-12">
    <title>El menú de la API · Curso 1</title>
    <div className="space-y-4">
      <Titulo>El menú de la API</Titulo>
      <p className="text-lg text-gris">
        Una API es como el camarero de un restaurante: tú pides y te trae lo que has pedido. Aquí está todo lo
        que puedes pedir. Cada petición es una dirección, y la respuesta llega siempre en JSON.
      </p>
      <p className="font-mono break-all text-cielo">{location.origin}</p>
    </div>

    {carta.map(({ seccion, platos }) => (
      <section key={seccion}>
        <Subtitulo>{seccion}</Subtitulo>
        <ul className="divide-y divide-borde">
          {platos.map((plato) => (
            <Plato key={plato.ruta} {...plato} />
          ))}
        </ul>
      </section>
    ))}

    <section className="space-y-5">
      <Subtitulo>Así llega un viaje</Subtitulo>
      <pre className="overflow-x-auto rounded-2xl border border-borde bg-tinta p-5 font-mono text-sm leading-relaxed">
        {JSON.stringify(viaje, null, 2)}
      </pre>
      <Definiciones lista={campos} color="text-cielo" />
    </section>

    <section className="space-y-5">
      <Subtitulo>Si algo no va bien</Subtitulo>
      <p className="text-gris">
        La respuesta trae un número y un <span className="font-mono text-nata">error</span> que explica qué ha
        pasado.
      </p>
      <Definiciones lista={fallos} color="text-fresa" />
    </section>
  </div>
);
