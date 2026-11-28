<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class ChildProfile extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'public_id', 'parent_user_id', 'age_group_id', 'display_name',
        'birth_year', 'avatar_key', 'locale', 'preferences', 'status',
        'last_active_at',
    ];

    protected function casts(): array
    {
        return [
            'preferences' => 'array',
            'last_active_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (ChildProfile $child) {
            $child->public_id ??= (string) Str::ulid();
        });
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'parent_user_id');
    }

    public function ageGroup(): BelongsTo
    {
        return $this->belongsTo(AgeGroup::class);
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class, 'child_id');
    }

    public function lessonProgress(): HasMany
    {
        return $this->hasMany(LessonProgress::class, 'child_id');
    }

    public function courseProgress(): HasMany
    {
        return $this->hasMany(CourseProgress::class, 'child_id');
    }

    public function quizAttempts(): HasMany
    {
        return $this->hasMany(QuizAttempt::class, 'child_id');
    }

    public function certificates(): HasMany
    {
        return $this->hasMany(Certificate::class, 'child_id');
    }

    public function badges(): HasMany
    {
        return $this->hasMany(ChildBadge::class, 'child_id');
    }

    public function activities(): HasMany
    {
        return $this->hasMany(LearningActivity::class, 'child_id');
    }

    public function age(): ?int
    {
        return $this->birth_year ? max(0, (int) now()->format('Y') - $this->birth_year) : null;
    }

    public function initials(): string
    {
        return mb_substr($this->display_name, 0, 1);
    }

    public function scopeOwnedBy($query, User $user)
    {
        return $query->where('parent_user_id', $user->id);
    }
}
