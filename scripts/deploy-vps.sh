#!/usr/bin/env bash
set -euo pipefail
umask 027
export PATH=/opt/magie-node/bin:/usr/local/bin:/usr/bin:/bin

base=/srv/magie
checkout="$base/app"
current="$base/current"
media="$base/data/media"
releases="$base/releases"
designs="$media/design-releases"
domain=magiereinigungenservice.ch
revision="${SSH_ORIGINAL_COMMAND:-}"

if [[ ! "$revision" =~ ^[0-9a-f]{40}$ ]]; then
  echo 'Se requiere el SHA completo de un commit de main.' >&2
  exit 2
fi

exec 9>"$base/.deploy.lock"
flock -x 9

export GIT_SSH_COMMAND="ssh -i $HOME/.ssh/magie-github-deploy -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes"
git -C "$checkout" fetch origin refs/heads/main
if [[ "$(git -C "$checkout" rev-parse FETCH_HEAD)" != "$revision" ]]; then
  echo 'main avanzó. Se omite esta ejecución; el siguiente push desplegará el commit más reciente.'
  exit 0
fi
if [[ -f "$current/.magie-revision" ]] && [[ "$(<"$current/.magie-revision")" == "$revision" ]]; then
  echo "Ya está publicado $revision."
  exit 0
fi

[[ -L "$current" && -f "$checkout/.env.local" ]]
release="$(mktemp -d "$releases/$revision.XXXXXX")"
design="$designs/${release##*/}"
next_link="$base/.current-${release##*/}"
stopped=0
migration_started=0
switched=0

cleanup() {
  local status=$?
  if (( status != 0 && stopped && !migration_started )); then
    sudo -n systemctl start magie || true
  fi
  if (( status != 0 && migration_started && !switched )); then
    echo 'El despliegue se detuvo después de iniciar las migraciones. Revisa el respaldo y el registro antes de arrancar la versión anterior.' >&2
  fi
  if (( !switched )); then
    rm -f -- "$next_link"
    rm -rf -- "$release" "$design"
  fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

echo "Preparando $revision"
chmod 0755 "$release"
mkdir -m 0755 "$design"
git -C "$checkout" archive "$revision" -- . \
  ':(exclude)catalog-media' ':(exclude)projects-media' ':(exclude)public/videos' |
  tar -xf - -C "$release"

for asset in images icons mascot-magie.gif mascot-magie.png; do
  if [[ -e "$release/public/$asset" ]]; then
    mv -- "$release/public/$asset" "$design/"
  fi
done
find "$design" -type d -exec chmod 0755 {} +
find "$design" -type f -exec chmod 0644 {} +
ln -s "$design" "$release/.magie-public"
ln -s "$checkout/.env.local" "$release/.env.local"
printf '%s\n' "$revision" > "$release/.magie-revision"

cd "$release"
npm ci
npm run typecheck
npm run build
ln -s "$release" "$next_link"

echo 'Respaldando PostgreSQL antes de aplicar migraciones.'
backup="$(mktemp "$base/backups/predeploy-$revision.XXXXXX")"
sudo -n systemctl stop magie
stopped=1
if ! sudo -n docker compose -f "$checkout/compose.yaml" --project-directory "$checkout" --env-file "$checkout/.env.local" \
  exec -T postgres pg_dump -U magie -d magie_facility -Fc --no-owner --no-privileges > "$backup"; then
  rm -f -- "$backup"
  echo 'No se pudo respaldar PostgreSQL.' >&2
  exit 1
fi
echo "Respaldo disponible en $backup"

migration_started=1
npm run payload -- migrate
mv -Tf -- "$next_link" "$current"
switched=1
sudo -n systemctl start magie

for attempt in {1..15}; do
  if [[ "$(curl -sS -o /dev/null -w '%{http_code}' --max-time 4 "https://$domain/es")" == 200 ]] &&
     [[ "$(curl -sS -o /dev/null -w '%{http_code}' --max-time 4 "https://$domain/admin/login")" == 200 ]]; then
    echo "Despliegue verificado: $revision"
    exit 0
  fi
  sleep 2
done

echo "Se activó $revision, pero fallaron las comprobaciones HTTP. Revisa journalctl -u magie." >&2
exit 1
