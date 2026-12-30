# Publicar smart.tsx en Dokploy

Un proyecto `smart-tsx`, entorno `production`, tres servicios en el mismo VPS y la misma red interna. Solo la web tiene dominio. El navegador llama a rutas del mismo origen y Next.js reenvía las solicitudes a Express.

```text
Internet → Traefik (HTTPS) → frontend:3000 → backend:4000 → MongoDB:27017
```

Los nombres del diagrama son descriptivos. Para las conexiones utiliza los nombres internos completos que genere Dokploy, incluidos sus sufijos. No uses localhost para comunicar contenedores.

## 1. Subir los cambios desde PowerShell

Desde la raíz de este repositorio, comprueba que estás en main y revisa los archivos antes de subirlos a BeniAlexis23/smart.tsx-web. Si ya hay despliegues automáticos, el push puede activarlos.

```powershell
git status -sb
git add -- .dockerignore backend/Dockerfile backend/server.js frontend/Dockerfile frontend/next.config.mjs frontend/app/api README.md DOKPLOY.md
git diff --cached --stat
git commit -m "Preparar frontend y API para Dokploy con MongoDB privado"
git push origin main
```

Si Git rechaza el envío por cambios remotos, revisa esos cambios antes de integrar. Evita forzar el envío. Verifica en GitHub que aparecen ambos Dockerfiles. Nunca subas contraseñas, archivos .env ni .data.

## 2. Proyecto y base de datos

1. Crea el proyecto y selecciona el entorno de producción. Si la versión lo permite, activa una red aislada para el entorno y coloca los tres servicios en ella. Agrupar servicios en un proyecto por sí solo no garantiza aislamiento de red.
2. En **Create Service → Database → MongoDB**, usa el nombre `mongodb`, una imagen oficial de la serie 8.0 con parches vigentes y credenciales administrativas únicas. Guarda las credenciales en un gestor de contraseñas. Deja vacío el puerto externo. Comprueba que hay un volumen persistente para `/data/db`. Despliega y espera a que esté en ejecución.
3. Copia el **Internal Host** de MongoDB. Para limitar los permisos, abre la terminal del contenedor y entra con el usuario administrador de Dokploy. Sustituye USUARIO_ADMIN y escribe la contraseña cuando se solicite.

```sh
mongosh --authenticationDatabase admin --username USUARIO_ADMIN --password
```

En mongosh ejecuta una sola vez lo siguiente. Usa una contraseña nueva y larga para la aplicación, por ejemplo 40 caracteres alfanuméricos aleatorios.

```javascript
use smart_tsx
db.createUser({
  user: "smart_api",
  pwd: passwordPrompt(),
  roles: [{ role: "readWrite", db: "smart_tsx" }]
})
```

La base empezará vacía. No se copian datos del equipo local. Configura **Backups → Add Backup** para smart_tsx con destino S3 fuera del VPS, frecuencia diaria y retención adecuada. Haz un primer respaldo y prueba restaurarlo en una base aparte.

## 3. Crear las dos aplicaciones

Crea dos servicios de tipo **Application** en el mismo entorno, primero backend y después frontend. Para ambos selecciona GitHub, autoriza el repositorio en Dokploy si es privado y usa estos valores. Si tu versión muestra Build Path, conserva la raíz del repositorio.

| Campo | backend | frontend |
|---|---|---|
| Repository | BeniAlexis23/smart.tsx-web | BeniAlexis23/smart.tsx-web |
| Branch | main | main |
| Build Path | / | / |
| Build Type | Dockerfile | Dockerfile |
| Docker File | backend/Dockerfile | frontend/Dockerfile |
| Docker Context Path | . | . |
| Docker Build Stage | vacío | vacío |
| Puerto interno | 4000 | 3000 |
| Puertos publicados manualmente | ninguno | ninguno |
| Dominio | ninguno | tu dominio |

El contexto raíz es imprescindible para leer pnpm-lock.yaml y pnpm-workspace.yaml. Deja vacíos los comandos de inicio y los argumentos de compilación. Cada Dockerfile ya incluye Node 24, pnpm durante el build, usuario sin privilegios y comprobación de salud.

