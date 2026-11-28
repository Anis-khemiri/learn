<?php

use App\Http\Controllers\Admin\AdminAuditController;
use App\Http\Controllers\Admin\AdminCertificateController;
use App\Http\Controllers\Admin\AdminCouponController;
use App\Http\Controllers\Admin\AdminCourseController;
use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminLessonController;
use App\Http\Controllers\Admin\AdminOrderController;
use App\Http\Controllers\Admin\AdminProductController;
use App\Http\Controllers\Admin\AdminQuizController;
use App\Http\Controllers\Admin\AdminReportController;
use App\Http\Controllers\Admin\AdminReviewController;
use App\Http\Controllers\Admin\AdminSectionController;
use App\Http\Controllers\Admin\AdminSettingsController;
use App\Http\Controllers\Admin\AdminUserController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'role:super_admin|admin|instructor'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/', AdminDashboardController::class)->name('dashboard');

        Route::resource('courses', AdminCourseController::class)->except('show');
        Route::post('courses/{course}/publish', [AdminCourseController::class, 'publish'])->name('courses.publish');
        Route::post('courses/{course}/unpublish', [AdminCourseController::class, 'unpublish'])->name('courses.unpublish');
        Route::post('courses/{course}/duplicate', [AdminCourseController::class, 'duplicate'])->name('courses.duplicate');
        Route::get('courses/{course}/curriculum', [AdminCourseController::class, 'curriculum'])->name('courses.curriculum');

        Route::post('courses/{course}/sections', [AdminSectionController::class, 'store'])->name('sections.store');
        Route::patch('sections/{section}', [AdminSectionController::class, 'update'])->name('sections.update');
        Route::delete('sections/{section}', [AdminSectionController::class, 'destroy'])->name('sections.destroy');

        Route::post('courses/{course}/lessons', [AdminLessonController::class, 'store'])->name('lessons.store');
        Route::get('lessons/{lesson}/edit', [AdminLessonController::class, 'edit'])->name('lessons.edit');
        Route::patch('lessons/{lesson}', [AdminLessonController::class, 'update'])->name('lessons.update');
        Route::delete('lessons/{lesson}', [AdminLessonController::class, 'destroy'])->name('lessons.destroy');
        Route::post('lessons/{lesson}/duplicate', [AdminLessonController::class, 'duplicate'])->name('lessons.duplicate');
        Route::post('lessons/{lesson}/video', [AdminLessonController::class, 'updateVideo'])->name('lessons.video');
        Route::post('lessons/{lesson}/subtitles', [AdminLessonController::class, 'storeSubtitle'])->name('lessons.subtitles.store');

        Route::get('lessons/{lesson}/quiz', [AdminQuizController::class, 'edit'])->name('quizzes.edit');
        Route::put('lessons/{lesson}/quiz', [AdminQuizController::class, 'update'])->name('quizzes.update');

        Route::get('reviews', [AdminReviewController::class, 'index'])->name('reviews.index');
        Route::post('reviews/{review}/decide', [AdminReviewController::class, 'decide'])->name('reviews.decide');

        Route::resource('products', AdminProductController::class)->except('show');
        Route::resource('coupons', AdminCouponController::class)->except('show');

        Route::get('orders', [AdminOrderController::class, 'index'])->name('orders.index');
        Route::get('orders/{order}', [AdminOrderController::class, 'show'])->name('orders.show');
        Route::post('orders/{order}/mark-paid', [AdminOrderController::class, 'markPaid'])->name('orders.mark-paid');
        Route::post('orders/{order}/refund', [AdminOrderController::class, 'refund'])->name('orders.refund');

        Route::get('parents', [AdminUserController::class, 'parents'])->name('parents.index');
        Route::get('children', [AdminUserController::class, 'children'])->name('children.index');

        Route::get('certificates', [AdminCertificateController::class, 'index'])->name('certificates.index');
        Route::post('certificates/{certificate}/regenerate', [AdminCertificateController::class, 'regenerate'])->name('certificates.regenerate');

        Route::get('reports', AdminReportController::class)->name('reports.index');

        Route::get('settings', [AdminSettingsController::class, 'edit'])->name('settings.edit');
        Route::patch('settings', [AdminSettingsController::class, 'update'])->name('settings.update');

        Route::get('audit', AdminAuditController::class)->name('audit.index');
    });
