<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ParentProfile extends Model
{
    protected $fillable = [
        'user_id', 'country_code', 'phone', 'consent_version',
        'consented_at', 'retention_until', 'marketing_opt_in',
    ];

    protected function casts(): array
    {
        return [
            'consented_at' => 'datetime',
            'retention_until' => 'datetime',
            'marketing_opt_in' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
