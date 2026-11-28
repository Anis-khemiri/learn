<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use Illuminate\Support\Facades\Validator;
use Laravel\Fortify\Contracts\CreatesNewUsers;
use Spatie\Permission\Models\Role;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        Validator::make($input, [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
        ])->validate();

        $locale = in_array($input['locale'] ?? null, config('lma.locales', ['en', 'ar', 'fr']), true)
            ? $input['locale']
            : config('lma.default_locale', 'en');

        $user = User::create([
            'name' => $input['name'],
            'email' => $input['email'],
            'password' => $input['password'],
            'locale' => $locale,
        ]);

        Role::findOrCreate('parent', 'web');
        $user->assignRole('parent');

        $user->parentProfile()->create([
            'consent_version' => 'v1',
            'consented_at' => now(),
            'marketing_opt_in' => (bool) ($input['marketing_opt_in'] ?? false),
        ]);

        return $user;
    }
}
