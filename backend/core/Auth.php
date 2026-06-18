<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/Response.php';

function make_token(array $user): string
{
    $payload = base64_encode(json_encode([
        'id' => (int) $user['id'],
        'rol' => $user['rol'],
        'exp' => time() + 60 * 60 * 24,
    ]));
    $signature = hash_hmac('sha256', $payload, env_value('JWT_SECRET', 'dev_secret'));
    return $payload . '.' . $signature;
}

function current_user(bool $required = true): ?array
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (!preg_match('/Bearer\s+(.+)/', $header, $matches)) {
        if ($required) fail('Token requerido', 401);
        return null;
    }

    [$payload, $signature] = array_pad(explode('.', $matches[1], 2), 2, '');
    $expected = hash_hmac('sha256', $payload, env_value('JWT_SECRET', 'dev_secret'));
    if (!hash_equals($expected, $signature)) {
        fail('Token inválido', 401);
    }

    $data = json_decode(base64_decode($payload), true);
    if (!$data || ($data['exp'] ?? 0) < time()) {
        fail('Token expirado', 401);
    }

    $stmt = db()->prepare('SELECT id, nombre, email, rol FROM usuarios WHERE id = ?');
    $stmt->execute([$data['id']]);
    $user = $stmt->fetch();
    if (!$user) {
        fail('Usuario no encontrado', 401);
    }
    return $user;
}

function require_admin(): array
{
    $user = current_user();
    if ($user['rol'] !== 'admin') {
        fail('Acceso exclusivo para administrador', 403);
    }
    return $user;
}
