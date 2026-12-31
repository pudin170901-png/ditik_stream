<?php
declare(strict_types=1);

namespace DiTik\Controllers;

use DiTik\Config\Database;
use DiTik\Middleware\AuthMiddleware;
use DiTik\Services\WorkerClient;

final class LiveController
{
    /**
     * @param array<string, mixed> $body
     * @return array<string, mixed>
     */
    public static function connect(array $body): array
    {
        $user = AuthMiddleware::requireUser('member');
        $username = ltrim(trim((string) ($body['username'] ?? '')), '@');

        if ($username === '') {
            http_response_code(422);
            return ['ok' => false, 'message' => 'Masukkan username TikTok terlebih dahulu.'];
        }

        $pdo = Database::connection();
        $upd = $pdo->prepare('UPDATE users SET tiktok_username = ? WHERE id = ?');
        $upd->execute([$username, $user['id']]);

        // Ambil konfigurasi music request terbaru untuk diteruskan ke live session
        $cfgStmt = $pdo->prepare("SELECT settings_json FROM overlay_configs WHERE user_id = ? AND overlay_key = 'music_request' LIMIT 1");
        $cfgStmt->execute([$user['id']]);
        $cfgRow = $cfgStmt->fetch();
        $musicSettings = $cfgRow ? (json_decode((string) $cfgRow['settings_json'], true) ?: []) : [];

        $res = WorkerClient::post('/internal/connect', [
            'user_id' => (int) $user['id'],
            'token' => $user['overlay_token'],
            'username' => $username,
            'expired_at' => $user['expired_at'],
            'music_request_enabled' => (bool) ($musicSettings['enabled'] ?? false),
        ]);

        if (empty($res['ok'])) {
            http_response_code(400);
            return [
                'ok' => false,
                'connected' => false,
                'message' => $res['message'] ?? 'Akun tidak sedang LIVE atau username tidak ditemukan.',
            ];
        }

        return [
            'ok' => true,
            'connected' => true,
            'username' => $username,
            'room_id' => $res['room_id'] ?? null,
            'viewer_count' => $res['viewer_count'] ?? 0,
            'message' => "Berhasil terhubung ke LIVE @{$username}",
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function disconnect(): array
    {
        $user = AuthMiddleware::requireUser('member');
        WorkerClient::post('/internal/disconnect', [
            'token' => $user['overlay_token'],
        ]);

        return [
            'ok' => true,
            'connected' => false,
            'message' => 'Koneksi siaran TikTok telah diputuskan.',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function status(): array
    {
        $user = AuthMiddleware::requireUser('member');
        $res = WorkerClient::get('/internal/status?token=' . urlencode((string) $user['overlay_token']));

        return [
            'ok' => true,
            'connected' => (bool) ($res['connected'] ?? false),
            'username' => $res['username'] ?? $user['tiktok_username'],
            'viewer_count' => (int) ($res['viewer_count'] ?? 0),
            'like_count' => (int) ($res['like_count'] ?? 0),
            'connected_at' => $res['connected_at'] ?? null,
            'error' => $res['error'] ?? null,
        ];
    }
}
