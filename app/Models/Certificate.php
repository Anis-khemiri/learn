<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class Certificate extends Model
{
    protected $fillable = [
        'public_id', 'serial_number', 'verification_code', 'child_id', 'course_id',
        'child_display_name', 'course_title_ar', 'issued_at', 'pdf_path',
        'revoked_at', 'issued_by',
    ];

    protected function casts(): array
    {
        return [
            'issued_at' => 'datetime',
            'revoked_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Certificate $certificate) {
            $certificate->public_id ??= (string) Str::ulid();
            $certificate->verification_code ??= strtoupper(Str::random(10));
            $certificate->serial_number ??= 'LMA-'.now()->format('Y').'-'.strtoupper(Str::random(6));
            $certificate->issued_at ??= now();
        });
    }

    public function child(): BelongsTo
    {
        return $this->belongsTo(ChildProfile::class, 'child_id');
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function isRevoked(): bool
    {
        return $this->revoked_at !== null;
    }
}
