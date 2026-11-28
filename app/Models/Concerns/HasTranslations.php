<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Provides locale-aware access to translation rows.
 *
 * Educational content (Arabic) is always stored in the `ar` row and is never
 * replaced by interface translations.
 */
trait HasTranslations
{
    abstract public function translations(): HasMany;

    public function translation(?string $locale = null): ?Model
    {
        $locale ??= app()->getLocale();

        $rows = $this->relationLoaded('translations')
            ? $this->getRelation('translations')
            : $this->translations()->get();

        return $rows->firstWhere('locale', $locale)
            ?? $rows->firstWhere('locale', config('app.fallback_locale'))
            ?? $rows->firstWhere('locale', 'ar')
            ?? $rows->firstWhere('locale', 'en')
            ?? $rows->first();
    }

    public function t(string $field, ?string $locale = null): ?string
    {
        $row = $this->translation($locale);

        return $row?->getAttribute($field);
    }

    /**
     * Arabic educational source row, independent of the interface locale.
     */
    public function arabic(): ?Model
    {
        $rows = $this->relationLoaded('translations')
            ? $this->getRelation('translations')
            : $this->translations()->get();

        return $rows->firstWhere('locale', 'ar');
    }
}
