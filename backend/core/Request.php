<?php

function body(): array
{
    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '[]', true);
    return is_array($data) ? $data : [];
}

function route_path(): string
{
    $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';
    $script = dirname($_SERVER['SCRIPT_NAME']);
    if ($script !== '/' && str_starts_with($path, $script)) {
        $path = substr($path, strlen($script));
    }
    return '/' . trim($path, '/');
}
