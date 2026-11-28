<?php

use App\Http\Controllers\Parent\CertificateController;
use App\Http\Controllers\Parent\ChildController;
use App\Http\Controllers\Parent\CourseAssignmentController;
use App\Http\Controllers\Parent\KidModeController;
use App\Http\Controllers\Parent\OrderController;
use App\Http\Controllers\Parent\ParentDashboardController;
use App\Http\Controllers\Parent\ParentSettingsController;
use App\Http\Controllers\Commerce\CartController;
use App\Http\Controllers\Commerce\CheckoutController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::prefix('parent')->name('parent.')->group(function () {
        Route::get('/', ParentDashboardController::class)->name('dashboard');

        Route::resource('children', ChildController::class)->except('show');

        Route::post('children/{child}/enter', [KidModeController::class, 'enter'])->name('children.enter');
        Route::post('kid-mode/exit', [KidModeController::class, 'exit'])->name('kid-mode.exit');
        Route::post('kid-mode/gate', [KidModeController::class, 'gate'])->name('kid-mode.gate');

        Route::get('courses', [CourseAssignmentController::class, 'index'])->name('courses.index');
        Route::post('courses/assign', [CourseAssignmentController::class, 'store'])->name('courses.assign');
        Route::delete('enrollments/{enrollment}', [CourseAssignmentController::class, 'destroy'])->name('enrollments.destroy');

        Route::get('orders', [OrderController::class, 'index'])->name('orders.index');
        Route::get('orders/{order}', [OrderController::class, 'show'])->name('orders.show');

        Route::get('certificates', [CertificateController::class, 'index'])->name('certificates.index');
        Route::get('certificates/{certificate}/download', [CertificateController::class, 'download'])->name('certificates.download');

        Route::get('settings', [ParentSettingsController::class, 'edit'])->name('settings.edit');
        Route::patch('settings', [ParentSettingsController::class, 'update'])->name('settings.update');
    });

    Route::get('cart', [CartController::class, 'index'])->name('cart.index');
    Route::post('cart/items', [CartController::class, 'store'])->name('cart.items.store');
    Route::delete('cart/items/{item}', [CartController::class, 'destroy'])->name('cart.items.destroy');
    Route::post('cart/coupon', [CartController::class, 'coupon'])->name('cart.coupon');

    Route::get('checkout', [CheckoutController::class, 'index'])->name('checkout.index');
    Route::post('checkout', [CheckoutController::class, 'store'])->name('checkout.store');
    Route::get('checkout/{order:public_id}/instructions', [CheckoutController::class, 'instructions'])->name('checkout.instructions');
    Route::get('orders/{order:public_id}/thank-you', [CheckoutController::class, 'thankYou'])->name('checkout.thank-you');
});
