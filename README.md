# Sur Caminantes V27.3 — Nuxt SSR (Vue 3)

La compilación de V27.2 llegó hasta el servidor, pero falló durante `nuxt generate`:
`[unstorage] Invalid key: "/"` y `EEXIST ... /como-llegar-a-futaleufu.html`.

**Solución:** Docker ahora ejecuta `npm run build` y sirve el resultado con Node/Nitro en
vez de generar HTML estático con `nuxt generate`. Esto evita el proceso de prerenderizado que
falló, **manteniendo renderizado HTML en servidor**, Vue, rutas `.html`, CSS y scripts GSAP.

## Arrancar con Docker

```bash
docker build --no-cache -t sur-caminantes:v27-3 -f docker/Dockerfile .
# Solo tras compilar correctamente:
docker rm -f sur-caminantes 2>/dev/null || true
docker run -d --name sur-caminantes -p 8080:80 sur-caminantes:v27-3
curl -I http://localhost:8080/
```

Para desarrollar en VS Code:

```bash
npm install
npm run dev
```

Nuxt sirve HTTP en el puerto 80 **dentro del contenedor**, pero el sitio sigue en
http://localhost:8080 en el Mac.

## Estructura

- `app/pages`: inicio, cómo llegar, qué hacer, clima.
- `app/components/home`: secciones de inicio y animaciones.
- `app/components/guide`: guías y componentes reutilizables.
- `app/composables/useLegacyScripts.ts`: carga de animaciones del sitio V26.
- `public/legacy`: JS de GSAP, parallax y escenas de territorio.
- `public/styles`: CSS original, sin cambios de diseño.
- `public/assets`: imágenes y scripts originales.
- `reference/v26-html`: respaldo V26.

## SEO y publicación

El HTML ahora se renderiza en cada solicitud (SSR). Los títulos y metadescripciones
siguen en `useHead`. La generación antigua `seo/configure.sh` trabajaba sobre HTML
estático en Nginx y **no se ejecuta** en esta versión; sitemap y canónicas deben
configurarse cuando exista dominio de producción. No se publica una URL canónica
ficticia apuntando a localhost.

## Integridad y pruebas

Se conservan las URLs `/`, `/como-llegar-a-futaleufu.html`,
`/que-hacer-en-futaleufu.html` y `/clima-en-futaleufu.html`. Se conserva el diseño V26,
incluidas máscaras, imágenes y scripts de animación. En el entorno de preparación
no hay conexión a npm para compilar; la **construcción Docker es aún una prueba
pendiente**. Verificar home, navegación, WhatsApp y animaciones en el navegador.

**No eliminar V26 hasta verificar la V27.3.**


## Desarrollo en vivo en Docker Desktop (Mac)

En Terminal, desde la carpeta del proyecto:

```sh
docker run --rm -it --name sur-caminantes-dev -p 3000:3000 -e CHOKIDAR_USEPOLLING=true -e CHOKIDAR_INTERVAL=400 -v "$PWD:/app" -v sur-caminantes-node-modules:/app/node_modules -w /app node:22-alpine sh -c "npm install --no-audit --no-fund && npm run dev"
```

Editar en VS Code **esta misma carpeta**, guardar con Cmd+S y abrir http://localhost:3000 (no 8080).
# surcaminantes
