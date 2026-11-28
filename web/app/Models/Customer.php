<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;

/**
 * A customer (one row per phone). Becomes a storefront account once a password is set (guard "customer").
 * Guests keep ordering without a password; their orders link to the same row by phone.
 */
class Customer extends Authenticatable
{
    protected $guarded = [];

    protected $hidden = ['password', 'remember_token', 'verify_code'];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'password_is_temporary' => 'boolean',
            'phone_verified_at' => 'datetime',
            'registered_at' => 'datetime',
            'last_login_at' => 'datetime',
        ];
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function governorate(): BelongsTo
    {
        return $this->belongsTo(Governorate::class);
    }

    public function hasAccount(): bool
    {
        return $this->password !== null;
    }

    public function isVerified(): bool
    {
        return $this->phone_verified_at !== null;
    }

    /** 6-digit code the customer sends from her own WhatsApp so the team can confirm the number is hers. */
    public function ensureVerifyCode(): string
    {
        if (! $this->verify_code) {
            $this->forceFill(['verify_code' => (string) random_int(100000, 999999)])->save();
        }

        return $this->verify_code;
    }

    /**
     * Orders the account may see. Until the number is confirmed only orders placed after the account was created
     * are shown, so typing someone else's number never reveals her order history.
     */
    public function visibleOrders(): HasMany
    {
        return $this->orders()->when(! $this->isVerified(), fn ($q) => $q->where('created_at', '>=', $this->registered_at ?? now()));
    }
}
