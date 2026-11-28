<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Order extends Model
{
    public const STATUSES = [
        'pending', 'processing', 'paid', 'failed',
        'cancelled', 'refunded', 'partially_refunded',
    ];

    protected $fillable = [
        'public_id', 'number', 'user_id', 'status', 'subtotal', 'discount_total',
        'tax_total', 'total', 'currency', 'exchange_rate', 'coupon_id', 'billing',
        'customer_email', 'customer_name', 'notes', 'idempotency_key',
        'placed_at', 'paid_at', 'cancelled_at', 'refunded_total',
    ];

    protected function casts(): array
    {
        return [
            'billing' => 'array',
            'subtotal' => 'decimal:2',
            'discount_total' => 'decimal:2',
            'tax_total' => 'decimal:2',
            'total' => 'decimal:2',
            'refunded_total' => 'decimal:2',
            'exchange_rate' => 'decimal:6',
            'placed_at' => 'datetime',
            'paid_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Order $order) {
            $order->public_id ??= (string) Str::ulid();
            $order->number ??= 'LMA-'.now()->format('Ymd').'-'.strtoupper(Str::random(6));
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function refunds(): HasMany
    {
        return $this->hasMany(Refund::class);
    }

    public function coupon(): BelongsTo
    {
        return $this->belongsTo(Coupon::class);
    }

    public function isPaid(): bool
    {
        return in_array($this->status, ['paid', 'partially_refunded'], true);
    }
}
