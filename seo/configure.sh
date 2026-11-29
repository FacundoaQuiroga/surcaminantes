#!/bin/sh
set -eu
ROOT=/usr/share/nginx/html
SITE_URL="${SITE_URL:-}"
if [ -z "$SITE_URL" ]; then
  echo "SITE_URL sin definir: no se publica sitemap ni URL canonica ficticia."
  exit 0
fi
case "$SITE_URL" in
  https://*) ;;
  *) echo "ERROR: SITE_URL debe ser una URL https:// real" >&2; exit 1;;
esac
SITE_URL="${SITE_URL%/}"
if ! printf '%s' "$SITE_URL" | grep -Eq '^https://[A-Za-z0-9.-]+(:[0-9]+)?$'; then echo "ERROR: SITE_URL debe ser un dominio HTTPS válido, sin rutas" >&2; exit 1; fi
cat > "$ROOT/sitemap.xml" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>$SITE_URL/</loc></url>
<url><loc>$SITE_URL/como-llegar-a-futaleufu.html</loc></url>
<url><loc>$SITE_URL/que-hacer-en-futaleufu.html</loc></url>
<url><loc>$SITE_URL/clima-en-futaleufu.html</loc></url>
</urlset>
EOF
printf 'User-agent: *\nAllow: /\nSitemap: %s/sitemap.xml\n' "$SITE_URL" > "$ROOT/robots.txt"
for filename in index.html como-llegar-a-futaleufu.html que-hacer-en-futaleufu.html clima-en-futaleufu.html; do
  if [ "$filename" = index.html ]; then
    url="$SITE_URL/"; image="assets/images/user/mountain-walkers.webp"
  else
    url="$SITE_URL/$filename"
    case "$filename" in
      como-llegar-a-futaleufu.html) image="assets/images/user/hillside-photo.webp" ;;
      que-hacer-en-futaleufu.html) image="assets/images/user/forest-path.webp" ;;
      clima-en-futaleufu.html) image="assets/images/user/gear-flatlay.webp" ;;
    esac
  fi
  # HTMLs do not contain raw </head> inside scripts; inject before first closing head.
  sed -i "s@</head>@<link rel=\"canonical\" href=\"$url\"><meta property=\"og:url\" content=\"$url\"><meta property=\"og:image\" content=\"$SITE_URL/$image\"><meta name=\"twitter:image\" content=\"$SITE_URL/$image\"></head>@" "$ROOT/$filename"
done
printf 'SEO site URL configured: %s\n' "$SITE_URL"
