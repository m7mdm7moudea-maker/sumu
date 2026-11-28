<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Collection;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasRoles, Notifiable;

    /** How the developer account appears wherever the team would see a name (logs, "last edited by"). */
    public const DEVELOPER_LABEL = 'الدعم الفني';

    /**
     * The developer / project owner account (config store.developer_email = OWNER_EMAIL). It has full access but never
     * appears in the dashboard: not in the users list or counts, cannot be edited or deleted by the team.
     */
    public function isDeveloper(): bool
    {
        $email = config('store.developer_email');

        return $email && strcasecmp($this->email, $email) === 0;
    }

    /** Users the team may see and manage (everyone except the developer account). */
    public function scopeVisible(Builder $q): Builder
    {
        $email = config('store.developer_email');

        return $email ? $q->whereRaw('LOWER(email) <> ?', [strtolower($email)]) : $q;
    }

    /** id => display name for activity logs; the developer shows as DEVELOPER_LABEL. */
    public static function displayNames(iterable $ids): Collection
    {
        return static::whereIn('id', collect($ids)->filter()->unique())->get(['id', 'name', 'email'])
            ->mapWithKeys(fn (User $u) => [$u->id => $u->isDeveloper() ? self::DEVELOPER_LABEL : $u->name]);
    }

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    /** New accounts are active (mirrors the column default, so a fresh instance isn't read as switched off). */
    protected $attributes = ['is_active' => true];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
        ];
    }
}
