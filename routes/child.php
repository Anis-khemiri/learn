<?php

use App\Http\Controllers\Child\ChildCertificateController;
use App\Http\Controllers\Child\ChildDashboardController;
use App\Http\Controllers\Child\LessonController;
use App\Http\Controllers\Child\ProgressController;
use App\Http\Controllers\Child\QuizController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'child.mode'])
    ->prefix('learn')
    ->name('learn.')
    ->group(function () {
        Route::get('/', ChildDashboardController::class)->name('dashboard');

        Route::get('courses/{course:slug}', [LessonController::class, 'course'])->name('courses.show');
        Route::get('courses/{course:slug}/lessons/{lesson}', [LessonController::class, 'show'])->name('lessons.show');
        Route::post('lessons/{lesson}/progress', [ProgressController::class, 'store'])
            ->middleware('throttle:playback')
            ->name('lessons.progress');

        Route::get('quizzes/{quiz}', [QuizController::class, 'show'])->name('quizzes.show');
        Route::post('quizzes/{quiz}/submit', [QuizController::class, 'submit'])
            ->middleware('throttle:quiz-submit')
            ->name('quizzes.submit');
        Route::get('attempts/{attempt}', [QuizController::class, 'result'])->name('attempts.show');

        Route::get('badges', [ChildDashboardController::class, 'badges'])->name('badges');
        Route::get('certificates', [ChildCertificateController::class, 'index'])->name('certificates.index');
        Route::get('certificates/{certificate}/download', [ChildCertificateController::class, 'download'])->name('certificates.download');
    });
