<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('age_groups', function (Blueprint $table) {
            $table->id();
            $table->string('code', 40)->unique();
            $table->string('name_ar');
            $table->string('name_en');
            $table->string('name_fr');
            $table->unsignedTinyInteger('min_age');
            $table->unsignedTinyInteger('max_age');
            $table->unsignedSmallInteger('video_min_seconds')->default(120);
            $table->unsignedSmallInteger('video_max_seconds')->default(600);
            $table->json('ui_profile')->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('parent_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('country_code', 2)->nullable();
            $table->string('phone', 32)->nullable();
            $table->string('consent_version', 20)->nullable();
            $table->timestamp('consented_at')->nullable();
            $table->timestamp('retention_until')->nullable();
            $table->boolean('marketing_opt_in')->default(false);
            $table->timestamps();
        });

        Schema::create('child_profiles', function (Blueprint $table) {
            $table->id();
            $table->char('public_id', 26)->unique();
            $table->foreignId('parent_user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('age_group_id')->nullable()->constrained()->nullOnDelete();
            $table->string('display_name', 40);
            $table->unsignedSmallInteger('birth_year')->nullable();
            $table->string('avatar_key', 30)->default('adam');
            $table->string('locale', 5)->default('ar');
            $table->json('preferences')->nullable();
            $table->enum('status', ['active', 'paused', 'archived'])->default('active');
            $table->timestamp('last_active_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['parent_user_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('child_profiles');
        Schema::dropIfExists('parent_profiles');
        Schema::dropIfExists('age_groups');
    }
};
