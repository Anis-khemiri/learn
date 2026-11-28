<?php

namespace App\Providers;

use App\Domain\Commerce\Contracts\PaymentGateway;
use App\Domain\Commerce\Gateways\ManualGateway;
use App\Domain\Identity\ChildSession;
use App\Domain\Media\VideoManager;
use App\Domain\Settings\SettingsRepository;
use App\Models\Certificate;
use App\Models\ChildProfile;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Order;
use App\Policies\CertificatePolicy;
use App\Policies\ChildProfilePolicy;
use App\Policies\CoursePolicy;
use App\Policies\EnrollmentPolicy;
use App\Policies\OrderPolicy;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(SettingsRepository::class);
        $this->app->singleton(ChildSession::class);
        $this->app->singleton(VideoManager::class);

        $this->app->bind(PaymentGateway::class, function () {
            return match (config('lma.payments.gateway')) {
                default => new ManualGateway,
            };
        });
    }

    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureAuthorization();
        $this->configureRateLimiting();
    }

    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(app()->isProduction());

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)->mixedCase()->letters()->numbers()->symbols()->uncompromised()
            : Password::min(8),
        );
    }

    protected function configureAuthorization(): void
    {
        Gate::policy(Course::class, CoursePolicy::class);
        Gate::policy(ChildProfile::class, ChildProfilePolicy::class);
        Gate::policy(Order::class, OrderPolicy::class);
        Gate::policy(Enrollment::class, EnrollmentPolicy::class);
        Gate::policy(Certificate::class, CertificatePolicy::class);

        Gate::before(function ($user) {
            return $user->hasRole('super_admin') ? true : null;
        });
    }

    protected function configureRateLimiting(): void
    {
        RateLimiter::for('playback', fn ($request) => \Illuminate\Cache\RateLimiting\Limit::perMinute(30)->by($request->user()?->id ?: $request->ip()));

        RateLimiter::for('quiz-submit', fn ($request) => \Illuminate\Cache\RateLimiting\Limit::perMinute(10)->by($request->user()?->id ?: $request->ip()));

        RateLimiter::for('contact', fn ($request) => \Illuminate\Cache\RateLimiting\Limit::perHour(5)->by($request->ip()));
    }
}
