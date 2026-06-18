# Cancha Elite | Tienda Liga MX

Sistema de tienda en línea para examen con React + Vite + Tailwind CSS, API REST en PHP y MySQL.

## Funcionalidades

- Registro e inicio de sesión.
- Catálogo de camisas de América, Chivas, Cruz Azul, Pumas, Tigres, Monterrey, Toluca, Santos, Pachuca y León.
- Búsqueda, filtro por equipo y filtro por talla.
- Carrito de compras persistente.
- Pedidos, historial de compras y ticket imprimible.
- Control de inventario por talla.
- Panel administrador para agregar, editar y eliminar productos.
- Gestión de stock.
- Integración Stripe preparada; si no hay clave, usa pago simulado funcional.

## Requisitos

- Node.js 20 o superior.
- PHP 8.1 o superior con extensión PDO MySQL (`pdo_mysql`).
- MySQL o MariaDB.

En Debian/Ubuntu, si la API muestra `could not find driver`, instala el driver:

```bash
sudo apt install php-mysql
sudo systemctl restart apache2
```

Si usas el servidor embebido con `php -S`, cierra y vuelve a ejecutar el comando del backend.

## Instalación

1. Crear la base de datos y cargar datos:

```bash
cd /home/alexis/liga-mx-store
mysql -u root -p < database/schema.sql
```

2. Revisar credenciales del backend:

```bash
nano backend/.env
```

Si tu MySQL no usa `root` sin contraseña, ajusta `DB_USER` y `DB_PASS`.

3. Instalar dependencias frontend:

```bash
cd /home/alexis/liga-mx-store/frontend
npm install
```

## Comandos para iniciar

Backend:

```bash
cd /home/alexis/liga-mx-store/backend
php -S 0.0.0.0:8000 router.php
```

Frontend:

```bash
cd /home/alexis/liga-mx-store/frontend
npm run dev
```

Abrir:

```text
https://repository-name-liga-mx-store.onrender.com
```

## Usuario administrador

```text
Correo: admin@canchaelite.mx
Contraseña: admin123
```

## Stripe

El archivo `backend/.env` incluye:

```text
STRIPE_SECRET_KEY=
```

Si está vacío, el endpoint `/api/payments/create` aprueba un pago simulado. Para usar Stripe real, instala Stripe PHP SDK en producción y reemplaza el bloque demo de `PaymentController.php` por la creación de un `PaymentIntent`.

## Despliegue con HTTPS

1. Compilar frontend:

```bash
cd frontend
npm run build
```

2. Subir `frontend/dist/` al hosting público, por ejemplo `public_html/`.
3. Subir `backend/` a una carpeta API, por ejemplo `public_html/api-server/`.
4. Importar `database/schema.sql` en MySQL del hosting.
5. Editar `backend/.env` con credenciales reales y un `JWT_SECRET` fuerte.
6. Activar HTTPS con certificado SSL del hosting o Let's Encrypt.
7. Configurar `frontend/.env` antes de compilar con la URL HTTPS del backend:

```text
VITE_API_URL=https://liga-mx-store-backend.onrender.com
```

8. En Apache, conservar `backend/.htaccess` para que las rutas REST lleguen a `index.php`.

En producción no uses `admin123`; cambia la contraseña del admin después de importar.
