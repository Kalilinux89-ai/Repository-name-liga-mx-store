# Despliegue en Render

Este proyecto se despliega como dos servicios separados:

- Frontend React/Vite: `frontend/`
- Backend PHP API: `backend/`

Render no debe ejecutar la base de datos dentro del backend. Usa una base MySQL externa compatible, por ejemplo Aiven, Railway, PlanetScale, Clever Cloud o un MySQL administrado de tu hosting.

## URLs finales

Render asignara URLs cuando crees los servicios. Normalmente quedan asi:

- Frontend: `https://repository-name-liga-mx-store.onrender.com`
- Backend: `https://liga-mx-store-backend.onrender.com`

Si eliges otros nombres en Render, usa las URLs que Render muestre en cada servicio.

## Servicios a crear en Render

### 1. Backend

- Tipo: Web Service
- Runtime: Docker
- Root Directory: `backend`
- Dockerfile Path: `backend/Dockerfile`
- Health Check Path: `/api/health`

Comandos:

```bash
# Build
docker build -t liga-mx-store-backend .

# Start
php -S 0.0.0.0:$PORT router.php
```

En Render no tienes que escribir el start command si usas el Dockerfile incluido; el contenedor ya usa `PORT`.

### 2. Frontend

- Tipo: Static Site
- Root Directory: `frontend`
- Build Command: `npm ci && npm run build`
- Publish Directory: `dist`
- Rewrite: `/*` -> `/index.html`

Comandos:

```bash
# Build
npm ci && npm run build

# Start
# Static Site no usa start command en Render.
```

## Variables de entorno

### Backend

Configura estas variables en el Web Service del backend:

```text
DB_HOST=host_mysql_externo
DB_PORT=3306
DB_NAME=liga_mx_store
DB_USER=usuario_mysql
DB_PASS=password_mysql
JWT_SECRET=un_secreto_largo_y_aleatorio
STRIPE_SECRET_KEY=
FRONTEND_URL=https://repository-name-liga-mx-store.onrender.com
```

Tambien puedes usar `DATABASE_URL` en lugar de las cinco variables `DB_*`:

```text
DATABASE_URL=mysql://usuario_mysql:password_mysql@host_mysql_externo:3306/liga_mx_store
```

Si usas `DATABASE_URL`, puedes dejar `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` y `DB_PASS` vacias.

### Frontend

Configura esta variable en el Static Site:

```text
VITE_API_URL=https://liga-mx-store-backend.onrender.com
```

Importante: despues de cambiar `VITE_API_URL`, vuelve a desplegar el frontend porque Vite la integra durante el build.

## Migrar la base de datos MySQL

1. Crea una base MySQL externa.
2. Obtén host, puerto, usuario, password y nombre de base de datos.
3. Importa el esquema y datos iniciales desde tu maquina:

```bash
mysql -h HOST_MYSQL -P 3306 -u USUARIO_MYSQL -p NOMBRE_BASE < database/schema.sql
```

Si tu proveedor entrega una URL MySQL:

```bash
mysql "mysql://USUARIO_MYSQL:PASSWORD_MYSQL@HOST_MYSQL:3306/NOMBRE_BASE" < database/schema.sql
```

4. En Render, coloca esas credenciales en las variables del backend.
5. Despliega el backend y prueba:

```bash
curl https://liga-mx-store-backend.onrender.com/api/health
curl https://liga-mx-store-backend.onrender.com/api/products
```

## Orden recomendado de despliegue

1. Crea o prepara MySQL externo.
2. Importa `database/schema.sql`.
3. Crea el backend en Render con Root Directory `backend`.
4. Configura variables del backend, dejando `FRONTEND_URL` con la URL final del frontend si ya la sabes. Si no, colocala despues.
5. Despliega el backend y confirma `/api/health`.
6. Crea el frontend en Render con Root Directory `frontend`.
7. Configura `VITE_API_URL` con la URL del backend.
8. Despliega el frontend.
9. Actualiza `FRONTEND_URL` del backend con la URL real del frontend y redeploy del backend.
10. Prueba registro, login, catalogo, carrito y pedido.

## Blueprint opcional

El archivo `render.yaml` permite crear ambos servicios como Blueprint desde Render. Aun asi, debes completar manualmente las variables marcadas como `sync: false`, especialmente las credenciales MySQL y, si lo usas, `STRIPE_SECRET_KEY`.
