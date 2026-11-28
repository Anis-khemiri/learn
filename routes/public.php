<?php

use App\Http\Controllers\Public\BlogController;
use App\Http\Controllers\Public\CertificateVerificationController;
use App\Http\Controllers\Public\ContactController;
use App\Http\Controllers\Public\CourseCatalogController;
use App\Http\Controllers\Public\FreeLessonController;
use App\Http\Controllers\Public\HomeController;
use App\Http\Controllers\Public\LegalController;
use App\Http\Controllers\Public\PageController;
use App\Http\Controllers\Public\PricingController;
use App\Http\Controllers\Public\SitemapController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');

Route::get('/about', [PageController::class, 'about'])->name('about');
Route::get('/method', [PageController::class, 'method'])->name('method');
Route::get('/faq', [PageController::class, 'faq'])->name('faq');

Route::get('/courses', [CourseCatalogController::class, 'index'])->name('courses.index');
Route::get('/courses/age/{ageGroup:code}', [CourseCatalogController::class, 'byAge'])->name('courses.by-age');
Route::get('/courses/{course:slug}', [CourseCatalogController::class, 'show'])->name('courses.show');

Route::get('/pricing', PricingController::class)->name('pricing');
Route::get('/free-lessons', FreeLessonController::class)->name('free-lessons');

Route::get('/blog', [BlogController::class, 'index'])->name('blog.index');
Route::get('/blog/{post:slug}', [BlogController::class, 'show'])->name('blog.show');

Route::get('/contact', [ContactController::class, 'show'])->name('contact');
Route::post('/contact', [ContactController::class, 'store'])
    ->middleware('throttle:contact')
    ->name('contact.store');

Route::get('/privacy', [LegalController::class, 'privacy'])->name('legal.privacy');
Route::get('/terms', [LegalController::class, 'terms'])->name('legal.terms');
Route::get('/refunds', [LegalController::class, 'refunds'])->name('legal.refunds');

Route::get('/certificates/verify/{code}', CertificateVerificationController::class)
    ->name('certificates.verify');

Route::get('/sitemap.xml', SitemapController::class)->name('sitemap');
