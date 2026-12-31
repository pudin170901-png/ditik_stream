<?php
declare(strict_types=1);

namespace DiTik\Controllers;

use DiTik\Config\Database;
use DiTik\Middleware\AuthMiddleware;
use DiTik\Services\LicenseService;
use DiTik\Services\WorkerClient;

final class MemberController
{
    /**
     * @return array<string, mixed>
     */
    public static function index(): array
    {
        AuthMiddleware::requireUser('admin');
        $pdo = Database::connection();
        $stmt = $pdo->query(
            "SELECT id, name, license_key, overlay_token, expired_at, status, device_id, tiktok_username, created_at
             FROM users
             WHERE role = 'member'
             ORDER BY id DESC"
        );
        $rows = $stmt->fetchAll();

        $members = array_map(static function (array $row): array {
            $expired = LicenseService::isExpired($row['expired_at']);
            return [
                'id' => (int) $row['id'],
                'name' => $row['name'],
                'license_key' => $row['license_key'],
                'overlay_token' => $row['overlay_token'],
                'expired_at' => $row['expired_at'],
                'status' => $expired ? 'expired' : $row['status'],
                'device_id' => $row['device_id'],
                'tiktok_username' => $row['tiktok_username'],
                'created_at' => $row['created_at'],
            ];
        }, $rows);

        return ['ok' => true, 'members' => $members];
    }

    /**
     * Tambah member baru: input nama member & tanggal expired -> otomatis generate lisensi zas-xxxxxxxx (12 char, huruf kecil)
     *
     * @param array<string, mixed> $body
     * @return array<string, mixed>
     */
    public static function store(array $body): array
    {
        AuthMiddleware::requireUser('admin');

        $name = trim((string) ($body['name'] ?? ''));
        $expiredInput = trim((string) ($body['expired_at'] ?? ''));

        if ($name === '') {
            http_response_code(422);
            return ['ok' => false, 'message' => 'Nama member wajib diisi.'];
        }
        if ($expiredInput === '') {
            http_response_code(422);
            return ['ok' => false, 'message' => 'Tanggal expired wajib diisi.'];
        }

        $expiredTs = strtotime($expiredInput);
        if ($expiredTs === false) {
            http_response_code(422);
            return ['ok' => false, 'message' => 'Format tanggal expired tidak valid.'];
        }
        $expiredAt = date('Y-m-d 23:59:59', $expiredTs);

        $pdo = Database::connection();
        $licenseKey = LicenseService::generateUniqueLicense($pdo);
        $overlayToken = LicenseService::generateOverlayToken();

        $stmt = $pdo->prepare(
            "INSERT INTO users (name, role, license_key, overlay_token, expired_at, status)
             VALUES (?, 'member', ?, ?, ?, 'active')"
        );
        $stmt->execute([$name, $licenseKey, $overlayToken, $expiredAt]);
        $id = (int) $pdo->lastInsertId();

        return [
            'ok' => true,
            'message' => 'Member berhasil ditambahkan.',
            'member' => [
                'id' => $id,
                'name' => $name,
                'license_key' => $licenseKey,
                'overlay_token' => $overlayToken,
                'expired_at' => $expiredAt,
                'status' => 'active',
            ],
        ];
    }

    /**
     * @param array<string, mixed> $body
     * @return array<string, mixed>
     */
    public static function update(int $id, array $body): array
    {
        AuthMiddleware::requireUser('admin');

        $name = trim((string) ($body['name'] ?? ''));
        $expiredInput = trim((string) ($body['expired_at'] ?? ''));
        $status = trim((string) ($body['status'] ?? 'active'));
        if (!in_array($status, ['active', 'suspended'], true)) {
            $status = 'active';
        }

        if ($name === '' || $expiredInput === '') {
            http_response_code(422);
            return ['ok' => false, 'message' => 'Nama member dan tanggal expired wajib diisi.'];
        }

        $expiredTs = strtotime($expiredInput);
        if ($expiredTs === false) {
            http_response_code(422);
            return ['ok' => false, 'message' => 'Format tanggal expired tidak valid.'];
        }
        $expiredAt = date('Y-m-d 23:59:59', $expiredTs);

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            "UPDATE users SET name = ?, expired_at = ?, status = ? WHERE id = ? AND role = 'member'"
        );
        $stmt->execute([$name, $expiredAt, $status, $id]);

        if ($stmt->rowCount() === 0) {
            $check = $pdo->prepare("SELECT id FROM users WHERE id = ? AND role = 'member'");
            $check->execute([$id]);
            if (!$check->fetch()) {
                http_response_code(404);
                return ['ok' => false, 'message' => 'Member tidak ditemukan.'];
            }
        }

        return ['ok' => true, 'message' => 'Data member berhasil diperbarui.'];
    }

    /**
     * Perpanjang masa aktif member (tambah hari atau set tanggal baru)
     *
     * @param array<string, mixed> $body
     * @return array<string, mixed>
     */
    public static function extend(int $id, array $body): array
    {
        AuthMiddleware::requireUser('admin');
        $pdo = Database::connection();

        $stmt = $pdo->prepare("SELECT id, expired_at, overlay_token FROM users WHERE id = ? AND role = 'member' LIMIT 1");
        $stmt->execute([$id]);
        $member = $stmt->fetch();
        if (!$member) {
            http_response_code(404);
            return ['ok' => false, 'message' => 'Member tidak ditemukan.'];
        }

        $days = (int) ($body['days'] ?? 30);
        $newDateInput = trim((string) ($body['expired_at'] ?? ''));

        if ($newDateInput !== '' && strtotime($newDateInput) !== false) {
            $newExpiredAt = date('Y-m-d 23:59:59', strtotime($newDateInput));
        } else {
            $days = max(1, min(3650, $days));
            $baseTs = max(time(), strtotime((string) $member['expired_at']) ?: time());
            $newExpiredAt = date('Y-m-d 23:59:59', $baseTs + ($days * 86400));
        }

        $upd = $pdo->prepare("UPDATE users SET expired_at = ?, status = 'active' WHERE id = ?");
        $upd->execute([$newExpiredAt, $id]);

        return [
            'ok' => true,
            'message' => 'Masa aktif member berhasil diperpanjang.',
            'expired_at' => $newExpiredAt,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function destroy(int $id): array
    {
        AuthMiddleware::requireUser('admin');
        $pdo = Database::connection();

        $stmt = $pdo->prepare("SELECT id, overlay_token FROM users WHERE id = ? AND role = 'member' LIMIT 1");
        $stmt->execute([$id]);
        $member = $stmt->fetch();
        if (!$member) {
            http_response_code(404);
            return ['ok' => false, 'message' => 'Member tidak ditemukan.'];
        }

        // Putuskan koneksi live member di VPS jika masih aktif
        WorkerClient::post('/internal/disconnect', [
            'token' => $member['overlay_token'],
        ]);

        $del = $pdo->prepare("DELETE FROM users WHERE id = ? AND role = 'member'");
        $del->execute([$id]);

        return ['ok' => true, 'message' => 'Member berhasil dihapus.'];
    }
}
