<?php
declare(strict_types=1);

namespace DiTik\Controllers;

final class AvatarProxyController
{
    private const ALLOWED_HOST_KEYWORDS = [
        'tiktokcdn',
        'tiktokv.com',
        'muscdn.com',
        'byteoversea.com',
        'ibytedtos.com',
        'ibyteimg.com',
        'byteimg.com',
        'ttwstatic.com',
        'snssdk.com',
    ];

    public static function serve(string $url): never
    {
        $url = trim($url);
        if ($url === '' || !filter_var($url, FILTER_VALIDATE_URL)) {
            http_response_code(400);
            exit;
        }

        $parts = parse_url($url);
        $scheme = strtolower((string) ($parts['scheme'] ?? ''));
        $host = strtolower((string) ($parts['host'] ?? ''));

        if (($scheme !== 'https' && $scheme !== 'http') || !self::isAllowedHost($host)) {
            http_response_code(403);
            exit;
        }

        $ch = curl_init($url);
        if ($ch === false) {
            http_response_code(502);
            exit;
        }

        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS => 4,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_SSL_VERIFYPEER => false,
            CURLOPT_HTTPHEADER => [
                'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
                'Accept: image/webp,image/apng,image/jpeg,image/png,image/*,*/*;q=0.8',
            ],
        ]);

        $data = curl_exec($ch);
        $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $contentType = (string) (curl_getinfo($ch, CURLINFO_CONTENT_TYPE) ?: 'image/webp');
        curl_close($ch);

        if ($data === false || $httpCode >= 400 || strlen($data) < 64) {
            http_response_code(404);
            exit;
        }

        header_remove('Content-Type');
        header('Content-Type: ' . $contentType);
        header('Cache-Control: public, max-age=3600');
        header('Access-Control-Allow-Origin: *');
        echo $data;
        exit;
    }

    private static function isAllowedHost(string $host): bool
    {
        foreach (self::ALLOWED_HOST_KEYWORDS as $kw) {
            if (str_contains($host, $kw)) {
                return true;
            }
        }
        return false;
    }
}
