<?php
declare(strict_types=1);

namespace DiTik\Controllers;

use DiTik\Config\Database;
use DiTik\Middleware\AuthMiddleware;
use DiTik\Services\LicenseService;
use DiTik\Services\WorkerClient;

final class OverlayController
{
    private const ALLOWED_KEYS = [
        'chat',
        'join',
        'gift',
        'tap',
        'share',
        'follow',
        'top_like',
        'top_gift',
        'running_text',
        'music_request',
        'auto_caption',
    ];

    /**
     * @return array<string, mixed>
     */
    public static function listConfigs(): array
    {
        $user = AuthMiddleware::requireUser('member');
        $pdo = Database::connection();

        $stmt = $pdo->prepare('SELECT overlay_key, template_id, settings_json, updated_at FROM overlay_configs WHERE user_id = ?');
        $stmt->execute([$user['id']]);
        $rows = $stmt->fetchAll();

        $configs = [];
        foreach ($rows as $row) {
            $configs[$row['overlay_key']] = [
                'template_id' => $row['template_id'],
                'settings' => json_decode((string) $row['settings_json'], true) ?: [],
                'updated_at' => $row['updated_at'],
            ];
        }

        return [
            'ok' => true,
            'overlay_token' => $user['overlay_token'],
            'configs' => $configs,
        ];
    }

    /**
     * @param array<string, mixed> $body
     * @return array<string, mixed>
     */
    public static function saveConfig(string $key, array $body): array
    {
        $user = AuthMiddleware::requireUser('member');
        if (!in_array($key, self::ALLOWED_KEYS, true)) {
            http_response_code(422);
            return ['ok' => false, 'message' => 'Jenis overlay tidak dikenali.'];
        }

        $templateId = trim((string) ($body['template_id'] ?? 'template-1'));
        $settings = is_array($body['settings'] ?? null) ? $body['settings'] : [];

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'INSERT INTO overlay_configs (user_id, overlay_key, template_id, settings_json)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE template_id = VALUES(template_id), settings_json = VALUES(settings_json)'
        );
        $stmt->execute([
            $user['id'],
            $key,
            $templateId,
            json_encode($settings, JSON_UNESCAPED_UNICODE),
        ]);

        // Broadcast update konfigurasi secara live ke overlay & worker
        WorkerClient::post('/internal/config-update', [
            'token' => $user['overlay_token'],
            'overlay_key' => $key,
            'template_id' => $templateId,
            'settings' => $settings,
        ]);

        return [
            'ok' => true,
            'message' => 'Pengaturan overlay berhasil disimpan.',
        ];
    }

    /**
     * Mengirim event demo / tes ke overlay yang sedang aktif
     *
     * @param array<string, mixed> $body
     * @return array<string, mixed>
     */
    public static function triggerTest(array $body): array
    {
        $user = AuthMiddleware::requireUser('member');
        $overlayKey = trim((string) ($body['overlay_key'] ?? 'chat'));
        $templateId = trim((string) ($body['template_id'] ?? 'template-1'));
        $payload = is_array($body['payload'] ?? null) ? $body['payload'] : [];

        if (!in_array($overlayKey, self::ALLOWED_KEYS, true)) {
            http_response_code(422);
            return ['ok' => false, 'message' => 'Jenis overlay tidak valid.'];
        }

        WorkerClient::post('/internal/test-event', [
            'token' => $user['overlay_token'],
            'overlay_key' => $overlayKey,
            'template_id' => $templateId,
            'payload' => $payload,
        ]);

        return [
            'ok' => true,
            'message' => 'Event demo berhasil dikirim ke overlay.',
        ];
    }

    /**
     * Broadcast teks Auto Caption real-time dari Tauri ke overlay
     *
     * @param array<string, mixed> $body
     * @return array<string, mixed>
     */
    public static function pushCaption(array $body): array
    {
        $user = AuthMiddleware::requireUser('member');
        $text = trim((string) ($body['text'] ?? ''));
        $isFinal = (bool) ($body['is_final'] ?? false);

        if ($text === '') {
            return ['ok' => true];
        }

        WorkerClient::post('/internal/caption', [
            'token' => $user['overlay_token'],
            'text' => $text,
            'is_final' => $isFinal,
            'timestamp' => time(),
        ]);

        return ['ok' => true];
    }

    /**
     * Verifikasi token overlay (dipanggil oleh halaman overlay OBS & WebSocket server).
     * Jika token tidak valid atau member sudah expired, overlay otomatis dihentikan.
     *
     * @return array<string, mixed>
     */
    public static function verifyToken(string $token): array
    {
        $token = trim($token);
        if ($token === '') {
            http_response_code(401);
            return ['ok' => false, 'valid' => false, 'reason' => 'Token overlay diperlukan.'];
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            "SELECT id, name, expired_at, status, overlay_token
             FROM users
             WHERE overlay_token = ? AND role = 'member'
             LIMIT 1"
        );
        $stmt->execute([$token]);
        $member = $stmt->fetch();

        if (!$member) {
            http_response_code(403);
            return ['ok' => false, 'valid' => false, 'reason' => 'Token overlay tidak valid.'];
        }

        if ($member['status'] !== 'active' || LicenseService::isExpired($member['expired_at'])) {
            http_response_code(403);
            return [
                'ok' => false,
                'valid' => false,
                'expired' => true,
                'reason' => 'Masa aktif lisensi telah berakhir. Overlay otomatis dinonaktifkan.',
            ];
        }

        // Sertakan konfigurasi overlay terbaru milik member
        $cfgStmt = $pdo->prepare('SELECT overlay_key, template_id, settings_json FROM overlay_configs WHERE user_id = ?');
        $cfgStmt->execute([$member['id']]);
        $configs = [];
        foreach ($cfgStmt->fetchAll() as $row) {
            $configs[$row['overlay_key']] = [
                'template_id' => $row['template_id'],
                'settings' => json_decode((string) $row['settings_json'], true) ?: [],
            ];
        }

        return [
            'ok' => true,
            'valid' => true,
            'member_name' => $member['name'],
            'expired_at' => $member['expired_at'],
            'configs' => $configs,
        ];
    }
}
