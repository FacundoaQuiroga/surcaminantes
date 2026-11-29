# Sur Caminantes V25 — SEO centrado en «Cómo llegar a Futaleufú»

Portada, animaciones de scroll y Territorio conservados de V24. Se amplió la guía de rutas y se preparó SEO técnico opcional para dominio público.

Consulta [README-SEO.md](README-SEO.md) para cambios, comandos y próximos pasos.

# Sur Caminantes V17 — corrección visual

Esta versión parte de la V14 funcional y revierte las capas de estilo conflictivas de V15–V16.

- Nueva portada fotográfica a pantalla completa con marca SUR CAMINANTES grande.
- Secciones informativas claras (crema, marrón y naranja Deep Flame), con secciones inmersivas oscuras solo sobre fotografía.
- Mantiene animaciones, filtros, navegación, fotografías locales y guías SEO.
- Clima incluye ejemplo visual de equipo y vestimenta.

## Docker

```sh
docker rm -f sur-caminantes 2>/dev/null || true
docker build -t sur-caminantes:v17 -f docker/Dockerfile .
docker run -d --name sur-caminantes -p 8080:80 sur-caminantes:v17
```

WhatsApp: configure el número en `assets/js/site-config.js`.


## V18 · Correcciones específicas
- Corregida animación del titular CAMINANTES al desplazarse: desplazamiento y desvanecimiento.
- Fondos de arena y crema de la paleta Deep Flame para evitar superficies blancas.
- Tarjetas de experiencias con títulos claros y acentos naranja brillante.
- Conservadas las guías SEO y el resto de interacciones de V17.


## V19: portada recortada y contraste
- Fotografía original de Futaleufú de Sur Caminantes: `assets/images/user/mountain-walkers.webp`.
- Capa de montaña en WebP transparente: `assets/images/user/mountain-foreground.webp`. El texto se compone entre un fondo cielo y el relieve real recortado de la fotografía para quedar detrás del cerro al desplazarse.
- El scroll de portada usa una animación contenida que no se superpone con las secciones siguientes.
- Franja de palabras: texto marrón y naranja fuerte sobre arena, con contraste alto.
- Las páginas SEO y el contenido de experiencias se conservan.


## V21 — Corrección del desplazamiento
- Desactivado Lenis para evitar saltos de scroll.
- Eliminado el pinning de la portada y de la sección Territorio; se conservan apariciones y transiciones sin alterar la altura del documento.
- Eliminados los refresh asíncronos de ScrollTrigger al descargar imágenes o filtrar rutas.
- Texto introductorio visible desde el primer momento.
- Portada con fotografía propia incorporada localmente, sin dependencia de Unsplash en tiempo de ejecución.


## V23 — portada con profundidad real
- Mantiene la versión estable V21 sin ScrollTrigger pin ni Lenis.
- Fotografía ilustrativa de Pexels (Anastasia Haritonov): https://www.pexels.com/photo/solitary-cabin-in-misty-mountain-landscape-30110117/ (no corresponde a un lugar específico de Futaleufú).
- Recorte real transparente del perfil de árboles incluido en assets/images/user/hero-forest-foreground.webp, generado a partir de la fotografía.
- Sección hero 175svh con escenario sticky nativo de 100svh y progresión CSS por scroll, sin cambios de altura asíncronos.
- Título se mueve ~330px entre el fondo y árboles. Se mantiene la versión de movimiento reducido.
- Corrige contraste de Vívelo tú / Las fotos / nosotros.


## V24: Corrección del capítulo Territorio
- Tres escenas de bosque, río y miradores ahora ocupan etapas claras en una sección sticky nativa.
- Se elimina el scrub con ScrollTrigger que hacía aparecer textos y fondos superpuestos.
- Se reduce el espacio posterior a la galería de fotos.
- Se conserva íntegra la portada V23 y sus efectos por capas.


## Desarrollo en vivo en Docker Desktop (Mac)

En Terminal, desde la carpeta del proyecto:

```sh
docker run --rm -it --name sur-caminantes-dev -p 3000:3000 -e CHOKIDAR_USEPOLLING=true -e CHOKIDAR_INTERVAL=400 -v "$PWD:/app" -v sur-caminantes-node-modules:/app/node_modules -w /app node:22-alpine sh -c "npm install --no-audit --no-fund && npm run dev"
```

Editar en VS Code **esta misma carpeta**, guardar con Cmd+S y abrir http://localhost:3000 (no 8080).
