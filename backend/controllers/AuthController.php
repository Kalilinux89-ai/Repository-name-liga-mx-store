<?php

require_once __DIR__ . '/../core/Auth.php';
require_once __DIR__ . '/../core/Request.php';

function register_user(): void
{
    $data = body();
    foreach (['nombre', 'email', 'password'] as $field) {
        if (empty($data[$field])) {
            fail("El campo {$field} es obligatorio");
        }
    }

    $stmt = db()->prepare('INSERT INTO usuarios (nombre, email, password, telefono, direccion, rol) VALUES (?, ?, ?, ?, ?, "cliente")');
    try {
        $stmt->execute([
            $data['nombre'],
            $data['email'],
            password_hash($data['password'], PASSWORD_BCRYPT),
            $data['telefono'] ?? '',
            $data['direccion'] ?? '',
        ]);
    } catch (PDOException $e) {
        fail('El correo ya está registrado', 409);
    }

    $id = db()->lastInsertId();
    $user = ['id' => (int) $id, 'nombre' => $data['nombre'], 'email' => $data['email'], 'rol' => 'cliente'];
    json_response(['user' => $user, 'token' => make_token($user)], 201);
}

function login_user(): void
{
    $data = body();
    $stmt = db()->prepare('SELECT id, nombre, email, password, rol FROM usuarios WHERE email = ?');
    $stmt->execute([$data['email'] ?? '']);
    $user = $stmt->fetch();

    if (!$user || !password_verify($data['password'] ?? '', $user['password'])) {
        fail('Credenciales incorrectas', 401);
    }

    unset($user['password']);
    json_response(['user' => $user, 'token' => make_token($user)]);
}
