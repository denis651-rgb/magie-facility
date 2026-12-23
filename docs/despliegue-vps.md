# Despliegue de MAGIE en el VPS de Infomaniak

**Estado verificado el 18 de diciembre de 2026:** [MAGIE](https://magiereinigungenservice.ch) y su [panel](https://magiereinigungenservice.ch/admin) están publicados en el VPS de Infomaniak (IPv4 `200.234.80.92`). La primera ejecución automática desde `main` terminó correctamente. Las secciones 1 a 11 describen la instalación inicial y la gestión de medios. Las secciones 12 a 14 documentan la configuración final del correo, GitHub Actions y la operación del sitio.

Esta guía instala Next.js y Payload en Ubuntu 24.04, PostgreSQL 17 en Docker y Caddy para HTTPS. Usa el VPS contratado de **4 vCPU, 4 GB de RAM y 80 GB**. La recomendación anterior de 8 GB sigue siendo una referencia si la compilación o el procesamiento de imágenes se quedan sin memoria.

La primera publicación parte de una **base nueva con la biblioteca de Payload vacía**. Se cargan textos, estructura editorial en español, alemán, francés e italiano y datos públicos de contacto. Las fotos y los videos editoriales se suben después desde Payload. Los iconos, recursos de diseño e imágenes de respaldo viven fuera de la base, en la raíz multimedia externa, y conservan las URLs del frontend.

## 1. Entrar al VPS desde Windows

Una vez aprobada la verificación del titular, abre el VPS en el Manager y copia su IPv4 pública. En PowerShell de tu PC:

```powershell
ssh -i "$env:USERPROFILE\.ssh\magie-vps" ubuntu@IP_DEL_VPS
```

Si aún no tienes esa clave, créala con `ssh-keygen -t ed25519 -f "$env:USERPROFILE\.ssh\magie-vps"`. El titular debe instalar el contenido de `magie-vps.pub` en el VPS al configurarlo o añadirlo al archivo `~/.ssh/authorized_keys` del usuario `ubuntu` desde una sesión existente. Conserva la clave privada en tu PC. En la primera conexión compara la huella que muestra SSH con la del servidor desde la consola del Manager. [Guía SSH de Infomaniak](https://www.infomaniak.com/en/support/faq/1973/connect-via-ssh-first-connection-to-cloud-vps-vps-lite-linux)

Ya dentro del VPS:

```bash
whoami
sudo -v
free -h
df -h /
uname -m
```

En el firewall de Infomaniak permite TCP 22 para el acceso SSH y TCP 80 y 443 para Caddy. El despliegue automático también utiliza SSH por el puerto 22 con una clave exclusiva restringida al script de despliegue. Si restringes el puerto por origen, contempla el acceso de los ejecutores de GitHub y comprueba una segunda conexión antes de cerrar la primera. PostgreSQL queda en la interfaz local y Next.js escucha en `127.0.0.1:3000`.

## 2. Instalar las herramientas

Ejecuta en Ubuntu:

```bash
sudo apt update
sudo apt upgrade
sudo apt install git curl ca-certificates openssl
```

Instala Docker Engine y Compose desde el repositorio oficial para Ubuntu 24.04 (noble):

```bash
sudo apt install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
sudo tee /etc/apt/sources.list.d/docker.sources >/dev/null <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: noble
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

Instala Caddy desde su paquete oficial:

```bash
sudo apt install -y debian-keyring debian-archive-keyring curl gpg
curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key \
  | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt \
  | sudo tee /etc/apt/sources.list.d/caddy-stable.list >/dev/null
sudo chmod a+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg
sudo chmod a+r /etc/apt/sources.list.d/caddy-stable.list
sudo apt update
sudo apt install -y caddy
systemctl is-active caddy
```

Comprueba:

```bash
sudo systemctl enable --now docker
sudo docker version
sudo docker compose version
caddy version
```

[Instalación oficial de Docker](https://docs.docker.com/engine/install/ubuntu/) · [Instalación oficial de Caddy](https://caddyserver.com/docs/install#debian-ubuntu-raspbian)

## 3. Darle acceso a GitHub y descargar main

Tu GitHub personal y la cuenta de la empresa en Infomaniak pueden ser distintos. Crea una clave independiente **dentro del VPS**, como el usuario `ubuntu`:

```bash
mkdir -p ~/.ssh
chmod 700 ~/.ssh
ssh-keygen -t ed25519 -f ~/.ssh/magie-github -C "magie-vps"
cat ~/.ssh/magie-github.pub
```

En el repositorio de GitHub abre **Settings → Deploy keys → Add deploy key**, pega la clave pública y deja **Allow write access** desmarcado. Compara la huella de GitHub en la primera conexión. [Claves de despliegue](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys) · [Huellas SSH de GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints)

Prepara un checkout parcial de `main`. Se excluyen los archivos de intercambio del catálogo y los trabajos, además de las imágenes, iconos, mascota y videos estáticos. Caddy leerá los recursos públicos desde un directorio externo al checkout.

```bash
sudo install -d -o ubuntu -g ubuntu -m 0750 /srv/magie /srv/magie/data
sudo install -d -o ubuntu -g ubuntu -m 0750 /srv/magie/data/media /srv/magie/backups
sudo install -d -o ubuntu -g ubuntu -m 0750 /srv/magie/data/media/payload
sudo install -d -o ubuntu -g caddy -m 2750 /srv/magie/data/media/public

git -c core.sshCommand="ssh -i $HOME/.ssh/magie-github -o IdentitiesOnly=yes" \
  clone --branch main --single-branch --filter=blob:none --no-checkout \
  git@github.com:magieservice9/magie-facility.git /srv/magie/app

cd /srv/magie/app
git config core.sshCommand "ssh -i $HOME/.ssh/magie-github -o IdentitiesOnly=yes"
git sparse-checkout set --no-cone --stdin <<'PATTERNS'
/*
!/catalog-media/
!/projects-media/
!/public/icons/
!/public/images/
!/public/videos/
!/public/mascot-magie.gif
!/public/mascot-magie.png
PATTERNS
git checkout main
git rev-parse HEAD
```

Revisa que estén `catalog-text.json`, `projects-text.json` y `page-structures/`, y registra el commit desplegado. El banner de Inicio tiene un MP4 de respaldo definido en el código. Con ese archivo excluido, comprueba que se vea bien el fondo del banner. Si el navegador solicita el MP4 y devuelve 404, la solución definitiva para una portada sin video es que el componente omita el reproductor cuando no haya un video seleccionado. El paso de importación sí permite dejar «Sobre nosotros» en modo imagen.

## 4. Instalar Node.js y preparar el entorno

Consulta primero la versión que pide el commit descargado:

```bash
cd /srv/magie/app
grep -A3 '"engines"' package.json
```

Se instaló Node.js `v24.24.0` en el VPS AMD64. Comprueba que la versión elegida cumpla `engines` en el commit que se vaya a desplegar. Para reproducir la primera instalación:

```bash
(
  set -euo pipefail
  workdir="$(mktemp -d)"
  cd "$workdir"
  version=v24.24.0
  archive="node-$version-linux-x64.tar.xz"
  curl -fsSLO "https://nodejs.org/dist/$version/$archive"
  curl -fsSLO "https://nodejs.org/dist/$version/SHASUMS256.txt"
  awk -v file="$archive" '$2 == file { print }' SHASUMS256.txt | sha256sum -c -
  sudo install -d /opt/magie-node
  sudo tar -xJf "$archive" --strip-components=1 -C /opt/magie-node
)
```

La unidad del paso 8 y el script de Actions usan la misma ruta. [Descargas oficiales de Node.js](https://nodejs.org/en/download/archive)

```bash
export PATH="/opt/magie-node/bin:$PATH"
node --version
npm --version
cd /srv/magie/app
umask 077
cp -n .env.example .env.local
chmod 600 .env.local
openssl rand -hex 32
openssl rand -hex 32
nano .env.local
```

El primer valor generado va en `POSTGRES_PASSWORD` y en la contraseña de `DATABASE_URL`. El segundo va en `PAYLOAD_SECRET`. Completa el archivo sin publicar esos valores en GitHub ni compartirlos por chat:

```dotenv
NEXT_PUBLIC_SERVER_URL=https://magiereinigungenservice.ch
POSTGRES_PASSWORD=PRIMER_VALOR
POSTGRES_PORT=5433
DATABASE_URL=postgresql://magie:PRIMER_VALOR@127.0.0.1:5433/magie_facility
PAYLOAD_SECRET=SEGUNDO_VALOR
MEDIA_STORAGE_PATH=/srv/magie/data/media/payload
NEXT_PUBLIC_WHATSAPP_NUMBER=
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM_ADDRESS=
```

Usa una cuenta remitente autorizada para SMTP y su credencial de aplicación si el proveedor la requiere. Introduce la URL final antes de compilar, ya que las variables públicas pueden quedar incorporadas en la compilación. Conserva una copia cifrada de la configuración fuera del VPS.

## 5. Arrancar PostgreSQL y preparar los textos

```bash
cd /srv/magie/app
sudo docker compose --env-file .env.local up -d --wait
sudo docker compose --env-file .env.local ps
db_id="$(sudo docker compose --env-file .env.local ps -q postgres)"
sudo docker update --restart unless-stopped "$db_id"
sudo docker compose --env-file .env.local exec -T postgres \
  sh -c 'PGPASSWORD="$POSTGRES_PASSWORD" psql -h 127.0.0.1 -U magie -d magie_facility -v ON_ERROR_STOP=1 -c "SELECT current_database(), current_user;"'
npm ci
```

Compose mantiene la base en un volumen persistente. Si alguna actualización recrea el contenedor, vuelve a aplicar la política de reinicio. Conserva el volumen al actualizar PostgreSQL.

Usa los JSON de `main` si contienen el texto definitivo. Si los cambios más recientes están en el administrador local o en Amplify, primero prepara un paquete desde la base que realmente tenga el contenido aprobado. Por ejemplo, desde el checkout local conectado a esa base:

```powershell
npm.cmd run team:export
```

Pasa al VPS solo `catalog-text.json`, `projects-text.json` y los JSON correspondientes de `page-structures/`, por SSH o con un commit revisado. Un export local refleja la base local. Si el contenido más reciente existe solo en Amplify, exporta desde un entorno autorizado que efectivamente lea esa base o desde una copia temporal restaurada en local. El export de páginas puede leer la última versión de cada página, incluidos borradores, por lo que hay que revisar el paquete antes de importarlo. Los importadores no trasladan cuentas de administrador, solicitudes ni archivos de la biblioteca.

**Antes de importar**, revisa en los JSON de páginas los enlaces directos a videos y los bloques con medios. El exportador de páginas puede conservar `bannerVideoUrl` aunque el catálogo y los trabajos estén en modo texto. Para «Sobre nosotros», cambia `bannerMedia` a `image` y `bannerVideoUrl` a una cadena vacía en el bloque de portada que los contiene. Retira enlaces de video que no quieras publicar y conserva los enlaces de navegación y contacto. Si trabajas sobre una copia local para despliegue, revisa los cambios antes de subirla.

## 6. Importar el contenido y compilar

Usa la base nueva del VPS y el paquete de texto. Evita restaurar un volcado completo de local o Amplify o ejecutar las importaciones de catálogo o trabajos en modo multimedia. Eso restauraría registros o relaciones de archivos antiguos. Antes de publicar, comprueba que **Medios** y la biblioteca de videos de Inicio estén vacías y revisa páginas, servicios, categorías y trabajos en los cuatro idiomas. Los usuarios se crean en producción. Revisa desde el panel cualquier configuración global que no forme parte del paquete editorial.

```bash
cd /srv/magie/app
export PATH="/opt/magie-node/bin:$PATH"
npm run team:import
npm run payload -- migrate:status
npm run build
```

`team:import` aplica las migraciones, importa el catálogo y los trabajos en modo texto, importa las páginas y los datos públicos de contacto, enlaza el menú y genera el mapa de componentes del administrador. Usa este flujo sobre la base nueva del VPS. Para despliegues posteriores, ábrelo únicamente cuando haya un paquete editorial revisado que realmente quieras aplicar. Las ediciones hechas en producción viven en PostgreSQL y una importación puede sobrescribir textos.

En la primera instalación, se importaron 3 categorías, 14 servicios y 5 trabajos. La importación de páginas se detuvo al validar un enlace de video de «Sobre nosotros». Corregimos el JSON de esa página y retomamos desde la importación de páginas:

```bash
cd /srv/magie/app
export PATH="/opt/magie-node/bin:$PATH"
node --input-type=commonjs <<'NODE'
const fs = require('node:fs')
const file = 'page-structures/sobre-nosotros.json'
const data = JSON.parse(fs.readFileSync(file, 'utf8'))
const about = data.translations.es.editorial.about
about.bannerMedia = 'image'
about.bannerVideoUrl = ''
fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n')
NODE

npm run pages:import &&
npm run contact:import &&
npm run payload -- run scripts/link-imported-pages.ts &&
npm run generate:importmap &&
npm run build
```

El cambio del JSON de instalación pudo quedar en el checkout original. El script de despliegue automático exporta directamente un commit de Git, por lo que no depende de los cambios locales de ese checkout.

Si el compilador se queda sin memoria, revisa `free -h` y `journalctl -k` en busca de un proceso terminado por falta de memoria. Compila en un entorno Linux compatible con más memoria o aumenta el margen del VPS antes de reintentar.

## 7. Comprobar la aplicación antes de apuntar el dominio

Ejecuta temporalmente en el VPS:

```bash
cd /srv/magie/app
export PATH="/opt/magie-node/bin:$PATH"
npm run start -- --hostname 127.0.0.1 --port 3000
```

Desde otra PowerShell en tu PC, abre un túnel:

```powershell
ssh -i "$env:USERPROFILE\.ssh\magie-vps" -L 3300:127.0.0.1:3000 ubuntu@IP_DEL_VPS
```

Abre [la vista local del túnel](http://127.0.0.1:3300) y comprueba que la aplicación responde y aparecen los textos. Los enlaces absolutos pueden usar el dominio de producción. El túnel directo al puerto 3000 comprueba Next.js. Las imágenes estáticas externas se comprueban a través de Caddy tras configurar el proxy. Prueba el inicio de sesión y la recuperación después de activar HTTPS. Al terminar, detén el proceso temporal con **Ctrl+C** en la sesión donde ejecutaste `npm run start`.

## 8. Dejar la aplicación como servicio

Crea `/etc/systemd/system/magie.service` con `sudoedit /etc/systemd/system/magie.service`:

```ini
[Unit]
Description=MAGIE Next.js y Payload
After=network-online.target docker.service
Wants=network-online.target
Requires=docker.service

[Service]
Type=simple
User=ubuntu
Group=ubuntu
WorkingDirectory=/srv/magie/app
Environment=PATH=/opt/magie-node/bin:/usr/local/bin:/usr/bin:/bin
Environment=NODE_ENV=production
ExecStart=/opt/magie-node/bin/npm run start -- --hostname 127.0.0.1 --port 3000
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Next.js lee `.env.local` desde el directorio de trabajo. Activa el servicio:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now magie
sudo systemctl status magie --no-pager
curl -I http://127.0.0.1:3000/
sudo journalctl -u magie -n 80 --no-pager
```

## 9. Activar el dominio y HTTPS

En el Manager de Infomaniak, abre **Dominios → magiereinigungenservice.ch → Zona DNS**. El registro A del dominio raíz quedó configurado a `200.234.80.92`. Se retiró el AAAA del alojamiento anterior (`2001:1600:0:aaaa::2:a`), que hacía que la validación de certificados llegara al servidor equivocado. Conserva los registros de correo y los de otros servicios. La configuración de producción verificada usa el dominio raíz por IPv4. Si después publicas también `www`, añade su DNS y un bloque HTTPS correspondiente en Caddy. [Guía de DNS de Infomaniak](https://www.infomaniak.com/en/support/faq/2088/dns-zone-domain-name-add-or-modify-an-a-or-aaaa-record-to-point-to-an-ip-address)

Antes de activar el dominio, copia los recursos públicos de la revisión aprobada desde tu PC. Desde la raíz del proyecto en PowerShell, empaqueta las carpetas de diseño y la mascota. En este primer despliegue, los videos estáticos y las exportaciones multimedia de catálogo y trabajos quedan fuera del paquete. Las imágenes de respaldo del diseño sí se incluyen para conservar las rutas que usan las páginas.

```powershell
$magieStaticArchive = Join-Path $env:TEMP 'magie-public.tar.gz'
git archive --format=tar.gz -o $magieStaticArchive '11be1ed:public' icons images mascot-magie.gif mascot-magie.png
if ($LASTEXITCODE -ne 0) { throw 'No se pudo preparar el paquete de recursos públicos.' }
Copy-Item $magieStaticArchive "$env:USERPROFILE\magie-public.tar.gz"
```

El commit `11be1ed` fue el de la instalación inicial. Si preparas otra revisión, sustituye el SHA por el que corresponda. El scp de Windows rechazó la clave inicial del VPS por sus permisos. Se completó la copia desde la pestaña **local** de MobaXterm, donde el prompt muestra `/home/mobaxterm`:

```bash
scp -i '/drives/c/Users/hp/OneDrive/Desktop/vps.txt' '/drives/c/Users/hp/magie-public.tar.gz' ubuntu@200.234.80.92:/home/ubuntu/magie-public.tar.gz
```

En la sesión SSH de Ubuntu, comprueba:

```bash
ls -lh ~/magie-public.tar.gz
tar -tzf ~/magie-public.tar.gz | head -15
```

En el VPS, instala los recursos en la raíz multimedia externa. El usuario de Caddy necesita permiso para atravesar los directorios padre. El almacén de Payload queda accesible solo para la aplicación.

```bash
sudo chgrp caddy /srv/magie /srv/magie/data /srv/magie/data/media
sudo chmod g+x /srv/magie /srv/magie/data /srv/magie/data/media
tar -xzf ~/magie-public.tar.gz -C /srv/magie/data/media/public
sudo chgrp -R caddy /srv/magie/data/media/public
sudo find /srv/magie/data/media/public -type d -exec chmod 2750 {} +
sudo find /srv/magie/data/media/public -type f -exec chmod 0640 {} +
sudo -u caddy test -r /srv/magie/data/media/public/images/magie-login-waves.webp
```

En `/etc/caddy/Caddyfile`:

```caddyfile
magiereinigungenservice.ch {
    @publicMedia path /images/* /icons/* /videos/* /mascot-magie.gif /mascot-magie.png
    handle @publicMedia {
        root * /srv/magie/data/media/public
        file_server
    }

    handle {
        reverse_proxy 127.0.0.1:3000
    }
}

www.magiereinigungenservice.ch {
    redir https://magiereinigungenservice.ch{uri} permanent
}
```

Quita el bloque `www` si no publicaste su DNS. Valida y recarga:

```bash
sudo caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
sudo systemctl reload caddy
sudo journalctl -u caddy -n 80 --no-pager
curl -I https://magiereinigungenservice.ch/
```

Caddy obtiene el certificado cuando el DNS apunta al VPS y los puertos 80 y 443 son accesibles. Conserva Amplify disponible durante la comprobación. [HTTPS automático de Caddy](https://caddyserver.com/docs/automatic-https)

En la puesta en marcha, HTTP respondía con 308, pero HTTPS daba un error TLS porque todavía no se había emitido el certificado. Si ocurre de nuevo, revisa:

```bash
sudo ss -ltnp '( sport = :80 or sport = :443 )'
sudo journalctl -u caddy -n 100 --no-pager
sudo ufw status
```

Un mensaje que mencione el alojamiento anterior por IPv6 indica que debe comprobarse el AAAA. Un mensaje `200.234.80.92: Timeout during connect` durante la validación de Let's Encrypt indica que hay que revisar los puertos de entrada 80 y 443 en **VPS → Firewall** del Manager. En este VPS se añadieron dos reglas TCP de entrada, origen Todas, para 80 y 443, conservando SSH y las demás reglas. [Firewall de Infomaniak](https://www.infomaniak.com/en/support/faq/2822/vps-cloud-vps-lite-allow-incoming-and-outgoing-ports-in-the-firewall)

Desde Windows PowerShell se verificó:

```powershell
Resolve-DnsName magiereinigungenservice.ch -Type A -Server 1.1.1.1
Resolve-DnsName magiereinigungenservice.ch -Type AAAA -Server 1.1.1.1
Test-NetConnection magiereinigungenservice.ch -Port 80
Test-NetConnection magiereinigungenservice.ch -Port 443
```

La consulta A devolvió la IP del VPS, la consulta AAAA no devolvió una IPv6 y ambos puertos indicaron `TcpTestSucceeded : True`. Caddy obtuvo el certificado después de reintentar la emisión. Se confirmó HTTP 200 por HTTPS con la verificación normal del certificado.

**Configuración final tras activar Actions:** la raíz de diseño de Caddy apunta a `/srv/magie/current/.magie-public`. Consulta la sección 13.4 para ver el archivo activo.

## 10. Administrar el sitio y los medios desde Payload

Entra a [MAGIE Admin](https://magiereinigungenservice.ch/admin). Si la base es nueva, crea la primera cuenta de administración desde el formulario inicial. Hazlo en cuanto HTTPS esté disponible. Crea una cuenta individual para cada colaborador y asigna los permisos necesarios.

| Qué vas a cambiar | Dónde hacerlo |
| --- | --- |
| Logotipo y datos de empresa | **Datos de la empresa**. Sube el logo, guarda y comprueba cabecera, pestaña y acceso de administración. |
| Icono alternativo de la pestaña, tipografía y textos | Revisa el **Ícono del sitio** en Configuración del sitio si necesitas el icono alternativo. Ajusta la tipografía en el editor visual. Edita y publica los textos en los cuatro idiomas desde Páginas, Servicios o Trabajos. |
| Fotos de portadas y fotos de categoría o servicio | Selecciona o sube el archivo desde el editor de la página, categoría o servicio. Comprueba el recorte en escritorio y móvil. |
| Fotos de trabajos | Abre el trabajo, añade las fotos en su galería, ordénalas y guarda. |
| Videos de portada y trabajos | Déjalos sin configurar en el primer despliegue. Si después se aprueban, usa **Cambiar video de portada** para Inicio, el tipo de portada de «Sobre nosotros», o **Videos y enlaces** dentro de un trabajo, según corresponda. |

Para la biblioteca, comprueba primero que `MEDIA_STORAGE_PATH=/srv/magie/data/media/payload` esté en `.env.local`. Sube una primera foto desde el panel y comprueba que aparece en **Medios**. Al asignarla y guardar, Payload crea la entrada del archivo en la subcarpeta correspondiente:

```text
payload/
├── inicio/
│   ├── portada/
│   └── comparativas/<ID>/
├── servicios/
│   ├── portada/
│   ├── presentacion/
│   ├── categorias/<ID>/
│   └── fichas/<ID>/
├── nuestra-empresa/
│   ├── portada/
│   └── presentacion/
├── trabajos/
│   ├── portada/
│   └── <ID>/galeria/
├── por-que-elegirnos/banner/
├── contacto/
└── marca/
    ├── logotipo/
    └── favicon/
```

Las subcarpetas se crean cuando se asigna el primer archivo. Las fichas y comparativas usan IDs estables. Si una foto se usa en varios lugares, las entradas son enlaces físicos al mismo archivo y no duplican sus datos. Payload conserva la ubicación principal de las subidas y sus URLs. Los videos locales de Inicio se guardan en `payload/home-videos/` y, cuando se asignan, también aparecen en `payload/inicio/portada/`. Los enlaces externos de video, incluidos los asignados en «Nuestra empresa» y en los trabajos, se guardan como enlaces sin descargar archivos. Los recursos de diseño de Caddy se gestionan en `media/public/`.

Para administrar las fotos:

1. Sube desde el administrador los originales aprobados. La colección admite JPEG, PNG, WebP y AVIF. Usa nombres descriptivos y tamaños adecuados al espacio donde se verá cada imagen. WebP suele servir para fotografías y PNG para recursos que requieran esa transparencia o formato.
2. Escribe un texto alternativo útil para imágenes informativas. Usa el editor de enfoque de Payload para mantener visible la zona importante al recortar; comprueba los idiomas y ambos tamaños de pantalla donde corresponda.
3. Reutiliza un archivo de la biblioteca cuando lo compartan varias secciones. Para cambiar una imagen en una sola sección, sube la nueva y reasigna esa sección. Antes de eliminar el archivo anterior, revisa dónde más se usa.
4. El VPS guarda los originales de Payload en `/srv/magie/data/media/payload` y los videos subidos para Inicio en `/srv/magie/data/media/payload/home-videos`. Caddy sirve los recursos de diseño de la versión activa desde `/srv/magie/current/.magie-public`. En el despliegue inicial ese directorio apuntó a `/srv/magie/data/media/public`, y en los despliegues automáticos apunta a una carpeta de `design-releases/`. Mantén los respaldos de todo `/srv/magie/data/media`. Agrega o sustituye los archivos editoriales desde Payload, para que el registro de la biblioteca y el archivo permanezcan sincronizados. Los datos de Payload, el foco y las relaciones viven en PostgreSQL.

Los archivos originales visibles en la raíz de `payload/` y sus entradas en las subcarpetas de fichas pueden compartir el mismo inodo. Puedes comprobarlo en Ubuntu con `stat -c '%d %i %h %n' RUTA_ORIGINAL RUTA_ASIGNADA`: si coinciden dispositivo e inodo, ambas rutas apuntan a los mismos datos físicos. Gestiona las asignaciones y eliminaciones desde el panel. Los recursos estáticos de Caddy siguen las referencias del código y pueden cambiar con cada despliegue.

## 11. Verificar, respaldar y actualizar

Antes de darlo por terminado, comprueba:

- Web pública con certificado válido, menú y textos en español, alemán, francés e italiano.
- Las categorías y los 14 servicios, sus detalles, los trabajos y las páginas publicadas.
- Inicio sin videos de la publicación anterior, vista móvil y ausencia de imágenes de biblioteca que no se hayan aprobado.
- Inicio de sesión en `/admin`, guardado y publicación de contenido. Si SMTP está configurado, solicita la recuperación para una cuenta de prueba autorizada y confirma la recepción y el dominio del enlace.
- Después de añadir la primera imagen autorizada, comprueba que se ve en público y reaparece en **Elegir de los existentes**.
- El sitio y PostgreSQL vuelven a arrancar después de un reinicio controlado del VPS.

Para respaldar antes de una actualización, pausa las ediciones y guarda la base y el directorio multimedia con la misma fecha. En Ubuntu:

```bash
cd /srv/magie/app
umask 077
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
dest="/srv/magie/backups/$stamp"
mkdir -p "$dest"
cat /srv/magie/current/.magie-revision > "$dest/commit.txt"
sudo docker compose --env-file .env.local exec -T postgres \
  pg_dump -U magie -d magie_facility -Fc --no-owner --no-privileges > "$dest/magie.dump"
tar -C /srv/magie/data -czf "$dest/media.tar.gz" media
```

Comprueba que los comandos terminaron correctamente. Guarda las copias fuera del VPS y prueba periódicamente la restauración en una **base nueva** y una **ruta de medios aparte**. Mantén también una copia cifrada de los secretos para recuperar el servicio.

Para actualizar el código publicado, usa el workflow de GitHub Actions descrito en la sección 13. El checkout `app` conserva el repositorio y la configuración inicial, mientras que `current` apunta a la versión activa. Un `git pull` manual en `app` no publica una versión compilada nueva.

## 12. Configurar el correo de recuperación

El envío se configuró con el remitente autorizado de Gmail. El propietario de esa cuenta puede generar una credencial de aplicación específica para el VPS en [Contraseñas de aplicaciones de Google](https://myaccount.google.com/apppasswords), cuando tiene habilitada la verificación en dos pasos.

En Ubuntu, edita el archivo persistente, que todas las versiones comparten:

```bash
nano /srv/magie/app/.env.local
```

Actualiza únicamente las variables de correo:

```dotenv
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=CORREO_REMITENTE
SMTP_PASSWORD=CLAVE_DE_APLICACION_SIN_ESPACIOS
SMTP_FROM_ADDRESS=CORREO_REMITENTE
```

`SMTP_USER` y `SMTP_FROM_ADDRESS` corresponden a la misma cuenta autorizada. Conserva el resto del archivo, especialmente `DATABASE_URL` y `PAYLOAD_SECRET`. Guarda los secretos directamente en el VPS y conserva una copia cifrada.

```bash
sudo chmod 600 /srv/magie/app/.env.local
sudo systemctl restart magie
systemctl is-active magie
```

Espera a que la aplicación esté lista y prueba [el login](https://magiereinigungenservice.ch/admin/login). Un HTTP 502 inmediatamente después del reinicio puede deberse a que Next.js todavía está arrancando. Si persiste, revisa `sudo journalctl -u magie -n 60 --no-pager`.

Desde **Olvidé mi contraseña**, usa el correo de un usuario existente del VPS. Comprueba la llegada del email y que el enlace apunte a `https://magiereinigungenservice.ch/admin/reset/…`. El enlace dura una hora, se consume después de guardar una contraseña válida y el segundo intento de utilizarlo debe ser rechazado. Para comprobar la autenticación de SMTP, revisa las últimas líneas del registro después de solicitar la recuperación. El código 535 o EAUTH indica un problema de credenciales. ETIMEDOUT indica que debe revisarse el acceso saliente al servidor SMTP.

En producción se confirmó que el correo de recuperación llegó y que el sitio y el administrador respondían con HTTP 200.

## 13. Despliegue automático mediante GitHub Actions

Desde el 23 de diciembre de 2026, el repositorio pertenece a la cuenta de la empresa `magieservice9`. Fue transferido desde la cuenta personal `denis651-rgb`. La empresa administra también el VPS en Infomaniak. El repositorio oficial es [magieservice9/magie-facility](https://github.com/magieservice9/magie-facility).

El workflow [despliegue-vps.yml](../.github/workflows/despliegue-vps.yml) está configurado para ejecutar automáticamente **cada push a main** y admite ejecución manual desde GitHub Actions en esa rama. El [script deploy-vps.sh](../scripts/deploy-vps.sh) se instala una vez en Ubuntu como `/usr/local/sbin/magie-deploy`. Este es el flujo activo tras el primer despliegue automático:

```mermaid
flowchart TD
    A[Push o fusión a main] --> B[GitHub Actions]
    B --> C[SSH con clave exclusiva al VPS]
    C --> D[Script verifica SHA y descarga main]
    D --> E[Instala dependencias y compila nueva versión]
    E --> F[Detiene MAGIE brevemente y respalda PostgreSQL]
    F --> G[Aplica migraciones]
    G --> H[Activa la versión y arranca el servicio]
    H --> I[Comprueba HTTPS de web y login]
```

### 13.1 Credenciales SSH y secretos

Hay dos conexiones automatizadas independientes, además de la clave habitual para entrar desde MobaXterm.

| Archivo o secreto | Ubicación | Función |
| --- | --- | --- |
| Clave SSH personal de administración | PC del administrador | Acceder a Ubuntu por MobaXterm |
| `magie-actions-vps-v2` | PC al generarla y secreto `VPS_SSH_KEY` de GitHub | Autenticar GitHub Actions ante Ubuntu |
| `magie-actions-vps-v2.pub` | `~ubuntu/.ssh/authorized_keys` | Autorizar únicamente el comando de despliegue |
| `VPS_KNOWN_HOSTS` | Secreto de GitHub | Verificar la identidad SSH del VPS |
| `~/.ssh/magie-github-deploy` | VPS | Descargar el repositorio desde GitHub sin intervención |
| `~/.ssh/magie-github-deploy.pub` | Deploy keys de MAGIE (solo lectura) | Autorizar las descargas |

Antes de registrar una clave o secreto, comprueba que la dirección del navegador empieza por `github.com/magieservice9/magie-facility/`. En la puesta en marcha, una clave y dos secretos se registraron inicialmente en otro repositorio. Se retiraron de ese repositorio, se rotó la clave de Actions y se corrigieron las asociaciones. GitHub permite una sola asociación por clave de despliegue. [Claves de despliegue](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys)

### 13.2 Crear la clave entrante (GitHub Actions → VPS)

En PowerShell de Windows, genera una clave de uso exclusivo del workflow. Pulsa Enter dos veces para que la automatización pueda usarla. Si ya existe esta clave y está registrada correctamente, consérvala.

```powershell
ssh-keygen -t ed25519 -f "$env:USERPROFILE\.ssh\magie-actions-vps-v2" -C "magie-actions-vps-v2"
Get-Content -Raw "$env:USERPROFILE\.ssh\magie-actions-vps-v2" | Set-Clipboard
```

Desde [Settings → Secrets and variables → Actions](https://github.com/magieservice9/magie-facility/settings/secrets/actions), pulsa **New repository secret** y guarda el contenido privado como `VPS_SSH_KEY`. Evita imprimirlo o enviarlo por chat. [Secretos de GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions)

Sube el script del repositorio al VPS usando la sesión local de MobaXterm, desde la cual se acceden a las unidades de Windows por `/drives/c/`. Sustituye la ruta de la clave habitual si es distinta:

```bash
scp -i '/drives/c/Users/hp/OneDrive/Desktop/vps.txt' '/drives/c/Users/hp/IdeaProjects/magie-facility-web/scripts/deploy-vps.sh' ubuntu@200.234.80.92:/home/ubuntu/deploy-vps.sh
```

En la sesión SSH remota de Ubuntu:

```bash
sudo install -o root -g root -m 0755 ~/deploy-vps.sh /usr/local/sbin/magie-deploy
bash -n /usr/local/sbin/magie-deploy
```

En PowerShell, copia la entrada pública completa con su restricción:

```powershell
('restrict,command="/usr/local/sbin/magie-deploy" ' + (Get-Content "$env:USERPROFILE\.ssh\magie-actions-vps-v2.pub").Trim()) | Set-Clipboard
```

En Ubuntu, abre `nano ~/.ssh/authorized_keys`. Conserva las claves normales de administración y agrega el contenido copiado en una línea nueva. Si estás rotando la clave de Actions, retira la entrada anterior después de comprobar cuál es. La entrada debe comenzar por `restrict,command="/usr/local/sbin/magie-deploy" ssh-ed25519 ` y continuar con la clave pública real en la misma línea. Guarda con Ctrl+O, Enter y Ctrl+X. Comprueba los permisos:

```bash
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
```

La restricción SSH ejecuta únicamente el script instalado cuando se usa esa credencial. El script corre como `ubuntu`, con los permisos administrativos sin interacción que ya se verificaron en ese usuario. Por ello, restringe quién puede modificar el repositorio y los workflows que acceden al secreto.

En Ubuntu, genera la línea de verificación de identidad:

```bash
awk '{print "200.234.80.92", $1, $2}' /etc/ssh/ssh_host_ed25519_key.pub
```

Añade la línea completa como segundo secreto de GitHub `VPS_KNOWN_HOSTS`. La clave de host pública permite comprobar el servidor. Si el servidor se reinstala y cambia su clave de host, verifica personalmente la nueva identidad antes de actualizar este secreto.

### 13.3 Crear la clave de salida (VPS → GitHub)

Para las descargas automáticas usa una clave distinta de la inicial `magie-github`, que tenía frase de protección. En Ubuntu:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/magie-github-deploy -C "magie-vps-lectura"
cat ~/.ssh/magie-github-deploy.pub
```

En [Settings → Deploy keys](https://github.com/magieservice9/magie-facility/settings/keys) añade la clave pública como **MAGIE VPS automático**, con **Allow write access** desmarcado. Conserva la clave privada en Ubuntu. No reutilices la misma clave pública de despliegue en otro repositorio.

Comprueba la descarga sin interacción:

```bash
GIT_SSH_COMMAND="ssh -i $HOME/.ssh/magie-github-deploy -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes" \
  git -C /srv/magie/app ls-remote --exit-code origin refs/heads/main
```

Tiene que devolver el SHA de main y el texto `refs/heads/main` sin pedir contraseña. La opción que verifica la huella usa `~/.ssh/known_hosts`, que quedó configurado en el primer clonado tras contrastar las [huellas oficiales de GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints).

### 13.4 Preparar el servidor para versiones independientes

Estos pasos se ejecutaron una sola vez durante la transición del despliegue inicial al automático. El checkout `app` conserva la configuración privada, Compose y su repositorio Git. El enlace `current` permite activar una versión compilada independiente.

```bash
sudo install -d -o ubuntu -g ubuntu -m 0755 \
  /srv/magie/releases /srv/magie/data/media/design-releases

ln -sT /srv/magie/app /srv/magie/current
ln -sT /srv/magie/data/media/public /srv/magie/app/.magie-public

sudo install -d /etc/systemd/system/magie.service.d
sudo tee /etc/systemd/system/magie.service.d/deploy.conf >/dev/null <<'EOF'
[Service]
WorkingDirectory=/srv/magie/current
EOF
sudo systemctl daemon-reload
```

Si el VPS ya está funcionando con releases, comprueba los enlaces con `readlink -f /srv/magie/current` y `systemctl show magie -p WorkingDirectory`. Los comandos de creación de enlaces son para la instalación inicial de la automatización y no deben recrear ni apuntar current hacia una compilación anterior en un servidor ya actualizado.

En `/etc/caddy/Caddyfile`, la configuración final que se dejó activa es:

```caddyfile
magiereinigungenservice.ch {
    @diseno path /images/* /icons/* /videos/* /mascot-magie.gif /mascot-magie.png

    handle @diseno {
        root * /srv/magie/current/.magie-public
        file_server
    }

    handle {
        reverse_proxy 127.0.0.1:3000
    }
}
```

El path después de `root *` debe ser una única ruta, sin un espacio entre `current/` y `.magie-public`. Antes de cambiar Caddy, se guardó una copia en `/etc/caddy/Caddyfile.antes-de-actions`. Verifica y activa:

```bash
sudo caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile &&
sudo systemctl reload caddy &&
sudo systemctl restart magie
```

Cuando el servicio termine de arrancar, comprueba `systemctl is-active magie` y las dos rutas:

```bash
curl -I https://magiereinigungenservice.ch/es
curl -I https://magiereinigungenservice.ch/images/magie-login-waves.webp
```

Ambas devolvieron HTTP 200 antes de activar GitHub Actions.

### 13.5 Qué hace el workflow y el script

El archivo [.github/workflows/despliegue-vps.yml](../.github/workflows/despliegue-vps.yml) usa SSH desde un ejecutor de GitHub, los dos secretos y el SHA completo de `main`. Tiene un grupo de concurrencia propio y no cancela un despliegue que ya está en curso. El script del servidor emplea además `flock` para serializar ejecuciones.

El script [scripts/deploy-vps.sh](../scripts/deploy-vps.sh) instalado como `/usr/local/sbin/magie-deploy` realiza estos pasos:

1. Valida que el comando SSH sea un SHA de 40 caracteres, obtiene `main` y comprueba que el SHA solicitado sea su punta actual. Una revisión superada por otro push se omite. Si ya está publicada, termina sin recompilar.
2. Crea una nueva carpeta en `/srv/magie/releases/`. Exporta el commit con `git archive`, excluyendo los medios de intercambio de catálogo, trabajos y los videos de respaldo de `public/videos`.
3. Mueve las imágenes de diseño, los iconos y la mascota incluidos en el commit a `/srv/magie/data/media/design-releases/` y enlaza la versión a esos archivos mediante `.magie-public`. Esos recursos se actualizan con Git. Las fotos y videos que se suben desde el panel permanecen en `media/payload`.
4. Enlaza `.env.local` al archivo persistente del checkout inicial, guarda el SHA en `.magie-revision`, ejecuta `npm ci`, `npm run typecheck` y `npm run build` mientras MAGIE sigue funcionando.
5. Detiene el servicio, genera un volcado de PostgreSQL en `/srv/magie/backups/predeploy-<sha>.*` y ejecuta `npm run payload -- migrate`.
6. Actualiza el enlace `/srv/magie/current`, arranca el servicio y verifica que `/es` y `/admin/login` devuelvan HTTP 200 por HTTPS. Registra `Despliegue verificado: <sha>` cuando ambas responden.

No se ejecuta `team:import` durante los despliegues de código. Los textos, usuarios, credenciales, fotos y videos cargados por el panel se conservan. El Caddyfile, el firewall, el dominio y el servicio de systemd tampoco se reconfiguran en cada push. La versión de Node instalada en `/opt/magie-node` debe seguir cumpliendo el campo `engines` del código nuevo.

Si se cambia el script de despliegue, recuerda actualizar también la copia instalada en `/usr/local/sbin/magie-deploy` mediante el método de subida de la sección 13.2. Un cambio en el archivo del repositorio por sí solo no sustituye la copia instalada.

### 13.6 Cómo actualizar el sitio en adelante

El flujo de trabajo previsto para el equipo es:

1. Desarrollar en ramas de colaboradores y probar los cambios en local o en `prueba-dev`. Si se utiliza Amplify, verificar su autorización con la cuenta empresarial y reconectar el repositorio existente cuando corresponda.
2. Fusionar los cambios aprobados a `main` en GitHub. La nueva ejecución aparece en [Actions → Desplegar MAGIE en el VPS](https://github.com/magieservice9/magie-facility/actions).
3. Revisar que termine en verde y que el registro muestre `Despliegue verificado` con el mismo commit.
4. Comprobar la web, el login y las secciones afectadas. Para editar contenido publicado directamente en Payload, basta con guardarlo y publicarlo desde el panel.

Para una ejecución manual, abre ese workflow en Actions, pulsa **Run workflow** y selecciona `main`. GitHub permite disparar este workflow mediante `workflow_dispatch`, y la tarea comprueba la rama antes de conectarse. [Concurrencia de GitHub Actions](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency)

La primera ejecución fue verificada el 18 de diciembre de 2026. Publicó `f06b45bb473bfeb8c2d26c5628033615fbe00c1a` en 2 minutos y 33 segundos, generó un respaldo, aplicó la migración `20261217_042731_editorial_history_and_media_cleanup` y comprobó la web y el login. También se verificaron las cuatro versiones de idioma y el fondo del login desde fuera del VPS. [Registro del primer despliegue](https://github.com/magieservice9/magie-facility/actions/runs/50201117053)

## 14. Operación del sitio y recuperación ante fallos

### 14.1 Estructura actual del VPS

```text
/srv/magie/
├── app/                    Checkout inicial, Compose y .env.local
├── current -> releases/... Versión activa
├── releases/               Versiones de código compiladas
├── backups/                Respaldos previos al despliegue
└── data/
    └── media/
        ├── payload/         Fotos y videos persistentes de Payload
        ├── public/          Diseño de la instalación inicial
        └── design-releases/ Recursos de diseño de cada versión
```

Cada release activa tiene `.env.local` enlazado al archivo principal y `.magie-public` enlazado a su carpeta de diseño. Para revisar la versión activa y el estado de los servicios:

```bash
readlink -f /srv/magie/current
cat /srv/magie/current/.magie-revision
systemctl is-active magie caddy docker
systemctl is-enabled magie
curl -I https://magiereinigungenservice.ch/es
curl -I https://magiereinigungenservice.ch/admin/login
```

### 14.2 Diagnosticar un despliegue fallido

Consulta el registro de Actions para identificar en qué fase se detuvo, y en Ubuntu:

```bash
sudo journalctl -u magie -n 100 --no-pager
sudo journalctl -u caddy -n 80 --no-pager
df -h /srv/magie
free -h
sudo docker compose -f /srv/magie/app/compose.yaml --project-directory /srv/magie/app --env-file /srv/magie/app/.env.local ps
```

- **Error SSH:** verifica los nombres y el repositorio de los secretos, la entrada de `authorized_keys`, la ruta del script instalado y la clave de despliegue de lectura. Si se recibe `Key is already in use`, comprueba a qué repositorio está asociada esa clave pública.
- **Fallo de instalación o compilación:** ocurre antes de detener MAGIE. Revisa dependencias, versión de Node, espacio y memoria. El script limpia la versión fallida y conserva la versión anterior activa.
- **Fallo al respaldar:** ocurre antes de migrar. El script intenta volver a iniciar la versión anterior.
- **Fallo tras comenzar las migraciones:** el script registra la ruta del respaldo. Evita reactivar automáticamente la versión anterior sin comprobar la compatibilidad del esquema. Revisa el estado antes de restaurar o reintentar.
- **Fallo de comprobación HTTP después de activar la versión:** la nueva versión puede estar apuntada por `current` aunque la tarea esté en rojo. Consulta los registros de MAGIE y Caddy. Una nueva ejecución del mismo SHA puede indicar que ya está publicado, por lo que confirma también las URL directamente.

### 14.3 Qué queda pendiente de operación

- Programar respaldos externos de PostgreSQL y todo el directorio `/srv/magie/data/media/` y conservar una copia cifrada de `.env.local`. Actions crea respaldos locales de PostgreSQL previos al despliegue. Las copias externas y la restauración de prueba son un procedimiento independiente.
- La carpeta `releases` y las copias de diseño y respaldos crecen con cada actualización. Revisar `df -h` y definir una política de retención. Conserva la versión activa, su diseño y las versiones que quieras poder recuperar. La limpieza automática de releases aún no está configurada.
- Tras las actualizaciones de paquetes de Ubuntu, planificar los reinicios cuando sean necesarios y comprobar que Docker, MAGIE y Caddy arrancan de nuevo.
- Revisar la configuración de permisos del repositorio y los colaboradores. El workflow se activa para cualquier push a `main`. Si se quiere exigir una compilación o revisión antes de aceptar una fusión, debe configurarse esa protección en GitHub conforme al plan de la cuenta.

## 15. Transferencia de propiedad a la cuenta de MAGIE

El 23 de diciembre de 2026 se transfirió el repositorio de GitHub desde la cuenta personal `denis651-rgb` a la cuenta empresarial `magieservice9`. El sitio seguía publicado en el mismo VPS de Infomaniak, con el dominio y la base de datos existentes.

### 15.1 Copia de seguridad previa

Antes de transferir, se verificaron los servicios con `systemctl is-active magie caddy docker` (los tres activos) y el espacio del disco con `df -h /srv/magie` (57 GB disponibles). Durante el respaldo se deben pausar las ediciones en el administrador.

En Ubuntu, para repetir este procedimiento:

```bash
(
  set -e
  umask 077
  cd /srv/magie/app
  stamp="$(date -u +%Y%m%d-%H%M%S)"
  dest="/srv/magie/backups/pre-transferencia-$stamp"
  mkdir -p "$dest"

  sudo docker compose --env-file .env.local exec -T postgres \
    pg_dump -U magie -d magie_facility -Fc > "$dest/database.dump"

  sudo tar -czf "$dest/vps.tar.gz" \
    /srv/magie/app \
    /srv/magie/data \
    /srv/magie/releases \
    /srv/magie/current \
    /etc/caddy \
    /var/lib/caddy \
    /etc/systemd/system \
    /etc/ssh \
    /etc/sudoers.d \
    /home/ubuntu/.ssh \
    /usr/local/sbin/magie-deploy

  sudo chown ubuntu:ubuntu "$dest/vps.tar.gz"
  chmod 600 "$dest/"*
  cd "$dest"
  sha256sum database.dump vps.tar.gz > SHA256SUMS
  sha256sum -c SHA256SUMS
  ls -lh
)
```

El respaldo realizado quedó en `/srv/magie/backups/pre-transferencia-20261223-191120/`:

| Archivo | Tamaño |
| --- | --- |
| `database.dump` | 420 KB |
| `vps.tar.gz` | 5.4 GB |
| `SHA256SUMS` | 157 bytes |

Ambas sumas SHA-256 devolvieron `OK`. El listado de PostgreSQL confirmó 846 entradas y PostgreSQL 17.12. Para repetir la comprobación desde la carpeta que contiene el respaldo:

```bash
sha256sum -c SHA256SUMS
sudo docker compose -f /srv/magie/app/compose.yaml \
  --env-file /srv/magie/app/.env.local \
  exec -T postgres pg_restore --list < database.dump | head -20
```

La copia incluye archivos de la aplicación, medios, versiones compiladas y configuraciones seleccionadas del servidor. Es un respaldo de aplicación, no una imagen completa de Ubuntu. La comprobación del listado del dump no sustituye una restauración de prueba. La descarga mediante MobaXterm SFTP se inició antes de transferir; su finalización no se confirmó. Descargar los tres archivos y verificar sus sumas en el destino. Guardar el respaldo en un medio cifrado de acceso restringido, ya que contiene credenciales y claves privadas. No subirlo a GitHub.

### 15.2 Transferir la propiedad en GitHub

1. Acceder al repositorio con la cuenta propietaria.
2. En **Settings → General → Danger Zone**, seleccionar **Transfer ownership**.
3. Indicar el nombre de usuario de destino, `magieservice9`, conservar el nombre `magie-facility` y confirmar.
4. Desde la cuenta empresarial, aceptar la transferencia cuando GitHub lo solicite.
5. Verificar las ramas, commits, colaboradores, workflows, secretos de Actions y claves de despliegue. GitHub conserva los secretos y las claves asociados al repositorio transferido.

[Transferencia de repositorios de GitHub](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository)

### 15.3 Actualizar las conexiones

En Windows PowerShell, en el proyecto local:

```powershell
cd C:\Users\hp\IdeaProjects\magie-facility-web
git remote set-url origin https://github.com/magieservice9/magie-facility.git
git fetch origin
git remote -v
```

Cada colaborador debe actualizar la URL de su propio checkout. En Ubuntu:

```bash
cd /srv/magie/app
git remote set-url origin git@github.com:magieservice9/magie-facility.git
git remote -v

GIT_SSH_COMMAND="ssh -i $HOME/.ssh/magie-github-deploy -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes" \
  git ls-remote --exit-code origin refs/heads/main
```

La consulta devolvió `dfa00ba8aa929c23aad6458dc573416221c950d2 refs/heads/main`. El script instalado emplea el remoto `origin`, por lo que el cambio no requiere modificar el mecanismo SSH de despliegue.

### 15.4 Verificar GitHub Actions y el VPS

En el nuevo repositorio, revisar [Secrets de Actions](https://github.com/magieservice9/magie-facility/settings/secrets/actions) (`VPS_SSH_KEY` y `VPS_KNOWN_HOSTS`) y [Deploy keys](https://github.com/magieservice9/magie-facility/settings/keys) (MAGIE VPS automático, solo lectura).

Desde [Actions](https://github.com/magieservice9/magie-facility/actions), seleccionar **Desplegar MAGIE en el VPS → Run workflow → main**. La ejecución manual posterior a la transferencia finalizó correctamente y obtuvo `main` desde el nuevo repositorio. El registro indicó que el commit `dfa00ba8aa929c23aad6458dc573416221c950d2` ya estaba publicado, por lo que se omitió una recompilación innecesaria. [Ejecución de verificación](https://github.com/magieservice9/magie-facility/actions/runs/51436527422)

Para comprobar un despliegue de una nueva revisión, fusionar un cambio aprobado en `main`, revisar que su workflow termine con `Despliegue verificado: <sha>` y contrastar el SHA con `/srv/magie/current/.magie-revision`. Comprobar también los servicios y las rutas HTTP de la sección 14.1.

Si se mantiene la aplicación de pruebas de Amplify, autorizar la GitHub App de Amplify en la cuenta empresarial y reconectar la aplicación existente con `prueba-dev` si pierde acceso. La reconexión de Amplify no fue verificada durante esta transferencia. [Acceso de Amplify a GitHub](https://docs.aws.amazon.com/amplify/hosting/userguide/setting-up-GitHub-access.html)
