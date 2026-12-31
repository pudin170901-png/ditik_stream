<?php
declare(strict_types=1);

namespace DiTik\Middleware;

use DiTik\Config\Database;
use DiTik\Services\LicenseService;

final class AuthMiddleware
{
    /**
     * @return array<string, mixed>
     */
    public static function requireUser(?string $requiredRole = null): array
    {
        $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
        if (!str_starts_with($header, 'Bearer ')) {
            self::abort(401, 'Sesi tidak ditemukan. Silakan login kembali.');
        }

        $token = trim(substr($header, 7));
        if ($token === '') {
            self::abort(401, 'Token tidak valid.');
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT u.id, u.name, u.role, u.license_key, u.overlay_token, u.expired_at, u.status, u.device_id, u.tiktok_username
             FROM sessions s
             INNER JOIN users u ON u.id = s.user_id
             WHERE s.auth_token = ? AND s.expires_at > NOW()
             LIMIT 1'
        );
        $stmt->execute([$token]);
        $user = $stmt->fetch();

        if (!$user) {
            self::abort(401, 'Sesi telah berakhir. Silakan login kembali.');
        }

        if ($user['status'] !== 'active') {
            self::abort(403, 'Akun Anda sedang dinonaktifkan.');
        }

        if ($user['role'] === 'member' && LicenseService::isExpired($user['expired_at'])) {
            self::abort(403, 'Masa aktif lisensi Anda telah berakhir. Silakan hubungi admin untuk perpanjangan.');
        }

        if ($requiredRole !== null && $user['role'] !== $requiredRole) {
            self::abort(403, 'Anda tidak memiliki izin untuk mengakses fitur ini.');
        }

        $user['auth_token'] = $token;
        return $user;
    }

    private static function abort(int $code, string $message): never
    {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => false, 'message' => $message], JSON_UNESCAPED_UNICODE);
        exit;
    }
}
