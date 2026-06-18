<?php

require_once __DIR__ . '/../core/Auth.php';
require_once __DIR__ . '/../core/Request.php';

function product_row(array $row): array
{
    $row['stock_total'] = (int) $row['stock_s'] + (int) $row['stock_m'] + (int) $row['stock_l'] + (int) $row['stock_xl'];
    return $row;
}

function list_products(): void
{
    $stmt = db()->query('SELECT * FROM productos ORDER BY equipo, nombre');
    json_response(['products' => array_map('product_row', $stmt->fetchAll())]);
}

function get_product(int $id): void
{
    $stmt = db()->prepare('SELECT * FROM productos WHERE id = ?');
    $stmt->execute([$id]);
    $product = $stmt->fetch();
    if (!$product) fail('Producto no encontrado', 404);
    json_response(['product' => product_row($product)]);
}

function save_product(?int $id = null): void
{
    require_admin();
    $data = body();
    $fields = ['nombre', 'equipo', 'temporada', 'descripcion', 'precio', 'imagen', 'stock_s', 'stock_m', 'stock_l', 'stock_xl'];
    foreach ($fields as $field) {
        if (!isset($data[$field])) fail("Falta {$field}");
    }

    if ($id) {
        $sql = 'UPDATE productos SET nombre=?, equipo=?, temporada=?, descripcion=?, precio=?, imagen=?, stock_s=?, stock_m=?, stock_l=?, stock_xl=? WHERE id=?';
        $params = [$data['nombre'], $data['equipo'], $data['temporada'], $data['descripcion'], $data['precio'], $data['imagen'], $data['stock_s'], $data['stock_m'], $data['stock_l'], $data['stock_xl'], $id];
        db()->prepare($sql)->execute($params);
        json_response(['message' => 'Producto actualizado']);
    }

    $sql = 'INSERT INTO productos (nombre, equipo, temporada, descripcion, precio, imagen, stock_s, stock_m, stock_l, stock_xl) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    db()->prepare($sql)->execute([$data['nombre'], $data['equipo'], $data['temporada'], $data['descripcion'], $data['precio'], $data['imagen'], $data['stock_s'], $data['stock_m'], $data['stock_l'], $data['stock_xl']]);
    json_response(['message' => 'Producto creado', 'id' => db()->lastInsertId()], 201);
}

function delete_product(int $id): void
{
    require_admin();
    db()->prepare('DELETE FROM productos WHERE id = ?')->execute([$id]);
    json_response(['message' => 'Producto eliminado']);
}
