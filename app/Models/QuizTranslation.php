<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuizTranslation extends Model
{
    public $timestamps = false;

    protected $fillable = ['quiz_id', 'locale', 'title', 'instructions'];

    public function quiz(): BelongsTo
    {
        return $this->belongsTo(Quiz::class);
    }
}
