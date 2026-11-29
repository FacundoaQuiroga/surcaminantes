# Desarrollo en vivo (Docker Desktop + macOS)

La web de producción en `localhost:8080` se compila como imagen y **no** se actualiza automáticamente.

## Iniciar desarrollo

Abrir **esta carpeta** en VS Code (la misma carpeta que contiene `compose.dev.yaml`).
En Terminal:

```bash
cd ~/Downloads/sur-caminantes-web-v27-4-vue
docker rm -f sur-caminantes-dev 2>/dev/null || true
docker compose -f compose.dev.yaml up
```

Abrir **http://localhost:3000**. Dejar la Terminal abierta. Este archivo monta la carpeta de trabajo en `/app` y configura el polling para Docker Desktop en macOS.

## Verificar los cambios

1. Editar texto visible en `app/components/home/Home01Hero.vue` y guardar.
2. Firefox debería **recargar automáticamente** la página completa.
3. Probar también cambios en `public/styles/index.css` y `public/legacy/index-01.js`.

Se usa recarga completa deliberadamente: los scripts originales enlazan animaciones GSAP y eventos al DOM. El reemplazo parcial de componentes Vue no reinicializa esos manejadores de forma segura. Se conservan las animaciones originales.

Para comprobar que el contenedor usa **la carpeta correcta**:

```bash
docker inspect sur-caminantes-dev --format '{{range .Mounts}}{{println .Source "->" .Destination}}{{end}}'
docker exec sur-caminantes-dev sh -c 'grep -n "legacy-live-reload" /app/nuxt.config.ts'
```

Si se editan archivos en una carpeta distinta de la mostrada por `docker inspect`, no se reflejarán los cambios. No abrir el puerto 8080 para estas pruebas.

## Detener desarrollo

En la Terminal donde corre Compose, presionar `Ctrl+C`; después:

```bash
docker compose -f compose.dev.yaml down
```

La versión de producción y su imagen Docker no se modifican.

> Esta configuración necesita validación final de Firefox/Docker Desktop en el Mac. La compilación de producción no utiliza el plugin de recarga (solo se activa con Vite `serve`).
