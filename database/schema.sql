CREATE DATABASE IF NOT EXISTS liga_mx_store CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE liga_mx_store;

DROP TABLE IF EXISTS carrito;
DROP TABLE IF EXISTS detalle_pedidos;
DROP TABLE IF EXISTS pedidos;
DROP TABLE IF EXISTS productos;
DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  telefono VARCHAR(25),
  direccion TEXT,
  rol ENUM('cliente', 'admin') NOT NULL DEFAULT 'cliente',
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(160) NOT NULL,
  equipo VARCHAR(60) NOT NULL,
  temporada VARCHAR(20) NOT NULL,
  descripcion TEXT NOT NULL,
  precio DECIMAL(10,2) NOT NULL,
  imagen VARCHAR(255) NOT NULL,
  stock_s INT NOT NULL DEFAULT 0,
  stock_m INT NOT NULL DEFAULT 0,
  stock_l INT NOT NULL DEFAULT 0,
  stock_xl INT NOT NULL DEFAULT 0,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE pedidos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  estado ENUM('pendiente', 'pagado', 'enviado', 'cancelado') NOT NULL DEFAULT 'pendiente',
  metodo_pago VARCHAR(40) NOT NULL DEFAULT 'simulado',
  fecha_pedido TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB;

CREATE TABLE detalle_pedidos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pedido_id INT NOT NULL,
  producto_id INT NOT NULL,
  talla ENUM('S', 'M', 'L', 'XL') NOT NULL,
  cantidad INT NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id)
) ENGINE=InnoDB;

CREATE TABLE carrito (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  producto_id INT NOT NULL,
  talla ENUM('S', 'M', 'L', 'XL') NOT NULL,
  cantidad INT NOT NULL DEFAULT 1,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY carrito_unico (usuario_id, producto_id, talla),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

INSERT INTO usuarios (nombre, email, password, telefono, direccion, rol) VALUES
('Administrador Cancha Elite', 'admin@canchaelite.mx', '$2y$12$g1h6OLLOEehL7YI55w9jd.It3Lwo26jQgpDjfK472mAC2aZXQDuQi', '5550001111', 'Oficina central', 'admin');

INSERT INTO productos (nombre, equipo, temporada, descripcion, precio, imagen, stock_s, stock_m, stock_l, stock_xl) VALUES
('Camisa local América Pro', 'América', '2026', 'Jersey local inspirado en colores clásicos, tela respirable y corte deportivo para uso diario o partido.', 1699.00, '/assets/jerseys/america.svg', 8, 14, 10, 6),
('Camisa local Chivas Pro', 'Chivas', '2026', 'Diseño de franjas verticales con cuello moderno, pensada para colección y entrenamiento ligero.', 1649.00, '/assets/jerseys/chivas.svg', 9, 12, 9, 5),
('Camisa Cruz Azul Estadio', 'Cruz Azul', '2026', 'Azul intenso con detalles de contraste, acabado ligero y resistente para aficionado exigente.', 1599.00, '/assets/jerseys/cruz-azul.svg', 7, 10, 11, 4),
('Camisa Pumas Universitaria', 'Pumas', '2026', 'Base clara con gráfico central, corte cómodo y textura suave para uso casual.', 1549.00, '/assets/jerseys/pumas.svg', 6, 11, 8, 6),
('Camisa Tigres Norte', 'Tigres', '2026', 'Amarillo vibrante con bloques azules, ideal para destacar en tribuna o colección.', 1699.00, '/assets/jerseys/tigres.svg', 10, 13, 7, 5),
('Camisa Monterrey Rayada', 'Monterrey', '2026', 'Rayas azules verticales con apariencia premium y ajuste regular.', 1629.00, '/assets/jerseys/monterrey.svg', 8, 8, 10, 7),
('Camisa Toluca Diablo', 'Toluca', '2026', 'Rojo sólido con detalles blancos, fabricada para comodidad y durabilidad.', 1499.00, '/assets/jerseys/toluca.svg', 7, 12, 8, 6),
('Camisa Santos Laguna', 'Santos', '2026', 'Franjas verdes horizontales, tejido fresco y sensación ligera.', 1499.00, '/assets/jerseys/santos.svg', 5, 10, 9, 5),
('Camisa Pachuca Tuzos', 'Pachuca', '2026', 'Rayas azules con detalles dorados, corte limpio de presentación profesional.', 1529.00, '/assets/jerseys/pachuca.svg', 6, 9, 7, 4),
('Camisa León Esmeralda', 'León', '2026', 'Verde profundo con acentos claros, pieza moderna para aficionados del bajío.', 1519.00, '/assets/jerseys/leon.svg', 8, 10, 8, 5);
