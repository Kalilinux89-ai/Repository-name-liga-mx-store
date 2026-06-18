<?php

require_once __DIR__ . '/../core/Auth.php';

function build_ticket(int $pedidoId, array $user): array
{
    $stmt = db()->prepare('SELECT p.*, u.nombre AS cliente FROM pedidos p JOIN usuarios u ON u.id = p.usuario_id WHERE p.id = ?');
    $stmt->execute([$pedidoId]);
    $order = $stmt->fetch();
    if (!$order) fail('Pedido no encontrado', 404);

    if ($user['rol'] !== 'admin' && (int) $order['usuario_id'] !== (int) $user['id']) {
        fail('No puedes ver este ticket', 403);
    }

    $items = db()->prepare('SELECT d.*, pr.nombre FROM detalle_pedidos d JOIN productos pr ON pr.id = d.producto_id WHERE d.pedido_id = ?');
    $items->execute([$pedidoId]);

    return [
        'id' => (int) $order['id'],
        'fecha' => $order['fecha_pedido'],
        'cliente' => $order['cliente'],
        'metodo_pago' => $order['metodo_pago'],
        'total' => (float) $order['total'],
        'items' => $items->fetchAll(),
    ];
}

function list_orders(): void
{
    $user = current_user();
    $stmt = db()->prepare('SELECT * FROM pedidos WHERE usuario_id = ? ORDER BY fecha_pedido DESC');
    $stmt->execute([$user['id']]);
    $orders = $stmt->fetchAll();

    foreach ($orders as &$order) {
        $items = db()->prepare('SELECT d.*, p.nombre FROM detalle_pedidos d JOIN productos p ON p.id = d.producto_id WHERE d.pedido_id = ?');
        $items->execute([$order['id']]);
        $order['items'] = $items->fetchAll();
    }

    json_response(['orders' => $orders]);
}

function list_admin_orders(): void
{
    require_admin();
    $stmt = db()->query('SELECT p.*, u.nombre AS cliente FROM pedidos p JOIN usuarios u ON u.id = p.usuario_id ORDER BY p.fecha_pedido DESC');
    json_response(['orders' => $stmt->fetchAll()]);
}

function create_order(): void
{
    $user = current_user();
    $data = body();
    $pdo = db();
    $pdo->beginTransaction();

    try {
        $cart = $pdo->prepare('SELECT c.*, p.nombre, p.precio, p.stock_s, p.stock_m, p.stock_l, p.stock_xl FROM carrito c JOIN productos p ON p.id = c.producto_id WHERE c.usuario_id = ? FOR UPDATE');
        $cart->execute([$user['id']]);
        $items = $cart->fetchAll();
        if (!$items) {
            throw new RuntimeException('El carrito está vacío');
        }

        $total = 0;
        foreach ($items as $item) {
            $stockField = 'stock_' . strtolower($item['talla']);
            if ((int) $item[$stockField] < (int) $item['cantidad']) {
                throw new RuntimeException('Stock insuficiente para ' . $item['nombre'] . ' talla ' . $item['talla']);
            }
            $total += (float) $item['precio'] * (int) $item['cantidad'];
        }

        $pdo->prepare("INSERT INTO pedidos (usuario_id, total, estado, metodo_pago) VALUES (?, ?, 'pagado', ?)")
            ->execute([$user['id'], $total, $data['metodo_pago'] ?? 'simulado']);
        $pedidoId = (int) $pdo->lastInsertId();

        foreach ($items as $item) {
            $subtotal = (float) $item['precio'] * (int) $item['cantidad'];
            $pdo->prepare('INSERT INTO detalle_pedidos (pedido_id, producto_id, talla, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?, ?)')
                ->execute([$pedidoId, $item['producto_id'], $item['talla'], $item['cantidad'], $item['precio'], $subtotal]);
            $stockField = 'stock_' . strtolower($item['talla']);
            $pdo->prepare("UPDATE productos SET {$stockField} = {$stockField} - ? WHERE id = ?")
                ->execute([$item['cantidad'], $item['producto_id']]);
        }

        $pdo->prepare('DELETE FROM carrito WHERE usuario_id = ?')->execute([$user['id']]);
        $pdo->commit();
        json_response(['message' => 'Pedido creado', 'ticket' => build_ticket($pedidoId, $user)], 201);
    } catch (Throwable $e) {
        $pdo->rollBack();
        fail($e->getMessage(), 422);
    }
}

function get_ticket(int $id): void
{
    $user = current_user();
    json_response(['ticket' => build_ticket($id, $user)]);
}
