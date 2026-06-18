# Manual de Desarrollo

## 1. Planeación

Se separó el sistema en cuatro partes: frontend, backend, base de datos y documentación. El frontend consume una API REST; el backend valida usuarios, administra productos y descuenta stock; MySQL guarda usuarios, productos, pedidos, detalle de pedidos y carrito.

## 2. Base de datos

Se creó `database/schema.sql` con las tablas obligatorias:

- `usuarios`: clientes y administradores.
- `productos`: catálogo con equipo, precio, imagen y stock por talla.
- `pedidos`: encabezado de compra.
- `detalle_pedidos`: productos comprados por pedido.
- `carrito`: productos guardados antes de comprar.

También se insertó un administrador inicial y 10 productos, uno por equipo solicitado.

## 3. Backend PHP

El backend se construyó como API REST sin framework para que sea fácil de revisar en examen.

- `backend/index.php` recibe todas las rutas.
- `config/database.php` centraliza la conexión PDO.
- `core/Auth.php` genera y valida tokens HMAC.
- `controllers/AuthController.php` registra e inicia sesión.
- `controllers/ProductController.php` administra catálogo y CRUD admin.
- `controllers/CartController.php` maneja carrito.
- `controllers/OrderController.php` crea pedidos, descuenta inventario y genera ticket.
- `controllers/PaymentController.php` simula pago si no hay Stripe.

## 4. Frontend React

El frontend se creó con Vite, React Router y Tailwind CSS.

- `Home.jsx`: hero, búsqueda y filtros.
- `ProductDetail.jsx`: detalle de producto y selección de talla.
- `Cart.jsx`: carrito, pago y ticket.
- `Login.jsx` y `Register.jsx`: autenticación.
- `Orders.jsx`: historial de compras.
- `Admin.jsx`: panel para productos, stock y pedidos.

Se usaron contextos para mantener sesión y carrito:

- `AuthContext.jsx`
- `CartContext.jsx`

## 5. Interfaz

La interfaz usa una identidad visual propia: fondo claro, navbar fijo, hero oscuro con textura de cancha, tarjetas limpias y camisetas SVG locales. El diseño responde a celular y computadora con grids adaptables.

## 6. Flujo de compra

1. El usuario se registra o inicia sesión.
2. Busca o filtra productos por equipo y talla.
3. Agrega productos al carrito.
4. Presiona pagar.
5. Si `STRIPE_SECRET_KEY` está vacío, el backend responde con pago simulado.
6. El backend crea el pedido, registra detalles, descuenta stock y limpia carrito.
7. El frontend muestra el ticket imprimible.

## 7. Seguridad básica

- Contraseñas con `password_hash`.
- Tokens firmados con `JWT_SECRET`.
- Endpoints de administrador protegidos por rol.
- Consultas SQL con PDO preparado.

## 8. Mejoras posibles

- Integrar Stripe PHP SDK real con `PaymentIntent`.
- Agregar recuperación de contraseña.
- Subida real de imágenes desde el panel admin.
- Estados avanzados de envío.
- Tests automatizados de API.
