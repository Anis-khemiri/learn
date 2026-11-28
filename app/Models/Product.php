<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Product extends Model
{
    use HasTranslations, SoftDeletes;

    protected $fillable = [
        'public_id', 'sku', 'slug', 'type', 'course_id', 'price',
        'compare_at_price', 'currency', 'tax_inclusive', 'seat_limit',
        'is_active', 'sort_order', 'metadata',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'compare_at_price' => 'decimal:2',
            'tax_inclusive' => 'boolean',
            'is_active' => 'boolean',
            'metadata' => 'array',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Product $product) {
            $product->public_id ??= (string) Str::ulid();
        });
    }

    public function translations(): HasMany
    {
        return $this->hasMany(ProductTranslation::class);
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function bundleItems(): HasMany
    {
        return $this->hasMany(BundleItem::class, 'bundle_product_id');
    }

    public function courses()
    {
        return $this->belongsToMany(Course::class, 'bundle_items', 'bundle_product_id', 'course_id');
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function isBundle(): bool
    {
        return $this->type === 'bundle';
    }
}
