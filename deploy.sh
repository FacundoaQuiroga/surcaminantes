#!/usr/bin/env bash
set -Eeuo pipefail
cd "$(dirname "$0")"
[[ "$(pwd -P)" == /srv/apps/surcaminantes/source ]] || { echo "Run only from the Sur Caminantes VPS checkout"; exit 1; }
[[ "$(git branch --show-current)" == feat/marcha-blanca-dic-2026 ]] || exit 1
[[ -z "$(git status --porcelain)" ]] || { echo "Working tree must be clean"; exit 1; }
exec 9>../deploy.lock
flock -n 9 || { echo "Another deployment is running"; exit 1; }
tag=$(git rev-parse --short=12 HEAD)
old=$(docker inspect -f '{{.Config.Image}}' surcaminantes-web)
[[ "$old" =~ ^surcaminantes/frontend:([a-f0-9]+)$ ]] || exit 1
oldtag=${BASH_REMATCH[1]}
docker image inspect "$old" >/dev/null
[[ "$(docker inspect -f '{{.State.Health.Status}}' surcaminantes-web)" == healthy ]] || { echo "Current service is not healthy"; exit 1; }
compose() { SUR_IMAGE_TAG="$1" docker compose -p surcaminantes -f docker-compose.production.yml "${@:2}"; }
compose "$tag" config --quiet
# Build one service while the existing container continues serving traffic.
# Avoid building other services, pruning images or changing shared networks.
if ! docker image inspect "surcaminantes/frontend:$tag" >/dev/null 2>&1; then
  docker buildx build --platform linux/amd64 --load --progress=plain -f docker/Dockerfile -t "surcaminantes/frontend:$tag" .
fi
[[ "$(docker image inspect -f '{{.Os}}/{{.Architecture}}' "surcaminantes/frontend:$tag")" == linux/amd64 ]] || exit 1
# Record the actual previous compose configuration for rollback.
[[ -f ../docker-compose.production.yml ]] || exit 1
cp ../docker-compose.production.yml ../compose-rollback.yml
printf '%s\n' "$oldtag" > ../previous-image-tag
verify() {
  for route in / /que-hacer-en-futaleufu.html /como-llegar-a-futaleufu.html /clima-en-futaleufu.html /sitemap.xml /robots.txt; do
    [[ "$(curl -fsS --max-time 15 -o /dev/null -w '%{http_code}' "https://surcaminantes.cl$route")" == 200 ]] || return 1
  done
}
if compose "$tag" up -d --no-deps --no-build --pull never --wait --wait-timeout 120 web && verify; then
  cp docker-compose.production.yml ../docker-compose.production.yml
  printf 'SUR_IMAGE_TAG=%s\n' "$tag" > ../.env
  echo "Deployment verified: $tag"
else
  echo "Deployment failed; restoring $oldtag" >&2
  SUR_IMAGE_TAG="$oldtag" docker compose -p surcaminantes -f ../compose-rollback.yml up -d --no-deps --no-build --pull never --wait --wait-timeout 120 web
  verify || echo "Rollback needs manual verification" >&2
  exit 1
fi
