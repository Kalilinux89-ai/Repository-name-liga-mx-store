<?php

require_once __DIR__ . '/../core/Auth.php';
require_once __DIR__ . '/../core/Request.php';

function register_user(): void
{
    $data = body();
    error_log('[register_user] req.body: ' . json_encode(mask_sensitive_register_data($data), JSON_UNESCAPED_UNICODE));

    foreach (['nombre', 'correo', 'password'] as $field) {
        if (empty($data[$field])) {
            fail("El campo {$field} es obligatorio");
        }
    }

    $email = trim((string) $data['correo']);
    error_log('[register_user] correo recibido: ' . $email);

    $existingStmt = db()->prepare('SELECT id, nombre, email, rol FROM usuarios WHERE email = ? LIMIT 1');
    $existingStmt->execute([$email]);
    $existingUser = $existingStmt->fetch();
    error_log('[register_user] resultado SELECT usuario existente: ' . json_encode($existingUser ?: null, JSON_UNESCAPED_UNICODE));

    if ($existingUser) {
        fail('El correo ya está registrado', 409);
    }

    $stmt = db()->prepare('INSERT INTO usuarios (nombre, email, password, telefono, direccion, rol) VALUES (?, ?, ?, ?, ?, "cliente")');
    try {
        $stmt->execute([
            $data['nombre'],
            $email,
            password_hash($data['password'], PASSWORD_BCRYPT),
            $data['telefono'] ?? '',
            $data['direccion'] ?? '',
        ]);
    } catch (PDOException $e) {
        error_log('[register_user] error INSERT usuarios: ' . $e->getMessage());
        if ($e->getCode() === '23000') {
            fail('El correo ya está registrado', 409);
        }
        throw $e;
    }

    $id = db()->lastInsertId();
    $user = ['id' => (int) $id, 'nombre' => $data['nombre'], 'email' => $email, 'rol' => 'cliente'];
    json_response(['user' => $user, 'token' => make_token($user)], 201);
}

function mask_sensitive_register_data(array $data): array
{
    if (array_key_exists('password', $data)) {
        $data['password'] = '[hidden]';
    }

    return $data;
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
