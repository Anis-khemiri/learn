<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Badge extends Model
{
    protected $fillable = ['code', 'name_ar', 'name_en', 'description_ar', 'icon', 'criteria', 'is_active'];

    protected function casts(): array
    {
        return ['criteria' => 'array', 'is_active' => 'boolean'];
    }

    public function awards(): HasMany
    {
        return $this->hasMany(ChildBadge::class);
    }
}
