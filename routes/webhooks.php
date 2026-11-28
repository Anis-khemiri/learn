<?php

use App\Http\Controllers\Commerce\PaymentWebhookController;
use Illuminate\Support\Facades\Route;

Route::post('/webhooks/payments/{provider}', PaymentWebhookController::class)
    ->name('webhooks.payments');
