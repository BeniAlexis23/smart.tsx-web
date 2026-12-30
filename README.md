# smart.tsx Technologies

Para producción, sigue la [guía de despliegue en Dokploy](DOKPLOY.md) con frontend, backend y MongoDB separados.

Landing local con pnpm 11 (workspaces). Probada con Node.js 24 y MongoDB 8.

## Inicio en PowerShell

Desde la raíz, instala las dependencias con `pnpm install --frozen-lockfile` si es la primera instalación.

Si MongoDB ya está escuchando en 127.0.0.1:27017, omite este paso. Para arrancar una instancia de desarrollo en una terminal independiente:

```powershell
New-Item -ItemType Directory -Force .data
mongod --dbpath .data --bind_ip 127.0.0.1 --port 27017
```

En otra terminal, ejecuta `pnpm dev` y abre http://127.0.0.1:3000. Usa Ctrl+C en cada terminal para detener los procesos iniciados allí.

- Frontend en `frontend/` con Next.js, React, Tailwind y botón shadcn/ui adaptado. Los textos están en `frontend/app/page.tsx`.
- API Express en `backend/server.js` en el puerto 4000. Next.js reenvía las rutas /api al servidor local.
- GET /api/health verifica MongoDB. POST /api/contact recibe name, email y message y guarda las consultas en smart_tsx.contacts. No envía correo.
- Para cambiar de base, define MONGODB_URI en la terminal antes de iniciar la API. Incluye el nombre de la base en la URI.
- `pnpm build` compila el frontend y comprueba los tipos.

La carpeta .data se excluye de Git. Si OneDrive sincroniza este directorio, usa un directorio de datos fuera de OneDrive antes de guardar información real. Revisa los textos comerciales antes de publicar.
