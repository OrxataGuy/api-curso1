const secciones = [
  { ruta: "/", nombre: "Tu blog" },
  { ruta: "/docs", nombre: "Documentación" },
];

const pie = [
  { ruta: "/legal#aviso", nombre: "Aviso legal" },
  { ruta: "/legal#condiciones", nombre: "Condiciones de uso" },
  { ruta: "/legal#privacidad", nombre: "Privacidad" },
  { ruta: "/reportar", nombre: "Avisar de un contenido" },
];

export const Marco = ({ ruta, children }) => (
  <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-5">
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-5">
      <a href="/" className="flex items-center gap-3 rounded-lg">
        <img src="/logo.webp" alt="" className="size-10 rounded-full" />
        <span className="leading-tight">
          <span className="block font-bold">OrxataGuy</span>
          <span className="block text-sm text-gris">Curso 1</span>
        </span>
      </a>
      <nav className="flex gap-1">
        {secciones.map((seccion) => (
          <a
            key={seccion.ruta}
            href={seccion.ruta}
            aria-current={seccion.ruta === ruta ? "page" : undefined}
            className="rounded-lg px-3 py-2 text-gris hover:text-nata aria-[current=page]:bg-panel aria-[current=page]:text-nata"
          >
            {seccion.nombre}
          </a>
        ))}
      </nav>
    </header>

    <main className="flex-1 py-8 sm:py-12">{children}</main>

    <footer className="flex flex-wrap gap-x-6 gap-y-2 border-t border-borde py-6 text-sm text-gris">
      {pie.map((enlace) => (
        <a key={enlace.ruta} href={enlace.ruta} className="rounded hover:text-nata">
          {enlace.nombre}
        </a>
      ))}
    </footer>
  </div>
);
