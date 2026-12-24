# API y panel del curso 1

La app que acompaña al curso 1 de [OrxataGuy](https://www.youtube.com/@OrxataGuy). Hace dos cosas:

- **Una API de viajes** para aprender a pedir datos desde una web.
- **Un panel** donde cada alumno escribe en su blog. Lo que guarda aparece en su web, sin tocar el código.

Está hecha con Node, Express y MongoDB. Las vistas usan React y Tailwind.

## La API

Es de solo lectura, abierta a cualquier web y responde en JSON.

| Petición | Qué devuelve |
|---|---|
| `GET /api/v1/viajes` | todos los viajes de ejemplo |
| `GET /api/v1/viajes/{id}` | un viaje de ejemplo |
| `GET /api/v1/blogs/{blog}/viajes` | todos los viajes de un blog |
| `GET /api/v1/blogs/{blog}/viajes/{id}` | un viaje de un blog |

```json
{
  "id": 2,
  "titulo": "La cascada",
  "texto": "Lleva calzado cómodo.",
  "foto": "https://picsum.photos/id/1039/1200/800"
}
```

Si algo falla, llega un `error` con la explicación. La documentación para alumnos está en `/docs`.

## Ponerla en marcha

Necesitas Node 24 y una base de datos MongoDB.

```bash
npm install
cp .env.example .env     # rellena MONGODB_URI
npm run preparar         # crea los índices, una sola vez
npm run dev              # http://localhost:3000
```

Para entrar en el panel, pon tu correo en `CORREOS_PRUEBA`. Si no configuras el envío de correos, el enlace
de entrada aparece en la terminal.

| Orden | Qué hace |
|---|---|
| `npm run dev` | la app en local, con las vistas al día |
| `npm test` | prueba la API en una base de datos aparte, `curso1-pruebas`, que borra al terminar |
| `npm run build` | compila las vistas en `dist/` |
| `npm run moderar` | muestra los avisos de contenido; con `-- bloquear ID` se retira un blog |

## Cómo está organizada

```
api/index.js     la entrada en Vercel
servidor/        la API
  app.js           une las rutas y responde a los errores
  rutas/           publica.js (la API), panel.js (el panel) y tareas.js (la limpieza diaria)
  blogs.js         guardar y leer blogs
  seguridad.js     enlaces de entrada, sesiones y límites de uso
  correo.js        los correos que se envían
  limpieza.js      avisa de los blogs sin uso y los borra
  config.js        todos los ajustes
comun/           lo que comparten la API y las vistas
web/             las vistas: paginas/ y piezas/
scripts/         tareas que se lanzan a mano
pruebas/         las pruebas
```

## Cómo cuida los datos

- Se entra con un enlace que llega al correo. No hay contraseñas.
- De los enlaces y las sesiones solo se guarda su huella (SHA-256), nunca la clave.
- La API pública solo devuelve el contenido de los viajes. El id de un blog sirve para leer, no para escribir.
- Un blog sin cambios se borra a los 30 días, y 5 días antes se avisa por correo. Sin aviso no hay borrado.
- Cada alumno puede borrar su cuenta y todo su contenido desde el panel.

## Publicarla en Vercel

1. Importa el repositorio en Vercel. La configuración ya está en `vercel.json`.
2. Añade las variables de `.env.example` en el entorno de producción.
3. Permite el acceso desde cualquier dirección en MongoDB Atlas: las de Vercel cambian.
4. Conecta tu dominio.

El registro empieza cerrado. Para abrirlo hacen falta `REGISTRO_ABIERTO=si` y los cuatro datos del titular, que
aparecen en el aviso legal. Los textos legales son un punto de partida: revísalos con un profesional.
