<?php

require_once __DIR__ . '/config/database.php';

function send_cors_headers(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $frontendUrl = rtrim((string) env_value('FRONTEND_URL', ''), '/');

    if ($frontendUrl !== '' && $origin === $frontendUrl) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
    } elseif ($frontendUrl === '') {
        header('Access-Control-Allow-Origin: ' . ($origin ?: '*'));
        if ($origin !== '') {
            header('Vary: Origin');
        }
    }

    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
}

$requestPath = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';
if (preg_match('#^/assets/jerseys/[a-z0-9-]+\.svg$#', $requestPath)) {
    $assetRoot = realpath(__DIR__ . '/assets/jerseys');
    $assetFile = realpath(__DIR__ . $requestPath);

    if ($assetRoot && $assetFile && str_starts_with($assetFile, $assetRoot) && is_file($assetFile)) {
        send_cors_headers();
        header('Content-Type: image/svg+xml; charset=utf-8');
        header('Cache-Control: public, max-age=3600');
        if ($_SERVER['REQUEST_METHOD'] !== 'HEAD') {
            readfile($assetFile);
        }
        exit;
    }
}

send_cors_headers();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/core/Response.php';
require_once __DIR__ . '/core/Request.php';
require_once __DIR__ . '/controllers/AuthController.php';
require_once __DIR__ . '/controllers/ProductController.php';
require_once __DIR__ . '/controllers/CartController.php';
require_once __DIR__ . '/controllers/OrderController.php';
require_once __DIR__ . '/controllers/PaymentController.php';

$method = $_SERVER['REQUEST_METHOD'];
$path = route_path();

try {
    if ($method === 'GET' && $path === '/api/health') {
        json_response(['status' => 'ok']);
    }

    if ($method === 'POST' && $path === '/api/auth/register') register_user();
    if ($method === 'POST' && $path === '/api/auth/login') login_user();

    if ($method === 'GET' && $path === '/api/products') list_products();
    if ($method === 'GET' && preg_match('#^/api/products/(\d+)$#', $path, $m)) get_product((int) $m[1]);
    if ($method === 'POST' && $path === '/api/products') save_product();
    if ($method === 'PUT' && preg_match('#^/api/products/(\d+)$#', $path, $m)) save_product((int) $m[1]);
    if ($method === 'DELETE' && preg_match('#^/api/products/(\d+)$#', $path, $m)) delete_product((int) $m[1]);

    if ($method === 'GET' && $path === '/api/cart') list_cart();
    if ($method === 'POST' && $path === '/api/cart') upsert_cart();
    if ($method === 'PUT' && $path === '/api/cart') update_cart();
    if ($method === 'DELETE' && $path === '/api/cart') delete_cart_item();

    if ($method === 'GET' && $path === '/api/orders') list_orders();
    if ($method === 'POST' && $path === '/api/orders') create_order();
    if ($method === 'GET' && $path === '/api/admin/orders') list_admin_orders();
    if ($method === 'GET' && preg_match('#^/api/ticket/(\d+)$#', $path, $m)) get_ticket((int) $m[1]);

    if ($method === 'POST' && $path === '/api/payments/create') create_payment();
    if ($method === 'GET' && $path === '/api/payments/verify') verify_payment();

    fail('Ruta no encontrada: ' . $path, 404);
} catch (Throwable $e) {
    fail('Error del servidor: ' . $e->getMessage(), 500);
}
