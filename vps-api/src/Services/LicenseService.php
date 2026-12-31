<?php
declare(strict_types=1);

namespace DiTik\Services;

use PDO;

final class LicenseService
{
    /**
     * Format lisensi: awalan "zas-" (huruf kecil) + 8 karakter acak huruf kecil & angka.
     * Total tepat 12 karakter (minimal 12, maksimal 12), semua huruf kecil.
     */
    private const PREFIX = 'zas-';
    private const TOTAL_LENGTH = 12;
    private const CHARSET = '0123456789abcdefghijklmnopqrstuvwxyz';

    public static function generateUniqueLicense(PDO $pdo): string
    {
        $randomLen = self::TOTAL_LENGTH - strlen(self::PREFIX);
        $maxIndex = strlen(self::CHARSET) - 1;

        for ($attempt = 0; $attempt < 20; $attempt++) {
            $suffix = '';
            for ($i = 0; $i < $randomLen; $i++) {
                $suffix .= self::CHARSET[random_int(0, $maxIndex)];
            }
            $candidate = strtolower(self::PREFIX . $suffix);

            $stmt = $pdo->prepare('SELECT id FROM users WHERE license_key = ? LIMIT 1');
            $stmt->execute([$candidate]);
            if (!$stmt->fetch()) {
                return $candidate;
            }
        }

        throw new \RuntimeException('Gagal membuat lisensi unik.');
    }

    public static function generateOverlayToken(): string
    {
        return bin2hex(random_bytes(24));
    }

    public static function generateSessionToken(): string
    {
        return bin2hex(random_bytes(32));
    }

    public static function isExpired(?string $expiredAt): bool
    {
        if ($expiredAt === null || $expiredAt === '') {
            return false;
        }
        $ts = strtotime($expiredAt);
        return $ts !== false && $ts < time();
    }
}
