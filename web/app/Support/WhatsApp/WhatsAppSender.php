<?php

namespace App\Support\WhatsApp;

/**
 * Sends WhatsApp messages to customers. Today the only driver is "link" (the admin taps a wa.me button with a
 * ready message). When the WhatsApp Business API is set up, add a driver that implements send() for real and bind it
 * in AppServiceProvider (config services.whatsapp.driver) — the templates and call sites stay the same.
 */
interface WhatsAppSender
{
    /** True when send() actually delivers without a human (Business API). */
    public function sendsAutomatically(): bool;

    /** Delivers the message; returns false when this driver cannot send on its own (the caller shows link() instead). */
    public function send(string $phone, string $message): bool;

    /** A wa.me link that opens WhatsApp on the admin's phone with the message filled in. */
    public function link(string $phone, string $message): string;
}
