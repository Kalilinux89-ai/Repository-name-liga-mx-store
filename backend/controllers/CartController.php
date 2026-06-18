<?php

require_once __DIR__ . '/../core/Auth.php';
require_once __DIR__ . '/../core/Request.php';

function list_cart(): void
{
    $user = current_user();
    $stmt = db()->prepare('SELECT c.producto_id, c.talla, c.cantidad, p.* FROM carrito c JOIN productos p ON p.id = c.producto_id WHERE c.usuario_id = ? ORDER BY c.id DESC');
    $stmt->execute([$user['id']]);
    $items = [];
    foreach ($stmt->fetchAll() as $row) {
        $items[] = [
            'producto_id' => (int) $row['producto_id'],
            'talla' => $row['talla'],
            'cantidad' => (int) $row['cantidad'],
            'producto' => product_row($row),
        ];
    }
    json_response(['items' => $items]);
}

function upsert_cart(): void
{
    $user = current_user();
    $data = body();
    $productoId = (int) ($data['producto_id'] ?? 0);
    $talla = strtoupper($data['talla'] ?? 'M');
    $cantidad = max(1, (int) ($data['cantidad'] ?? 1));

    db()->prepare('INSERT INTO carrito (usuario_id, producto_id, talla, cantidad) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE cantidad = cantidad + VALUES(cantidad)')
        ->execute([$user['id'], $productoId, $talla, $cantidad]);
    list_cart();
}

function update_cart(): void
{
    $user = current_user();
    $data = body();
    db()->prepare('UPDATE carrito SET cantidad = ? WHERE usuario_id = ? AND producto_id = ? AND talla = ?')
        ->execute([max(1, (int) $data['cantidad']), $user['id'], (int) $data['producto_id'], strtoupper($data['talla'])]);
    list_cart();
}

function delete_cart_item(): void
{
    $user = current_user();
    db()->prepare('DELETE FROM carrito WHERE usuario_id = ? AND producto_id = ? AND talla = ?')
        ->execute([$user['id'], (int) ($_GET['producto_id'] ?? 0), strtoupper($_GET['talla'] ?? '')]);
    list_cart();
}
