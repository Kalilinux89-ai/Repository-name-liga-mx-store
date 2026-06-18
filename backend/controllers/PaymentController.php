<?php

require_once __DIR__ . '/../core/Auth.php';
require_once __DIR__ . '/../core/Request.php';

function create_payment(): void
{
    $user = current_user();
    $data = body();

    json_response([
        'mode' => 'stripe_demo',
        'session_id' => 'cs_demo_' . bin2hex(random_bytes(12)),
        'message' => 'Sesión demo de Stripe creada. No se realizará ningún cobro real.',
        'amount' => (float) ($data['total'] ?? 0),
        'customer_email' => $user['email'],
    ]);
}

function verify_payment(): void
{
    current_user();
    $sessionId = $_GET['session_id'] ?? '';

    if (!is_string($sessionId) || !str_starts_with($sessionId, 'cs_demo_')) {
        fail('Sesión demo inválida', 422);
    }

    json_response([
        'message' => 'Pago demo confirmado',
        'session_id' => $sessionId,
        'payment_status' => 'paid',
    ]);
}
