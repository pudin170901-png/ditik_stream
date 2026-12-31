<?php
declare(strict_types=1);

namespace DiTik\Services;

use DiTik\Config\Env;

final class WorkerClient
{
    /**
     * Mengirim perintah ke service live internal di VPS.
     * Semua error internal disaring agar TIDAK PERNAH menyebut "worker error" ke pengguna.
     *
     * @param array<string, mixed> $payload
     * @return array<string, mixed>
     */
    public static function post(string $path, array $payload): array
    {
        $baseUrl = rtrim(Env::get('WORKER_URL', 'http://127.0.0.1:4100'), '/');
        $secret = Env::get('WORKER_SECRET', '');
        $url = $baseUrl . $path;

        $ch = curl_init($url);
        if ($ch === false) {
            return [
                'ok' => false,
                'message' => 'Tidak dapat terhubung ke siaran TikTok saat ini. Silakan coba lagi.',
            ];
        }

        $body = json_encode($payload, JSON_UNESCAPED_UNICODE);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $body,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 15,
            CURLOPT_HTTPHEADER => [
                'Content-Type: application/json',
                'X-Internal-Secret: ' . $secret,
            ],
        ]);

        $response = curl_exec($ch);
        $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlErr = curl_errno($ch);
        curl_close($ch);

        if ($curlErr !== 0 || $response === false) {
            return [
                'ok' => false,
                'message' => 'Gagal menjangkau siaran TikTok. Pastikan akun sedang LIVE dan coba lagi.',
            ];
        }

        $decoded = json_decode($response, true);
        if (!is_array($decoded)) {
            return [
                'ok' => false,
                'message' => 'Gagal membaca status siaran TikTok. Silakan coba lagi.',
            ];
        }

        if ($httpCode >= 400 && empty($decoded['message'])) {
            $decoded['ok'] = false;
            $decoded['message'] = 'Akun tidak sedang LIVE atau username tidak ditemukan.';
        }

        return $decoded;
    }

    /**
     * @return array<string, mixed>
     */
    public static function get(string $path): array
    {
        $baseUrl = rtrim(Env::get('WORKER_URL', 'http://127.0.0.1:4100'), '/');
        $secret = Env::get('WORKER_SECRET', '');
        $url = $baseUrl . $path;

        $ch = curl_init($url);
        if ($ch === false) {
            return ['ok' => false, 'connected' => false];
        }

        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 4,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_HTTPHEADER => [
                'X-Internal-Secret: ' . $secret,
            ],
        ]);

        $response = curl_exec($ch);
        $curlErr = curl_errno($ch);
        curl_close($ch);

        if ($curlErr !== 0 || $response === false) {
            return ['ok' => false, 'connected' => false];
        }

        $decoded = json_decode($response, true);
        return is_array($decoded) ? $decoded : ['ok' => false, 'connected' => false];
    }
}
