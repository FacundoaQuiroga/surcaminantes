# SEO Sur Caminantes — V25

## Decisiones basadas en Search Console de Sierra Huacha
Captura compartida por el usuario, últimos 3 meses:
- «cómo llegar a futaleufu»: 203 impresiones, 0 clics
- «futaleufú como llegar»: 128 impresiones, 1 clic
- «futaleufu chile como llegar»: 86 impresiones, 0 clics
- «coyhaique a futaleufu»: 75 impresiones, 1 clic
- «puerto montt futaleufu»: 10 impresiones, 1 clic
No representan cifras de Sur Caminantes. Son una señal para priorizar temas, no garantía de posicionamiento.

## Implementado
- Nueva guía «Cómo llegar» con índice, seis entradas y navegación por anclas.
- Rutas Puerto Montt, Chaitén, Coyhaique, Argentina, bus y avión.
- Enlaces a información oficial para revisar condiciones variables.
- Enlaces a nuestros panoramas; sin promoción de servicios turísticos ajenos.
- Título/metadescripción ajustados y metadatos Open Graph por página.
- 404 real para URLs inexistentes (Nginx).
- Generación **opcional** de sitemap, robots con sitemap y canonicals solo al configurar un dominio real HTTPS.

## Local (sin URL pública)
```sh
docker rm -f sur-caminantes 2>/dev/null || true
docker build -t sur-caminantes:v25 -f docker/Dockerfile .
docker run -d --name sur-caminantes -p 8080:80 sur-caminantes:v25
```

## Al publicar en dominio propio
Solo cuando el DNS/SSL esté funcionando y el dominio confirmado:
```sh
docker build --build-arg SITE_URL=https://TU-DOMINIO-REAL.cl -t sur-caminantes:prod -f docker/Dockerfile .
```
Esto genera /sitemap.xml y canonicals de producción. Cambiar TU-DOMINIO-REAL.cl por el dominio real, sin duplicar https://.
Enviar `https://TU-DOMINIO-REAL.cl/sitemap.xml` en Search Console.

## Pendiente antes de publicar
- Confirmar dominio, WhatsApp comercial y disponibilidad de cada experiencia.
- Medir Core Web Vitals con PageSpeed Insights en URL pública.
- Verificar manualmente horarios de barcazas, buses, pasos y tramos viales antes de viajar.
- Para evaluación SEO: consultas e impresiones de Sur Caminantes después de indexación (puede tardar).
- Sustituir imágenes del hero de otras regiones por fotos locales si la licencia/procedencia no es clara.