### Backend

En **Environment** del backend agrega solo esta variable de ejecución. Reemplaza CLAVE y HOST_MONGO. Si la contraseña contiene caracteres reservados, codifica únicamente la contraseña para URI. El usuario del paso 2 se autentica en smart_tsx.

```dotenv
MONGODB_URI=mongodb://smart_api:CLAVE@HOST_MONGO:27017/smart_tsx?authSource=smart_tsx
```

Guarda y pulsa **Deploy**. Comprueba el estado y los logs. Copia el **App Name** interno completo del servicio de la API. No uses el ID del contenedor ni el nombre visible si difiere del nombre DNS.

### Frontend

En **Environment** del frontend configura la siguiente variable de ejecución y sustituye HOST_API por el App Name de la API.

```dotenv
API_INTERNAL_URL=http://HOST_API:4000
```

Guarda y despliega. Esta URL no lleva /api al final. No se necesita NEXT_PUBLIC ni credenciales en la web. Tras modificar una variable de ejecución, vuelve a desplegar el servicio correspondiente.

## 4. DNS y HTTPS

1. En el proveedor DNS crea un registro A para el dominio o subdominio apuntando a la IPv4 pública del VPS. Configura AAAA solo si IPv6 llega al mismo servidor. Si usas un CDN, empieza en modo solo DNS para comprobar el origen.
2. Confirma que Traefik recibe tráfico en TCP 80 y 443. Mantén privados los puertos 3000, 4000 y 27017 de estos servicios. Si el panel de Dokploy usa el puerto 3000 del VPS, el puerto interno del frontend no entra en conflicto porque no se publica en el host.
3. En **frontend → Domains → Add Domain** selecciona el host sin protocolo, ruta `/`, **Container Port 3000**, HTTPS y Let's Encrypt. Guarda y espera a que se emita el certificado.
4. Antes de captar datos reales, revisa los textos comerciales, el aviso de privacidad y la política de conservación. El formulario guarda consultas en MongoDB, sin enviar correos.

## 5. Comprobar y diagnosticar

En PowerShell cambia el dominio de ejemplo por el real.

```powershell
$web = 'https://tu-dominio.com'
(Invoke-WebRequest "$web/" -UseBasicParsing).StatusCode
Invoke-RestMethod "$web/api/health"
```

Espera HTTP 200 y ok igual a true. Envía un mensaje de prueba desde la web y verifica en mongosh con `db.getSiblingDB("smart_tsx").contacts.countDocuments()` que el conteo aumentó en uno. Revisa que la web carga con HTTPS y que el certificado corresponde al dominio.

| Síntoma | Qué revisar |
|---|---|
| Docker no encuentra el lockfile | Build Path raíz y Docker Context Path igual a punto |
| Página principal con 502 de Traefik | Dominio del frontend, puerto 3000 y logs de Next.js |
| /api/health responde 502 con JSON | API_INTERNAL_URL, DNS interno del backend, red compartida y estado del servicio |
| /api/health responde 503 | MONGODB_URI, authSource, host interno y disponibilidad de MongoDB |
| Formulario con 429 | Límite de 8 envíos por minuto por IP, en memoria por instancia. Revisar la IP reenviada si hay CDN u otros proxies |

La configuración de IP presupone Traefik directamente delante de Next.js y un único salto de confianza desde Express hacia Next.js. Mantén la API privada. Si cambias esa topología, revisa la cadena de proxies antes de abrir tráfico.

Para revertir un despliegue, selecciona la versión anterior de la aplicación afectada en Dokploy o vuelve a desplegar su último commit estable. Conserva el volumen de MongoDB.

## Documentación oficial

[Dockerfile y contexto](https://docs.dokploy.com/docs/core/applications/build-type) · [Conexiones internas](https://docs.dokploy.com/docs/core/databases/connection) · [Dominios](https://docs.dokploy.com/docs/core/domains) · [Copias de seguridad](https://docs.dokploy.com/docs/core/databases/backups)
