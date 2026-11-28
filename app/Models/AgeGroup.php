<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AgeGroup extends Model
{
    protected $fillable = [
        'code', 'name_ar', 'name_en', 'name_fr', 'min_age', 'max_age',
        'video_min_seconds', 'video_max_seconds', 'ui_profile', 'sort_order', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'ui_profile' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function children(): HasMany
    {
        return $this->hasMany(ChildProfile::class);
    }

    public function courses(): HasMany
    {
        return $this->hasMany(Course::class);
    }

    public function name(?string $locale = null): string
    {
        return match ($locale ?? app()->getLocale()) {
            'ar' => $this->name_ar,
            'fr' => $this->name_fr,
            default => $this->name_en,
        };
    }
}
