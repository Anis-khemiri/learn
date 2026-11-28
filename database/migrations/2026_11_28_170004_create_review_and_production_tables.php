<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('content_reviews', function (Blueprint $table) {
            $table->id();
            $table->string('reviewable_type');
            $table->unsignedBigInteger('reviewable_id');
            $table->enum('stage', ['linguistic', 'islamic', 'educational']);
            $table->enum('decision', ['pending', 'approved', 'changes_requested', 'rejected'])->default('pending');
            $table->foreignId('reviewer_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->char('revision_hash', 64)->nullable();
            $table->timestamp('decided_at')->nullable();
            $table->timestamps();

            $table->index(['reviewable_type', 'reviewable_id', 'stage'], 'content_reviews_subject_stage_index');
        });

        Schema::create('content_revisions', function (Blueprint $table) {
            $table->id();
            $table->string('revisionable_type');
            $table->unsignedBigInteger('revisionable_id');
            $table->char('hash', 64);
            $table->json('snapshot');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['revisionable_type', 'revisionable_id', 'hash'], 'content_revisions_subject_hash_index');
        });

        Schema::create('lesson_production', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->unique()->constrained()->cascadeOnDelete();
            $table->enum('stage', [
                'idea', 'script_draft', 'script_review', 'approved_script', 'storyboard',
                'illustration', 'animation', 'voice_recording', 'editing',
                'subtitle_preparation', 'final_review', 'ready_to_publish', 'published',
            ])->default('idea');
            $table->foreignId('script_owner_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('storyboard_notes')->nullable();
            $table->enum('audio_status', ['pending', 'recorded', 'approved'])->default('pending');
            $table->enum('animation_status', ['pending', 'in_progress', 'review', 'approved'])->default('pending');
            $table->enum('subtitle_status', ['pending', 'in_progress', 'approved'])->default('pending');
            $table->date('due_at')->nullable();
            $table->timestamps();
        });

        Schema::create('scenes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->text('description_ar');
            $table->text('dialogue_ar')->nullable();
            $table->unsignedSmallInteger('duration_seconds')->default(0);
            $table->json('character_refs')->nullable();
            $table->string('background_ref')->nullable();
            $table->string('asset_path')->nullable();
            $table->timestamps();

            $table->index(['lesson_id', 'sort_order']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scenes');
        Schema::dropIfExists('lesson_production');
        Schema::dropIfExists('content_revisions');
        Schema::dropIfExists('content_reviews');
    }
};
