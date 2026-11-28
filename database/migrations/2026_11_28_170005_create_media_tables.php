<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('videos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
            $table->string('provider', 30)->default('youtube');
            $table->string('provider_video_id', 120)->nullable();
            $table->string('playback_ref', 255)->nullable();
            $table->enum('status', ['pending', 'processing', 'ready', 'failed'])->default('pending');
            $table->enum('security_level', ['none', 'token', 'drm'])->default('none');
            $table->unsignedSmallInteger('duration_seconds')->default(0);
            $table->string('thumbnail_path')->nullable();
            $table->string('original_filename')->nullable();
            $table->unsignedBigInteger('size_bytes')->nullable();
            $table->text('error_message')->nullable();
            $table->timestamp('processed_at')->nullable();
            $table->timestamps();

            $table->index(['provider', 'provider_video_id']);
        });

        Schema::create('subtitle_tracks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('video_id')->constrained()->cascadeOnDelete();
            $table->string('locale', 5);
            $table->enum('format', ['srt', 'vtt'])->default('vtt');
            $table->enum('kind', ['subtitles', 'captions'])->default('subtitles');
            $table->string('label', 60);
            $table->string('storage_path')->nullable();
            $table->string('provider_track_id')->nullable();
            $table->boolean('is_default')->default(false);
            $table->enum('status', ['pending', 'ready', 'failed'])->default('pending');
            $table->timestamps();

            $table->unique(['video_id', 'locale']);
        });

        Schema::create('video_access_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('child_id')->nullable()->constrained('child_profiles')->nullOnDelete();
            $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
            $table->string('provider', 30);
            $table->string('ip_hash', 64)->nullable();
            $table->timestamp('issued_at')->useCurrent();

            $table->index(['lesson_id', 'issued_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('video_access_logs');
        Schema::dropIfExists('subtitle_tracks');
        Schema::dropIfExists('videos');
    }
};
