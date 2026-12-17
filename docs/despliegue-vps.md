# Despliegue de MAGIE en el VPS de Infomaniak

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

En el firewall de Infomaniak permite TCP 22 para el acceso administrativo y TCP 80 y 443 para Caddy. Si restringes SSH a tu IP de origen, comprueba una segunda conexión antes de cerrar la primera. PostgreSQL queda en la interfaz local y Next.js escucha en `127.0.0.1:3000`.

## 2. Instalar las herramientas

Ejecuta en Ubuntu:

```bash
sudo apt update
sudo apt upgrade
sudo apt install git curl ca-certificates openssl
```

Instala Docker Engine y el complemento Compose desde el repositorio oficial para Ubuntu 24.04. Instala Caddy desde su paquete oficial, que configura el servicio de systemd. Comprueba:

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
  git@github.com:denis651-rgb/magie-facility.git /srv/magie/app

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

Descarga desde Node.js una versión LTS compatible, para la arquitectura que mostró `uname -m`. Verifica el archivo con la suma SHA-256 publicada para esa versión. Extrae el archivo oficial de Linux en `/opt/magie-node` con `sudo tar -xJf ARCHIVO.tar.xz --strip-components=1 -C /opt/magie-node` después de crear ese directorio con `sudo install -d /opt/magie-node`. La unidad del paso 8 usa esa misma ruta. [Descargas oficiales de Node.js](https://nodejs.org/en/download/archive)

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
npm ci
```

Compose mantiene la base en un volumen persistente. Si alguna actualización recrea el contenedor, vuelve a aplicar la política de reinicio. Conserva el volumen al actualizar PostgreSQL.

Usa los JSON de `main` si contienen el texto definitivo. Si los cambios más recientes están en el administrador local o en Amplify, primero prepara un paquete desde la base que realmente tenga el contenido aprobado. Por ejemplo, desde el checkout local conectado a esa base:

```powershell
npm.cmd run team:export
```

Pasa al VPS solo `catalog-text.json`, `projects-text.json` y los JSON correspondientes de `page-structures/`, por SSH o con un commit revisado. Un export local refleja la base local. Si el contenido más reciente existe solo en Amplify, exporta desde un entorno autorizado que efectivamente lea esa base o desde una copia temporal restaurada en local. El export de páginas puede leer la última versión de cada página, incluidos borradores, por lo que hay que revisar el paquete antes de importarlo. Los importadores no trasladan cuentas de administrador, solicitudes ni archivos de la biblioteca.

**Antes de importar**, revisa en los JSON de páginas los enlaces directos a videos y los bloques con medios. El exportador de páginas puede conservar `bannerVideoUrl` aunque el catálogo y los trabajos estén en modo texto. Para «Sobre nosotros», cambia `bannerMedia` a `image` y `bannerVideoUrl` a `null` en el bloque de portada que los contiene. Retira enlaces de video que no quieras publicar y conserva los enlaces de navegación y contacto. Si trabajas sobre una copia local para despliegue, revisa los cambios antes de subirla.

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

En el DNS de Infomaniak, añade o cambia el registro **A** de `magiereinigungenservice.ch` a la IPv4 del VPS. Añade `www` como CNAME al dominio principal si también quieres ofrecer esa dirección. Revisa si hay un registro AAAA antiguo para esos nombres y publica IPv6 solo si el VPS está configurado para recibirlo. Conserva los registros de correo, como MX, SPF, DKIM y DMARC.

Antes de activar el dominio, copia los recursos públicos de la revisión aprobada desde tu PC. Desde la raíz del proyecto en PowerShell, empaqueta las carpetas de diseño y la mascota. En este primer despliegue, los videos estáticos y las exportaciones multimedia de catálogo y trabajos quedan fuera del paquete. Las imágenes de respaldo del diseño sí se incluyen para conservar las rutas que usan las páginas.

```powershell
$magieStaticArchive = Join-Path $env:TEMP 'magie-public.tar.gz'
tar.exe -czf "$magieStaticArchive" -C public icons images mascot-magie.gif mascot-magie.png
if ($LASTEXITCODE -ne 0) { throw 'No se pudo preparar el paquete de recursos públicos.' }
scp -i "$env:USERPROFILE\.ssh\magie-vps" "$magieStaticArchive" ubuntu@IP_DEL_VPS:magie-public.tar.gz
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
4. El VPS guarda los originales de Payload en `/srv/magie/data/media/payload` y los videos subidos para Inicio en `/srv/magie/data/media/payload/home-videos`. Caddy sirve las carpetas `images`, `icons` y `videos` desde `/srv/magie/data/media/public`. Las imágenes de comparación quedan en `public/images/compare` dentro de esa raíz multimedia. El directorio `public/videos` se usa si después se aprueba copiar algún video estático. Mantén los respaldos de todo `/srv/magie/data/media`. Agrega o sustituye archivos desde Payload, para que el registro de la biblioteca y el archivo permanezcan sincronizados. Los datos de Payload, el foco y las relaciones viven en PostgreSQL.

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
git rev-parse HEAD > "$dest/commit.txt"
sudo docker compose --env-file .env.local exec -T postgres \
  pg_dump -U magie -d magie_facility -Fc --no-owner --no-privileges > "$dest/magie.dump"
tar -C /srv/magie/data -czf "$dest/media.tar.gz" media
```

Comprueba que los comandos terminaron correctamente. Guarda las copias fuera del VPS y prueba periódicamente la restauración en una **base nueva** y una **ruta de medios aparte**. Mantén también una copia cifrada de los secretos para recuperar el servicio.

Para cada actualización de código, respalda primero y registra el commit. En una ventana de mantenimiento, detén la app antes de compilar sobre el mismo checkout:

```bash
cd /srv/magie/app
export PATH="/opt/magie-node/bin:$PATH"
sudo systemctl stop magie
git pull --ff-only origin main
npm ci
npm run payload -- migrate:status
npm run payload -- migrate
npm run build
sudo systemctl start magie
sudo systemctl status magie --no-pager
```

Si falla un paso, consulta los registros antes de reabrir el sitio. Si ya se aplicó una migración incompatible con el código anterior, el retorno debe usar el commit registrado y una restauración verificada de la base y los medios correspondientes. Luego vuelve a comprobar web, administración y publicación.
