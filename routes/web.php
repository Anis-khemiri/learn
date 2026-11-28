<?php

use App\Http\Controllers\DashboardRedirectController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\MediaController;
use Illuminate\Support\Facades\Route;

Route::get('/dashboard', DashboardRedirectController::class)
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::get('/locale/{locale}', LocaleController::class)->name('locale.switch');

Route::get('/media/subtitles/{track}', [MediaController::class, 'subtitle'])
    ->middleware('signed')
    ->name('media.subtitles');

Route::get('/media/attachments/{attachment}', [MediaController::class, 'attachment'])
    ->middleware(['auth', 'signed'])
    ->name('media.attachments');

require __DIR__.'/settings.php';
