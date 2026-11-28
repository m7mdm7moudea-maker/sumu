<?php

namespace App\Support\WhatsApp;

/** Default driver: nothing is sent automatically, the dashboard shows a wa.me button with the ready message. */
class LinkWhatsAppSender implements WhatsAppSender
{
    public function sendsAutomatically(): bool
    {
        return false;
    }

    public function send(string $phone, string $message): bool
    {
        return false;
    }

    public function link(string $phone, string $message): string
    {
        return 'https://wa.me/'.self::international($phone).'?text='.rawurlencode($message);
    }

    /** Egyptian mobile 01xxxxxxxxx → 201xxxxxxxxx (already-international numbers are kept). */
    public static function international(string $phone): string
    {
        $digits = preg_replace('/\D/', '', $phone);
        if (str_starts_with($digits, '00')) {
            $digits = substr($digits, 2);
        }
        if (str_starts_with($digits, '0')) {
            $digits = '20'.substr($digits, 1);
        }

        return $digits;
    }
}
