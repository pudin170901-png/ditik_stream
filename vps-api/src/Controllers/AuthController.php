<?php
declare(strict_types=1);

namespace DiTik\Controllers;

use DiTik\Config\Database;
use DiTik\Config\Env;
use DiTik\Middleware\AuthMiddleware;
use DiTik\Services\LicenseService;

final class AuthController
{
    /**
     * @param array<string, mixed> $body
     * @return array<string, mixed>
     */
    public static function login(array $body): array
    {
        $licenseKey = strtolower(trim((string) ($body['license_key'] ?? '')));
        $deviceId = trim((string) ($body['device_id'] ?? ''));

        if ($licenseKey === '') {
            http_response_code(422);
            return ['ok' => false, 'message' => 'Masukkan kode lisensi terlebih dahulu.'];
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare('SELECT * FROM users WHERE LOWER(license_key) = ? LIMIT 1');
        $stmt->execute([$licenseKey]);
        $user = $stmt->fetch();

        if (!$user) {
            http_response_code(401);
            return ['ok' => false, 'message' => 'Kode lisensi tidak ditemukan.'];
        }

        if ($user['status'] !== 'active') {
            http_response_code(403);
            return ['ok' => false, 'message' => 'Lisensi ini sedang dinonaktifkan.'];
        }

        if ($user['role'] === 'member' && LicenseService::isExpired($user['expired_at'])) {
            http_response_code(403);
            return ['ok' => false, 'message' => 'Masa aktif lisensi sudah habis. Hubungi admin untuk perpanjang.'];
        }

        // Siap untuk penguncian 1 PC = 1 device di masa mendatang
        $enforceDeviceLock = Env::bool('DEVICE_LOCK_ENFORCED', false) || ((int) $user['device_lock_enabled'] === 1);
        if ($user['role'] === 'member' && $deviceId !== '') {
            if ($enforceDeviceLock && !empty($user['device_id']) && $user['device_id'] !== $deviceId) {
                http_response_code(403);
                return [
                    'ok' => false,
                    'message' => 'Lisensi ini sudah terikat pada perangkat PC lain.',
                ];
            }
            if (empty($user['device_id'])) {
                $upd = $pdo->prepare('UPDATE users SET device_id = ? WHERE id = ?');
                $upd->execute([$deviceId, $user['id']]);
            }
        }

        $authToken = LicenseService::generateSessionToken();
        $expiresAt = date('Y-m-d H:i:s', time() + 60 * 60 * 24 * 30);

        $ins = $pdo->prepare(
            'INSERT INTO sessions (user_id, auth_token, device_id, expires_at) VALUES (?, ?, ?, ?)'
        );
        $ins->execute([$user['id'], $authToken, $deviceId !== '' ? $deviceId : null, $expiresAt]);

        return [
            'ok' => true,
            'token' => $authToken,
            'user' => [
                'id' => (int) $user['id'],
                'name' => $user['name'],
                'role' => $user['role'],
                'license_key' => $user['license_key'],
                'overlay_token' => $user['overlay_token'],
                'expired_at' => $user['expired_at'],
                'tiktok_username' => $user['tiktok_username'],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function logout(): array
    {
        $user = AuthMiddleware::requireUser();
        $pdo = Database::connection();
        $stmt = $pdo->prepare('DELETE FROM sessions WHERE auth_token = ?');
        $stmt->execute([$user['auth_token']]);

        return ['ok' => true, 'message' => 'Berhasil logout.'];
    }

    /**
     * @return array<string, mixed>
     */
    public static function me(): array
    {
        $user = AuthMiddleware::requireUser();
        return [
            'ok' => true,
            'user' => [
                'id' => (int) $user['id'],
                'name' => $user['name'],
                'role' => $user['role'],
                'license_key' => $user['license_key'],
                'overlay_token' => $user['overlay_token'],
                'expired_at' => $user['expired_at'],
                'tiktok_username' => $user['tiktok_username'],
            ],
        ];
    }
}
