<?php

namespace App\Domain\Settings;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;

final class SettingsRepository
{
    private const CACHE_KEY = 'lma.settings';

    /** @var array<string, mixed>|null */
    private ?array $memo = null;

    public function get(string $key, mixed $default = null): mixed
    {
        $all = $this->all();

        return array_key_exists($key, $all) ? $all[$key] : $default;
    }

    public function set(string $key, mixed $value, string $group = 'general', string $type = 'string'): void
    {
        [$group, $key] = str_contains($key, '.') ? explode('.', $key, 2) : [$group, $key];

        Setting::updateOrCreate(
            ['group' => $group, 'key' => $key],
            [
                'value' => $value,
                'type' => $type,
                'updated_by' => auth()->id(),
            ],
        );

        $this->flush();
    }

    /** @return array<string, mixed> */
    public function all(): array
    {
        if ($this->memo !== null) {
            return $this->memo;
        }

        return $this->memo = Cache::rememberForever(self::CACHE_KEY, function () {
            return Setting::query()->get()->mapWithKeys(function (Setting $setting) {
                $value = $setting->value;
                $value = is_array($value) ? ($value['v'] ?? null) : $value;

                if ($setting->is_encrypted && is_string($value)) {
                    try {
                        $value = Crypt::decryptString($value);
                    } catch (\Throwable) {
                        $value = null;
                    }
                }

                return [$setting->group.'.'.$setting->key => $value];
            })->all();
        });
    }

    public function flush(): void
    {
        $this->memo = null;
        Cache::forget(self::CACHE_KEY);
    }
}
