<?php
declare(strict_types=1);

// Front Controller API DiTik — PHP 8.2+
// Domain produksi: https://ditik.saz.web.id/api/*

spl_autoload_register(static function (string $class): void {
    $prefix = 'DiTik\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }
    $relative = substr($class, strlen($prefix));
    $file = dirname(__DIR__) . '/src/' . str_replace('\\', '/', $relative) . '.php';
    if (is_file($file)) {
        require_once $file;
    }
});

use DiTik\Config\Env;
use DiTik\Controllers\AuthController;
use DiTik\Controllers\AvatarProxyController;
use DiTik\Controllers\LiveController;
use DiTik\Controllers\MemberController;
use DiTik\Controllers\OverlayController;

Env::load(dirname(__DIR__) . '/.env');

// CORS headers (mendukung Tauri v2 desktop & OBS browser source)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Content-Type: application/json; charset=utf-8');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = preg_replace('#^/api#', '', rtrim($uriPath, '/')) ?: '/';

// Proxy avatar TikTok langsung (mengembalikan binary image, bukan JSON)
if ($method === 'GET' && $path === '/avatar') {
    AvatarProxyController::serve((string) ($_GET['url'] ?? ''));
}

$rawBody = file_get_contents('php://input');
$body = [];
if (is_string($rawBody) && $rawBody !== '') {
    $decoded = json_decode($rawBody, true);
    if (is_array($decoded)) {
        $body = $decoded;
    }
}

try {
    $response = match (true) {
        // Health check
        $method === 'GET' && $path === '/health' => [
            'ok' => true,
            'service' => 'DiTik API',
            'php' => PHP_VERSION,
            'time' => date(DATE_ATOM),
        ],

        // Auth
        $method === 'POST' && $path === '/auth/login' => AuthController::login($body),
        $method === 'POST' && $path === '/auth/logout' => AuthController::logout(),
        $method === 'GET' && $path === '/auth/me' => AuthController::me(),

        // Admin — Kelola Data Member
        $method === 'GET' && $path === '/admin/members' => MemberController::index(),
        $method === 'POST' && $path === '/admin/members' => MemberController::store($body),
        $method === 'PUT' && (bool) preg_match('#^/admin/members/(\d+)$#', $path, $m) => MemberController::update((int) $m[1], $body),
        $method === 'POST' && (bool) preg_match('#^/admin/members/(\d+)/extend$#', $path, $m) => MemberController::extend((int) $m[1], $body),
        $method === 'DELETE' && (bool) preg_match('#^/admin/members/(\d+)$#', $path, $m) => MemberController::destroy((int) $m[1]),

        // Member — Koneksi TikTok Live
        $method === 'POST' && $path === '/live/connect' => LiveController::connect($body),
        $method === 'POST' && $path === '/live/disconnect' => LiveController::disconnect(),
        $method === 'GET' && $path === '/live/status' => LiveController::status(),

        // Member — Overlay & Configs
        $method === 'GET' && $path === '/overlay/configs' => OverlayController::listConfigs(),
        $method === 'PUT' && (bool) preg_match('#^/overlay/configs/([a-z_]+)$#', $path, $m) => OverlayController::saveConfig($m[1], $body),
        $method === 'POST' && $path === '/overlay/test' => OverlayController::triggerTest($body),
        $method === 'POST' && $path === '/overlay/caption' => OverlayController::pushCaption($body),
        $method === 'GET' && $path === '/overlay/verify' => OverlayController::verifyToken((string) ($_GET['token'] ?? '')),

        default => (static function (): array {
            http_response_code(404);
            return ['ok' => false, 'message' => 'Endpoint tidak ditemukan.'];
        })(),
    };

    echo json_encode($response, JSON_UNESCAPED_UNICODE);
} catch (\Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'message' => 'Terjadi kendala saat memproses permintaan. Silakan coba lagi.',
    ], JSON_UNESCAPED_UNICODE);
}
